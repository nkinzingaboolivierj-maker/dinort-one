// Reconciliation — finds payments that providers settled but DINORT never applied
// (missed webhooks, network failures, clock skew). Run on a schedule; safe to re-run.
import { db } from "@/lib/db";
import { settlePayment } from "@/lib/billing-settlement";
import { logger } from "@/lib/logger";

export type ReconciliationReport = {
  ranAt: string;
  checked: number;
  settled: number;
  failed: number;
  stillPending: number;
  skipped: number;
  details: { paymentId: string; provider: string; action: string; reason?: string }[];
};

export async function reconcilePayments(options: { olderThanMinutes?: number; limit?: number } = {}): Promise<ReconciliationReport> {
  const olderThan = new Date(Date.now() - (options.olderThanMinutes ?? 15) * 60_000);
  const pending = await db.payment.findMany({
    where: { status: "PENDING", createdAt: { lt: olderThan } },
    orderBy: { createdAt: "asc" },
    take: options.limit ?? 100,
  });

  const report: ReconciliationReport = { ranAt: new Date().toISOString(), checked: pending.length, settled: 0, failed: 0, stillPending: 0, skipped: 0, details: [] };

  for (const payment of pending) {
    try {
      if (payment.provider === "STRIPE" && process.env.STRIPE_SECRET_KEY) {
        const Stripe = (await import("stripe")).default;
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2024-06-20" as any });
        const intent = await stripe.paymentIntents.retrieve(payment.providerRef ?? payment.idempotencyKey);
        if (intent.status === "succeeded") {
          await settlePayment({ idempotencyKey: payment.idempotencyKey, providerRef: intent.id, provider: "STRIPE", amountMinor: intent.amount, currency: intent.currency.toUpperCase(), metadata: intent.metadata as any });
          report.settled++;
          report.details.push({ paymentId: payment.id, provider: payment.provider, action: "settled", reason: "provider reported succeeded" });
        } else if (["canceled", "requires_payment_method"].includes(intent.status)) {
          await db.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
          report.failed++;
          report.details.push({ paymentId: payment.id, provider: payment.provider, action: "failed", reason: `stripe status ${intent.status}` });
        } else {
          report.stillPending++;
        }
        continue;
      }

      if (payment.provider === "MOMOPAY" && process.env.MOMOPAY_API_KEY && payment.providerRef) {
        const base = process.env.MOMOPAY_BASE_URL || "https://proxy.momoapi.mtn.com";
        const basic = Buffer.from(`${process.env.MOMOPAY_API_USER_ID}:${process.env.MOMOPAY_API_KEY}`).toString("base64");
        const tokenRes = await fetch(`${base}/collection/token/`, { method: "POST", headers: { Authorization: `Basic ${basic}`, "Ocp-Apim-Subscription-Key": process.env.MOMOPAY_API_KEY } });
        const token = (await tokenRes.json() as any).access_token;
        const statusRes = await fetch(`${base}/collection/v1_0/requesttopay/${payment.providerRef}`, {
          headers: { Authorization: `Bearer ${token}`, "X-Target-Environment": process.env.MOMOPAY_TARGET_ENV || "sandbox", "Ocp-Apim-Subscription-Key": process.env.MOMOPAY_API_KEY },
        });
        const s: any = await statusRes.json();
        if (s.status === "SUCCESSFUL") {
          await settlePayment({ idempotencyKey: payment.idempotencyKey, providerRef: payment.providerRef, provider: "MOMOPAY" });
          report.settled++;
          report.details.push({ paymentId: payment.id, provider: payment.provider, action: "settled", reason: "momo reported successful" });
        } else if (["FAILED", "REJECTED"].includes(s.status)) {
          await db.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
          report.failed++;
        } else {
          report.stillPending++;
        }
        continue;
      }

      // No provider API available (test mode or missing keys): report honestly, never guess.
      report.skipped++;
      report.details.push({ paymentId: payment.id, provider: payment.provider, action: "skipped", reason: "provider not configured for reconciliation" });
    } catch (e: any) {
      report.stillPending++;
      report.details.push({ paymentId: payment.id, provider: payment.provider, action: "error", reason: e?.message?.slice(0, 200) });
    }
  }

  logger.info({ ...report, details: report.details.length }, "payment reconciliation finished");
  return report;
}
