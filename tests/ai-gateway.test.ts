import { describe, it, expect } from "vitest";
import { routeAgent } from "@/lib/ai-gateway";
describe("ai gateway routing", () => {
  it("routes learning", () => { expect(routeAgent("I want to learn Blender")).toBe("learning"); });
  it("routes career", () => { expect(routeAgent("Find me work remotely")).toBe("career"); });
  it("routes assessment", () => { expect(routeAgent("Assess this video")).toBe("assessment"); });
});
