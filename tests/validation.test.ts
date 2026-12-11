import { describe, it, expect } from "vitest";
import { signupSchema, updateProfileSchema, submissionCreateSchema, billingCheckoutSchema, accountDeleteSchema } from "@/lib/validation";
describe("validation", () => {
  it("accepts valid signup", () => { expect(signupSchema.safeParse({ name: "Olivier", email: "a@b.com", password: "Pass1234" }).success).toBe(true); });
  it("rejects weak password", () => { expect(signupSchema.safeParse({ name: "Olivier", email: "a@b.com", password: "123" }).success).toBe(false); });
  it("updateProfile allows visibility enum", () => { expect(updateProfileSchema.safeParse({ visibility: "PUBLIC" }).success).toBe(true); });
  it("submission rejects oversized file", () => { expect(submissionCreateSchema.safeParse({ type: "VIDEO", fileSize: 999 * 1024 * 1024 }).success).toBe(false); });
  it("billing requires idempotency key", () => { expect(billingCheckoutSchema.safeParse({ plan: "PRO", idempotencyKey: "x" }).success).toBe(false); });
  it("account delete requires DELETE confirm", () => { expect(accountDeleteSchema.safeParse({ confirm: "DELETE", password: "x" }).success).toBe(true); expect(accountDeleteSchema.safeParse({ confirm: "yes", password: "x" }).success).toBe(false); });
});
