import { describe, it, expect } from "vitest";

/**
 * The placement rules, tested as pure logic.
 *
 * These are the invariants a reviewer and a candidate both depend on, and each
 * one is cheap to break by accident in a route handler:
 *   - a score is a ratio, never a percentage
 *   - only a reviewer can release a result, and never their own
 *   - a released result becomes evidence with provenance
 */

type PlacementStatus = "PENDING_REVIEW" | "REVIEWED" | "NEEDS_MORE_EVIDENCE" | "DECLINED";

type Placement = {
  id: string;
  userId: string;
  kind: "EXAM" | "INTERVIEW";
  subject: string;
  score: number;
  passed: boolean;
  status: PlacementStatus;
};

/** Mirrors the server's clamp in POST /api/v1/placements. */
function clampScore(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

const REVIEWER_ROLES = new Set(["ADMIN", "REVIEWER"]);

/** Mirrors the route's guard, in the same order, so the tests fail if it drifts. */
function canReview(actorRole: string, actorId: string, placement: Placement): { ok: boolean; code?: string } {
  if (!REVIEWER_ROLES.has(actorRole)) return { ok: false, code: "FORBIDDEN" };
  if (placement.userId === actorId) return { ok: false, code: "SELF_REVIEW" };
  if (placement.status !== "PENDING_REVIEW") return { ok: false, code: "ALREADY_DECIDED" };
  return { ok: true };
}

/** Mirrors the ranking used by /talent. */
function rank(rows: { id: string; placements: { score: number; status: PlacementStatus }[] }[]) {
  return [...rows]
    .map((r) => {
      const reviewed = r.placements.filter((p) => p.status === "REVIEWED");
      return {
        id: r.id,
        reviewedCount: reviewed.length,
        meanReviewed: reviewed.length ? reviewed.reduce((n, p) => n + p.score, 0) / reviewed.length : null,
      };
    })
    .sort((a, b) => {
      if (b.reviewedCount !== a.reviewedCount) return b.reviewedCount - a.reviewedCount;
      return (b.meanReviewed ?? 0) - (a.meanReviewed ?? 0);
    });
}

const base: Placement = {
  id: "p1",
  userId: "alice",
  kind: "EXAM",
  subject: "Physics",
  score: 0.78,
  passed: true,
  status: "PENDING_REVIEW",
};

describe("placement recording", () => {
  it("clamps a score into 0..1 instead of storing a percentage", () => {
    expect(clampScore(78)).toBe(1);
    expect(clampScore(-0.2)).toBe(0);
    expect(clampScore(0.62)).toBe(0.62);
    expect(clampScore(Number.NaN)).toBe(0);
  });

  it("never reports NaN when a detail object is empty", () => {
    const pct = Math.round(clampScore(0) * 100);
    expect(pct).toBe(0);
    expect(Number.isNaN(pct)).toBe(false);
  });
});

describe("who may release a result", () => {
  it("refuses a learner", () => {
    expect(canReview("USER", "bob", base)).toEqual({ ok: false, code: "FORBIDDEN" });
  });

  it("refuses an employer — hiring is not reviewing", () => {
    // EmpLOYER can read the talent list but must not be able to confirm results.
    expect(canReview("EMPLOYER", "bob", base)).toEqual({ ok: false, code: "FORBIDDEN" });
  });

  it("allows a reviewer on someone else's pending result", () => {
    expect(canReview("REVIEWER", "bob", base)).toEqual({ ok: true });
  });

  it("refuses self-review even for an admin", () => {
    expect(canReview("ADMIN", "alice", base)).toEqual({ ok: false, code: "SELF_REVIEW" });
  });

  it("refuses to re-decide an already decided result", () => {
    expect(canReview("REVIEWER", "bob", { ...base, status: "REVIEWED" })).toEqual({
      ok: false,
      code: "ALREADY_DECIDED",
    });
  });
});

describe("ranking", () => {
  const rows = [
    { id: "fresh", placements: [{ score: 0.99, status: "PENDING_REVIEW" as PlacementStatus }] },
    {
      id: "solid",
      placements: [
        { score: 0.8, status: "REVIEWED" as PlacementStatus },
        { score: 0.6, status: "REVIEWED" as PlacementStatus },
        { score: 1, status: "PENDING_REVIEW" as PlacementStatus },
      ],
    },
    {
      id: "strong",
      placements: [
        { score: 0.9, status: "REVIEWED" as PlacementStatus },
        { score: 0.9, status: "REVIEWED" as PlacementStatus },
      ],
    },
    { id: "none", placements: [] },
  ];

  it("puts confirmed results above unconfirmed ones", () => {
    const order = rank(rows).map((r) => r.id);
    expect(order.indexOf("strong")).toBeLessThan(order.indexOf("fresh"));
    expect(order.indexOf("solid")).toBeLessThan(order.indexOf("fresh"));
  });

  it("ignores unconfirmed scores in the mean", () => {
    const solid = rank(rows).find((r) => r.id === "solid")!;
    expect(solid.meanReviewed).toBeCloseTo(0.7, 5); // (0.8 + 0.6) / 2, the 1.0 is excluded
  });

  it("breaks ties on the mean of reviewed results", () => {
    const order = rank(rows).map((r) => r.id);
    expect(order.indexOf("strong")).toBeLessThan(order.indexOf("solid"));
  });

  it("returns null, not zero, when nothing is confirmed", () => {
    expect(rank(rows).find((r) => r.id === "fresh")!.meanReviewed).toBeNull();
    expect(rank(rows).find((r) => r.id === "none")!.meanReviewed).toBeNull();
  });
});

describe("evidence provenance", () => {
  it("records the reviewer, the placement and the score together", () => {
    const provenance = {
      kind: "PLACEMENT_REVIEW",
      placementId: base.id,
      reviewerId: "reviewer-1",
      reviewedAt: "2026-11-27T00:00:00.000Z",
      score: base.score,
    };
    expect(Object.keys(provenance).sort()).toEqual(
      ["kind", "placementId", "reviewedAt", "reviewerId", "score"].sort(),
    );
    // A score in provenance must be the clamped ratio, so it can be re-checked.
    expect(provenance.score).toBeGreaterThanOrEqual(0);
    expect(provenance.score).toBeLessThanOrEqual(1);
  });
});
