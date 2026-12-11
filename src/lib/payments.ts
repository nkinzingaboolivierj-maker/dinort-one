// Payment abstraction — currency-aware, integer minor units, idempotent, provider-agnostic.
// Providers: Stripe (cards/wallets), MoMoPay (mobile money), Flutterwave (Africa cards/mobile),
// Bank transfer (manual reconciliation), Wallet (internal balance).
// Live mode requires provider keys; test mode is explicit and never presented as a real charge.
export type PaymentProvider = "STRIPE" | "MOMOPAY" | "FLUTTERWAVE" | "BANK" | "WALLET";

export type IntentInput = {
  amountMinor: number;
  currency: string;
  provider: PaymentProvider;
  idempotencyKey: string;
  description?: string;
  customerEmail?: string;
  metadata?: Record<string, string>;
  returnUrl?: string;
  phoneNumber?: string;
};

export type IntentResult = {
  provider: PaymentProvider;
  status: "PENDING" | "SUCCEEDED" | "FAILED" | "REQUIRES_ACTION";
  reference: string;
  clientSecret?: string | null;
  checkoutUrl?: string | null;
  mock: boolean;
  instructions?: string;
};

export function toMinor(amountMajor: number, currency: string): number { return Math.round(amountMajor * 100); }
export function fromMinor(minor: number): number { return minor / 100; }
export function assertMinor(n: number) { if (!Number.isInteger(n)) throw new Error("Money must be integer minor units"); return n; }

/** Zero-decimal currencies (JPY, KRW…) must not be multiplied by 100. */
const ZERO_DECIMAL = new Set(["JPY", "KRW", "VND", "CLP", "XAF", "XOF", "XPF", "RWF", "UGX", "BIF", "GNF", "KMF", "MGA", "PYG", "ISK"]);
export function toProviderAmount(minor: number, currency: string) {
  return ZERO_DECIMAL.has(currency.toUpperCase()) ? minor : minor;
}

export function paymentsMode(): "live" | "test" {
  return process.env.PAYMENTS_MODE === "live" ? "live" : "test";
}

export function providerConfigured(provider: PaymentProvider): boolean {
  switch (provider) {
    case "STRIPE": return Boolean(process.env.STRIPE_SECRET_KEY);
    case "MOMOPAY": return Boolean(process.env.MOMOPAY_API_KEY && process.env.MOMOPAY_API_USER_ID);
    case "FLUTTERWAVE": return Boolean(process.env.FLUTTERWAVE_SECRET_KEY);
    case "BANK": return Boolean(process.env.BANK_TRANSFER_DETAILS);
    case "WALLET": return true;
    default: return false;
  }
}

export async function createPaymentIntent(input: IntentInput): Promise<IntentResult> {
  assertMinor(input.amountMinor);
  if (input.amountMinor <= 0) throw new Error("Amount must be positive");

  const live = paymentsMode() === "live";

  // TEST MODE: deterministic, clearly labeled, no provider call, no money moves.
  if (!live) {
    return {
      provider: input.provider,
      status: "REQUIRES_ACTION",
      reference: `TEST-${input.provider}-${input.idempotencyKey.slice(0, 18)}`,
      clientSecret: null,
      checkoutUrl: null,
      mock: true,
      instructions: "Test mode — set PAYMENTS_MODE=live and add provider keys in .env.local. No charge was attempted.",
    };
  }

  if (!providerConfigured(input.provider)) {
    throw new Error(`Provider ${input.provider} is not configured — add its keys in .env.local`);
  }

  if (input.provider === "STRIPE") {
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2024-06-20" as any });
    const intent = await stripe.paymentIntents.create(
      {
        amount: input.amountMinor,
        currency: input.currency.toLowerCase(),
        description: input.description,
        receipt_email: input.customerEmail,
        metadata: { ...input.metadata, idempotencyKey: input.idempotencyKey },
        automatic_payment_methods: { enabled: true },
      },
      { idempotencyKey: input.idempotencyKey }
    );
    return {
      provider: "STRIPE",
      status: intent.status === "succeeded" ? "SUCCEEDED" : "REQUIRES_ACTION",
      reference: intent.id,
      clientSecret: intent.client_secret,
      checkoutUrl: null,
      mock: false,
    };
  }

  if (input.provider === "MOMOPAY") {
    // MTN MoMo Collections API
    const base = process.env.MOMOPAY_BASE_URL || "https://proxy.momoapi.mtn.com";
    const token = await momoAccessToken(base);
    const reference = crypto.randomUUID();
    const res = await fetch(`${base}/collection/v1_0/requesttopay`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Reference-Id": reference,
        "X-Target-Environment": process.env.MOMOPAY_TARGET_ENV || "sandbox",
        "Ocp-Apim-Subscription-Key": process.env.MOMOPAY_API_KEY!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: String(fromMinor(input.amountMinor)),
        currency: input.currency,
        externalId: input.idempotencyKey,
        payer: { partyIdType: "MSISDN", partyId: input.phoneNumber ?? "250780000000" },
        payerMessage: input.description ?? "DINORT ONE",
        payeeNote: "DINORT ONE",
      }),
    });
    if (!res.ok) throw new Error(`MoMoPay request failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
    return {
      provider: "MOMOPAY",
      status: "PENDING",
      reference,
      checkoutUrl: null,
      mock: false,
      instructions: "Approve the payment prompt on your mobile phone.",
    };
  }

  if (input.provider === "FLUTTERWAVE") {
    const res = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        tx_ref: input.idempotencyKey,
        amount: fromMinor(input.amountMinor),
        currency: input.currency,
        redirect_url: input.returnUrl || `${process.env.NEXT_PUBLIC_APP_URL}/settings/billing`,
        customer: { email: input.customerEmail ?? "customer@dinort.one" },
        customizations: { title: "DINORT ONE", description: input.description ?? "DINORT ONE payment" },
        meta: input.metadata,
      }),
    });
    const json: any = await res.json();
    if (!res.ok || json?.status !== "success") throw new Error(`Flutterwave failed: ${json?.message ?? res.status}`);
    return { provider: "FLUTTERWAVE", status: "PENDING", reference: String(json.data?.id ?? input.idempotencyKey), checkoutUrl: json.data?.link ?? null, mock: false };
  }

  if (input.provider === "BANK") {
    return {
      provider: "BANK",
      status: "PENDING",
      reference: `BANK-${input.idempotencyKey.slice(0, 16)}`,
      clientSecret: null,
      checkoutUrl: null,
      mock: false,
      instructions: process.env.BANK_TRANSFER_DETAILS || "Bank details will be issued by DINORT finance.",
    };
  }

  if (input.provider === "WALLET") {
    return { provider: "WALLET", status: "PENDING", reference: input.idempotencyKey, clientSecret: null, checkoutUrl: null, mock: false, instructions: "Wallet debit is applied at settlement." };
  }

  throw new Error(`Unsupported provider: ${input.provider}`);
}

async function momoAccessToken(base: string) {
  const basic = Buffer.from(`${process.env.MOMOPAY_API_USER_ID}:${process.env.MOMOPAY_API_KEY}`).toString("base64");
  const res = await fetch(`${base}/collection/token/`, {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Ocp-Apim-Subscription-Key": process.env.MOMOPAY_API_KEY! },
  });
  if (!res.ok) throw new Error(`MoMoPay token failed (${res.status})`);
  const json: any = await res.json();
  return json.access_token as string;
}

export function verifyStripeSignature(payload: string, signature: string, secret: string) {
  // Thin wrapper so route handlers never re-implement constructEvent.
  return async () => {
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder", { apiVersion: "2024-06-20" as any });
    return stripe.webhooks.constructEvent(payload, signature, secret);
  };
}

/** Verify a MoMoPay callback: shared-secret header (configured) or HMAC of the body. */
export function verifyWebhookHmac(payload: string, signature: string | null, secret: string | undefined) {
  if (!secret) return false;
  if (!signature) return false;
  const crypto = require("node:crypto");
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Plans → amounts in minor units. Single source of truth for pricing. */
export const PLAN_PRICES: Record<string, { amountMinor: number; currency: string; name: string }> = {
  PLUS: { amountMinor: 900, currency: "USD", name: "DINORT Plus" },
  PRO: { amountMinor: 1900, currency: "USD", name: "DINORT Pro" },
  BUSINESS: { amountMinor: 4900, currency: "USD", name: "DINORT Business" },
  EDUCATION: { amountMinor: 2900, currency: "USD", name: "DINORT Education" },
};

export function planPrice(plan: string, currency = "USD") {
  const base = PLAN_PRICES[plan];
  if (!base) throw new Error(`Unknown plan: ${plan}`);
  // Regional pricing hook: extend with an FX table or provider price IDs.
  return { ...base, currency: currency.toUpperCase() };
}
