/**
 * Interview scoring primitives.
 *
 * An interview is only worth running if the output is comparable between
 * candidates and defensible to the person rejected. That means: fixed questions,
 * one rubric, STAR coverage measured rather than felt, and a human making the
 * final call — always.
 *
 * Nothing in this file decides an outcome. It measures an answer.
 */

export type StarSlot = "situation" | "task" | "action" | "result";

export type StarReport = {
  present: StarSlot[];
  missing: StarSlot[];
  /** 0–1, weight 1 for each of the four slots. */
  coverage: number;
  /** Words that are usually a tell for the missing slot, used to ask a better follow-up. */
  probe: string | null;
};

const MARKERS: Record<StarSlot, RegExp[]> = {
  situation: [/\b(when|while|during|at (the|my)|last (year|month|week)|in \d{4}|at the time|we were|context)\b/i],
  task: [/\b(my (job|role|task|responsibility)|i was (responsible|asked|tasked|supposed)|needed to|had to|goal was)\b/i],
  action: [/\b(i (did|built|wrote|led|asked|decided|tested|changed|managed|created|spoke|trained)|so i|then i|first i)\b/i],
  result: [/\b(result|outcome|ended up|in the end|as a result|we (shipped|delivered|cut|raised|closed)|%|\d+ (people|users|hours|days|months)|saved|reduced|increased)\b/i],
};

const PROBES: Record<StarSlot, string> = {
  situation: "Set the scene — where and when was this, and what was happening?",
  task: "What were *you* specifically responsible for, as distinct from the team?",
  action: "What did you personally do, step by step?",
  result: "What actually happened in the end — a number if you have one?",
};

/**
 * Measure STAR coverage on one answer.
 *
 * Deliberately lexical and conservative: it looks for explicit markers rather
 * than inferring a story. A false "missing" costs one follow-up question; a false
 * "present" costs a bad score that nobody can defend.
 */
export function analyseStar(answer: string): StarReport {
  const text = answer.trim();
  const present: StarSlot[] = [];
  const missing: StarSlot[] = [];

  for (const slot of ["situation", "task", "action", "result"] as StarSlot[]) {
    const hit = MARKERS[slot].some((re) => re.test(text));
    (hit ? present : missing).push(slot);
  }

  const coverage = present.length / 4;
  return { present, missing, coverage, probe: missing.length ? PROBES[missing[0]] : null };
}

export type InterviewTurn = { question: string; answer: string };

export type InterviewSummary = {
  turns: number;
  answered: number;
  /** Per-turn STAR coverage, in order. */
  coverage: number[];
  /** Mean coverage across answered turns. */
  meanCoverage: number;
  /** Turns where the answer gave no measurable result — the most common real gap. */
  turnsMissingResult: number;
  /** What the interviewer should probe next, or null when the interview is complete. */
  nextProbe: string | null;
  /** True when the transcript is complete enough for a human to decide. */
  readyForHuman: boolean;
};

/**
 * Summarise a transcript. `targetTurns` is the number of questions the interview
 * is designed to ask — completeness is relative to the design, not a vibe.
 */
export function summariseInterview(turns: InterviewTurn[], targetTurns = 6): InterviewSummary {
  const answeredTurns = turns.filter((t) => t.answer.trim().length > 0);
  const reports = answeredTurns.map((t) => analyseStar(t.answer));
  const coverage = reports.map((r) => r.coverage);
  const meanCoverage = coverage.length ? coverage.reduce((a, b) => a + b, 0) / coverage.length : 0;
  const turnsMissingResult = reports.filter((r) => r.missing.includes("result")).length;

  // Prefer the most common gap, not merely the first one, so the next question
  // targets the pattern rather than the last answer.
  const gapCounts = new Map<StarSlot, number>();
  for (const r of reports) for (const m of r.missing) gapCounts.set(m, (gapCounts.get(m) ?? 0) + 1);
  const topGap = [...gapCounts.entries()].sort((a, b) => b[1] - a[1])[0];

  return {
    turns: turns.length,
    answered: answeredTurns.length,
    coverage,
    meanCoverage: Number(meanCoverage.toFixed(3)),
    turnsMissingResult,
    nextProbe: answeredTurns.length < targetTurns ? (topGap ? PROBES[topGap[0]] : null) : null,
    readyForHuman: answeredTurns.length >= Math.min(4, targetTurns) && meanCoverage >= 0.5,
  };
}

/** The fixed question set. Fixed on purpose: comparability is the whole point. */
export const INTERVIEW_QUESTIONS = [
  "Tell me about a specific time you did this kind of work. What was the situation?",
  "What were you personally responsible for, as distinct from the team?",
  "What did you actually do, step by step?",
  "What was the result — with a number if you have one?",
  "Tell me about something that went wrong, and what you changed afterwards.",
  "What would you do differently if you ran that again?",
] as const;
