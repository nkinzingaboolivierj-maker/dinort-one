"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, Send, ListChecks, Puzzle, CalendarClock, BookOpen, Info } from "lucide-react";
import { inline } from "@/lib/markdown";
import { useI18n } from "@/components/i18n/LanguageProvider";

type Msg = { id: string; role: "user" | "tutor"; body: string };

const MODES = [
  { key: "EXPLAIN", labelKey: "tutor.explain", icon: BookOpen, hintKey: "tutor.hintExplain" },
  { key: "HINT", labelKey: "tutor.hint", icon: Puzzle, hintKey: "tutor.hintHint" },
  { key: "QUIZ", labelKey: "tutor.quizMe", icon: ListChecks, hintKey: "tutor.hintQuiz" },
  { key: "PLAN", labelKey: "tutor.plan", icon: CalendarClock, hintKey: "tutor.hintPlan" },
] as const;

/**
 * The tutor lives beside the lesson, not in a separate app. It is scoped to the
 * lesson so its answers can be checked against the page the learner is reading.
 */
export function TutorPanel({
  lessonId, lessonTitle, courseTitle, bookSlug,
}: {
  lessonId?: string;
  lessonTitle: string;
  courseTitle: string;
  /** Book-scoped tutors answer only from the volume; lessons pass no slug. */
  bookSlug?: string;
}) {
  const { t, locale } = useI18n();
  const tRef = useRef(t);
  tRef.current = t;
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<(typeof MODES)[number]["key"]>("EXPLAIN");
  const [input, setInput] = useState("");
  const [threadId, setThreadId] = useState<string | undefined>();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  // The busy line names what the tutor is doing, in the reader's language.
  const busyLabel = (() => {
    const m = MODES.find((x) => x.key === mode)!;
    return t(m.hintKey);
  })();

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, busy]);

  async function send(text?: string) {
    const body = (text ?? input).trim();
    if (!body || busy) return;
    setInput("");
    setError("");
    setBusy(true);
    const optimistic: Msg = { id: `local-${Date.now()}`, role: "user", body };
    setMessages((m) => [...m, optimistic]);

    try {
      const res = await fetch("/api/v1/learn/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: body, lessonId, bookSlug, mode, threadId, locale }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message ?? tRef.current("tutor.error", "The tutor did not answer. Try again."));
        setMessages((m) => m.filter((x) => x.id !== optimistic.id));
      } else {
        setThreadId(json.data.threadId);
        setMessages((m) => [...m, { id: json.data.message.id, role: "tutor", body: json.data.message.body }]);
      }
    } catch {
      setError(tRef.current("tutor.network", "Network error — nothing was sent."));
      setMessages((m) => m.filter((x) => x.id !== optimistic.id));
    } finally {
      setBusy(false);
    }
  }

  const active = MODES.find((m) => m.key === mode)!;

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-line/25"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={2} />
          <span className="text-[13px] font-medium text-heading">AI tutor</span>
        </span>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">{open ? "close" : "ask"}</span>
      </button>

      {open && (
        <div className="border-t border-line">
          {/* Mode selector */}
          <div className="flex flex-wrap gap-1 border-b border-line px-3 py-2.5">
            {MODES.map((m) => {
              const Icon = m.icon;
              const on = mode === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMode(m.key)}
                  title={t(m.hintKey)}
                  className={[
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                    on ? "bg-brand text-brand-fg" : "text-body hover:bg-line/60 hover:text-heading",
                  ].join(" ")}
                >
                  <Icon className="h-2.5 w-2.5" strokeWidth={2.4} /> {t(m.labelKey)}
                </button>
              );
            })}
          </div>

          {/* Conversation */}
          <div ref={listRef} className="max-h-[300px] space-y-3 overflow-y-auto px-3.5 py-3">
            {messages.length === 0 && !busy && (
              <div className="py-2">
                <p className="text-[12.5px] leading-relaxed text-muted">
                  {t("tutor.askAbout", "Ask about")} <span className="text-heading">{lessonTitle}</span>. {t("tutor.intro")}
                </p>
                <div className="mt-2.5 space-y-1.5">
                  {[
                    `${t("tutor.suggestExplain")} ${bookSlug ? t("tutor.chapter", "chapter") : t("tutor.lessonWord", "lesson")}`,
                    t("tutor.suggestMistake"),
                    t("tutor.suggestPlan"),
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => send(q)}
                      className="block w-full rounded-md border border-line px-2.5 py-1.5 text-left text-[11.5px] text-body transition-colors hover:border-line-strong hover:bg-line/30"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div key={m.id} className={m.role === "user" ? "flex justify-end" : ""}>
                <div
                  className={[
                    "max-w-[92%] whitespace-pre-wrap rounded-lg px-3 py-2 text-[12.5px] leading-relaxed",
                    m.role === "user"
                      ? "bg-brand text-brand-fg"
                      : "border border-line bg-line/20 text-body [&_strong]:font-semibold [&_strong]:text-heading [&_code]:rounded [&_code]:bg-line/60 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[11px] [&_a]:underline [&_a]:underline-offset-2",
                  ].join(" ")}
                  // Escape-first renderer: the model's text is escaped, then only
                  // bold/italic/code/links are re-introduced.
                  dangerouslySetInnerHTML={{ __html: m.role === "tutor" ? inline(m.body) : escapeText(m.body) }}
                />
              </div>
            ))}

            {busy && (
              <div className="flex items-center gap-2 px-1 text-[11.5px] text-muted">
                <span className="flex gap-1" aria-hidden>
                  <span className="h-1 w-1 animate-pulse rounded-full bg-muted" />
                  <span className="h-1 w-1 animate-pulse rounded-full bg-muted [animation-delay:150ms]" />
                  <span className="h-1 w-1 animate-pulse rounded-full bg-muted [animation-delay:300ms]" />
                </span>
                {busyLabel}
              </div>
            )}
          </div>

          {error && <p className="px-3.5 pb-2 text-[11.5px] text-crimson-600 dark:text-crimson-400">{error}</p>}

          {/* Composer */}
          <div className="flex items-center gap-2 border-t border-line px-2.5 py-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
              }}
              placeholder={t("tutor.placeholder")}
              className="h-8 flex-1 bg-transparent px-1 text-[12.5px] text-heading outline-none placeholder:text-muted"
              aria-label={t("tutor.placeholder")}
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || busy}
              className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-brand-fg transition-opacity disabled:opacity-30"
              aria-label={t("action.send")}
            >
              <Send className="h-3 w-3" strokeWidth={2.2} />
            </button>
          </div>

          <p className="flex items-start gap-1.5 border-t border-line bg-line/20 px-3 py-2 text-[10px] leading-relaxed text-muted">
            <Info className="mt-0.5 h-2.5 w-2.5 shrink-0" strokeWidth={2.4} />
            {t("tutor.disclaimer")}
          </p>
        </div>
      )}
    </div>
  );
}

/** User text is shown literally — never parsed for markdown. */
function escapeText(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
