"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardCheck, CheckCircle2, ExternalLink, Loader2 } from "lucide-react";

/**
 * Practice task submission. The rubric is shown *before* submission on purpose:
 * a learner should know how the work will be judged while doing it, not after.
 */
export function TaskBlock({
  taskId, title, brief, deliverable, effortMins, rubric, existing,
}: {
  taskId: string;
  title: string;
  brief: string;
  deliverable: string;
  effortMins: number;
  rubric: { criterion: string; weight: number; levels: string[] }[];
  existing: { body: string; link: string | null; status: string; feedback: string | null } | null;
}) {
  const router = useRouter();
  const [body, setBody] = useState(existing?.body ?? "");
  const [link, setLink] = useState(existing?.link ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(existing?.status === "SUBMITTED");

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/v1/learn/task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, body, link }),
      });
      const json = await res.json();
      if (!res.ok) setError(json?.error?.message ?? "Could not submit.");
      else {
        setDone(true);
        router.refresh();
      }
    } catch {
      setError("Network error — nothing was submitted.");
    } finally {
      setBusy(false);
    }
  }

  const ready = body.trim().length >= 40;

  return (
    <section className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-accent/[0.04] px-5 py-3.5">
        <p className="flex items-center gap-2 text-[13px] font-medium text-heading">
          <ClipboardCheck className="h-3.5 w-3.5 text-accent" strokeWidth={2} /> Practice task
        </p>
        <span className="font-mono text-2xs uppercase tracking-wide text-muted">~{effortMins} min · produces evidence</span>
      </div>

      <div className="px-5 py-4">
        <h3 className="text-[15px] font-medium leading-snug text-heading">{title}</h3>
        <p className="mt-2 max-w-[66ch] text-[13.5px] leading-relaxed text-body">{brief}</p>

        <div className="mt-3.5 rounded-md border border-line p-3.5">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">Deliverable</p>
          <p className="mt-1 text-[13px] leading-relaxed text-body">{deliverable}</p>
        </div>

        {/* Rubric shown up front */}
        <div className="mt-4">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">How it is judged</p>
          <ul className="mt-2 space-y-2">
            {rubric.map((r) => (
              <li key={r.criterion} className="rounded-md border border-line px-3 py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12.5px] font-medium text-heading">{r.criterion}</span>
                  <span className="font-mono text-[10px] tabular text-muted">{r.weight}%</span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {r.levels.map((l, i) => (
                    <span key={i} className="rounded-xs bg-line/60 px-1.5 py-0.5 text-[10.5px] text-body">{l}</span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Submission */}
        <div className="mt-4">
          <label htmlFor={`task-${taskId}`} className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">
            Your submission
          </label>
          <textarea
            id={`task-${taskId}`}
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Describe what you made, the decisions you took, and what you would change. A reviewer reads this against the rubric."
            className="mt-1.5 w-full rounded-input border border-line-strong bg-surface p-3 text-[13px] leading-relaxed text-heading placeholder:text-muted focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/12"
          />
          <div className="mt-1 flex items-center justify-between gap-3">
            <span className={`font-mono text-[10px] ${ready ? "text-muted" : "text-muted/70"}`}>
              {body.trim().length}/40 characters minimum
            </span>
          </div>

          <label htmlFor={`link-${taskId}`} className="mt-3 block font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">
            Link to the artefact <span className="normal-case tracking-normal">(optional)</span>
          </label>
          <input
            id={`link-${taskId}`}
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://…"
            className="mt-1.5 h-9 w-full rounded-input border border-line-strong bg-surface px-3 text-[13px] text-heading placeholder:text-muted focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/12"
          />

          <div className="mt-3.5 flex flex-wrap items-center gap-3">
            <button
              onClick={submit}
              disabled={!ready || busy}
              className="inline-flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[12.5px] font-medium text-brand-fg transition-opacity disabled:opacity-40"
            >
              {busy && <Loader2 className="h-3 w-3 animate-spin" strokeWidth={2.4} />}
              {done ? "Update submission" : "Submit for review"}
            </button>
            {done && (
              <span className="inline-flex items-center gap-1.5 text-[12px] text-jade-700 dark:text-jade-400">
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.4} /> submitted — this lesson is complete
              </span>
            )}
            {error && <span className="text-[12px] text-crimson-600 dark:text-crimson-400">{error}</span>}
          </div>

          {existing?.feedback && (
            <div className="mt-3 rounded-md border border-line bg-line/25 p-3">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">Reviewer feedback</p>
              <p className="mt-1 text-[13px] leading-relaxed text-body">{existing.feedback}</p>
            </div>
          )}

          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Submitting marks the lesson complete. It does not verify a skill — a verified skill requires an
            assessed mission plus human review.
          </p>
        </div>
      </div>
    </section>
  );
}
