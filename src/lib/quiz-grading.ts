/**
 * Quiz grading, kept pure so it can be tested without a database.
 *
 * Two rules shape it:
 *  - Multiple-choice is all-or-nothing: partial credit rewards guessing.
 *  - Short answers are matched against accepted phrasings after normalising,
 *    because the questions are written the way a teacher asks them ("name one
 *    reason") rather than the way a form validates them.
 */
export type GradedQuestion = {
  id: string;
  kind: string;
  options: { key: string; correct?: boolean }[] | null;
  answerKey: string[] | null;
  explanation: string | null;
};

export type Graded = {
  correct: boolean;
  expected: string[];
  explanation: string;
};

export function normaliseAnswer(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function gradeQuestion(q: GradedQuestion, given: string[]): Graded {
  const options = q.options ?? [];
  const key = q.answerKey ?? [];

  let correct = false;
  if (q.kind === "SHORT") {
    const said = normaliseAnswer(given.join(" "));
    correct = said.length > 0 && key.some((k) => said.includes(normaliseAnswer(k)));
  } else {
    const expected = options.filter((o) => o.correct).map((o) => o.key).sort();
    const chosen = [...given].sort();
    correct =
      expected.length > 0 &&
      expected.length === chosen.length &&
      expected.every((k, i) => k === chosen[i]);
  }

  return {
    correct,
    expected: q.kind === "SHORT" ? key.slice(0, 2) : options.filter((o) => o.correct).map((o) => o.key),
    explanation: q.explanation ?? "",
  };
}

export function gradeQuiz(
  questions: GradedQuestion[],
  answers: Record<string, string[]>,
  passMark: number,
): { score: number; passed: boolean; correctCount: number; perQuestion: Record<string, Graded> } {
  const perQuestion: Record<string, Graded> = {};
  let correctCount = 0;

  for (const q of questions) {
    const g = gradeQuestion(q, answers[q.id] ?? []);
    perQuestion[q.id] = g;
    if (g.correct) correctCount++;
  }

  const score = questions.length ? Math.round((correctCount / questions.length) * 100) : 0;
  return { score, passed: score >= passMark, correctCount, perQuestion };
}
