import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { ATLAS, atlasCounts } from "@content/curriculum/world/marked";
import { getT } from "@/lib/i18n-server";
import { ArrowUpRight, BookOpen, CircleDashed, Compass, Layers } from "lucide-react";

export const dynamic = "force-dynamic";

/**
 * The World Subject Atlas.
 *
 * The page an 18-year-old needs before choosing a field: everything humans teach,
 * grouped honestly, with a clear marker for what this platform has actually
 * authored. The gap count is on the page on purpose — a catalogue that hides what
 * is missing is a brochure, not a catalogue.
 */
export default function SubjectsPage() {
  const { t } = getT();
  const counts = atlasCounts();

  return (
    <AppShell>
      <header className="border-b border-line pb-7">
        <p className="eyebrow">{t("atlas.eyebrow")}</p>
        <h1 className="mt-2.5 max-w-[26ch] text-balance text-3xl display-tight sm:text-4xl">
          {t("atlas.title")}
        </h1>
        <p className="mt-2.5 max-w-[64ch] text-sm leading-relaxed text-muted">{t("atlas.sub")}</p>

        <dl className="mt-7 grid grid-cols-2 divide-x divide-line overflow-hidden rounded-lg border border-line bg-surface sm:grid-cols-4">
          {[
            { k: t("atlas.domains"), v: counts.domains },
            { k: t("atlas.subjects"), v: counts.subjects },
            { k: t("atlas.authored"), v: counts.authored },
            { k: t("atlas.gaps"), v: counts.gaps },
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

      <div className="mt-7 space-y-4">
        {ATLAS.map((domain) => {
          const authored = domain.subjects.filter((s) => s.authored).length;
          return (
            <section key={domain.key} className="overflow-hidden rounded-lg border border-line bg-surface">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-3.5">
                <div className="min-w-0">
                  <h2 className="flex items-center gap-2 text-[14px] font-medium text-heading">
                    <Layers className="h-3.5 w-3.5 text-muted" strokeWidth={2} />
                    {domain.name}
                  </h2>
                  <p className="mt-1 max-w-[76ch] text-[12.5px] leading-relaxed text-muted">{domain.blurb}</p>
                </div>
                <span className="shrink-0 font-mono text-2xs uppercase tracking-wide text-muted">
                  {authored}/{domain.subjects.length} {t("atlas.authoredLower")}
                </span>
              </div>

              <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
                {domain.subjects.map((s) => {
                  const body = (
                    <>
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-[13px] font-medium leading-snug text-heading">{s.name}</span>
                        {s.authored ? (
                          <Badge variant="success" dot>{t("atlas.open")}</Badge>
                        ) : (
                          <span className="flex shrink-0 items-center gap-1 font-mono text-[9px] uppercase tracking-wide text-muted/70">
                            <CircleDashed className="h-2.5 w-2.5" strokeWidth={2.4} />
                            {t("atlas.notYet")}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-[11.5px] leading-relaxed text-muted">{s.scope}</span>
                    </>
                  );
                  return (
                    <li key={s.slug} className="bg-surface">
                      {s.authored && s.course ? (
                        <Link
                          href={`/learn/${s.course}`}
                          className="group flex h-full flex-col p-4 transition-colors hover:bg-line/25"
                        >
                          {body}
                          <span className="mt-2 inline-flex items-center gap-1 text-2xs text-accent opacity-0 transition-opacity group-hover:opacity-100">
                            {t("atlas.openCourse")} <ArrowUpRight className="h-2.5 w-2.5" strokeWidth={2.4} />
                          </span>
                        </Link>
                      ) : (
                        <div className="flex h-full flex-col p-4">{body}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-line bg-line/25 p-4">
        <Compass className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
        <p className="text-[13px] leading-relaxed text-body">
          <span className="font-medium text-heading">{t("atlas.honestyTitle")}</span> {t("atlas.honestyBody")}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 rounded-md border border-line px-3.5 py-2 text-[13px] font-medium text-heading transition-colors hover:border-line-strong hover:bg-line/30"
        >
          <BookOpen className="h-3.5 w-3.5" strokeWidth={2} /> {t("atlas.browseCourses")}
        </Link>
      </div>
    </AppShell>
  );
}
