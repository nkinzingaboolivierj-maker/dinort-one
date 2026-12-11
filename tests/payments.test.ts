import { describe, it, expect } from "vitest";
import { toMinor, fromMinor, assertMinor, planPrice, PLAN_PRICES, paymentsMode, verifyWebhookHmac, createPaymentIntent } from "@/lib/payments";

describe("payments — integer minor units", () => {
  it("converts correctly", () => {
    expect(toMinor(19.99, "USD")).toBe(1999);
    expect(fromMinor(1999)).toBe(19.99);
  });
  it("rejects floats", () => {
    expect(() => assertMinor(19.99)).toThrow();
    expect(assertMinor(1999)).toBe(1999);
  });
  it("rounds half-cents deterministically", () => {
    expect(toMinor(0.005, "USD")).toBe(1);
    expect(toMinor(0.004, "USD")).toBe(0);
  });
});

describe("payments — plans", () => {
  it("exposes every paid plan in minor units", () => {
    expect(PLAN_PRICES.PLUS.amountMinor).toBe(900);
    expect(PLAN_PRICES.PRO.amountMinor).toBe(1900);
    expect(PLAN_PRICES.BUSINESS.amountMinor).toBe(4900);
    expect(PLAN_PRICES.EDUCATION.amountMinor).toBe(2900);
  });
  it("planPrice returns the currency requested", () => {
    expect(planPrice("PRO", "EUR").currency).toBe("EUR");
  });
  it("throws on unknown plans instead of silently charging 0", () => {
    expect(() => planPrice("MEGA")).toThrow();
  });
});

describe("payments — test mode safety", () => {
  it("defaults to test mode and never claims a real charge", async () => {
    delete process.env.PAYMENTS_MODE;
    expect(paymentsMode()).toBe("test");
    const intent = await createPaymentIntent({ amountMinor: 1900, currency: "USD", provider: "STRIPE", idempotencyKey: "test-1" });
    expect(intent.mock).toBe(true);
    expect(intent.status).toBe("REQUIRES_ACTION");
    expect(intent.instructions).toContain("Test mode");
  });
  it("refuses a zero or negative amount", async () => {
    await expect(createPaymentIntent({ amountMinor: 0, currency: "USD", provider: "STRIPE", idempotencyKey: "x" })).rejects.toThrow();
    await expect(createPaymentIntent({ amountMinor: -100, currency: "USD", provider: "STRIPE", idempotencyKey: "x" })).rejects.toThrow();
  });
});

describe("payments — webhook signatures", () => {
  const secret = "whsec_test_123";
  function sign(body: string) {
    const crypto = require("node:crypto");
    return crypto.createHmac("sha256", secret).update(body).digest("hex");
  }
  it("accepts a valid HMAC", () => {
    const body = JSON.stringify({ referenceId: "abc", status: "SUCCESSFUL" });
    expect(verifyWebhookHmac(body, sign(body), secret)).toBe(true);
  });
  it("rejects a tampered body", () => {
    const body = JSON.stringify({ referenceId: "abc", status: "SUCCESSFUL" });
    expect(verifyWebhookHmac(body.replace("SUCCESSFUL", "FAILED"), sign(body), secret)).toBe(false);
  });
  it("rejects a missing signature or secret", () => {
    expect(verifyWebhookHmac("{}", null, secret)).toBe(false);
    expect(verifyWebhookHmac("{}", "abc", undefined)).toBe(false);
  });
});
