import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { currentUser } from "@/lib/session";
import { getT } from "@/lib/i18n-server";
import { INTL_LOCALE } from "@/lib/i18n";
import { ArrowUpRight, ClipboardCheck, Filter, MessagesSquare, ShieldCheck, Users } from "lucide-react";

export const dynamic = "force-dynamic";

/**
 * Find talent.
 *
 * The hiring view, and the reason an exam or an interview has any value at all:
 * a candidate's reviewed results are visible here, in one list, side by side.
 *
 * Two rules hold the page together:
 *   1. Only REVIEWED results count towards the headline number. A self-serve exam
 *      that nobody confirmed is shown as unconfirmed, not as a credential.
 *   2. The list is ordered by evidence, not by who paid. There is no sponsored
 *      position on this page — that is the whole promise.
 */
export default async function TalentPage() {
  const { t, locale } = getT();
  const user = await currentUser();
  if (!user) redirect("/signin");

  const role = (user as any).role as string;
  if (role !== "ADMIN" && role !== "REVIEWER" && role !== "EMPLOYER") {
    // A learner who lands here is told the truth rather than shown a 404 that
    // looks like a bug. Their own results live at /placements.
    return (
      <AppShell>
        <header className="border-b border-line pb-7">
          <p className="eyebrow">{t("talent.eyebrow")}</p>
          <h1 className="mt-2.5 max-w-[26ch] text-balance text-3xl display-tight sm:text-4xl">{t("talent.restrictedTitle")}</h1>
          <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-muted">{t("talent.restrictedBody")}</p>
          <Link
            href="/placements"
            className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-medium text-brand-fg"
          >
            {t("nav.placements")} <ArrowUpRight className="h-3 w-3" strokeWidth={2.4} />
          </Link>
        </header>
      </AppShell>
    );
  }

  // Pull every candidate who has at least one result, with their reviewed count
  // computed in Postgres rather than in JS — the number must come from rows.
  const rows = await db.user.findMany({
    where: { placements: { some: {} } },
    select: {
      id: true,
      name: true,
      email: true,
      placements: {
        select: { id: true, kind: true, subject: true, score: true, passed: true, status: true, createdAt: true },
        orderBy: { createdAt: "desc" },
      },
    },
    take: 60,
  });

  const candidates = rows
    .map((r) => {
      const reviewed = r.placements.filter((p) => p.status === "REVIEWED");
      const pending = r.placements.filter((p) => p.status === "PENDING_REVIEW");
      const meanReviewed = reviewed.length
        ? reviewed.reduce((n, p) => n + p.score, 0) / reviewed.length
        : null;
      return { ...r, reviewed, pending, meanReviewed };
    })
    // Reviewed evidence first, then strongest mean. Never by recency alone: a
    // fresh unconfirmed result should not outrank a confirmed one.
    .sort((a, b) => {
      if (b.reviewed.length !== a.reviewed.length) return b.reviewed.length - a.reviewed.length;
      return (b.meanReviewed ?? 0) - (a.meanReviewed ?? 0);
    });

  const withReviewed = candidates.filter((c) => c.reviewed.length > 0).length;

  return (
    <AppShell>
      <header className="border-b border-line pb-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <p className="eyebrow">{t("talent.eyebrow")}</p>
            <h1 className="mt-2.5 max-w-[26ch] text-balance text-3xl display-tight sm:text-4xl">{t("talent.title")}</h1>
            <p className="mt-2.5 max-w-[64ch] text-sm leading-relaxed text-muted">{t("talent.sub")}</p>
          </div>
          <Badge variant="outline">
            <ShieldCheck className="mr-1 h-3 w-3" strokeWidth={2.4} /> {t("talent.noSponsored")}
          </Badge>
        </div>

        <dl className="mt-7 grid grid-cols-3 divide-x divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {[
            { k: t("talent.candidates"), v: candidates.length },
            { k: t("talent.confirmed"), v: withReviewed },
            { k: t("talent.unconfirmed"), v: candidates.filter((c) => c.reviewed.length === 0).length },
          ].map((s) => (
            <div key={s.k} className="px-5 py-4">
              <dt className="eyebrow">{s.k}</dt>
              <dd className="mt-1.5 font-display text-2xl tabular leading-none text-heading" style={{ fontWeight: 500 }}>
                {s.v}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      {candidates.length === 0 ? (
        <div className="mt-7 rounded-lg border border-line bg-line/20 px-5 py-12 text-center">
          <Users className="mx-auto h-6 w-6 text-muted" strokeWidth={1.5} />
          <p className="mt-3 text-[13px] font-medium text-heading">{t("talent.emptyTitle")}</p>
          <p className="mx-auto mt-1.5 max-w-[46ch] text-[12.5px] leading-relaxed text-muted">{t("talent.emptyBody")}</p>
        </div>
      ) : (
        <ul className="mt-7 space-y-3">
          {candidates.map((c) => (
            <li key={c.id} className="rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-[15px] font-medium text-heading">
                    {c.name ?? c.email}
                    {c.reviewed.length > 0 ? (
                      <Badge variant="success" dot>
                        {c.reviewed.length} {t("talent.confirmedLower")}
                      </Badge>
                    ) : (
                      <Badge variant="warning" dot>{t("talent.noneConfirmed")}</Badge>
                    )}
                    {c.pending.length > 0 && (
                      <span className="font-mono text-[10px] uppercase tracking-wide text-muted">
                        +{c.pending.length} {t("placements.status.PENDING_REVIEW")}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-[12.5px] text-muted">{c.email}</p>
                </div>

                <div className="text-right">
                  <p className="font-display text-2xl tabular leading-none text-heading" style={{ fontWeight: 500 }}>
                    {c.meanReviewed == null ? "—" : `${Math.round(c.meanReviewed * 100)}%`}
                  </p>
                  <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">
                    {t("talent.meanConfirmed")}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {c.reviewed.slice(0, 4).map((p) => (
                  <Link
                    key={p.id}
                    href={`/placements/${p.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11.5px] text-body transition-colors hover:border-line-strong hover:bg-line/30"
                  >
                    {p.kind === "EXAM" ? (
                      <ClipboardCheck className="h-2.5 w-2.5" strokeWidth={2.6} />
                    ) : (
                      <MessagesSquare className="h-2.5 w-2.5" strokeWidth={2.6} />
                    )}
                    {p.subject}
                    <span className="font-mono tabular text-heading">{Math.round(p.score * 100)}%</span>
                  </Link>
                ))}
                {c.reviewed.length > 4 && (
                  <span className="inline-flex items-center rounded-full bg-line/50 px-2.5 py-1 font-mono text-[10.5px] text-muted">
                    +{c.reviewed.length - 4}
                  </span>
                )}
                {c.reviewed.length === 0 && (
                  <span className="text-[11.5px] text-muted">
                    {t("talent.unconfirmedNote")}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-line bg-line/25 p-4">
        <Filter className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
        <p className="text-[13px] leading-relaxed text-body">
          <span className="font-medium text-heading">{t("talent.orderTitle")}</span> {t("talent.orderBody")}
        </p>
      </div>
    </AppShell>
  );
}
