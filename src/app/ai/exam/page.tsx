"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/components/i18n/LanguageProvider";
import type { Exam, ExamResult } from "@/lib/exam";
import {
  ArrowRight, Check, ClipboardCheck, Clock, FileText, RotateCcw, ShieldCheck, Sparkles, X,
} from "lucide-react";

type Phase = "setup" | "writing" | "marked";

export default function ExamPage() {
  const { t } = useI18n();
  const [phase, setPhase] = useState<Phase>("setup");
  const [subject, setSubject] = useState("");
  const [level, setLevel] = useState<"foundation" | "intermediate" | "advanced">("intermediate");
  const [exam, setExam] = useState<Exam | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [result, setResult] = useState<ExamResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function setPaper() {
    if (!subject.trim() || busy) return;
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/v1/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, level }),
      });
      const json = await res.json();
      if (!json.success) {
        setErr(json?.error?.message ?? t("exam.error"));
        return;
      }
      setExam(json.data.exam);
      setAnswers({});
      setResult(null);
      setPhase("writing");
    } catch {
      setErr(t("exam.error"));
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    if (!exam || busy) return;
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/v1/exams", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exam, answers }),
      });
      const json = await res.json();
      if (!json.success) {
        setErr(json?.error?.message ?? t("exam.error"));
        return;
      }
      const r = json.data.result;
      setResult(r);
      setPhase("marked");

      // Record the attempt so a human reviewer can see it. A failure to record
      // must never hide the mark the learner just earned.
      try {
        await fetch("/api/v1/placements", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "EXAM",
            subject: exam.subject,
            level: exam.level,
            score: Math.max(0, Math.min(1, r.percent / 100)),
            passed: r.passed,
            detail: {
              title: exam.title,
              totalMarks: exam.totalMarks,
              awarded: r.awarded,
              passMark: exam.passMark,
              needsHuman: r.needsHuman,
              perItem: r.perItem,
              items: exam.items.map((i) => ({ id: i.id, prompt: i.prompt, kind: i.kind, marks: i.marks })),
              answers,
            },
            intent: t("exam.intentDefault", "Self-assessment against a fixed paper"),
          }),
        });
      } catch {
        /* offline: the result stays on screen, only the record is missing */
      }
    } catch {
      setErr(t("exam.error"));
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setPhase("setup");
    setExam(null);
    setAnswers({});
    setResult(null);
  }

  const answeredCount = exam ? exam.items.filter((i) => {
    const a = answers[i.id];
    return Array.isArray(a) ? a.length > 0 : Boolean(a && String(a).trim());
  }).length : 0;

  return (
    <AppShell>
      <header className="border-b border-line pb-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <p className="eyebrow">{t("exam.eyebrow")}</p>
            <h1 className="mt-2.5 max-w-[26ch] text-balance text-3xl display-tight sm:text-4xl">{t("exam.title")}</h1>
            <p className="mt-2.5 max-w-[64ch] text-sm leading-relaxed text-muted">{t("exam.sub")}</p>
          </div>
          <Badge variant="outline">
            <ShieldCheck className="mr-1 h-3 w-3" strokeWidth={2.4} /> {t("exam.humanMarksLong")}
          </Badge>
        </div>
      </header>

      {phase === "setup" && (
        <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="rounded-lg border border-line bg-surface p-5">
            <label htmlFor="subject" className="text-[13px] font-medium text-heading">{t("exam.subjectLabel")}</label>
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{t("exam.subjectHint")}</p>
            <input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t("exam.subjectPlaceholder")}
              className="mt-3 h-10 w-full rounded-input border border-line-strong bg-surface px-3 text-[13.5px] text-heading placeholder:text-muted focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/12"
            />

            <div className="mt-4">
              <p className="text-[13px] font-medium text-heading">{t("exam.level")}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(["foundation", "intermediate", "advanced"] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLevel(l)}
                    className={[
                      "rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                      level === l ? "bg-brand text-brand-fg" : "text-body hover:bg-line/60 hover:text-heading",
                    ].join(" ")}
                  >
                    {t(`exam.level.${l}`)}
                  </button>
                ))}
              </div>
            </div>

            {err && <p className="mt-3 text-[12px] text-crimson-600 dark:text-crimson-400">{err}</p>}

            <Button className="mt-5" onClick={setPaper} disabled={!subject.trim() || busy}>
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2.2} /> {busy ? t("exam.setting") : t("exam.setPaper")}
            </Button>
          </div>

          <aside className="space-y-4">
            <div className="rounded-lg border border-line bg-line/25 p-4">
              <p className="font-mono text-2xs uppercase tracking-[0.12em] text-muted">{t("exam.whatYouGet")}</p>
              <ul className="mt-2.5 space-y-1.5">
                {[t("exam.get1"), t("exam.get2"), t("exam.get3"), t("exam.get4")].map((x, i) => (
                  <li key={i} className="flex gap-2 text-[12.5px] leading-relaxed text-body">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-jade-600 dark:text-jade-400" strokeWidth={3} />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-line p-4">
              <p className="text-[12.5px] leading-relaxed text-body">{t("exam.boundary")}</p>
            </div>
          </aside>
        </div>
      )}

      {phase === "writing" && exam && (
        <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          <div>
            <div className="rounded-lg border border-line bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-heading">{exam.title}</p>
                  <p className="mt-0.5 font-mono text-2xs uppercase tracking-wide text-muted">
                    {exam.items.length} {t("exam.items")} · {exam.totalMarks} {t("exam.marks")} · {t("exam.pass")} {exam.passMark}
                  </p>
                </div>
                <span className="flex items-center gap-1.5 font-mono text-2xs uppercase tracking-wide text-muted">
                  <Clock className="h-3 w-3" strokeWidth={2.4} /> {exam.minutes} {t("exam.minutes")}
                </span>
              </div>

              <ol className="divide-y divide-line">
                {exam.items.map((item, idx) => (
                  <li key={item.id} className="px-5 py-4">
                    <div className="flex gap-2.5">
                      <span className="mt-0.5 font-mono text-[11px] tabular text-muted">{String(idx + 1).padStart(2, "0")}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="max-w-[68ch] text-[13.5px] font-medium leading-relaxed text-heading">{item.prompt}</p>
                          <span className="shrink-0 font-mono text-2xs uppercase tracking-wide text-muted">
                            {item.marks} {t("exam.marksLower")}
                          </span>
                        </div>

                        {item.kind === "SHORT" && (
                          <input
                            value={String(answers[item.id] ?? "")}
                            onChange={(e) => setAnswers((a) => ({ ...a, [item.id]: e.target.value }))}
                            placeholder={t("exam.shortPlaceholder")}
                            className="mt-2.5 h-9 w-full rounded-input border border-line-strong bg-surface px-3 text-[13px] text-heading placeholder:text-muted focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/12"
                          />
                        )}

                        {item.kind === "LONG" && (
                          <textarea
                            value={String(answers[item.id] ?? "")}
                            onChange={(e) => setAnswers((a) => ({ ...a, [item.id]: e.target.value }))}
                            rows={7}
                            placeholder={t("exam.longPlaceholder")}
                            className="mt-2.5 w-full resize-y rounded-input border border-line-strong bg-surface px-3 py-2 text-[13px] leading-relaxed text-heading placeholder:text-muted focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/12"
                          />
                        )}

                        {(item.kind === "SINGLE" || item.kind === "MULTI") && (
                          <ul className="mt-2.5 space-y-1.5">
                            {item.options?.map((o) => {
                              const cur = answers[item.id];
                              const on = item.kind === "MULTI"
                                ? Array.isArray(cur) && cur.includes(o.key)
                                : cur === o.key;
                              return (
                                <li key={o.key}>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setAnswers((a) => {
                                        if (item.kind === "SINGLE") return { ...a, [item.id]: o.key };
                                        const prev = Array.isArray(a[item.id]) ? (a[item.id] as string[]) : [];
                                        const next = prev.includes(o.key) ? prev.filter((k) => k !== o.key) : [...prev, o.key];
                                        return { ...a, [item.id]: next };
                                      })
                                    }
                                    className={[
                                      "flex w-full items-start gap-2.5 rounded-md border px-3 py-2 text-left text-[13px] leading-relaxed transition-colors",
                                      on ? "border-brand bg-line/50 text-heading" : "border-line text-body hover:border-line-strong hover:bg-line/30",
                                    ].join(" ")}
                                  >
                                    <span
                                      className={[
                                        "mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px] font-semibold",
                                        item.kind === "MULTI" ? "rounded-xs" : "rounded-full",
                                        on ? "border-brand bg-brand text-brand-fg" : "border-line-strong text-transparent",
                                      ].join(" ")}
                                      aria-hidden
                                    >
                                      {on ? "✓" : "·"}
                                    </span>
                                    <span>{o.label}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-line/20 px-5 py-3.5">
                <span className="font-mono text-2xs uppercase tracking-wide text-muted">
                  {answeredCount}/{exam.items.length} {t("exam.answered")}
                </span>
                <Button size="sm" onClick={submit} disabled={busy}>
                  {busy ? t("exam.marking") : t("exam.submit")} <ArrowRight className="h-3 w-3" strokeWidth={2.4} />
                </Button>
              </div>
              {err && <p className="border-t border-line px-5 py-2.5 text-2xs text-crimson-600 dark:text-crimson-400">{err}</p>}
            </div>
          </div>

          <aside className="lg:sticky lg:top-20">
            <div className="rounded-lg border border-line bg-line/25 p-4">
              <p className="flex items-center gap-1.5 font-mono text-2xs uppercase tracking-[0.12em] text-muted">
                <FileText className="h-3 w-3" strokeWidth={2.4} /> {t("exam.beforeSubmit")}
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-body">{t("exam.beforeSubmitBody")}</p>
            </div>
          </aside>
        </div>
      )}

      {phase === "marked" && exam && result && (
        <div className="mt-7 space-y-5">
          <div className="rounded-lg border border-line bg-surface p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <p className="font-mono text-2xs uppercase tracking-[0.12em] text-muted">{t("exam.result")}</p>
                <p className="mt-1 flex items-baseline gap-2">
                  <span className="font-display text-4xl tabular text-heading" style={{ fontWeight: 500 }}>{result.percent}%</span>
                  <span className="font-mono text-xs text-muted">{result.awarded}/{result.totalMarks} {t("exam.marksLower")}</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={result.passed ? "success" : "warning"} dot>
                  {result.passed ? t("exam.passed") : t("exam.belowPass")}
                </Badge>
                {result.needsHuman && <Badge variant="outline">{t("exam.pendingHuman")}</Badge>}
              </div>
            </div>
            <p className="mt-3 border-t border-line pt-3 text-[13px] leading-relaxed text-body">{result.reason}</p>
            <div className="mt-4 flex gap-2">
              <Button size="sm" variant="secondary" onClick={reset}>
                <RotateCcw className="h-3 w-3" strokeWidth={2.4} /> {t("exam.another")}
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <p className="flex items-center gap-2 text-[13px] font-medium text-heading">
                <ClipboardCheck className="h-3.5 w-3.5 text-muted" strokeWidth={2.2} /> {t("exam.markScheme")}
              </p>
              <span className="font-mono text-2xs uppercase tracking-wide text-muted">{t("exam.everyMark")}</span>
            </div>
            <ul className="divide-y divide-line">
              {exam.items.map((item, idx) => {
                const marked = result.perItem.find((m) => m.id === item.id)!;
                return (
                  <li key={item.id} className="px-5 py-4">
                    <div className="flex gap-2.5">
                      <span className="mt-0.5 font-mono text-[11px] tabular text-muted">{String(idx + 1).padStart(2, "0")}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p className="max-w-[64ch] text-[13px] leading-relaxed text-body">{item.prompt}</p>
                          <span className="shrink-0 font-mono text-2xs tabular text-heading">
                            {marked.awarded}/{marked.marks}
                          </span>
                        </div>
                        <p className="mt-1.5 flex items-start gap-1.5 text-[12px] leading-relaxed text-muted">
                          {marked.awarded === marked.marks ? (
                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-jade-600 dark:text-jade-400" strokeWidth={3} />
                          ) : (
                            <X className="mt-0.5 h-3 w-3 shrink-0 text-amber-600 dark:text-amber-400" strokeWidth={2.6} />
                          )}
                          <span>{marked.evidence}</span>
                        </p>
                        {marked.missed && (
                          <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                            <span className="font-medium text-heading">{t("exam.schemeSays")}: </span>{marked.missed}
                          </p>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-lg border border-line bg-line/25 p-4">
            <p className="text-[12.5px] leading-relaxed text-body">
              <span className="font-medium text-heading">{t("exam.evidenceTitle")}</span> {t("exam.evidenceBody")}
            </p>
          </div>
        </div>
      )}
    </AppShell>
  );
}
