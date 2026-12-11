import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { currentUser } from "@/lib/session";
import { getT } from "@/lib/i18n-server";
import { INTL_LOCALE } from "@/lib/i18n";
import { ClipboardCheck, MessagesSquare, ShieldCheck, Clock, ArrowRight, User } from "lucide-react";

export const dynamic = "force-dynamic";

const REVIEWER_ROLES = new Set(["ADMIN", "REVIEWER", "EMPLOYER"]);

/**
 * Where results live.
 *
 * Two audiences, one page, because they are looking at the same object from
 * different sides: the person who sat the exam sees what they scored, and the
 * person hiring sees exactly the same record — with the status that says whether
 * a human has confirmed it.
 */
export default async function PlacementsPage() {
  const { t, locale } = getT();
  const user = await currentUser();
  if (!user) redirect("/signin");

  const role = (user as any).role as string;
  const isReviewer = REVIEWER_ROLES.has(role);

  const [mine, queue] = await Promise.all([
    db.placement.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    isReviewer
      ? db.placement.findMany({
          where: { status: "PENDING_REVIEW" },
          orderBy: { createdAt: "asc" },
          take: 50,
          include: { user: { select: { id: true, name: true, email: true } } },
        })
      : Promise.resolve([]),
  ]);

  const reviewed = mine.filter((p) => p.status === "REVIEWED").length;
  const pending = mine.filter((p) => p.status === "PENDING_REVIEW").length;

  return (
    <AppShell>
      <header className="border-b border-line pb-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <p className="eyebrow">{t("placements.eyebrow")}</p>
            <h1 className="mt-2.5 max-w-[26ch] text-balance text-3xl display-tight sm:text-4xl">
              {isReviewer ? t("placements.titleReviewer") : t("placements.title")}
            </h1>
            <p className="mt-2.5 max-w-[64ch] text-sm leading-relaxed text-muted">
              {isReviewer ? t("placements.subReviewer") : t("placements.sub")}
            </p>
          </div>
          <Badge variant="outline">
            <ShieldCheck className="mr-1 h-3 w-3" strokeWidth={2.4} /> {t("placements.neverSold")}
          </Badge>
        </div>

        <dl className="mt-7 grid grid-cols-3 divide-x divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {[
            { k: t("placements.total"), v: mine.length },
            { k: t("placements.reviewed"), v: reviewed },
            { k: t("placements.pending"), v: pending },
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

      {/* Review queue — staff only, and only when there is something in it. */}
      {isReviewer && (
        <section className="mt-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-[14px] font-medium text-heading">
              <User className="h-3.5 w-3.5 text-muted" strokeWidth={2.2} /> {t("placements.queue")}
            </h2>
            <span className="font-mono text-2xs uppercase tracking-wide text-muted">{queue.length}</span>
          </div>

          {queue.length === 0 ? (
            <p className="mt-3 rounded-lg border border-line bg-line/20 px-4 py-5 text-center text-[13px] text-muted">
              {t("placements.queueEmpty")}
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {queue.map((p) => {
                const d = (p.detail ?? {}) as Record<string, any>;
                return (
                  <li key={p.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-medium text-heading">
                          {p.kind === "EXAM" ? (
                            <ClipboardCheck className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={2.2} />
                          ) : (
                            <MessagesSquare className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={2.2} />
                          )}
                          {p.subject}
                          <Badge variant={p.passed ? "success" : "warning"} dot>
                            {Math.round(p.score * 100)}%
                          </Badge>
                        </p>
                        <p className="mt-1 text-[12px] text-muted">
                          {p.user.name ?? p.user.email} ·{" "}
                          {new Date(p.createdAt).toLocaleDateString(INTL_LOCALE[locale], {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                        {p.kind === "EXAM" && Array.isArray(d.perItem) && (
                          <p className="mt-1 font-mono text-[11px] text-muted">
                            {d.awarded}/{d.totalMarks} {t("exam.marksLower")}
                            {d.needsHuman ? ` · ${t("exam.pendingHuman")}` : ""}
                          </p>
                        )}
                        {p.kind === "INTERVIEW" && (
                          <p className="mt-1 font-mono text-[11px] text-muted">
                            {Array.isArray(d.turns) ? d.turns.length : 0} {t("placements.turns")} ·{" "}
                            {t("interview.meanCoverage")} {Math.round((d.meanCoverage ?? 0) * 100)}%
                          </p>
                        )}
                      </div>
                      <Link
                        href={`/placements/${p.id}`}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[12.5px] font-medium text-heading transition-colors hover:border-line-strong hover:bg-line/30"
                      >
                        {t("placements.open")} <ArrowRight className="h-3 w-3" strokeWidth={2.4} />
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* My results */}
      <section className="mt-7">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[14px] font-medium text-heading">{t("placements.mine")}</h2>
          <span className="font-mono text-2xs uppercase tracking-wide text-muted">{mine.length}</span>
        </div>

        {mine.length === 0 ? (
          <div className="mt-3 rounded-lg border border-line bg-line/20 px-5 py-10 text-center">
            <p className="text-[13px] font-medium text-heading">{t("placements.emptyTitle")}</p>
            <p className="mx-auto mt-1.5 max-w-[46ch] text-[12.5px] leading-relaxed text-muted">
              {t("placements.emptyBody")}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link
                href="/ai/exam"
                className="inline-flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[12.5px] font-medium text-brand-fg"
              >
                <ClipboardCheck className="h-3 w-3" strokeWidth={2.4} /> {t("nav.exam")}
              </Link>
              <Link
                href="/interview"
                className="inline-flex items-center gap-1.5 rounded-md border border-line px-3.5 py-2 text-[12.5px] font-medium text-heading hover:bg-line/30"
              >
                <MessagesSquare className="h-3 w-3" strokeWidth={2.4} /> {t("nav.interview")}
              </Link>
            </div>
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {mine.map((p) => (
              <li key={p.id}>
                <Link href={`/placements/${p.id}`} className="group flex items-start gap-3 px-5 py-4 transition-colors hover:bg-line/25">
                  <span className="mt-0.5 shrink-0">
                    {p.kind === "EXAM" ? (
                      <ClipboardCheck className="h-4 w-4 text-muted" strokeWidth={2} />
                    ) : (
                      <MessagesSquare className="h-4 w-4 text-muted" strokeWidth={2} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[13.5px] font-medium text-heading">{p.subject}</span>
                      <Badge variant={p.status === "REVIEWED" ? "success" : p.status === "PENDING_REVIEW" ? "navy" : "warning"} dot>
                        {t(`placements.status.${p.status}`, p.status)}
                      </Badge>
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[10.5px] uppercase tracking-wide text-muted">
                      <span className="tabular text-heading">{Math.round(p.score * 100)}%</span>
                      <span>{p.passed ? t("placements.passed") : t("placements.failed")}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5" strokeWidth={2.4} />
                        {new Date(p.createdAt).toLocaleDateString(INTL_LOCALE[locale], { day: "2-digit", month: "short" })}
                      </span>
                    </span>
                  </span>
                  <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" strokeWidth={2} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-line bg-line/25 p-4">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
        <p className="text-[13px] leading-relaxed text-body">
          <span className="font-medium text-heading">{t("placements.boundaryTitle")}</span> {t("placements.boundaryBody")}
        </p>
      </div>
    </AppShell>
  );
}
