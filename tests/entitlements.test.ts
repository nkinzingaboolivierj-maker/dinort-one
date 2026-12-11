import { describe, it, expect } from "vitest";
import { hasEntitlement, checkEntitlement, getEntitlements } from "@/lib/entitlements";
describe("entitlements", () => {
  it("FREE cannot publish courses", () => { expect(hasEntitlement("FREE", "publish_course")).toBe(false); });
  it("PRO can publish courses", () => { expect(hasEntitlement("PRO", "publish_course")).toBe(true); });
  it("checkEntitlement respects usage", () => { expect(checkEntitlement("FREE", "ai_text", 49).allowed).toBe(true); expect(checkEntitlement("FREE", "ai_text", 50).allowed).toBe(false); });
  it("unknown plan falls back to FREE", () => { expect(getEntitlements("UNKNOWN")).toEqual(getEntitlements("FREE")); });
});
