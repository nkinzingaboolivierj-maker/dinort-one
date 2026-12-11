// Settlement — single place where a verified payment becomes a subscription + wallet entry.
// Called only from verified webhooks or a reconciliation job, never from client input.
import { db } from "@/lib/db";
import { notify } from "@/lib/notifications";
import { emit } from "@/lib/events";
import { audit } from "@/lib/audit";
import { logger } from "@/lib/logger";

export async function settlePayment(input: {
  idempotencyKey?: string;
  providerRef?: string;
  provider: string;
  amountMinor?: number;
  currency?: string;
  metadata?: Record<string, any>;
  eventId?: string;
}) {
  const payment = input.idempotencyKey
    ? await db.payment.findUnique({ where: { idempotencyKey: input.idempotencyKey } })
    : input.providerRef
    ? await db.payment.findFirst({ where: { providerRef: input.providerRef } })
    : null;

  if (!payment) {
    logger.warn({ input }, "settlement: no matching payment");
    return { settled: false, reason: "payment not found" };
  }
  if (payment.status === "SUCCEEDED") return { settled: true, alreadySettled: true, paymentId: payment.id };

  const plan = String(input.metadata?.plan ?? payment.description?.match(/DINORT (\w+)/)?.[1] ?? "").toUpperCase();

  const updated = await db.payment.update({
    where: { id: payment.id },
    data: { status: "SUCCEEDED", providerRef: input.providerRef ?? payment.providerRef },
  });

  if (plan && plan !== "FREE") {
    await db.subscription.upsert({
      where: { userId: payment.userId },
      update: { plan, status: "ACTIVE", provider: input.provider, providerId: input.providerRef ?? null, currentPeriodEnd: addMonths(new Date(), 1) },
      create: { userId: payment.userId, plan, status: "ACTIVE", provider: input.provider, providerId: input.providerRef ?? null, currentPeriodEnd: addMonths(new Date(), 1) },
    });
    await emit("subscription.changed", { userId: payment.userId, plan });
  }

  // Provider earnings/royalty leg: creator payouts land in the wallet as pending → available after hold.
  if (input.metadata?.creditUserId && input.amountMinor) {
    const wallet = await db.wallet.upsert({ where: { userId: String(input.metadata.creditUserId) }, update: {}, create: { userId: String(input.metadata.creditUserId) } });
    await db.walletTransaction.create({
      data: {
        walletId: wallet.id,
        amountMinor: Number(input.amountMinor),
        currency: payment.currency,
        type: String(input.metadata.creditType ?? "EARNING"),
        description: payment.description ?? "DINORT earning",
        reference: `PAY-${payment.id}`,
      },
    }).catch(() => null);
    await db.wallet.update({ where: { id: wallet.id }, data: { pendingMinor: { increment: Number(input.amountMinor) } } }).catch(() => null);
  }

  await notify(payment.userId, "PAYMENT_COMPLETED", "Payment confirmed", `${(payment.amountMinor / 100).toLocaleString()} ${payment.currency} confirmed.${plan ? ` Plan: ${plan}.` : ""}`);
  await emit("payment.completed", { paymentId: payment.id, userId: payment.userId, plan });
  await audit(payment.userId, "PAYMENT_SETTLED", "Payment", payment.id, { provider: input.provider, eventId: input.eventId });

  return { settled: true, paymentId: payment.id, plan };
}

function addMonths(date: Date, months: number) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}
