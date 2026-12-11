import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { withUserTenant } from "@/lib/tenant";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/learn/Markdown";
import { QuizBlock } from "@/components/learn/QuizBlock";
import { TaskBlock } from "@/components/learn/TaskBlock";
import { TutorPanel } from "@/components/learn/TutorPanel";
import { LessonComplete } from "@/components/learn/LessonComplete";
import { BOOKS } from "@content/curriculum/books";
import { currentUser } from "@/lib/session";
import { getT } from "@/lib/i18n-server";
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, Compass, ExternalLink,
  Lightbulb, ListChecks, Quote, Target, AlertTriangle, BookMarked, FileText,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LessonPage({
  params,
}: {
  params: { slug: string; lessonId: string };
}) {
  const { t } = getT();
  const user = await currentUser();
  if (!user) redirect("/signin");

  const lesson = await withUserTenant(user.id, tx => tx.lesson.findUnique({
    where: { id: params.lessonId },
    include: {
      module: { include: { course: true } },
      resources: { orderBy: { order: "asc" } },
      quiz: { include: { questions: { orderBy: { order: "asc" } } } },
      tasks: { orderBy: { order: "asc" } },
    },
  }));
  if (!lesson || lesson.module.course.slug !== params.slug) notFound();

  const course = lesson.module.course;

  // Sibling navigation across the whole course, in module → lesson order.
  const modules = await withUserTenant(user.id, tx => tx.module.findMany({
    where: { courseId: course.id },
    orderBy: { order: "asc" },
    include: { lessons: { orderBy: { order: "asc" }, select: { id: true, title: true, order: true } } },
  }));
  const flat = modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleTitle: m.title })));
  const idx = flat.findIndex((l) => l.id === lesson.id);
  const prev = idx > 0 ? flat[idx - 1] : null;
  const next = idx < flat.length - 1 ? flat[idx + 1] : null;

  const [progress, taskSubs] = await Promise.all([
    withUserTenant(user.id, tx => tx.lessonProgress.findUnique({ where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } } })),
    withUserTenant(user.id, tx => tx.lessonTaskSubmission.findMany({ where: { userId: user.id, taskId: { in: lesson.tasks.map((t) => t.id) } } })),
  ]);

  const completed = progress?.completed ?? false;
  // The library is the reading companion for this course, when one is linked.
  const companionBook = BOOKS.find((b) => b.relatedCourse === course.slug);
  const doneIds = new Set(flat.map((l) => l.id));
  const completedCount = (
    await withUserTenant(user.id, tx => tx.lessonProgress.count({ where: { userId: user.id, lessonId: { in: [...doneIds] }, completed: true } }))
  );

  const keyTerms = (lesson.keyTerms as { term: string; definition: string }[]) ?? [];
  const mistakes = (lesson.commonMistakes as { mistake: string; why: string; fix: string }[]) ?? [];
  const example = lesson.workedExample as { title?: string; steps?: string[]; result?: string } | null;

  return (
    <AppShell>
      {/* Reading progress rail — pinned to the top of the content column */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href={`/learn/${course.slug}`} className="inline-flex items-center gap-1.5 text-[13px] text-muted transition-colors hover:text-heading">
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} /> {course.title}
        </Link>
        <div className="flex items-center gap-3">
          <span className="font-mono text-2xs uppercase tracking-wide text-muted">
            {completedCount}/{flat.length} {t("lesson.lessonsComplete")}
          </span>
          {completed && <Badge variant="success" dot>{t("lesson.completed", "done")}</Badge>}
        </div>
      </div>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_330px]">
        {/* ── Article column ─────────────────────────────────────────────── */}
        <article className="min-w-0">
          <header className="border-b border-line pb-6">
            <p className="eyebrow">{lesson.module.title}</p>
            <h1 className="mt-2.5 max-w-[26ch] text-balance font-display text-[2rem] leading-[1.14] text-heading sm:text-[2.35rem]"
                style={{ fontWeight: 480, letterSpacing: "-0.025em" }}>
              {lesson.title}
            </h1>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-2xs uppercase tracking-wide text-muted">
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" strokeWidth={2} />{lesson.readingMinutes} {t("lesson.read")}</span>
              {lesson.quiz && <span className="flex items-center gap-1"><ListChecks className="h-3 w-3" strokeWidth={2} />{lesson.quiz.questions.length} {t("lesson.questions")}</span>}
              {lesson.tasks.length > 0 && <span className="flex items-center gap-1"><Target className="h-3 w-3" strokeWidth={2} />1 {t("lesson.practiceTask")}</span>}
              {lesson.resources.length > 0 && <span className="flex items-center gap-1"><BookMarked className="h-3 w-3" strokeWidth={2} />{lesson.resources.length} {t("lesson.sources")}</span>}
            </div>

            {lesson.summary && (
              <p className="mt-5 max-w-[62ch] border-l-2 border-accent pl-4 text-[15px] leading-[1.7] text-body">
                {lesson.summary}
              </p>
            )}
          </header>

          {/* Objectives */}
          {lesson.objectives.length > 0 && (
            <section className="mt-6 rounded-lg border border-line bg-line/25 p-5">
              <p className="eyebrow">{t("lesson.byEnd")}</p>
              <ul className="mt-3 space-y-1.5">
                {lesson.objectives.map((o) => (
                  <li key={o} className="flex items-start gap-2 text-[13.5px] leading-relaxed text-body">
                    <CheckCircle2 className="mt-[3px] h-3.5 w-3.5 shrink-0 text-jade-600 dark:text-jade-400" strokeWidth={2.2} />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Body */}
          <div className="mt-8">
            <Markdown source={lesson.bodyMarkdown ?? ""} />
          </div>

          {/* Worked example */}
          {example?.title && (
            <section className="mt-9 rounded-lg border border-line bg-surface">
              <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
                <Lightbulb className="h-3.5 w-3.5 text-accent" strokeWidth={2} />
                <p className="text-[13px] font-medium text-heading">{example.title}</p>
              </div>
              <div className="px-5 py-4">
                <ol className="space-y-3">
                  {(example.steps ?? []).map((s, i) => (
                    <li key={i} className="flex gap-3 text-[14px] leading-[1.68] text-body">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line font-mono text-[10px] text-muted">
                        {i + 1}
                      </span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                {example.result && (
                  <p className="mt-4 flex gap-2.5 rounded-md bg-jade-500/[0.07] p-3.5 text-[13.5px] leading-relaxed text-body">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-jade-600 dark:text-jade-400" strokeWidth={2.2} />
                    <span><span className="font-medium text-heading">{t("lesson.result")}: </span>{example.result}</span>
                  </p>
                )}
              </div>
            </section>
          )}

          {/* Common mistakes */}
          {mistakes.length > 0 && (
            <section className="mt-6">
              <p className="mb-3 flex items-center gap-2 eyebrow">
                <AlertTriangle className="h-3 w-3 text-amber-600 dark:text-amber-400" strokeWidth={2.4} /> {t("lesson.commonMistakes")}
              </p>
              <div className="divide-y divide-line overflow-hidden rounded-lg border border-line">
                {mistakes.map((m) => (
                  <div key={m.mistake} className="px-5 py-4">
                    <p className="text-[13.5px] font-medium text-heading">{m.mistake}</p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-muted"><span className="text-body">{t("lesson.why")}:</span> {m.why}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted"><span className="text-body">{t("lesson.fix")}:</span> {m.fix}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Key terms */}
          {keyTerms.length > 0 && (
            <section className="mt-6">
              <p className="mb-3 flex items-center gap-2 eyebrow">
                <Quote className="h-3 w-3 text-accent" strokeWidth={2.4} /> {t("lesson.keyTerms")}
              </p>
              <dl className="divide-y divide-line overflow-hidden rounded-lg border border-line">
                {keyTerms.map((t) => (
                  <div key={t.term} className="grid gap-1 px-5 py-3.5 sm:grid-cols-[140px_1fr] sm:gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-wide text-heading">{t.term}</dt>
                    <dd className="text-[13px] leading-relaxed text-body">{t.definition}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Quiz */}
          {lesson.quiz && (
            <section className="mt-8">
              <QuizBlock
                quizId={lesson.quiz.id}
                lessonId={lesson.id}
                title={lesson.quiz.title}
                passMark={lesson.quiz.passMark}
                questions={lesson.quiz.questions.map((q) => ({
                  id: q.id,
                  prompt: q.prompt,
                  kind: q.kind as "SINGLE" | "MULTI" | "SHORT",
                  options: (q.options as { key: string; label: string; why?: string }[]) ?? [],
                  explanation: q.explanation ?? "",
                }))}
              />
            </section>
          )}

          {/* Task */}
          {lesson.tasks.map((t) => (
            <section key={t.id} className="mt-6">
              <TaskBlock
                taskId={t.id}
                title={t.title}
                brief={t.brief}
                deliverable={t.deliverable}
                effortMins={t.effortMins}
                rubric={(t.rubric as { criterion: string; weight: number; levels: string[] }[]) ?? []}
                existing={(() => {
                  const sub = taskSubs.find((s) => s.taskId === t.id);
                  return sub ? { body: sub.body, link: sub.link, status: sub.status, feedback: sub.feedback } : null;
                })()}
              />
            </section>
          ))}

          {/* Sources */}
          {lesson.resources.length > 0 && (
            <section className="mt-8">
              <p className="mb-3 flex items-center gap-2 eyebrow">
                <BookMarked className="h-3 w-3 text-accent" strokeWidth={2.4} /> {t("lesson.sourcesTitle")}
              </p>
              <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line">
                {lesson.resources.map((r) => (
                  <li key={r.id} className="px-5 py-3.5">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      {r.href ? (
                        <a href={r.href} target="_blank" rel="noreferrer noopener"
                           className="inline-flex items-center gap-1 text-[13.5px] font-medium text-heading hover:underline underline-offset-4">
                          {r.title}<ExternalLink className="h-3 w-3" strokeWidth={2.2} />
                        </a>
                      ) : (
                        <span className="text-[13.5px] font-medium text-heading">{r.title}</span>
                      )}
                      <Badge variant="outline">{String(r.kind).toLowerCase()}</Badge>
                      {r.free ? <Badge variant="success" dot>{t("learn.free")}</Badge> : <Badge variant="warning" dot>{t("lesson.purchase", "purchase")}</Badge>}
                    </div>
                    {r.citation && <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{r.citation}</p>}
                    {r.note && <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{r.note}</p>}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-2xs leading-relaxed text-muted">
                {t("lesson.linkNote")}
              </p>
            </section>
          )}

          {companionBook && (
            <Link
              href={`/library/${companionBook.slug}`}
              className="group mt-6 flex items-start gap-3 rounded-lg border border-line bg-line/20 p-4 transition-colors hover:border-line-strong"
            >
              <BookMarked className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
              <span className="min-w-0">
                <span className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">{t("lesson.companion")}</span>
                <span className="mt-1 block text-[13.5px] font-medium text-heading">{companionBook.title}</span>
                <span className="mt-0.5 block text-[12.5px] leading-relaxed text-muted">
                  {companionBook.subtitle} · {companionBook.readingMinutes} {t("lesson.minInLibrary", "min in the Library")}
                </span>
              </span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
            </Link>
          )}

          {/* Complete + nav */}
          <div className="mt-9 border-t border-line pt-6">
            <LessonComplete lessonId={lesson.id} courseSlug={course.slug} completed={completed} />
          </div>

          <nav className="mt-6 flex flex-wrap items-stretch justify-between gap-3" aria-label={t("lesson.nav", "Lesson navigation")}>
            {prev ? (
              <Link href={`/learn/${course.slug}/lessons/${prev.id}`}
                    className="group flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-line p-3.5 transition-colors hover:border-line-strong hover:bg-line/25">
                <ArrowLeft className="h-4 w-4 shrink-0 text-muted" strokeWidth={2} />
                <span className="min-w-0">
                  <span className="block font-mono text-2xs uppercase tracking-wide text-muted">{t("lesson.prev")}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-heading">{prev.title}</span>
                </span>
              </Link>
            ) : <span className="flex-1" />}
            {next ? (
              <Link href={`/learn/${course.slug}/lessons/${next.id}`}
                    className="group flex min-w-0 flex-1 items-center justify-end gap-3 rounded-lg border border-line p-3.5 text-right transition-colors hover:border-line-strong hover:bg-line/25">
                <span className="min-w-0">
                  <span className="block font-mono text-2xs uppercase tracking-wide text-muted">{t("lesson.next")}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-heading">{next.title}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted" strokeWidth={2} />
              </Link>
            ) : (
              <Link href={`/learn/${course.slug}`}
                    className="flex flex-1 items-center justify-end gap-2 rounded-lg border border-line p-3.5 text-right">
                <span className="text-[13px] text-heading">{t("lesson.backToCourse", "Back to course")}</span>
                <Compass className="h-4 w-4 text-muted" strokeWidth={2} />
              </Link>
            )}
          </nav>
        </article>

        {/* ── Rail: tutor + course contents ──────────────────────────────── */}
        <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
          <TutorPanel lessonId={lesson.id} lessonTitle={lesson.title} courseTitle={course.title} />

          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
              <p className="flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.12em] text-muted">
                <BookOpen className="h-3 w-3" strokeWidth={2.2} /> {t("lesson.contents")}
              </p>
              <span className="font-mono text-2xs tabular text-muted">{completedCount}/{flat.length}</span>
            </div>
            <ol className="max-h-[420px] overflow-y-auto py-1">
              {modules.map((m) => (
                <li key={m.id}>
                  <p className="px-4 pb-1 pt-2.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">{m.title}</p>
                  {m.lessons.map((l) => {
                    const active = l.id === lesson.id;
                    return (
                      <Link
                        key={l.id}
                        href={`/learn/${course.slug}/lessons/${l.id}`}
                        className={[
                          "flex items-start gap-2 px-4 py-1.5 text-[12.5px] leading-snug transition-colors",
                          active ? "border-l-2 border-accent bg-line/40 text-heading" : "border-l-2 border-transparent text-body hover:bg-line/25 hover:text-heading",
                        ].join(" ")}
                      >
                        <span className="mt-[3px] font-mono text-[9.5px] tabular text-muted">{String(l.order + 1).padStart(2, "0")}</span>
                        <span className="min-w-0 flex-1">{l.title}</span>
                      </Link>
                    );
                  })}
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-lg border border-line bg-line/25 p-4">
            <p className="flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.12em] text-muted">
              <FileText className="h-3 w-3" strokeWidth={2.2} /> {t("lesson.remember")}
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-body">
              {t("lesson.rememberBody")}
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
