import { fail, ok } from "@/lib/api";
import { settlePayment } from "@/lib/billing-settlement";
import { logger } from "@/lib/logger";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Stripe webhook — signature verified with STRIPE_WEBHOOK_SECRET.
 * Raw body is required for signature verification (never parse JSON before verifying).
 * Handles: payment_intent.succeeded / failed, checkout.session.completed, invoice.paid,
 * customer.subscription.deleted.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret) return fail("Stripe webhooks are not configured (STRIPE_WEBHOOK_SECRET missing)", 503, "NOT_CONFIGURED");
  if (!signature) return fail("Missing stripe-signature header", 400, "VALIDATION");

  const raw = await req.text();

  let event: any;
  try {
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder", { apiVersion: "2024-06-20" as any });
    event = stripe.webhooks.constructEvent(raw, signature, secret);
  } catch (e: any) {
    logger.warn({ err: e?.message }, "stripe webhook signature rejected");
    return fail("Invalid signature", 400, "SIGNATURE_INVALID");
  }

  // Replay protection: one settlement per Stripe event id.
  const seen = await db.auditLog.findFirst({ where: { action: "STRIPE_EVENT", entityId: event.id } });
  if (seen) return ok({ received: true, duplicate: true });

  try {
    switch (event.type) {
      case "payment_intent.succeeded":
      case "checkout.session.completed": {
        const obj = event.data.object;
        await settlePayment({
          idempotencyKey: obj.metadata?.idempotencyKey,
          providerRef: obj.id ?? obj.payment_intent,
          provider: "STRIPE",
          amountMinor: obj.amount_total ?? obj.amount,
          currency: (obj.currency ?? "usd").toUpperCase(),
          metadata: obj.metadata ?? {},
          eventId: event.id,
        });
        break;
      }
      case "payment_intent.payment_failed": {
        const obj = event.data.object;
        if (obj.metadata?.idempotencyKey) {
          await db.payment.updateMany({ where: { idempotencyKey: obj.metadata.idempotencyKey, status: "PENDING" }, data: { status: "FAILED" } });
        }
        break;
      }
      case "invoice.paid": {
        const obj = event.data.object;
        if (obj.subscription) {
          await db.subscription.updateMany({
            where: { providerId: String(obj.subscription) },
            data: { status: "ACTIVE", currentPeriodEnd: new Date((obj.lines?.data?.[0]?.period?.end ?? 0) * 1000 || Date.now() + 30 * 864e5) },
          });
        }
        break;
      }
      case "customer.subscription.deleted": {
        const obj = event.data.object;
        await db.subscription.updateMany({ where: { providerId: String(obj.id) }, data: { status: "CANCELLED", plan: "FREE" } });
        break;
      }
      default:
        logger.info({ type: event.type }, "stripe webhook ignored (unhandled type)");
    }

    await db.auditLog.create({
      data: { action: "STRIPE_EVENT", entityType: "Webhook", entityId: event.id, metadata: { type: event.type } },
    }).catch(() => null);

    return ok({ received: true, type: event.type });
  } catch (e: any) {
    logger.error({ err: e, eventId: event?.id }, "stripe webhook processing failed");
    return fail("Webhook processing failed", 500, "PROCESSING_ERROR");
  }
}
