import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { currentUser } from "@/lib/session";
import { getT } from "@/lib/i18n-server";
import { INTL_LOCALE } from "@/lib/i18n";
import { ArrowLeft, Check, ClipboardCheck, MessagesSquare, ShieldCheck, X } from "lucide-react";
import { ReviewActions } from "./ReviewActions";

export const dynamic = "force-dynamic";

const REVIEWER_ROLES = new Set(["ADMIN", "REVIEWER", "EMPLOYER"]);

/**
 * The full record: every item, every mark, every transcript turn.
 *
 * A score with no visible reasoning is a claim. This page exists so the number
 * can be argued with — by the person who earned it and by the person deciding
 * whether to hire them.
 */
export default async function PlacementPage({ params }: { params: { id: string } }) {
  const { t, locale } = getT();
  const user = await currentUser();
  if (!user) redirect("/signin");

  const placement = await db.placement.findUnique({
    where: { id: params.id },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  if (!placement) notFound();

  const role = (user as any).role as string;
  const isOwner = placement.userId === user.id;
  const canReview = REVIEWER_ROLES.has(role) && !isOwner;
  // An owner sees their own record; a reviewer sees any; nobody else sees anything.
  if (!isOwner && !canReview) notFound();

  const d = (placement.detail ?? {}) as Record<string, any>;
  const perItem: any[] = Array.isArray(d.perItem) ? d.perItem : [];
  const items: any[] = Array.isArray(d.items) ? d.items : [];
  const turns: any[] = Array.isArray(d.turns) ? d.turns : [];

  const statusTone =
    placement.status === "REVIEWED" ? "success" : placement.status === "PENDING_REVIEW" ? "navy" : "warning";

  return (
    <AppShell>
      <Link href="/placements" className="inline-flex items-center gap-1.5 text-[13px] text-muted transition-colors hover:text-heading">
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} /> {t("placements.eyebrow")}
      </Link>

      <header className="mt-4 grid gap-6 border-b border-line pb-7 lg:grid-cols-[1fr_300px] lg:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">
              {placement.kind === "EXAM" ? (
                <><ClipboardCheck className="mr-1 h-3 w-3" strokeWidth={2.4} /> {t("nav.exam")}</>
              ) : (
                <><MessagesSquare className="mr-1 h-3 w-3" strokeWidth={2.4} /> {t("nav.interview")}</>
              )}
            </Badge>
            <Badge variant={statusTone} dot>{t(`placements.status.${placement.status}`, placement.status)}</Badge>
            {placement.level && <span className="rounded-full bg-line/60 px-2 py-0.5 text-2xs text-body">{placement.level}</span>}
          </div>

          <h1 className="mt-3 max-w-[26ch] text-balance font-display text-[1.9rem] leading-[1.14] text-heading sm:text-[2.2rem]" style={{ fontWeight: 480, letterSpacing: "-0.025em" }}>
            {placement.subject}
          </h1>
          <p className="mt-2 text-[13px] text-muted">
            {placement.user.name ?? placement.user.email} ·{" "}
            {new Date(placement.createdAt).toLocaleString(INTL_LOCALE[locale], {
              day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
            })}
          </p>
        </div>

        <div className="rounded-lg border border-line bg-surface p-5">
          <p className="eyebrow">{t("placements.result")}</p>
          <p className="mt-1.5 flex items-baseline gap-2">
            <span className="font-display text-4xl tabular text-heading" style={{ fontWeight: 500 }}>
              {Math.round(placement.score * 100)}%
            </span>
            <span className="font-mono text-[11px] text-muted">
              {placement.passed ? t("placements.passed") : t("placements.failed")}
            </span>
          </p>
          {placement.kind === "EXAM" && d.totalMarks != null && (
            <p className="mt-1 font-mono text-[11px] uppercase tracking-wide text-muted">
              {d.awarded}/{d.totalMarks} {t("exam.marksLower")} · {t("exam.pass")} {d.passMark}
            </p>
          )}
          {placement.kind === "INTERVIEW" && (
            <p className="mt-1 font-mono text-[11px] uppercase tracking-wide text-muted">
              {t("interview.meanCoverage")} · {turns.length} {t("placements.turns")}
            </p>
          )}

          {placement.status === "REVIEWED" && placement.reviewNote && (
            <p className="mt-3 border-t border-line pt-3 text-[12.5px] leading-relaxed text-body">{placement.reviewNote}</p>
          )}
          {placement.status === "PENDING_REVIEW" && (
            <p className="mt-3 border-t border-line pt-3 text-[12px] leading-relaxed text-muted">
              {t("placements.pendingNote")}
            </p>
          )}
        </div>
      </header>

      {canReview && placement.status === "PENDING_REVIEW" && (
        <section className="mt-6">
          <ReviewActions id={placement.id} />
        </section>
      )}

      {placement.kind === "EXAM" && perItem.length > 0 && (
        <section className="mt-7 overflow-hidden rounded-lg border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <p className="flex items-center gap-2 text-[13px] font-medium text-heading">
              <ClipboardCheck className="h-3.5 w-3.5 text-muted" strokeWidth={2.2} /> {t("exam.markScheme")}
            </p>
            <span className="font-mono text-2xs uppercase tracking-wide text-muted">{t("exam.everyMark")}</span>
          </div>
          <ul className="divide-y divide-line">
            {perItem.map((m, i) => {
              const item = items.find((x) => x.id === m.id);
              return (
                <li key={m.id ?? i} className="px-5 py-4">
                  <div className="flex gap-2.5">
                    <span className="mt-0.5 font-mono text-[11px] tabular text-muted">{String(i + 1).padStart(2, "0")}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="max-w-[64ch] text-[13px] leading-relaxed text-body">{item?.prompt ?? "—"}</p>
                        <span className="shrink-0 font-mono text-2xs tabular text-heading">{m.awarded}/{m.marks}</span>
                      </div>
                      <p className="mt-1.5 flex items-start gap-1.5 text-[12px] leading-relaxed text-muted">
                        {m.awarded === m.marks ? (
                          <Check className="mt-0.5 h-3 w-3 shrink-0 text-jade-600 dark:text-jade-400" strokeWidth={3} />
                        ) : (
                          <X className="mt-0.5 h-3 w-3 shrink-0 text-amber-600 dark:text-amber-400" strokeWidth={2.6} />
                        )}
                        <span>{m.evidence}</span>
                      </p>
                      {m.missed && (
                        <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                          <span className="font-medium text-heading">{t("exam.schemeSays")}: </span>{m.missed}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {placement.kind === "INTERVIEW" && turns.length > 0 && (
        <section className="mt-7 overflow-hidden rounded-lg border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <p className="flex items-center gap-2 text-[13px] font-medium text-heading">
              <MessagesSquare className="h-3.5 w-3.5 text-muted" strokeWidth={2.2} /> {t("placements.transcript")}
            </p>
            <span className="font-mono text-2xs uppercase tracking-wide text-muted">
              {t("interview.meanCoverage")} {Math.round((d.meanCoverage ?? 0) * 100)}%
            </span>
          </div>
          <ol className="divide-y divide-line">
            {turns.map((turn, i) => {
              const cov = Array.isArray(d.coverage) ? d.coverage[i] : null;
              return (
                <li key={i} className="px-5 py-4">
                  <p className="font-mono text-[10px] uppercase tracking-wide text-muted">{String(i + 1).padStart(2, "0")}</p>
                  <p className="mt-1 text-[13px] font-medium leading-relaxed text-heading">{turn.question}</p>
                  <p className="mt-1.5 border-l-2 border-line pl-3 text-[13px] leading-relaxed text-body">{turn.answer}</p>
                  {cov != null && (
                    <p className="mt-1.5 font-mono text-[10.5px] uppercase tracking-wide text-muted">
                      STAR {Math.round(cov * 100)}%
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-line bg-line/25 p-4">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
        <p className="text-[13px] leading-relaxed text-body">
          <span className="font-medium text-heading">{t("placements.boundaryTitle")}</span> {t("placements.boundaryBody")}
        </p>
      </div>
    </AppShell>
  );
}
