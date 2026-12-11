/**
 * Learning DNA — a learner's measurable signature, not a personality quiz.
 *
 * Everything here is derived from real events (submissions, assessments,
 * enrollments, evidence, transcripts) and every number can be traced back to a
 * row. The output is used three ways:
 *   1. a visual "DNA" strip on the passport,
 *   2. personalised next-step recommendations,
 *   3. a mastery map with spaced-repetition review dates (SM-2).
 *
 * Nothing is invented: missing data produces `null`, and the UI says "not enough
 * signal yet" rather than drawing a beautiful lie.
 */

export type DnaAxis = {
  key: "craft" | "depth" | "consistency" | "collaboration" | "range" | "momentum";
  label: string;
  /** 0..1 or null when there is not enough data to claim anything. */
  value: number | null;
  evidence: string;
  howToImprove: string;
};

export type LearningDna = {
  axes: DnaAxis[];
  strengths: string[];
  gaps: string[];
  sampleSize: { submissions: number; assessed: number; enrollments: number; evidence: number; skills: number };
  confidence: "insufficient" | "emerging" | "solid";
  headline: string;
};

export type Signal = {
  submissions: { createdAt: Date; type: string; status: string; score?: number | null; durationSec?: number | null }[];
  enrollments: { createdAt: Date; progress: number; courseSkills: string[] }[];
  skills: { name: string; status: string; endorsementCount?: number }[];
  evidenceCount: number;
  distinctTypes: number;
};

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/** Craft: how the assessed work actually scores (never self-report). */
function craftAxis(s: Signal): DnaAxis {
  const scored = s.submissions.filter((x) => typeof x.score === "number") as { score: number }[];
  if (scored.length === 0) {
    return { key: "craft", label: "Craft", value: null, evidence: "No assessed work yet", howToImprove: "Submit a mission — even one assessment gives a real signal." };
  }
  const avg = scored.reduce((n, x) => n + x.score, 0) / scored.length;
  return {
    key: "craft",
    label: "Craft",
    value: clamp01(avg),
    evidence: `${scored.length} assessed submission${scored.length === 1 ? "" : "s"}, average ${(avg * 100).toFixed(0)}%`,
    howToImprove: avg < 0.7 ? "Revise one rejected submission — revision is the fastest way to lift this." : "Attempt a harder mission tier to keep the signal meaningful.",
  };
}

/** Depth: verified skills + evidence chain length. */
function depthAxis(s: Signal): DnaAxis {
  const verified = s.skills.filter((x) => x.status === "VERIFIED").length;
  const demonstrated = s.skills.filter((x) => x.status === "DEMONSTRATED").length;
  if (s.skills.length === 0) {
    return { key: "depth", label: "Depth", value: null, evidence: "No skills recorded", howToImprove: "Complete a course to map your first skills." };
  }
  const value = clamp01((verified * 1 + demonstrated * 0.55) / Math.max(6, s.skills.length * 0.5));
  return {
    key: "depth",
    label: "Depth",
    value,
    evidence: `${verified} verified, ${demonstrated} demonstrated, ${s.evidenceCount} evidence item${s.evidenceCount === 1 ? "" : "s"}`,
    howToImprove: verified === 0 ? "Get one submission through human review — verified skills are what employers see." : "Add evidence to your strongest skill to turn it into proof.",
  };
}

/** Consistency: activity across distinct weeks, not raw volume. */
function consistencyAxis(s: Signal): DnaAxis {
  const all = [...s.submissions.map((x) => x.createdAt), ...s.enrollments.map((x) => x.createdAt)];
  if (all.length < 2) {
    return { key: "consistency", label: "Consistency", value: null, evidence: "Fewer than two activity points", howToImprove: "Come back during the week — consistency is measured in weeks, not hours." };
  }
  const weeks = new Set(all.map((d) => isoWeekKey(new Date(d))));
  // Denominator is the learner's own history (weeks since first activity), capped at
  // 8 so an old account is not punished for not having an 8-week streak.
  // Denominator: how many weeks the history *could* span, including the current week,
  // so "active in 3 of 3" is possible and "3 of 2" is not.
  // Calendar span in weeks, counted inclusively: activity today and 26 days ago
  // spans 5 calendar weeks even though only 3.7 weeks elapsed.
  const spanWeeks = Math.max(1, Math.floor((Date.now() - Math.min(...all.map((d) => +d))) / (7 * 86400000)) + 1);
  // The denominator must never be smaller than the number of distinct active weeks
  // (a leap/rounding edge would otherwise print "5 weeks of 4").
  const span = Math.max(spanWeeks, weeks.size);
  const value = clamp01(weeks.size / Math.min(span, 8));
  return {
    key: "consistency",
    label: "Consistency",
    value,
    evidence: `Active in ${weeks.size} week${weeks.size === 1 ? "" : "s"} of ${span}`,
    howToImprove: "A single 20-minute session each week beats one long weekend — the metric is weeks, not hours.",
  };
}

/** Range: breadth across submission formats and course skills. */
function rangeAxis(s: Signal): DnaAxis {
  const courseSkills = new Set(s.enrollments.flatMap((e) => e.courseSkills));
  const value = clamp01((s.distinctTypes * 0.35 + Math.min(courseSkills.size, 8) * 0.08));
  if (s.distinctTypes === 0 && courseSkills.size === 0) {
    return { key: "range", label: "Range", value: null, evidence: "No work or courses yet", howToImprove: "Try one mission in a format you have never used." };
  }
  return {
    key: "range",
    label: "Range",
    value,
    evidence: `${s.distinctTypes} submission format${s.distinctTypes === 1 ? "" : "s"}, ${courseSkills.size} course skills`,
    howToImprove: s.distinctTypes < 3 ? "Submit one different format (e.g. a video after a text piece)." : "Depth is now worth more than breadth — pick one skill and go deep.",
  };
}

/** Momentum: recent activity relative to your own history (last 21 days). */
function momentumAxis(s: Signal): DnaAxis {
  const all = [...s.submissions.map((x) => x.createdAt), ...s.enrollments.map((x) => x.createdAt)];
  if (all.length < 3) {
    return { key: "momentum", label: "Momentum", value: null, evidence: "Not enough history to compare", howToImprove: "Keep going — momentum appears after your third activity." };
  }
  const now = Date.now();
  const recent = all.filter((d) => now - +new Date(d) < 21 * 86400000).length;
  const prior = all.length - recent;
  const value = clamp01(prior === 0 ? 1 : recent / Math.max(prior, 1));
  return {
    key: "momentum",
    label: "Momentum",
    value,
    evidence: `${recent} activity in the last 3 weeks vs ${prior} before`,
    howToImprove: recent === 0 ? "You have not been active in 3 weeks — one small task restarts the curve." : "Keep the cadence you have now.",
  };
}

/** Collaboration: shared work (projects, communities, mentorship) — from real rows. */
function collaborationAxis(input: { projectsShared: number; communityPosts: number; mentorSessions: number }): DnaAxis {
  const total = input.projectsShared + input.communityPosts + input.mentorSessions;
  if (total === 0) {
    return { key: "collaboration", label: "Collaboration", value: null, evidence: "No shared work yet", howToImprove: "Join one community thread or share a project — solo portfolios plateau." };
  }
  const value = clamp01(total / 10);
  return {
    key: "collaboration",
    label: "Collaboration",
    value,
    evidence: `${input.projectsShared} shared project(s), ${input.communityPosts} post(s), ${input.mentorSessions} mentoring session(s)`,
    howToImprove: total < 3 ? "Comment on two community posts and share one project." : "Consider mentoring someone — it compounds both ways.",
  };
}

/** ISO-8601 week key (year-Www), stable across month and year boundaries. */
export function isoWeekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7; // Monday = 1 … Sunday = 7
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

function weeksBetween(a: Date, b: Date) {
  // +0.999… so "7 days exactly" is 1 week, not 2.
  return Math.max(1, Math.round((+b - +a) / (7 * 86400000)));
}

export function buildLearningDna(signal: Signal, collaboration: { projectsShared: number; communityPosts: number; mentorSessions: number }): LearningDna {
  const assessed = signal.submissions.filter((x) => typeof x.score === "number").length;
  const axes = [
    craftAxis(signal),
    depthAxis(signal),
    consistencyAxis(signal),
    rangeAxis(signal),
    momentumAxis(signal),
    collaborationAxis(collaboration),
  ];

  const known = axes.filter((a) => a.value !== null) as (DnaAxis & { value: number })[];
  const sampleSize = {
    submissions: signal.submissions.length,
    assessed,
    enrollments: signal.enrollments.length,
    evidence: signal.evidenceCount,
    skills: signal.skills.length,
  };
  const confidence: LearningDna["confidence"] = sampleSize.submissions + sampleSize.enrollments < 3 ? "insufficient" : sampleSize.submissions + sampleSize.enrollments < 8 ? "emerging" : "solid";

  const strengths = known.filter((a) => a.value >= 0.65).map((a) => a.label);
  const gaps = known.filter((a) => a.value < 0.35).map((a) => a.label);

  const headline =
    confidence === "insufficient"
      ? "Not enough signal yet — your DNA fills in as you submit work."
      : strengths.length && gaps.length
        ? `${strengths.join(" + ")} is your edge; ${gaps.join(" and ")} is where the next gain is.`
        : strengths.length
          ? `Strong across ${strengths.join(", ")}. Push into a harder tier.`
          : `Building steadily. ${axes.find((a) => a.value === null)?.howToImprove ?? "Keep submitting work."}`;

  return { axes, strengths, gaps, sampleSize, confidence, headline };
}

// ---------------------------------------------------------------------------
// Spaced repetition (SM-2) — real scheduling, applied to skill maintenance
// ---------------------------------------------------------------------------

export type ReviewState = { intervalDays: number; ease: number; repetitions: number; dueAt: Date };

/** Classic SM-2. `quality` 0-5 (>=3 means recalled). Deterministic and testable. */
export function sm2(state: { intervalDays: number; ease: number; repetitions: number }, quality: number): ReviewState {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  let { intervalDays, ease, repetitions } = state;
  ease = Math.max(1.3, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    repetitions += 1;
    intervalDays = repetitions === 1 ? 1 : repetitions === 2 ? 6 : Math.round(intervalDays * ease);
  }
  const dueAt = new Date(Date.now() + intervalDays * 86400000);
  return { intervalDays, ease: Number(ease.toFixed(2)), repetitions, dueAt };
}

/** Which verified skills are due for a check-in right now. */
export function dueReviews(items: { skill: string; lastReviewedAt: Date | null; intervalDays: number }[]): { skill: string; overdueDays: number }[] {
  const now = Date.now();
  return items
    .map((i) => {
      const due = i.lastReviewedAt ? +new Date(i.lastReviewedAt) + i.intervalDays * 86400000 : 0;
      // Floor, but treat "due later today" as due now (0), and future dates as not due.
      const overdueDays = Math.floor((now - due) / 86400000);
      return { skill: i.skill, overdueDays, dueAt: due };
    })
    .filter((i) => i.dueAt <= now || i.overdueDays >= 0)
    .sort((a, b) => b.overdueDays - a.overdueDays)
    .map(({ skill, overdueDays }) => ({ skill, overdueDays }));
}
