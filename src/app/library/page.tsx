import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { BOOKS } from "@content/curriculum/books";
import { inline } from "@/lib/markdown";
import { BookOpen, Clock, ArrowUpRight, Library, Sparkles, Quote } from "lucide-react";
import { getT } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

const LEVEL: Record<string, { tone: "success" | "navy" | "warning"; key: string }> = {
  BEGINNER: { tone: "success", key: "library.beginner" },
  INTERMEDIATE: { tone: "navy", key: "library.intermediate" },
  ADVANCED: { tone: "warning", key: "library.advanced" },
};

export default function LibraryPage() {
  const { t } = getT();
  const totalChapters = BOOKS.reduce((n, b) => n + b.chapters.reduce((m, c) => m + c.sections.length, 0), 0);
  const totalMinutes = BOOKS.reduce((n, b) => n + b.readingMinutes, 0);

  return (
    <AppShell>
      <header className="border-b border-line pb-7">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="eyebrow">{t("nav.library")}</p>
            <h1 className="mt-2.5 max-w-[24ch] text-balance text-3xl display-tight sm:text-4xl">
              {t("library.title")}
            </h1>
            <p className="mt-2.5 max-w-[64ch] text-sm leading-relaxed text-muted">
              {t("library.sub")}
            </p>
          </div>
        </div>

        <dl className="mt-7 grid grid-cols-3 divide-x divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {[
            { k: t("library.volumes"), v: BOOKS.length },
            { k: t("library.sections"), v: totalChapters },
            { k: t("library.readingTime"), v: `${Math.round(totalMinutes / 60)}h` },
          ].map((s) => (
            <div key={s.k} className="px-5 py-4">
              <dt className="eyebrow">{s.k}</dt>
              <dd className="mt-1.5 font-display text-2xl tabular leading-none text-heading" style={{ fontWeight: 500 }}>{s.v}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-6 space-y-4">
        {BOOKS.map((b, i) => {
          const lvl = LEVEL[b.level];
          return (
            <Link
              key={b.slug}
              href={`/library/${b.slug}`}
              className="group grid gap-5 rounded-xl border border-line bg-surface p-5 transition-colors hover:border-line-strong sm:grid-cols-[52px_minmax(0,1fr)_180px] sm:items-start sm:p-6"
            >
              {/* Spine */}
              <div className="hidden sm:block">
                <div className="flex h-[68px] w-[46px] flex-col items-center justify-center rounded-sm border border-line bg-line/40">
                  <span className="font-display text-[1.1rem] leading-none text-heading" style={{ fontWeight: 500 }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-1 h-px w-4 bg-accent" aria-hidden />
                </div>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={lvl.tone} dot>{t(lvl.key)}</Badge>
                  <span className="rounded-full bg-line/60 px-2 py-0.5 text-2xs text-body">{b.skill}</span>
                </div>
                <p className="mt-2 flex items-center gap-1.5 font-display text-[1.25rem] leading-snug text-heading" style={{ fontWeight: 500, letterSpacing: "-0.015em" }}>
                  {b.title}
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" strokeWidth={2} />
                </p>
                <p className="mt-0.5 text-[13px] text-muted">{b.subtitle}</p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-2xs uppercase tracking-wide text-muted">
                  <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" strokeWidth={2.2} />{b.chapters.length} {t("library.chapters")}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" strokeWidth={2.2} />{b.readingMinutes} min</span>
                  <span>{b.exercises.length} {t("library.exercises")}</span>
                  {b.relatedCourse && <span className="text-accent">{t("library.companion")}</span>}
                </div>
              </div>

              <div className="rounded-md border border-line bg-line/20 p-3">
                <p className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  <Quote className="h-2.5 w-2.5" strokeWidth={2.6} /> {t("library.opensWith", "opens with")}
                </p>
                <p
                  className="mt-1.5 line-clamp-3 text-[11.5px] leading-relaxed text-body"
                  dangerouslySetInnerHTML={{ __html: inline(b.chapters[0]?.sections[0]?.body.split("\n\n")[0] ?? "") }}
                />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-line bg-line/25 p-4">
        <Library className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
        <p className="text-[13px] leading-relaxed text-body">
{t("library.why")}
        </p>
      </div>
    </AppShell>
  );
}
