"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/i18n/LanguageProvider";
import { Check, AlertTriangle, X } from "lucide-react";

/**
 * The reviewer's three buttons.
 *
 * Each one carries the same weight visually on purpose — "reviewed" is not a
 * green default to click past. The note is required for the two negative
 * decisions, because a candidate deserves a reason they can act on.
 */
export function ReviewActions({ id }: { id: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function decide(decision: "REVIEWED" | "NEEDS_MORE_EVIDENCE" | "DECLINED") {
    if (busy) return;
    if (decision !== "REVIEWED" && note.trim().length < 10) {
      setError(t("review.needReason", "Give a reason of at least 10 characters — the candidate has to be able to act on it."));
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/v1/placements/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, note: note.trim() || undefined }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message ?? t("review.failed", "That did not save. Try again."));
        return;
      }
      router.refresh();
    } catch {
      setError(t("review.failed", "That did not save. Try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-line bg-surface p-5">
      <p className="text-[13px] font-medium text-heading">{t("review.title")}</p>
      <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{t("review.sub")}</p>

      <label htmlFor="note" className="mt-3 block text-[12px] font-medium text-heading">
        {t("review.noteLabel")}
      </label>
      <textarea
        id="note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={2}
        placeholder={t("review.notePlaceholder")}
        className="mt-1.5 w-full resize-none rounded-input border border-line-strong bg-surface px-3 py-2 text-[13px] leading-relaxed text-heading placeholder:text-muted focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/12"
      />

      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => decide("REVIEWED")} disabled={busy}>
          <Check className="h-3 w-3" strokeWidth={2.8} /> {t("review.approve")}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => decide("NEEDS_MORE_EVIDENCE")} disabled={busy}>
          <AlertTriangle className="h-3 w-3" strokeWidth={2.4} /> {t("review.more")}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => decide("DECLINED")} disabled={busy}>
          <X className="h-3 w-3" strokeWidth={2.6} /> {t("review.decline")}
        </Button>
      </div>

      {error && <p className="mt-2.5 text-[12px] text-crimson-600 dark:text-crimson-400">{error}</p>}
    </div>
  );
}
