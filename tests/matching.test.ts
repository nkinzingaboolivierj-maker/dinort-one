import { describe, it, expect } from "vitest";
import { computeMatch } from "@/lib/matching";
describe("matching", () => {
  it("scores evidence-based matches", () => { const m = computeMatch({ requiredSkillIds: ["a", "b"], userSkillIds: ["a", "b"], verifiedSkillIds: ["a"], evidenceCount: 3, experienceCount: 2 }); expect(m.score).toBeGreaterThan(70); expect(m.explanation.length).toBeGreaterThan(0); });
  it("handles no required skills", () => { const m = computeMatch({ requiredSkillIds: [], userSkillIds: [], verifiedSkillIds: [], evidenceCount: 0, experienceCount: 0 }); expect(m.score).toBe(50); });
});
