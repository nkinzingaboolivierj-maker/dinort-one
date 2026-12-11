"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, RotateCcw, ListChecks, ArrowRight } from "lucide-react";
import { useI18n } from "@/components/i18n/LanguageProvider";

type Option = { key: string; label: string; why?: string };
type Question = {
  id: string;
  prompt: string;
  kind: "SINGLE" | "MULTI" | "SHORT";
  options: Option[];
  explanation: string;
};

/**
 * A quiz the learner can actually re-take, with per-question explanations
 * shown *after* submission — never before, because a visible answer key turns
 * a quiz into a reading exercise.
 */
export function QuizBlock({
  quizId,
  lessonId,
  title,
  passMark,
  questions,
}: {
  quizId: string;
  lessonId: string;
  title: string;
  passMark: number;
  questions: Question[];
}) {
  const { t } = useI18n();
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
    perQuestion: Record<string, { correct: boolean; expected: string[]; explanation: string; optionsWhy?: Record<string, string> }>;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const answeredCount = questions.filter((q) => (answers[q.id] ?? []).length > 0).length;
  const allAnswered = answeredCount === questions.length;

  function pick(q: Question, key: string) {
    if (result) return;
    setAnswers((cur) => {
      if (q.kind === "MULTI") {
        const list = cur[q.id] ?? [];
        return { ...cur, [q.id]: list.includes(key) ? list.filter((k) => k !== key) : [...list, key] };
      }
      return { ...cur, [q.id]: [key] };
    });
  }

  function setShort(q: Question, value: string) {
    if (result) return;
    setAnswers((cur) => ({ ...cur, [q.id]: value.trim() ? [value] : [] }));
  }

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/v1/learn/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId, lessonId, answers }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message ?? "Could not submit the quiz.");
      } else {
        setResult(json.data);
      }
    } catch {
      setError("Network error — your answers were not submitted.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setAnswers({});
    setResult(null);
    setError("");
  }

  return (
    <section className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
        <p className="flex items-center gap-2 text-[13px] font-medium text-heading">
          <ListChecks className="h-3.5 w-3.5 text-accent" strokeWidth={2} /> {title}
        </p>
        <span className="font-mono text-2xs uppercase tracking-wide text-muted">
          {questions.length} {t("lesson.questions")} · {t("quiz.pass", "pass")} {passMark}%
        </span>
      </div>

      <div className="divide-y divide-line">
        {questions.map((q, qi) => {
          const chosen = answers[q.id] ?? [];
          const r = result?.perQuestion?.[q.id];
          return (
            <div key={q.id} className="px-5 py-4">
              <div className="flex gap-2.5">
                <span className="mt-0.5 font-mono text-[11px] tabular text-muted">{String(qi + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium leading-relaxed text-heading">{q.prompt}</p>

                  {q.kind === "SHORT" ? (
                    <input
                      value={(chosen[0] ?? "")}
                      onChange={(e) => setShort(q, e.target.value)}
                      disabled={!!result}
                      placeholder={t("quiz.typeAnswer")}
                      className="mt-2.5 h-9 w-full rounded-input border border-line-strong bg-surface px-3 text-[13px] text-heading placeholder:text-muted focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/12 disabled:opacity-70"
                    />
                  ) : (
                    <ul className="mt-2.5 space-y-1.5">
                      {q.options.map((o) => {
                        const on = chosen.includes(o.key);
                        const showCorrect = r && r.expected.includes(o.key);
                        const showWrong = r && on && !r.expected.includes(o.key);
                        return (
                          <li key={o.key}>
                            <button
                              type="button"
                              onClick={() => pick(q, o.key)}
                              disabled={!!result}
                              className={[
                                "flex w-full items-start gap-2.5 rounded-md border px-3 py-2 text-left text-[13px] leading-relaxed transition-colors",
                                showCorrect ? "border-jade-500/50 bg-jade-500/[0.08]"
                                : showWrong ? "border-crimson-500/50 bg-crimson-500/[0.06]"
                                : on ? "border-brand bg-line/50"
                                : "border-line hover:border-line-strong hover:bg-line/30",
                                result ? "cursor-default" : "",
                              ].join(" ")}
                            >
                              <span
                                className={[
                                  "mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px] font-semibold",
                                  q.kind === "MULTI" ? "rounded-xs" : "rounded-full",
                                  on ? "border-brand bg-brand text-brand-fg" : "border-line-strong text-transparent",
                                ].join(" ")}
                                aria-hidden
                              >
                                {on ? "✓" : "·"}
                              </span>
                              <span className="min-w-0">
                                <span className={showCorrect ? "text-heading" : "text-body"}>{o.label}</span>
                                {result && on && o.why && (
                                  <span className="mt-0.5 block text-2xs leading-relaxed text-muted">{o.why}</span>
                                )}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {r && (
                    <div className={[
                      "mt-2.5 flex items-start gap-2 rounded-md p-3 text-[12.5px] leading-relaxed",
                      r.correct ? "bg-jade-500/[0.08] text-body" : "bg-amber-500/[0.08] text-body",
                    ].join(" ")}>
                      {r.correct
                        ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-jade-600 dark:text-jade-400" strokeWidth={2.4} />
                        : <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crimson-600 dark:text-crimson-400" strokeWidth={2.4} />}
                      <span>
                        <span className="font-medium text-heading">{r.correct ? t("quiz.correct") : t("quiz.notQuite")}</span>{" "}
                        {r.explanation}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-line/20 px-5 py-3.5">
        {result ? (
          <>
            <div className="flex items-center gap-3">
              <span className="font-display text-xl tabular text-heading" style={{ fontWeight: 500 }}>{result.score}%</span>
              <span className={[
                "rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide",
                result.passed ? "bg-jade-500/15 text-jade-700 dark:text-jade-300" : "bg-amber-500/15 text-amber-700 dark:text-amber-300",
              ].join(" ")}>
                {result.passed ? t("quiz.passed", "passed") : `${t("quiz.below")} ${passMark}%`}
              </span>
            </div>
            <button onClick={reset} className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-heading hover:underline underline-offset-4">
              <RotateCcw className="h-3 w-3" strokeWidth={2.2} /> {t("quiz.tryAgain")}
            </button>
          </>
        ) : (
          <>
            <span className="font-mono text-2xs uppercase tracking-wide text-muted">
              {answeredCount}/{questions.length} {t("quiz.answered")}
            </span>
            <button
              onClick={submit}
              disabled={!allAnswered || busy}
              className="inline-flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[12.5px] font-medium text-brand-fg transition-opacity disabled:opacity-40"
            >
              {busy ? t("quiz.checking", "Checking…") : t("quiz.check")} <ArrowRight className="h-3 w-3" strokeWidth={2.4} />
            </button>
          </>
        )}
      </div>
      {error && <p className="border-t border-line px-5 py-2.5 text-2xs text-crimson-600 dark:text-crimson-400">{error}</p>}
    </section>
  );
}
