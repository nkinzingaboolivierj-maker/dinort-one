import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { BOOKS } from "@content/curriculum/books";
import { BookProse } from "@/components/learn/BookProse";
import { TutorPanel } from "@/components/learn/TutorPanel";
import { ArrowLeft, Clock, BookOpen, PenLine, Quote, ArrowUpRight, GraduationCap } from "lucide-react";

export function generateStaticParams() {
  return BOOKS.map((b) => ({ slug: b.slug }));
}

export default function BookPage({ params }: { params: { slug: string } }) {
  const book = BOOKS.find((b) => b.slug === params.slug);
  if (!book) notFound();

  const idx = BOOKS.findIndex((b) => b.slug === book.slug);
  const next = BOOKS[idx + 1];
  let sectionNo = 0;

  return (
    <AppShell>
      <Link href="/library" className="inline-flex items-center gap-1.5 text-[13px] text-muted transition-colors hover:text-heading">
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} /> Library
      </Link>

      {/* Title page */}
      <header className="mt-4 border-b border-line pb-8">
        <p className="eyebrow">Volume {String(idx + 1).padStart(2, "0")} · {book.skill}</p>
        <h1 className="mt-3 max-w-[22ch] text-balance font-display text-[2.2rem] leading-[1.08] text-heading sm:text-[2.9rem]"
            style={{ fontWeight: 460, letterSpacing: "-0.03em" }}>
          {book.title}
        </h1>
        <p className="mt-3 max-w-[52ch] font-display text-[1.05rem] italic leading-snug text-muted" style={{ fontWeight: 400 }}>
          {book.subtitle}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-2xs uppercase tracking-wide text-muted">
          <Badge variant={book.level === "BEGINNER" ? "success" : book.level === "ADVANCED" ? "warning" : "navy"} dot>
            {book.level.toLowerCase()}
          </Badge>
          <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" strokeWidth={2.2} />{book.chapters.length} chapters</span>
          <span className="flex items-center gap-1"><Clock className="h-3 w-3" strokeWidth={2.2} />{book.readingMinutes} min</span>
          <span className="flex items-center gap-1"><PenLine className="h-3 w-3" strokeWidth={2.2} />{book.exercises.length} exercises</span>
        </div>
      </header>

      <div className="mt-7 grid gap-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start">
        {/* Contents rail */}
        <aside className="hidden lg:sticky lg:top-20 lg:block">
          <p className="eyebrow">Contents</p>
          <ol className="mt-3 space-y-1">
            {book.chapters.map((c, i) => (
              <li key={c.title}>
                <a
                  href={`#ch-${i}`}
                  className="group flex items-baseline gap-2 rounded-md px-2 py-1.5 text-[12.5px] leading-snug text-body transition-colors hover:bg-line/40 hover:text-heading"
                >
                  <span className="font-mono text-[10px] tabular text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">{c.title}</span>
                </a>
              </li>
            ))}
          </ol>

          <div className="mt-4 rounded-md border border-line bg-line/20 p-3">
            <p className="text-[11.5px] leading-relaxed text-muted">
              Read it once for the argument. Do the exercise at the end of each chapter if you want it to stick.
            </p>
          </div>

          <div className="mt-4">
            <TutorPanel bookSlug={book.slug} lessonTitle={book.title} courseTitle={book.skill} />
          </div>
        </aside>

        {/* Body */}
        <article className="min-w-0">
          {book.chapters.map((chapter, ci) => (
            <section key={chapter.title} id={`ch-${ci}`} className="scroll-mt-24 border-b border-line pb-9 [&:not(:first-child)]:pt-9">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[11px] tabular text-accent">CH {String(ci + 1).padStart(2, "0")}</span>
                <h2 className="font-display text-[1.5rem] leading-tight text-heading" style={{ fontWeight: 500, letterSpacing: "-0.02em" }}>
                  {chapter.title}
                </h2>
              </div>

              <div className="mt-4 space-y-6">
                {chapter.sections.map((s) => {
                  sectionNo += 1;
                  return (
                    <section key={s.heading}>
                      <h3 className="text-[13px] font-medium uppercase tracking-[0.06em] text-heading">{s.heading}</h3>
                      <BookProse text={s.body} />
                    </section>
                  );
                })}
              </div>
            </section>
          ))}

          {/* Exercises */}
          <section className="mt-9 rounded-lg border border-line bg-surface">
            <div className="flex items-center justify-between gap-3 border-b border-line bg-accent/[0.04] px-5 py-3.5">
              <p className="flex items-center gap-2 text-[13px] font-medium text-heading">
                <PenLine className="h-3.5 w-3.5 text-accent" strokeWidth={2} /> Exercises
              </p>
              <span className="font-mono text-2xs uppercase tracking-wide text-muted">do at least one</span>
            </div>
            <ol className="divide-y divide-line">
              {book.exercises.map((e, i) => (
                <li key={e.title} className="flex gap-3.5 px-5 py-4">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line font-mono text-[10px] text-muted">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-medium text-heading">{e.title}</p>
                    <p className="mt-1 max-w-[68ch] text-[13px] leading-relaxed text-body">{e.brief}</p>
                    <p className="mt-1.5 font-mono text-[10px] uppercase tracking-wide text-muted">{e.minutes} min</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Sources */}
          <section className="mt-6 rounded-lg border border-line p-5">
            <p className="flex items-center gap-2 eyebrow">
              <Quote className="h-2.5 w-2.5" strokeWidth={2.6} /> Sources &amp; further reading
            </p>
            <ul className="mt-3 space-y-1.5">
              {book.sources.map((s) => (
                <li key={s} className="flex gap-2 text-[12.5px] leading-relaxed text-body">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-line pt-3 text-[11px] leading-relaxed text-muted">
              The writing here is original. Where an idea belongs to someone else, it is named above and not presented as ours.
            </p>
          </section>

          {/* Continue */}
          <nav className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <Link href="/library" className="text-[13px] text-muted transition-colors hover:text-heading">← Library</Link>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={book.relatedCourse ? `/learn/${book.relatedCourse}` : "/learn"}
                className="inline-flex items-center gap-1.5 text-[13px] text-body transition-colors hover:text-heading"
              >
                <GraduationCap className="h-3.5 w-3.5" strokeWidth={2} />
                {book.relatedCourse ? "Practise this in the course" : "Browse courses"}
              </Link>
              {next && (
                <Link href={`/library/${next.slug}`} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-heading">
                  {next.title} <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                </Link>
              )}
            </div>
          </nav>
        </article>
      </div>
    </AppShell>
  );
}
