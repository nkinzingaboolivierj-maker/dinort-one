import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { billingCheckoutSchema } from "@/lib/validation";
import { createPaymentIntent, planPrice, paymentsMode } from "@/lib/payments";
import { audit } from "@/lib/audit";
import { rateLimitAsync, limitKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * Start a subscription checkout.
 * Idempotent: the same idempotencyKey always returns the same Payment row, never a duplicate charge.
 * Prices come from a single source of truth (lib/payments PLAN_PRICES) in integer minor units.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");

  // Checkout is a money endpoint: limit per identity, regardless of IP.
  const actorId = (session.user as any).id as string;
  const limited = await rateLimitAsync(limitKey(req, "checkout", actorId), 10, 60_000);
  if (!limited.allowed) {
    return fail(`Too many checkout attempts. Try again in ${limited.retryAfterSec ?? 60}s.`, 429, "RATE_LIMITED");
  }

  const body = await req.json().catch(() => null);
  const parsed = billingCheckoutSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());

  const userId = (session.user as any).id;
  const plan = parsed.data.plan.toUpperCase();

  if (plan === "FREE") return fail("The Free plan has no checkout — it is the default plan", 422, "VALIDATION");

  let price;
  try {
    price = planPrice(plan, parsed.data.currency);
  } catch {
    return fail(`Unknown plan: ${plan}`, 422, "VALIDATION");
  }

  // Idempotent replay
  const existing = await db.payment.findUnique({ where: { idempotencyKey: parsed.data.idempotencyKey } });
  if (existing) {
    if (existing.userId !== userId) return fail("Idempotency key belongs to another account", 409, "CONFLICT");
    return ok({ payment: existing, plan, replayed: true, mode: paymentsMode() });
  }

  const user = await db.user.findUnique({ where: { id: userId }, select: { email: true } });

  const payment = await db.payment.create({
    data: {
      userId,
      amountMinor: price.amountMinor,
      currency: price.currency,
      provider: parsed.data.provider,
      idempotencyKey: parsed.data.idempotencyKey,
      status: "PENDING",
      description: `${price.name} subscription`,
    },
  });

  try {
    const intent = await createPaymentIntent({
      amountMinor: price.amountMinor,
      currency: price.currency,
      provider: parsed.data.provider,
      idempotencyKey: parsed.data.idempotencyKey,
      description: payment.description ?? undefined,
      customerEmail: user?.email,
      metadata: { plan, userId, paymentId: payment.id },
      returnUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/settings/billing`,
      phoneNumber: (parsed.data as any).phoneNumber,
    });

    const updated = await db.payment.update({
      where: { id: payment.id },
      data: {
        providerRef: intent.reference,
        status: intent.status === "SUCCEEDED" ? "SUCCEEDED" : "PENDING",
      },
    });

    await audit(userId, "BILLING_CHECKOUT", "Payment", payment.id, { plan, provider: parsed.data.provider, mode: paymentsMode() });

    return ok({
      payment: updated,
      intent,
      plan,
      mode: paymentsMode(),
      next: intent.mock
        ? "Test mode: add live provider keys to charge real money. The subscription activates only after a verified webhook."
        : intent.checkoutUrl
        ? "Redirect the user to intent.checkoutUrl to complete payment."
        : "Confirm the payment on the client, then the webhook activates the subscription.",
    });
  } catch (e: any) {
    await db.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
    return fail(e?.message ?? "Payment provider error", 502, "PROVIDER_ERROR");
  }
}
