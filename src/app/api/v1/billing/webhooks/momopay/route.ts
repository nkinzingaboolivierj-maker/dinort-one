import { fail, ok } from "@/lib/api";
import { settlePayment } from "@/lib/billing-settlement";
import { verifyWebhookHmac } from "@/lib/payments";
import { logger } from "@/lib/logger";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * MoMoPay (MTN) callback — verifies HMAC signature, then settles.
 * MTN calls this URL with the X-Reference-Id it issued at request-to-pay time.
 * Secret: MOMOPAY_CALLBACK_SECRET (HMAC-SHA256 of the raw body in `x-signature`).
 */
export async function POST(req: Request) {
  const secret = process.env.MOMOPAY_CALLBACK_SECRET;
  const raw = await req.text();
  const signature = req.headers.get("x-signature") ?? req.headers.get("x-momopay-signature");

  if (!verifyWebhookHmac(raw, signature, secret)) {
    logger.warn("momo callback rejected: bad signature");
    return fail("Invalid signature", 401, "SIGNATURE_INVALID");
  }

  let body: any;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail("Invalid JSON", 400, "VALIDATION");
  }

  const reference = body?.referenceId ?? body?.reference ?? body?.externalId;
  const status = String(body?.status ?? "").toUpperCase();
  if (!reference) return fail("Missing reference", 422, "VALIDATION");

  const payment =
    (await db.payment.findUnique({ where: { idempotencyKey: String(reference) } }).catch(() => null)) ??
    (await db.payment.findFirst({ where: { providerRef: String(reference) } }));
  if (!payment) return ok({ received: true, note: "no matching payment yet" });

  if (status === "SUCCESSFUL" || status === "SUCCEEDED") {
    const result = await settlePayment({ idempotencyKey: payment.idempotencyKey, providerRef: String(reference), provider: "MOMOPAY", metadata: {} });
    return ok({ received: true, ...result });
  }
  if (status === "FAILED" || status === "REJECTED" || status === "TIMEOUT") {
    await db.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
    return ok({ received: true, status: "FAILED" });
  }
  return ok({ received: true, status: "PENDING" });
}
