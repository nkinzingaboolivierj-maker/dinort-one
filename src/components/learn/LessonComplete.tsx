"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";

/**
 * Manual completion is only offered for lessons that have no practice task —
 * otherwise finishing would be a click rather than a piece of work.
 */
export function LessonComplete({ lessonId, completed }: { lessonId: string; courseSlug: string; completed: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState(completed);

  async function toggle() {
    setBusy(true);
    try {
      const res = await fetch("/api/v1/learn/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, completed: !state }),
      });
      if (res.ok) {
        setState((v) => !v);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-[13px] leading-relaxed text-muted">
        {state ? "Marked complete." : "Read it through? Mark it complete to keep your place."}
      </p>
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        className={[
          "inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-[12.5px] font-medium transition-colors",
          state
            ? "border-jade-500/40 bg-jade-500/[0.08] text-jade-700 dark:text-jade-300"
            : "border-line-strong text-heading hover:bg-line/40",
        ].join(" ")}
      >
        {state ? <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.4} /> : <Circle className="h-3.5 w-3.5" strokeWidth={2.4} />}
        {state ? "Completed" : "Mark complete"}
      </button>
    </div>
  );
}
