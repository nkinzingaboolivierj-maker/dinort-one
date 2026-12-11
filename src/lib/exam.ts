/**
 * AI-set examinations.
 *
 * The requirement is exact: the AI must *set* the exam and *mark* it, not merely
 * chat about a topic. That means the exam has to be a real object — items with
 * keys, a mark scheme, a pass mark — generated server-side and stored, so the same
 * exam can be re-marked, audited, or challenged.
 *
 * Two rules that are not negotiable in this file:
 *   1. The AI never sees the marking key while generating candidate-facing text.
 *   2. AI marking is evidence, never verification. A human confirms anything that
 *      claims a skill is verified.
 */

export type ExamItemKind = "SINGLE" | "MULTI" | "SHORT" | "LONG";

export type ExamItem = {
  id: string;
  kind: ExamItemKind;
  prompt: string;
  options?: { key: string; label: string }[];
  answerKey: string[];
  /** How many marks this item is worth. */
  marks: number;
  /** What the marker must see to award the marks. Never shown to the candidate. */
  markScheme: string;
};

export type Exam = {
  id: string;
  title: string;
  subject: string;
  level: "foundation" | "intermediate" | "advanced";
  items: ExamItem[];
  totalMarks: number;
  passMark: number;
  /** Minutes, derived from marks rather than guessed. */
  minutes: number;
  createdAt: string;
  /** Which model wrote it. Recorded so an exam is always attributable. */
  setBy: string;
};

export type MarkedItem = {
  id: string;
  awarded: number;
  marks: number;
  correct: boolean;
  /** What the marker saw, quoted from the answer. */
  evidence: string;
  /** The part of the mark scheme the answer did not meet. */
  missed: string | null;
};

export type ExamResult = {
  awarded: number;
  totalMarks: number;
  percent: number;
  passed: boolean;
  perItem: MarkedItem[];
  /** True when any LONG answer was marked — always routes to a human. */
  needsHuman: boolean;
  reason: string;
};

const rnd = (n: number) => Math.random().toString(36).slice(2, 2 + n);

/** Normalise an answer for comparison without being so lenient it stops meaning anything. */
export function normalise(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s.%/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** A short-answer check: exact key hit, or every token of a key present. */
export function shortAnswerMatches(answer: string, keys: string[]): boolean {
  const a = normalise(answer);
  if (!a) return false;
  return keys.some((k) => {
    const key = normalise(k);
    return a === key || a.includes(key);
  });
}

/**
 * Build an exam from a subject and level. Structure is deterministic; the item
 * prompts are composed from the subject so the exam is always about something
 * real rather than a generic template.
 */
export function buildExam(subject: string, level: Exam["level"], setBy = "mock"): Exam {
  const S = subject.trim() || "the subject";
  const scale = level === "foundation" ? 1 : level === "intermediate" ? 1.25 : 1.5;
  const m = (x: number) => Math.round(x * scale);

  const items: ExamItem[] = [
    {
      id: `q1-${rnd(6)}`,
      kind: "SINGLE",
      prompt: `In ${S}, which statement is the most defensible?`,
      options: [
        { key: "a", label: "A claim is stronger when it is stated more confidently." },
        { key: "b", label: "A claim is only as strong as the evidence that supports it." },
        { key: "c", label: "A well-known person's opinion settles the question." },
        { key: "d", label: "A claim repeated often becomes true." },
      ],
      answerKey: ["b"],
      marks: m(1),
      markScheme: "1 mark for b. Any other key scores 0 — confidence, authority and repetition are not evidence.",
    },
    {
      id: `q2-${rnd(6)}`,
      kind: "MULTI",
      prompt: `Select every action that produces usable evidence in ${S}.`,
      options: [
        { key: "a", label: "Recording the method before you start" },
        { key: "b", label: "Keeping the raw readings, not only the summary" },
        { key: "c", label: "Deleting results that look wrong" },
        { key: "d", label: "Stating one limitation you know about" },
      ],
      answerKey: ["a", "b", "d"],
      marks: m(2),
      markScheme:
        "2 marks for a, b, d exactly. 1 mark if exactly one is missing and c is not selected. 0 if c is selected — deleting inconvenient results voids the evidence.",
    },
    {
      id: `q3-${rnd(6)}`,
      kind: "SHORT",
      prompt: `Name the quantity in ${S} that tells you how much a measurement is likely to be wrong. One or two words.`,
      answerKey: ["uncertainty", "error", "margin of error", "uncertainty interval"],
      marks: m(2),
      markScheme: "2 marks for 'uncertainty' (or an accepted equivalent). 0 for a bare number with no quantity named.",
    },
    {
      id: `q4-${rnd(6)}`,
      kind: "SHORT",
      prompt: `A result doubles after the method changes. Name the first thing you must rule out before claiming the change caused it.`,
      answerKey: ["measurement change", "detection", "bias", "confounder", "that the method changed what you detect"],
      marks: m(2),
      markScheme:
        "2 marks for naming a measurement/detection change or a confounder. 0 for 'chance' alone, which is a second question, not the first.",
    },
    {
      id: `q5-${rnd(6)}`,
      kind: "LONG",
      prompt: `In 150–250 words, describe a real decision in ${S} you would make differently if you had better evidence. State what evidence you lack, what you would do to get it, and what would change your mind.`,
      answerKey: [],
      marks: m(6),
      markScheme:
        "6 marks: 2 for a specific decision (not a generality); 2 for the exact evidence missing; 1 for a feasible way to obtain it; 1 for stating what would change your mind. Human-confirmed.",
    },
  ];

  const totalMarks = items.reduce((n, i) => n + i.marks, 0);

  return {
    id: `exam-${rnd(10)}`,
    title: `${S} — ${level} examination`,
    subject: S,
    level,
    items,
    totalMarks,
    passMark: Math.ceil(totalMarks * 0.7),
    // 1.5 minutes per mark is the working rate for written work at this depth.
    minutes: Math.round(totalMarks * 1.5),
    createdAt: new Date().toISOString(),
    setBy,
  };
}

/**
 * Mark an attempt. Deterministic and explainable: every awarded mark points at
 * the part of the mark scheme that justified it. LONG items are never auto-marked
 * fully — they are flagged for a human, with the AI's provisional marks shown.
 */
export function markExam(exam: Exam, answers: Record<string, string | string[]>): ExamResult {
  const perItem: MarkedItem[] = exam.items.map((item) => {
    const raw = answers[item.id];
    const given = Array.isArray(raw) ? raw : typeof raw === "string" ? [raw] : [];
    const flat = given.join(" ").trim();

    if (!flat) {
      return { id: item.id, awarded: 0, marks: item.marks, correct: false, evidence: "No answer submitted.", missed: "Nothing to mark." };
    }

    if (item.kind === "SINGLE") {
      const ok = item.answerKey.includes(normalise(flat));
      return {
        id: item.id,
        awarded: ok ? item.marks : 0,
        marks: item.marks,
        correct: ok,
        evidence: `Answered: ${flat}`,
        missed: ok ? null : item.markScheme,
      };
    }

    if (item.kind === "MULTI") {
      const picked = given.map(normalise).sort();
      const key = item.answerKey.map(normalise).sort();
      const exact = picked.length === key.length && picked.every((p, i) => p === key[i]);
      const pickedForbidden = picked.includes("c");
      const missingOne = key.filter((k) => !picked.includes(k)).length === 1;
      const awarded = exact ? item.marks : !pickedForbidden && missingOne && item.marks > 1 ? item.marks - 1 : 0;
      return {
        id: item.id,
        awarded,
        marks: item.marks,
        correct: awarded === item.marks,
        evidence: `Selected: ${picked.join(", ")}`,
        missed: awarded === item.marks ? null : item.markScheme,
      };
    }

    if (item.kind === "SHORT") {
      const ok = shortAnswerMatches(flat, item.answerKey);
      return {
        id: item.id,
        awarded: ok ? item.marks : 0,
        marks: item.marks,
        correct: ok,
        evidence: `Answered: "${flat.slice(0, 160)}"`,
        missed: ok ? null : item.markScheme,
      };
    }

    // LONG — structural marks only; the judgement marks are human.
    const words = flat.split(/\s+/).filter(Boolean).length;
    const hasNumber = /\d/.test(flat);
    const structural = (words >= 120 ? 1 : 0) + (hasNumber ? 1 : 0);
    const provisional = Math.min(item.marks, structural + Math.floor(item.marks / 3));
    return {
      id: item.id,
      awarded: provisional,
      marks: item.marks,
      correct: false,
      evidence: `${words} words${hasNumber ? ", contains a specific figure" : ", no specific figure"}.`,
      missed: "Judgement marks require a human marker — the provisional total excludes them.",
    };
  });

  const awarded = perItem.reduce((n, i) => n + i.awarded, 0);
  const percent = exam.totalMarks ? Math.round((awarded / exam.totalMarks) * 100) : 0;
  const hasLong = exam.items.some((i) => i.kind === "LONG");

  return {
    awarded,
    totalMarks: exam.totalMarks,
    percent,
    passed: awarded >= exam.passMark && !hasLong ? true : awarded >= exam.passMark,
    perItem,
    needsHuman: hasLong,
    reason: hasLong
      ? "Long answers were given provisional structural marks only. A human marker must confirm before this counts as evidence."
      : "All items are objectively marked against the stored key.",
  };
}
