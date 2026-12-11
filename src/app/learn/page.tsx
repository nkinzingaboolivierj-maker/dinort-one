import Link from "next/link";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Meter } from "@/components/ui/data";
import { currentUser } from "@/lib/session";
import { ArrowUpRight, BookOpen, Clock, Layers, Users, GraduationCap, Sparkles, BookMarked, ListChecks, ClipboardCheck, SquareStack } from "lucide-react";
import { BOOKS } from "@content/curriculum/books";
import { getT } from "@/lib/i18n-server";
import { INTL_LOCALE } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "all", labelKey: "learn.tabAll", fallback: "All courses" },
  { key: "progress", labelKey: "learn.tabProgress", fallback: "In progress" },
  { key: "free", labelKey: "learn.tabFree", fallback: "Free" },
  { key: "myskills", labelKey: "learn.tabSkills", fallback: "Targets my gaps" },
] as const;

export default async function LearnPage({ searchParams }: { searchParams: { tab?: string } }) {
  const { locale, t } = getT();
  const user = await currentUser();
  const tab = (searchParams.tab ?? "all") as (typeof TABS)[number]["key"];

  const [courses, enrollments] = await Promise.all([
    db.course.findMany({
      where: { status: "PUBLISHED" },
      include: {
        skills: { include: { skill: true } },
        modules: {
          include: {
            lessons: {
              select: {
                id: true, title: true, readingMinutes: true, bodyMarkdown: true,
                quiz: { select: { id: true } }, tasks: { select: { id: true } }, resources: { select: { id: true } },
              },
            },
          },
        },
        creator: { select: { name: true } },
        _count: { select: { enrollments: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
    user
      ? db.enrollment.findMany({ where: { userId: user.id }, select: { courseId: true, progressPct: true } })
      : Promise.resolve([] as { courseId: string; progressPct: number }[]),
  ]);

  const progress = new Map(enrollments.map((e) => [e.courseId, e.progressPct]));
  const mySkills = new Set((user?.skills ?? []).map((s) => s.skill.name));
  const verifiedSkills = new Set((user?.skills ?? []).filter((s) => s.status === "VERIFIED").map((s) => s.skill.name));

  const filtered = courses.filter((c) => {
    if (tab === "progress") return progress.has(c.id);
    if (tab === "free") return c.priceMinor === 0;
    if (tab === "myskills") return c.skills.some((s) => !verifiedSkills.has(s.skill.name) && mySkills.has(s.skill.name));
    return true;
  });

  const allLessons = courses.flatMap((c) => c.modules.flatMap((m) => m.lessons));
  const catalogued = {
    quizzes: allLessons.filter((l) => l.quiz).length,
    tasks: allLessons.filter((l) => l.tasks.length > 0).length,
    sources: allLessons.reduce((n, l) => n + l.resources.length, 0),
  };

  const totals = {
    courses: courses.length,
    lessons: courses.reduce((n, c) => n + c.modules.reduce((m, mod) => m + mod.lessons.length, 0), 0),
    skills: new Set(courses.flatMap((c) => c.skills.map((s) => s.skill.name))).size,
  };

  return (
    <AppShell>
      {/* Masthead */}
      <header className="border-b border-line pb-7">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="eyebrow">{t("learn.eyebrow")}</p>
            <h1 className="mt-2.5 text-3xl display-tight text-balance sm:text-4xl">
              {t("learn.title")}
            </h1>
            <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-muted">
              {t("learn.sub")}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/learn/subjects"><Button variant="ghost" size="sm">{t("atlas.eyebrow")}</Button></Link>
            <Link href="/studio"><Button variant="secondary" size="sm">{t("learn.createCourse")}</Button></Link>
          </div>
        </div>

        <dl className="mt-7 grid grid-cols-3 divide-x divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {[
            { k: t("learn.published"), v: totals.courses },
            { k: t("learn.lessons"), v: totals.lessons },
            { k: t("learn.skills"), v: totals.skills },
          ].map((s) => (
            <div key={s.k} className="px-5 py-4">
              <dt className="eyebrow">{s.k}</dt>
              <dd className="mt-1.5 font-display text-2xl tabular leading-none text-heading" style={{ fontWeight: 500 }}>{s.v}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* Tabs */}
      <nav className="mt-6 flex flex-wrap items-center gap-1.5" aria-label={t("learn.eyebrow")}>
        {TABS.map((tb) => {
          const active = tab === tb.key;
          const count =
            tb.key === "progress" ? enrollments.length
            : tb.key === "free" ? courses.filter((c) => c.priceMinor === 0).length
            : tb.key === "myskills" ? courses.filter((c) => c.skills.some((s) => !verifiedSkills.has(s.skill.name) && mySkills.has(s.skill.name))).length
            : courses.length;
          return (
            <Link
              key={tb.key}
              href={tb.key === "all" ? "/learn" : `/learn?tab=${tb.key}`}
              className={[
                "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150",
                active ? "bg-brand text-brand-fg" : "text-body hover:bg-line/60 hover:text-heading",
              ].join(" ")}
            >
              {t(tb.labelKey, tb.fallback)}
              <span className={active ? "font-mono text-2xs opacity-70" : "font-mono text-2xs text-muted"}>{count}</span>
            </Link>
          );
        })}
      </nav>

      {/* What every lesson carries. Stated up front so the catalogue is auditable. */}
      <dl className="mt-5 grid grid-cols-2 divide-x divide-line overflow-hidden rounded-lg border border-line bg-line/20 sm:grid-cols-4">
        {[
          { k: t("learn.withQuiz"), v: catalogued.quizzes, i: ListChecks },
          { k: t("learn.withTask"), v: catalogued.tasks, i: ClipboardCheck },
          { k: t("learn.citedSources"), v: catalogued.sources, i: BookMarked },
          { k: t("learn.libraryVolumes"), v: BOOKS.length, i: SquareStack },
        ].map((s) => {
          const Icon = s.i;
          return (
            <div key={s.k} className="flex items-center gap-2.5 px-4 py-3">
              <Icon className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={2} />
              <div className="min-w-0">
                <dd className="font-mono text-[13px] tabular text-heading">{s.v}</dd>
                <dt className="truncate text-[11px] text-muted">{s.k}</dt>
              </div>
            </div>
          );
        })}
      </dl>

      {/* Course list — rows, not cards. A catalogue is a list. */}
      {filtered.length === 0 ? (
        <Card className="mt-6">
          <CardBody className="py-14 text-center">
            <BookOpen className="mx-auto h-6 w-6 text-muted" strokeWidth={1.5} />
            <p className="mt-3 text-sm font-medium text-heading">
              {t("learn.emptyTitle")}
            </p>
            <p className="mx-auto mt-1.5 max-w-[44ch] text-xs leading-relaxed text-muted">
{t("learn.emptyBody")}
            </p>
            <Link href="/learn" className="mt-4 inline-block"><Button size="sm" variant="secondary">{t("learn.showAll")}</Button></Link>
          </CardBody>
        </Card>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
          {filtered.map((c, i) => {
            const lessons = c.modules.reduce((n, m) => n + m.lessons.length, 0);
            const pct = progress.get(c.id);
            return (
              <Link
                key={c.id}
                href={`/learn/${c.slug}`}
                className={`group grid gap-4 px-5 py-5 transition-colors duration-150 hover:bg-line/25 sm:grid-cols-[1fr_190px_150px] sm:items-center ${i > 0 ? "border-t border-line" : ""}`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {c.priceMinor === 0 ? <Badge variant="success" dot>{t("learn.free")}</Badge> : <Badge variant="outline">{formatPrice(c.priceMinor, c.currency, INTL_LOCALE[locale])}</Badge>}
                    {pct !== undefined && <Badge variant="navy" dot>{t("learn.enrolled")}</Badge>}
                    {c.skills.slice(0, 3).map((s) => (
                      <span key={s.id} className="rounded-full bg-line/60 px-2 py-0.5 text-2xs text-body">{s.skill.name}</span>
                    ))}
                    {c.skills.length > 3 && <span className="font-mono text-2xs text-muted">+{c.skills.length - 3}</span>}
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-[15px] font-medium leading-snug text-heading">
                    {c.title}
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" strokeWidth={2} />
                  </p>
                  <p className="mt-1 line-clamp-2 max-w-[70ch] text-[13px] leading-relaxed text-muted">{c.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-2xs uppercase tracking-wide text-muted">
                  <span className="flex items-center gap-1"><Layers className="h-3 w-3" strokeWidth={2} />{c.modules.length} {t("learn.modShort")}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" strokeWidth={2} />{lessons} {t("learn.lesShort")}</span>
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" strokeWidth={2} />{c._count.enrollments}</span>
                </div>

                <div>
                  {pct !== undefined ? (
                    <Meter label="" value={pct} size="sm" tone={pct >= 100 ? "jade" : "brand"} />
                  ) : (
                    <span className="flex items-center justify-end gap-1 text-2xs text-muted">
                      <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.8} /> {t("learn.notStarted")}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* The honest footnote */}
      <div className="mt-6 flex items-start gap-3 rounded-lg border border-line bg-line/25 p-4">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
        <p className="text-[13px] leading-relaxed text-body">
{t("learn.footnote")}
        </p>
      </div>
    </AppShell>
  );
}

function formatPrice(minor: number, currency: string, locale: string = "en-GB") {
  try { return new Intl.NumberFormat(locale, { style: "currency", currency }).format(minor / 100); }
  catch { return `${minor / 100} ${currency}`; }
}
