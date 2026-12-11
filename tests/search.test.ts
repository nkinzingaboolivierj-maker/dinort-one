import { describe, it, expect } from "vitest";
import { detectIntent, expandSynonyms } from "@/lib/search";
describe("search", () => {
  it("detects job intent", () => { expect(detectIntent("remote video editing jobs")).toBe("FIND_JOB"); });
  it("detects course intent", () => { expect(detectIntent("Blender courses")).toBe("FIND_COURSE"); });
  it("expands synonyms", () => { expect(expandSynonyms("video editor").length).toBeGreaterThan(0); });
});
