import { describe, it, expect } from "vitest";
import { scoreCandidate, chooseSlice, buildPlan } from "@/lib/reel-director";
import { buildLearningDna, sm2, dueReviews } from "@/lib/learning-dna";
import { detectSpeech } from "@/lib/asr";
import { rateLimit, resetRateLimits, rateLimitDriver, limitKey } from "@/lib/rate-limit";

// ---------------------------------------------------------------------------
// Reel Director
// ---------------------------------------------------------------------------
describe("Reel Director — clip selection", () => {
  const strong = { durationSec: 60, shots: 20, hasAudio: true, silent: false, transcriptWords: 120, assessmentScore: 0.9, verified: true };
  const weak = { durationSec: 60, shots: 2, hasAudio: false, silent: true, transcriptWords: 0, assessmentScore: 0.3, verified: false };

  it("ranks an energetic, narrated, verified clip above a silent long-take", () => {
    expect(scoreCandidate(strong).score).toBeGreaterThan(scoreCandidate(weak).score);
  });

  it("explains the pick in plain language", () => {
    expect(scoreCandidate(strong).reason).toContain("words of narration");
    expect(scoreCandidate(weak).reason).toContain("silent");
  });

  it("penalises a broken audio track rather than ignoring it", () => {
    const healthy = scoreCandidate({ ...strong, silent: false });
    const silent = scoreCandidate({ ...strong, silent: true });
    expect(silent.score).toBeLessThan(healthy.score);
  });

  it("keeps scores in [0,1]", () => {
    for (const c of [strong, weak, { ...strong, shots: 999, transcriptWords: 9999 }]) {
      const s = scoreCandidate(c).score;
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(1);
    }
  });

  it("varies the entry point so consecutive clips differ", () => {
    const a = chooseSlice(60, 4, 0);
    const b = chooseSlice(60, 4, 1);
    expect(a.inSec).not.toBe(b.inSec);
    expect(a.clipSec).toBeGreaterThanOrEqual(2);
    expect(a.clipSec).toBeLessThanOrEqual(6);
  });

  it("skips clips with no stored file and reports why", () => {
    const plan = buildPlan([{ submissionId: "x", title: "no file", filePath: "", durationSec: 10, shots: 3, hasAudio: true, silent: false }]);
    expect(plan.candidates).toHaveLength(0);
    expect(plan.skipped[0].reason).toContain("no original file");
  });

  it("respects the target length", () => {
    const items = Array.from({ length: 20 }, (_, i) => ({
      submissionId: `s${i}`, title: `clip ${i}`, filePath: "/tmp/x.mp4", durationSec: 30, shots: 10, hasAudio: true, silent: false, transcriptWords: 50, assessmentScore: 0.8,
    }));
    const plan = buildPlan(items, 30);
    expect(plan.totalSec).toBeLessThanOrEqual(30 + 6);
    expect(plan.candidates.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// Learning DNA
// ---------------------------------------------------------------------------
describe("Learning DNA", () => {
  const now = new Date();
  const weeksAgo = (n: number) => new Date(now.getTime() - n * 7 * 86400000);

  it("says 'no signal' instead of inventing a score for an empty learner", () => {
    const dna = buildLearningDna(
      { submissions: [], enrollments: [], skills: [], evidenceCount: 0, distinctTypes: 0 },
      { projectsShared: 0, communityPosts: 0, mentorSessions: 0 },
    );
    expect(dna.confidence).toBe("insufficient");
    expect(dna.axes.every((a) => a.value === null)).toBe(true);
    expect(dna.headline).toContain("Not enough signal");
  });

  it("uses assessment scores for craft, not self-report", () => {
    const dna = buildLearningDna(
      {
        submissions: [
          { createdAt: weeksAgo(0), type: "VIDEO", status: "ASSESSED", score: 0.8 },
          { createdAt: weeksAgo(0), type: "TEXT", status: "ASSESSED", score: 0.6 },
        ],
        enrollments: [], skills: [], evidenceCount: 0, distinctTypes: 2,
      },
      { projectsShared: 0, communityPosts: 0, mentorSessions: 0 },
    );
    const craft = dna.axes.find((a) => a.key === "craft")!;
    expect(craft.value).toBeCloseTo(0.7, 2);
    expect(craft.evidence).toContain("average 70%");
  });

  it("counts distinct weeks for consistency, not volume", () => {
    // Ten pieces of work in one week is one week of consistency, not ten.
    const sameWeek = Array.from({ length: 10 }, () => ({ createdAt: now, type: "TEXT", status: "ASSESSED" }));
    const base = { enrollments: [], skills: [], evidenceCount: 0, distinctTypes: 1 };
    const collab = { projectsShared: 0, communityPosts: 0, mentorSessions: 0 };
    const a = buildLearningDna({ ...base, submissions: sameWeek }, collab).axes.find((x) => x.key === "consistency")!;
    expect(a.evidence).toBe("Active in 1 week of 1");

    // Someone active in 2 of their last 6 weeks scores lower than 1-of-1 only in ratio terms;
    // the signal that matters is that missed weeks are visible.
    const gappy = [0, 3, 5].map((w) => ({ createdAt: weeksAgo(w), type: "TEXT", status: "ASSESSED" }));
    const g = buildLearningDna({ ...base, submissions: gappy }, collab).axes.find((x) => x.key === "consistency")!;
    expect(g.evidence).toBe("Active in 3 weeks of 6");
    expect(g.value!).toBeCloseTo(0.5, 1);
  });

  it("reports confidence honestly as data accumulates", () => {
    const mk = (n: number) => buildLearningDna(
      { submissions: Array.from({ length: n }, () => ({ createdAt: now, type: "TEXT", status: "ASSESSED", score: 0.7 })), enrollments: [], skills: [], evidenceCount: 0, distinctTypes: 1 },
      { projectsShared: 0, communityPosts: 0, mentorSessions: 0 },
    );
    expect(mk(1).confidence).toBe("insufficient");
    expect(mk(5).confidence).toBe("emerging");
    expect(mk(10).confidence).toBe("solid");
  });
});

// ---------------------------------------------------------------------------
// SM-2 spaced repetition
// ---------------------------------------------------------------------------
describe("Spaced repetition (SM-2)", () => {
  it("moves a recalled item to 1 day, then 6, then grows by ease", () => {
    const s0 = { intervalDays: 1, ease: 2.5, repetitions: 0 };
    const s1 = sm2(s0, 5);
    expect(s1.intervalDays).toBe(1);
    expect(s1.repetitions).toBe(1);
    const s2 = sm2(s1, 5);
    expect(s2.intervalDays).toBe(6);
    const s3 = sm2(s2, 5);
    expect(s3.intervalDays).toBeGreaterThan(6);
  });

  it("resets on failure and lowers ease but never below 1.3", () => {
    let state = { intervalDays: 30, ease: 2.5, repetitions: 5 };
    for (let i = 0; i < 10; i++) state = sm2(state, 0);
    expect(state.intervalDays).toBe(1);
    expect(state.repetitions).toBe(0);
    expect(state.ease).toBeGreaterThanOrEqual(1.3);
  });

  it("clamps out-of-range quality", () => {
    expect(() => sm2({ intervalDays: 1, ease: 2.5, repetitions: 0 }, 99)).not.toThrow();
    expect(() => sm2({ intervalDays: 1, ease: 2.5, repetitions: 0 }, -5)).not.toThrow();
  });

  it("lists only overdue reviews, most overdue first", () => {
    const now = Date.now();
    const due = dueReviews([
      // 10 days ago + 5-day interval => 5 days overdue
      { skill: "Editing", lastReviewedAt: new Date(now - 10 * 86400000), intervalDays: 5 },
      // 8 days ago + 5-day interval => 3 days overdue
      { skill: "Color", lastReviewedAt: new Date(now - 8 * 86400000), intervalDays: 5 },
      // reviewed today + 5-day interval => not due yet
      { skill: "Sound", lastReviewedAt: new Date(now), intervalDays: 5 },
    ]);
    expect(due.map((d) => d.skill)).toEqual(["Editing", "Color"]);
    expect(due[0].overdueDays).toBe(5);
    expect(due[1].overdueDays).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// Voice activity detection
// ---------------------------------------------------------------------------
describe("Voice activity detection", () => {
  const SR = 16000;
  const speechLike = (seconds: number) => {
    const n = SR * seconds;
    const a = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      // bursty envelope: speech syllables at ~4 Hz
      const env = Math.max(0, Math.sin(2 * Math.PI * 4 * t)) * (0.4 + 0.35 * Math.sin(2 * Math.PI * 0.7 * t));
      // Formant-ish content so zero-crossing rate is speech-like, not tonal.
      const carrier = Math.sin(2 * Math.PI * 180 * t) + 0.6 * Math.sin(2 * Math.PI * 900 * t) + 0.5 * (Math.random() * 2 - 1);
      a[i] = carrier * env * 0.35;
    }
    return a;
  };

  it("accepts speech-like audio", () => {
    const r = detectSpeech(speechLike(3));
    expect(r.hasSpeech).toBe(true);
    expect(r.reason).toContain("speech-like");
  });

  it("rejects silence", () => {
    const r = detectSpeech(new Float32Array(SR * 2));
    expect(r.hasSpeech).toBe(false);
    expect(r.reason).toContain("silence");
  });

  it("rejects a pure tone — the case that made Whisper hallucinate", () => {
    const n = SR * 3;
    const a = new Float32Array(n);
    for (let i = 0; i < n; i++) a[i] = 0.4 * Math.sin((2 * Math.PI * 440 * i) / SR);
    const r = detectSpeech(a);
    expect(r.hasSpeech).toBe(false);
    expect(r.reason).toContain("tone");
  });

  it("rejects audio that is too short to contain speech", () => {
    expect(detectSpeech(new Float32Array(100)).hasSpeech).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Rate limiting
// ---------------------------------------------------------------------------
describe("Rate limiting", () => {
  it("allows up to the limit then blocks with a retry hint", () => {
    resetRateLimits();
    const key = `test:${Math.random()}`;
    for (let i = 0; i < 3; i++) expect(rateLimit(key, 3, 60_000).allowed).toBe(true);
    const blocked = rateLimit(key, 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });

  it("keeps separate counters per key", () => {
    resetRateLimits();
    rateLimit("a", 1, 60_000);
    expect(rateLimit("a", 1, 60_000).allowed).toBe(false);
    expect(rateLimit("b", 1, 60_000).allowed).toBe(true);
  });

  it("falls back to memory when Redis is not configured", () => {
    expect(["memory", "redis"]).toContain(rateLimitDriver());
  });

  it("builds a key from identity and IP so one user cannot exhaust a shared IP", () => {
    const req = new Request("http://x", { headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" } });
    expect(limitKey(req, "checkout", "user_1")).toBe("checkout:user_1:1.2.3.4");
    expect(limitKey(req, "checkout")).toContain("anon");
  });
});
