"use client";

import { useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/components/i18n/LanguageProvider";
import { INTERVIEW_QUESTIONS, analyseStar, summariseInterview, type InterviewTurn } from "@/lib/interview";
import { inline } from "@/lib/markdown";
import {
  AlertTriangle, ArrowRight, Check, ClipboardCheck, Info, Mic, MicOff,
  RotateCcw, Send, ShieldCheck, Sparkles, Target, User,
} from "lucide-react";

type Chat = { id: string; role: "interviewer" | "candidate"; body: string };

export default function InterviewPage() {
  const { t, locale } = useI18n();
  const [role, setRole] = useState("");
  const [started, setStarted] = useState(false);
  const [qi, setQi] = useState(0);
  const [chat, setChat] = useState<Chat[]>([]);
  const [turns, setTurns] = useState<InterviewTurn[]>([]);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [listening, setListening] = useState(false);
  const recRef = useRef<any>(null);

  const summary = useMemo(() => summariseInterview(turns, INTERVIEW_QUESTIONS.length), [turns]);
  const lastStar = useMemo(() => (turns.length ? analyseStar(turns[turns.length - 1].answer) : null), [turns]);

  function ask(question: string) {
    setChat((c) => [...c, { id: `q-${Date.now()}`, role: "interviewer", body: question }]);
  }

  function start() {
    if (!role.trim()) return;
    setStarted(true);
    setChat([]);
    setTurns([]);
    setQi(0);
    setDone(false);
    ask(INTERVIEW_QUESTIONS[0]);
  }

  /** Speech-to-text uses the browser's own engine. Nothing leaves the device here. */
  function toggleMic() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SR();
    rec.lang = locale === "rw" ? "rw-RW" : locale === "rn" ? "fr-BI" : locale === "fr" ? "fr-FR" : "en-GB";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e: any) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) text += e.results[i][0].transcript;
      setAnswer((a) => (a ? `${a} ${text}` : text));
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  async function submitAnswer() {
    if (!answer.trim() || busy) return;
    const q = INTERVIEW_QUESTIONS[qi];
    const body = answer.trim();
    setAnswer("");
    setChat((c) => [...c, { id: `a-${Date.now()}`, role: "candidate", body }]);
    setTurns((ts) => [...ts, { question: q, answer: body }]);
    setBusy(true);

    try {
      const res = await fetch("/api/v1/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agent: "interviewer",
          message: `Role: ${role}\nQuestion ${qi + 1}: ${q}\nCandidate answer: ${body}\nReply with one follow-up that targets the missing STAR element, and nothing else.`,
        }),
      });
      const json = await res.json();
      const reply: string = json?.data?.output?.reply ?? json?.data?.reply ?? "";
      if (reply) setChat((c) => [...c, { id: `f-${Date.now()}`, role: "interviewer", body: reply }]);
    } catch {
      /* A failed follow-up must not lose the transcript. */
    } finally {
      setBusy(false);
    }

    const next = qi + 1;
    if (next < INTERVIEW_QUESTIONS.length) {
      setQi(next);
      ask(INTERVIEW_QUESTIONS[next]);
    } else {
      setDone(true);
      ask(t("interview.completeLine"));
      // Save the transcript for review. Computed from the whole transcript, not
      // from the last answer, so the number a reviewer sees is the mean.
      const all = [...turns, { question: q, answer: body }];
      const s = summariseInterview(all, INTERVIEW_QUESTIONS.length);
      try {
        await fetch("/api/v1/placements", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "INTERVIEW",
            subject: role,
            score: Math.max(0, Math.min(1, s.meanCoverage)),
            passed: s.readyForHuman,
            detail: {
              turns: all,
              coverage: s.coverage,
              meanCoverage: s.meanCoverage,
              turnsMissingResult: s.turnsMissingResult,
              readyForHuman: s.readyForHuman,
            },
            intent: t("interview.intentDefault", "Interview practice"),
          }),
        });
      } catch {
        /* the transcript is still on screen */
      }
    }
  }

  return (
    <AppShell>
      <header className="border-b border-line pb-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <p className="eyebrow">{t("interview.eyebrow")}</p>
            <h1 className="mt-2.5 max-w-[26ch] text-balance text-3xl display-tight sm:text-4xl">{t("interview.title")}</h1>
            <p className="mt-2.5 max-w-[64ch] text-sm leading-relaxed text-muted">{t("interview.sub")}</p>
          </div>
          <Badge variant="outline">
            <ShieldCheck className="mr-1 h-3 w-3" strokeWidth={2.4} /> {t("interview.humanDecides")}
          </Badge>
        </div>
      </header>

      {!started ? (
        <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="rounded-lg border border-line bg-surface p-5">
            <label htmlFor="role" className="text-[13px] font-medium text-heading">{t("interview.roleLabel")}</label>
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{t("interview.roleHint")}</p>
            <input
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder={t("interview.rolePlaceholder")}
              className="mt-3 h-10 w-full rounded-input border border-line-strong bg-surface px-3 text-[13.5px] text-heading placeholder:text-muted focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/12"
            />
            <Button className="mt-4" onClick={start} disabled={!role.trim()}>
              {t("interview.start")} <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
            </Button>
          </div>

          <aside className="space-y-4">
            <div className="rounded-lg border border-line bg-line/25 p-4">
              <p className="flex items-center gap-1.5 font-mono text-2xs uppercase tracking-[0.12em] text-muted">
                <Target className="h-3 w-3" strokeWidth={2.4} /> {t("interview.how")}
              </p>
              <ol className="mt-2.5 space-y-2">
                {[t("interview.how1"), t("interview.how2"), t("interview.how3"), t("interview.how4")].map((s, i) => (
                  <li key={i} className="flex gap-2 text-[12.5px] leading-relaxed text-body">
                    <span className="mt-0.5 font-mono text-[10px] text-muted">{i + 1}.</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-lg border border-line p-4">
              <p className="flex items-center gap-1.5 font-mono text-2xs uppercase tracking-[0.12em] text-muted">
                <Info className="h-3 w-3" strokeWidth={2.4} /> {t("interview.noteTitle")}
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-body">{t("interview.noteBody")}</p>
            </div>
          </aside>
        </div>
      ) : (
        <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          {/* Transcript */}
          <section className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
              <p className="flex items-center gap-2 text-[13px] font-medium text-heading">
                <User className="h-3.5 w-3.5 text-muted" strokeWidth={2.2} /> {role}
              </p>
              <div className="flex items-center gap-2 font-mono text-2xs uppercase tracking-wide text-muted">
                <span>{Math.min(qi + (done ? 1 : 0), INTERVIEW_QUESTIONS.length)}/{INTERVIEW_QUESTIONS.length}</span>
                <span aria-hidden>·</span>
                <span>{t("interview.meanStar")} {(summary.meanCoverage * 100).toFixed(0)}%</span>
              </div>
            </div>

            <div className="max-h-[440px] space-y-3 overflow-y-auto px-5 py-4">
              {chat.map((m) => (
                <div key={m.id} className={m.role === "candidate" ? "flex justify-end" : ""}>
                  <div
                    className={[
                      "max-w-[92%] whitespace-pre-wrap rounded-lg px-3.5 py-2.5 text-[13px] leading-relaxed",
                      m.role === "candidate"
                        ? "bg-brand text-brand-fg"
                        : "border border-line bg-line/20 text-body [&_strong]:font-semibold [&_strong]:text-heading [&_em]:italic",
                    ].join(" ")}
                    // Escape-first: the reply is escaped, then bold/italic/code
                    // are re-introduced. No raw HTML from the model.
                    dangerouslySetInnerHTML={{
                      __html: m.role === "candidate" ? escapeHtml(m.body) : inline(m.body),
                    }}
                  />
                </div>
              ))}
              {busy && (
                <div className="flex items-center gap-2 px-1 text-[11.5px] text-muted">
                  <Sparkles className="h-3 w-3 animate-pulse" strokeWidth={2.2} /> {t("interview.thinking")}
                </div>
              )}
            </div>

            {!done && (
              <div className="border-t border-line px-3 py-3">
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={3}
                  placeholder={t("interview.answerPlaceholder")}
                  className="w-full resize-none rounded-input border border-line-strong bg-surface px-3 py-2 text-[13px] leading-relaxed text-heading placeholder:text-muted focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/12"
                />
                <div className="mt-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={toggleMic}
                    className={[
                      "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12px] transition-colors",
                      listening ? "border-crimson-500/50 bg-crimson-500/10 text-crimson-700 dark:text-crimson-400" : "border-line text-body hover:bg-line/40",
                    ].join(" ")}
                  >
                    {listening ? <MicOff className="h-3 w-3" strokeWidth={2.4} /> : <Mic className="h-3 w-3" strokeWidth={2.4} />}
                    {listening ? t("interview.stopSpeaking") : t("interview.speak")}
                  </button>
                  <Button size="sm" onClick={submitAnswer} disabled={!answer.trim() || busy}>
                    {t("interview.send")} <Send className="h-3 w-3" strokeWidth={2.4} />
                  </Button>
                </div>
              </div>
            )}

            {done && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-line/20 px-5 py-3.5">
                <p className="text-[12.5px] text-body">{t("interview.transcriptReady")}</p>
                <Button size="sm" variant="secondary" onClick={start}>
                  <RotateCcw className="h-3 w-3" strokeWidth={2.4} /> {t("interview.again")}
                </Button>
              </div>
            )}
          </section>

          {/* Evidence rail */}
          <aside className="space-y-4 lg:sticky lg:top-20">
            <div className="rounded-lg border border-line bg-surface p-4">
              <p className="flex items-center gap-1.5 font-mono text-2xs uppercase tracking-[0.12em] text-muted">
                <ClipboardCheck className="h-3 w-3" strokeWidth={2.4} /> {t("interview.starTitle")}
              </p>
              <div className="mt-3 space-y-1.5">
                {(["situation", "task", "action", "result"] as const).map((slot) => {
                  const have = lastStar?.present.includes(slot);
                  return (
                    <div key={slot} className="flex items-center justify-between gap-2 text-[12.5px]">
                      <span className="text-body capitalize">{t(`interview.star.${slot}`)}</span>
                      {have ? (
                        <span className="inline-flex items-center gap-1 text-jade-700 dark:text-jade-400">
                          <Check className="h-3 w-3" strokeWidth={3} /> {t("interview.present")}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                          <AlertTriangle className="h-3 w-3" strokeWidth={2.4} /> {t("interview.missing")}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              {lastStar?.probe && (
                <p className="mt-3 rounded-md bg-amber-500/[0.08] p-2.5 text-[12px] leading-relaxed text-body">
                  <span className="font-medium text-heading">{t("interview.probe")}: </span>
                  {lastStar.probe}
                </p>
              )}
            </div>

            <div className="rounded-lg border border-line bg-surface p-4">
              <p className="font-mono text-2xs uppercase tracking-[0.12em] text-muted">{t("interview.measured")}</p>
              <dl className="mt-2.5 space-y-2 text-[12.5px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-body">{t("interview.answers")}</dt>
                  <dd className="font-mono tabular text-heading">{summary.answered}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-body">{t("interview.meanCoverage")}</dt>
                  <dd className="font-mono tabular text-heading">{(summary.meanCoverage * 100).toFixed(0)}%</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-body">{t("interview.missingResult")}</dt>
                  <dd className="font-mono tabular text-heading">{summary.turnsMissingResult}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-body">{t("interview.ready")}</dt>
                  <dd className="font-mono tabular text-heading">{summary.readyForHuman ? t("interview.yes") : t("interview.notYet")}</dd>
                </div>
              </dl>
              <p className="mt-3 border-t border-line pt-2.5 text-[11px] leading-relaxed text-muted">{t("interview.measuredNote")}</p>
            </div>
          </aside>
        </div>
      )}
    </AppShell>
  );
}

/** Candidate text is theirs, verbatim — escaped, never interpreted. */
function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}
