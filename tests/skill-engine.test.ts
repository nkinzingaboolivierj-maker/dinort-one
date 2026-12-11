import { describe, it, expect } from "vitest";
import { skillGaps, orderByPrerequisites } from "@/lib/skill-engine";
describe("skill-engine", () => {
  it("finds gaps", () => { expect(skillGaps([{ id: "a", name: "A" }, { id: "b", name: "B" }], [{ skillId: "a", level: "BEGINNER" }]).map((g) => g.id)).toEqual(["b"]); });
  it("orders prerequisites first", () => { const ordered = orderByPrerequisites([{ id: "b", prerequisites: [{ id: "a" }] }, { id: "a" }]); expect(ordered[0].id).toBe("a"); });
});
