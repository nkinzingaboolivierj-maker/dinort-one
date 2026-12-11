import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { getEntitlements } from "@/lib/entitlements";
import { paymentsMode, providerConfigured, PLAN_PRICES } from "@/lib/payments";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id;

  const [subscription, payments, entitlements] = await Promise.all([
    db.subscription.findUnique({ where: { userId } }),
    db.payment.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20 }),
    Promise.resolve(getEntitlements((await db.subscription.findUnique({ where: { userId } }))?.plan ?? "FREE")),
  ]);

  return ok({
    subscription: subscription ?? { plan: "FREE", status: "ACTIVE" },
    plan: subscription?.plan ?? "FREE",
    entitlements,
    payments,
    prices: PLAN_PRICES,
    mode: paymentsMode(),
    providers: {
      STRIPE: providerConfigured("STRIPE"),
      MOMOPAY: providerConfigured("MOMOPAY"),
      FLUTTERWAVE: providerConfigured("FLUTTERWAVE"),
      BANK: providerConfigured("BANK"),
      WALLET: true,
    },
  });
}

/** Cancel at period end (keeps access until currentPeriodEnd). */
export async function DELETE() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id;

  const sub = await db.subscription.findUnique({ where: { userId } });
  if (!sub) return fail("No subscription", 404, "NOT_FOUND");
  if (sub.plan === "FREE") return fail("The Free plan cannot be cancelled", 422, "VALIDATION");

  // Real providers: cancel upstream first so we never report a cancellation that did not happen.
  if (sub.provider === "STRIPE" && sub.providerId && paymentsMode() === "live" && process.env.STRIPE_SECRET_KEY) {
    try {
      const Stripe = (await import("stripe")).default;
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2024-06-20" as any });
      await stripe.subscriptions.update(sub.providerId, { cancel_at_period_end: true });
    } catch (e: any) {
      return fail(`Provider cancellation failed: ${e?.message ?? "unknown"}`, 502, "PROVIDER_ERROR");
    }
  }

  const updated = await db.subscription.update({
    where: { userId },
    data: { status: "CANCEL_AT_PERIOD_END", ...(sub.provider ? {} : { plan: "FREE" }) },
  });
  await audit(userId, "SUBSCRIPTION_CANCEL", "Subscription", sub.id, { plan: sub.plan });
  return ok({ subscription: updated, note: "Access continues until the end of the paid period." });
}
