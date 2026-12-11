import { describe, it, expect } from "vitest";
import { serializeUser, serializePassport } from "@/lib/serializers";
describe("serializers", () => {
  it("never leaks passwordHash", () => { const u = serializeUser({ id: "1", email: "a@b.com", name: "A", passwordHash: "secret", role: "USER", createdAt: new Date() }); expect((u as any).passwordHash).toBeUndefined(); });
  it("passport aggregates evidence", () => { const p = serializePassport({ id: "1", email: "a@b.com", name: "A", role: "USER", skills: [], evidence: [{ id: "e1" }], projects: [], experiences: [], credentials: [] }); expect(p.evidence.length).toBe(1); });
});
