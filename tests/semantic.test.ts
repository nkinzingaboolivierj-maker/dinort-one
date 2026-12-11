import { describe, it, expect } from "vitest";
import { cosine, hashEmbed, entityText, DIM_HASHED } from "@/lib/embeddings";
import { hybridScore } from "@/lib/semantic-index";

describe("embeddings — deterministic fallback", () => {
  it("produces a unit-length vector of the expected dimension", () => {
    const v = hashEmbed("remote documentary editor");
    expect(v).toHaveLength(DIM_HASHED);
    const norm = Math.sqrt(v.reduce((n, x) => n + x * x, 0));
    expect(norm).toBeCloseTo(1, 3);
  });

  it("is deterministic", () => {
    expect(hashEmbed("video editing")).toEqual(hashEmbed("video editing"));
  });

  it("ranks related text above unrelated text", () => {
    const query = hashEmbed("documentary editing work");
    const close = hashEmbed("video editor documentary editing");
    const far = hashEmbed("accounting ledger cash flow");
    expect(cosine(query, close)).toBeGreaterThan(cosine(query, far));
  });

  it("handles empty and punctuation-only input", () => {
    expect(hashEmbed("").every((x) => x === 0)).toBe(true);
    expect(hashEmbed("!!! ???").every((x) => x === 0)).toBe(true);
  });

  it("cosine returns 0 for zero vectors instead of NaN", () => {
    expect(cosine([0, 0, 0], [1, 2, 3])).toBe(0);
    expect(Number.isNaN(cosine([], []))).toBe(false);
  });
});

describe("embeddings — entity text", () => {
  it("builds searchable text for opportunities including skills", () => {
    const text = entityText("OPPORTUNITY", { title: "Video Editor", description: "Remote doc work", type: "JOB", workMode: "REMOTE", location: "Global", skills: [{ skill: { name: "Video Editing" } }] });
    expect(text).toContain("Video Editor");
    expect(text).toContain("Video Editing");
    expect(text).toContain("REMOTE");
  });

  it("never throws on missing fields", () => {
    expect(() => entityText("COURSE", { title: "X" })).not.toThrow();
  });
});

describe("hybrid ranking", () => {
  it("weights semantic and keyword explicitly", () => {
    const a = hybridScore({ semantic: 1, keyword: 1 });
    const b = hybridScore({ semantic: 0, keyword: 0 });
    expect(a.score).toBeGreaterThan(b.score);
    expect(a.score).toBeCloseTo(1, 2);
  });

  it("adds a bounded verified boost", () => {
    const plain = hybridScore({ semantic: 0.6, keyword: 0.6 });
    const verified = hybridScore({ semantic: 0.6, keyword: 0.6, verified: true });
    expect(verified.score).toBeGreaterThan(plain.score);
    expect(verified.boost).toBeLessThanOrEqual(0.1);
  });

  it("never lets sponsored status raise the score", () => {
    const organic = hybridScore({ semantic: 0.5, keyword: 0.5 });
    const sponsored = hybridScore({ semantic: 0.5, keyword: 0.5, sponsored: true });
    expect(sponsored.score).toBe(organic.score);
  });

  it("caps at 1", () => {
    expect(hybridScore({ semantic: 1, keyword: 1, verified: true, verifiedOrg: true }).score).toBeLessThanOrEqual(1);
  });
});
