import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { currentUser } from "@/lib/session";
import { getT } from "@/lib/i18n-server";
import { EnrollButton } from "./EnrollButton";
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Circle, Clock, FileQuestion,
  ListChecks, ClipboardCheck, BookMarked, Lock, PlayCircle,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CoursePage({ params }: { params: { slug: string } }) {
  const { t } = getT();
  const course = await db.course.findUnique({
    where: { slug: params.slug },
    include: {
      creator: { select: { name: true } },
      skills: { include: { skill: true } },
      modules: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
            include: {
              quiz: { select: { id: true, _count: { select: { questions: true } } } },
              _count: { select: { tasks: true, resources: true } },
            },
          },
        },
      },
    },
  });
  if (!course) notFound();

  const user = await currentUser();
  const [enrollment, done] = await Promise.all([
    user ? db.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: course.id } } }) : null,
    user
      ? db.lessonProgress.findMany({
          where: { userId: user.id, completed: true, lesson: { module: { courseId: course.id } } },
          select: { lessonId: true },
        })
      : [],
  ]);
  const doneIds = new Set(done.map((d) => d.lessonId));

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const totalMin = allLessons.reduce((n, l) => n + (l.readingMinutes ?? 10), 0);
  const quizzes = allLessons.filter((l) => l.quiz).length;
  const tasks = allLessons.reduce((n, l) => n + l._count.tasks, 0);
  const sources = allLessons.reduce((n, l) => n + l._count.resources, 0);
  const firstOpen = allLessons.find((l) => l.bodyMarkdown) ?? allLessons[0];
  const completedCount = allLessons.filter((l) => doneIds.has(l.id)).length;
  const pct = course.modules.length ? Math.round((completedCount / Math.max(1, allLessons.length)) * 100) : 0;

  return (
    <AppShell>
      <Link href="/learn" className="inline-flex items-center gap-1.5 text-[13px] text-muted transition-colors hover:text-heading">
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} /> {t("learn.tabAll")}
      </Link>

      {/* Course masthead */}
      <header className="mt-4 grid gap-6 border-b border-line pb-7 lg:grid-cols-[1fr_300px] lg:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{t("learn.courseBadge", "course")}</Badge>
            {course.skills.map((s) => (
              <span key={s.id} className="rounded-full bg-line/60 px-2 py-0.5 text-2xs text-body">{s.skill.name}</span>
            ))}
          </div>

          <h1 className="mt-3 max-w-[24ch] text-balance font-display text-[2.1rem] leading-[1.12] text-heading sm:text-[2.5rem]"
              style={{ fontWeight: 480, letterSpacing: "-0.028em" }}>
            {course.title}
          </h1>
          <p className="mt-3 max-w-[64ch] text-[14px] leading-relaxed text-muted">{course.description}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-2xs uppercase tracking-wide text-muted">
            <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" strokeWidth={2.2} />{course.modules.length} {t("learn.modules")}</span>
            <span className="flex items-center gap-1"><PlayCircle className="h-3 w-3" strokeWidth={2.2} />{allLessons.length} {t("learn.lessons").toLowerCase()}</span>
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" strokeWidth={2.2} />~{Math.round(totalMin / 60)}h {totalMin % 60}m</span>
            <span className="flex items-center gap-1"><ListChecks className="h-3 w-3" strokeWidth={2.2} />{quizzes} {t("lesson.quiz")}</span>
            <span className="flex items-center gap-1"><ClipboardCheck className="h-3 w-3" strokeWidth={2.2} />{tasks} {t("lesson.taskPlural", "tasks")}</span>
            <span className="flex items-center gap-1"><BookMarked className="h-3 w-3" strokeWidth={2.2} />{sources} {t("lesson.sourcePlural", "sources")}</span>
          </div>
        </div>

        {/* Enrolment card */}
        <div className="rounded-lg border border-line bg-surface p-5">
          <p className="font-display text-[1.6rem] leading-none text-heading" style={{ fontWeight: 500 }}>
            {course.priceMinor === 0 ? t("learn.free") : `$${(course.priceMinor / 100).toFixed(2)}`}
          </p>
          <p className="mt-2 text-[12px] leading-relaxed text-muted">
            {enrollment
              ? t("lesson.progressNote").replace("{done}", String(completedCount)).replace("{total}", String(allLessons.length))
              : t("lesson.enrolNote")}
          </p>

          {enrollment ? (
            <div className="mt-4">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-2xs uppercase tracking-wide text-muted">{t("lesson.progress", "progress")}</span>
                <span className="font-mono text-xs tabular text-heading">{pct}%</span>
              </div>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-line" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-brand transition-[width] duration-500 ease-editorial" style={{ width: `${pct}%` }} />
              </div>
              {firstOpen && (
                <Link href={`/learn/${course.slug}/lessons/${firstOpen.id}`} className="mt-4 block">
                  <Button size="sm" className="w-full">
                    {completedCount > 0 ? t("action.continue") : t("action.start")} <ArrowRight className="h-3 w-3" strokeWidth={2.4} />
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="mt-4"><EnrollButton courseId={course.id} /></div>
          )}

          <p className="mt-3.5 border-t border-line pt-3 font-mono text-[10px] uppercase tracking-wide text-muted">
            {course.creator?.name ?? "DINORT"}
          </p>
        </div>
      </header>

      {/* Curriculum */}
      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="space-y-5">
          {course.modules.map((m, mi) => (
            <section key={m.id} className="overflow-hidden rounded-lg border border-line bg-surface">
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[11px] tabular text-muted">{String(mi + 1).padStart(2, "0")}</span>
                  <h2 className="text-[14px] font-medium text-heading">{m.title}</h2>
                </div>
                <span className="font-mono text-2xs uppercase tracking-wide text-muted">{m.lessons.length} {t("learn.lessons").toLowerCase()}</span>
              </div>

              <ul className="divide-y divide-line">
                {m.lessons.map((l) => {
                  const isDone = doneIds.has(l.id);
                  const locked = !l.isFree && !enrollment && course.priceMinor > 0;
                  const hasBody = !!l.bodyMarkdown;
                  const Wrapper: any = locked ? "div" : Link;
                  const href = `/learn/${course.slug}/lessons/${l.id}`;

                  return (
                    <li key={l.id}>
                      <Wrapper
                        {...(locked ? {} : { href })}
                        className={[
                          "group flex items-start gap-3 px-5 py-3.5 transition-colors",
                          locked ? "opacity-60" : "hover:bg-line/25",
                        ].join(" ")}
                      >
                        <span className="mt-0.5 shrink-0">
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4 text-jade-600 dark:text-jade-400" strokeWidth={2.2} />
                          ) : locked ? (
                            <Lock className="h-3.5 w-3.5 text-muted" strokeWidth={2} />
                          ) : (
                            <Circle className="h-4 w-4 text-muted/50" strokeWidth={2} />
                          )}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block text-[13.5px] leading-snug text-heading">{l.title}</span>
                          {hasBody ? (
                            <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[10px] uppercase tracking-wide text-muted">
                              <span className="flex items-center gap-1"><BookOpen className="h-2.5 w-2.5" strokeWidth={2.4} />{l.readingMinutes} min</span>
                              {l.quiz && <span className="flex items-center gap-1"><FileQuestion className="h-2.5 w-2.5" strokeWidth={2.4} />{l.quiz._count.questions} Q</span>}
                              {l._count.tasks > 0 && <span className="flex items-center gap-1"><ClipboardCheck className="h-2.5 w-2.5" strokeWidth={2.4} />task</span>}
                              {l._count.resources > 0 && <span className="flex items-center gap-1"><BookMarked className="h-2.5 w-2.5" strokeWidth={2.4} />{l._count.resources} src</span>}
                            </span>
                          ) : (
                            <span className="mt-1 block text-[11px] text-muted">
                              {t("lesson.noBody")}
                            </span>
                          )}
                        </span>

                        {!locked && (
                          <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" strokeWidth={2} />
                        )}
                      </Wrapper>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        {/* Rail */}
        <aside className="space-y-5 lg:sticky lg:top-20">
          <div className="rounded-lg border border-line bg-surface p-5">
            <p className="eyebrow">{t("lesson.howItWorks")}</p>
            <ol className="mt-3 space-y-2.5">
              {[
                [t("lesson.stepRead", "Read"), t("lesson.stepReadBody")],
                [t("lesson.stepCheck", "Check"), t("lesson.stepCheckBody")],
                [t("lesson.stepDo", "Do"), t("lesson.stepDoBody")],
                [t("lesson.stepProve", "Prove"), t("lesson.stepProveBody")],
              ].map(([k, v], i) => (
                <li key={k} className="flex gap-2.5">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-line font-mono text-[9px] text-muted">{i + 1}</span>
                  <span className="text-[12.5px] leading-relaxed text-body"><span className="font-medium text-heading">{k}. </span>{v}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-lg border border-line bg-line/25 p-4">
            <p className="text-[12.5px] leading-relaxed text-body">
{t("lesson.completionNote")}
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
