import Link from "next/link";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Meter } from "@/components/ui/data";
import { currentUser } from "@/lib/session";
import { Radar as RadarIcon, Building2, MapPin, ArrowUpRight, Briefcase, Banknote, Globe, Info } from "lucide-react";

export const dynamic = "force-dynamic";

const TYPES = ["ALL", "JOB", "FREELANCE", "PROJECT", "CONTRACT", "INTERNSHIP", "SCHOLARSHIP", "GRANT"] as const;

const TYPE_LABEL: Record<string, string> = {
  ALL: "Everything",
  JOB: "Full-time",
  FREELANCE: "Freelance",
  PROJECT: "Project",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
  SCHOLARSHIP: "Scholarship",
  GRANT: "Grant",
};

/**
 * Opportunity fit, computed the same way the Radar route computes it:
 *   0.6 × skill coverage + 0.4 × evidence fit
 * Shown here so the list never presents a ranking that cannot be explained.
 */
function scoreOpportunity(requiredSkills: string[], verified: Set<string>, demonstrated: Set<string>) {
  if (requiredSkills.length === 0) return { coverage: null, fit: null, score: null, missing: [] as string[] };
  const missing = requiredSkills.filter((s) => !verified.has(s) && !demonstrated.has(s));
  const coverage = (requiredSkills.length - missing.length) / requiredSkills.length;
  const fit = requiredSkills.filter((s) => verified.has(s)).length / requiredSkills.length;
  return { coverage, fit, score: 0.6 * coverage + 0.4 * fit, missing };
}

export default async function OpportunitiesPage({ searchParams }: { searchParams: { type?: string } }) {
  const user = await currentUser();
  const type = (searchParams.type ?? "ALL").toUpperCase();

  const opps = await db.opportunity.findMany({
    where: { status: "OPEN", ...(TYPES.includes(type as any) && type !== "ALL" ? { type: type as any } : {}) },
    include: { organization: true, skills: { include: { skill: true } } },
    orderBy: [{ isSponsored: "desc" }, { createdAt: "desc" }],
    take: 60,
  });

  const counts = await db.opportunity.groupBy({ by: ["type"], where: { status: "OPEN" }, _count: { _all: true } });
  const countOf = (t: string) => (t === "ALL" ? counts.reduce((n, c) => n + c._count._all, 0) : counts.find((c) => c.type === t)?._count._all ?? 0);

  const verified = new Set((user?.skills ?? []).filter((s) => s.status === "VERIFIED").map((s) => s.skill.name));
  const demonstrated = new Set((user?.skills ?? []).filter((s) => s.status === "DEMONSTRATED").map((s) => s.skill.name));

  const scored = opps
    .map((o) => ({ o, ...scoreOpportunity(o.skills.map((s) => s.skill.name), verified, demonstrated) }))
    // Score first; when several roles saturate at 100 the one that asks for more
    // of the skills you hold is the stronger signal — a one-skill role proves less.
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || b.o.skills.length - a.o.skills.length);

  const withScore = scored.filter((s) => s.score !== null);
  const best = withScore[0];

  return (
    <AppShell>
      <header className="border-b border-line pb-7">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="eyebrow">Opportunities</p>
            <h1 className="mt-2.5 text-3xl display-tight text-balance sm:text-4xl">
              Roles you can be matched to, with the maths attached.
            </h1>
            <p className="mt-2.5 max-w-[64ch] text-sm leading-relaxed text-muted">
              Matching reads the skills on your passport that carry evidence. Nothing here guesses at
              your potential — if a row scores well, it is because your verified skills cover what the role asks for.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/opportunities/radar"><Button size="sm" variant="secondary"><RadarIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> Open Radar</Button></Link>
          </div>
        </div>
      </header>

      {/* Filter rail */}
      <nav className="mt-6 flex flex-wrap gap-1.5" aria-label="Opportunity types">
        {TYPES.map((t) => {
          const active = type === t;
          return (
            <Link
              key={t}
              href={t === "ALL" ? "/opportunities" : `/opportunities?type=${t}`}
              className={[
                "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150",
                active ? "bg-brand text-brand-fg" : "text-body hover:bg-line/60 hover:text-heading",
              ].join(" ")}
            >
              {TYPE_LABEL[t]}
              <span className={active ? "font-mono text-2xs opacity-70" : "font-mono text-2xs text-muted"}>{countOf(t)}</span>
            </Link>
          );
        })}
      </nav>

      {/* If every role is fully covered, a ranked list is arithmetically true and
          informationally empty. Admit it rather than printing a wall of 100s. */}
      {withScore.length > 1 && withScore.every((s) => (s.score ?? 0) >= 0.999) && (
        <div className="mt-6 flex items-start gap-3 rounded-lg border border-line bg-line/25 p-4">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
          <p className="text-[13px] leading-relaxed text-body">
            <span className="font-medium text-heading">Every open role is fully covered by your passport.</span>{" "}
            That is a fact about this dataset, not a claim that you are a perfect fit for all of them —
            roles are ranked by how many held skills they ask for, which is the only discrimination left.
            As employers post more specific roles, the ordering will spread.
          </p>
        </div>
      )}

      {/* Best match banner — only when a real match exists */}
      {best && best.score !== null && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface px-5 py-4">
          <div className="min-w-0">
            <p className="eyebrow">Best fit in this view</p>
            <p className="mt-1.5 truncate text-[15px] font-medium text-heading">{best.o.title}</p>
            <p className="mt-0.5 text-xs text-muted">
              {best.missing.length === 0
                ? "Every required skill is on your passport."
                : `${best.missing.length} skill${best.missing.length === 1 ? "" : "s"} missing: ${best.missing.slice(0, 3).join(", ")}`}
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="font-mono text-2xs uppercase tracking-wide text-muted">readiness</p>
              <p className="font-display text-2xl tabular leading-none text-heading" style={{ fontWeight: 500 }}>
                {Math.round((best.score ?? 0) * 100)}
              </p>
            </div>
            <Link href={`/opportunities/${best.o.slug}`}><Button size="sm">View role</Button></Link>
          </div>
        </div>
      )}

      {scored.length === 0 ? (
        <Card className="mt-6">
          <CardBody className="py-14 text-center">
            <Briefcase className="mx-auto h-6 w-6 text-muted" strokeWidth={1.5} />
            <p className="mt-3 text-sm font-medium text-heading">No open opportunities in this category</p>
            <p className="mx-auto mt-1.5 max-w-[44ch] text-xs leading-relaxed text-muted">
              Employers post roles here. Every posting publishes its required skills, which is what makes matching possible.
            </p>
            <Link href="/opportunities" className="mt-4 inline-block"><Button size="sm" variant="secondary">Show everything</Button></Link>
          </CardBody>
        </Card>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
          {scored.map(({ o, coverage, fit, score, missing }, i) => (
            <Link
              key={o.id}
              href={`/opportunities/${o.slug}`}
              className={`group grid gap-4 px-5 py-5 transition-colors duration-150 hover:bg-line/25 lg:grid-cols-[1fr_120px_170px_96px] lg:items-center ${i > 0 ? "border-t border-line" : ""}`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{TYPE_LABEL[o.type] ?? o.type}</Badge>
                  <span className="font-mono text-2xs uppercase tracking-wide text-muted">{String(o.workMode).replace(/_/g, " ").toLowerCase()}</span>
                  {o.isSponsored && <Badge variant="sponsored">sponsored</Badge>}
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-[15px] font-medium leading-snug text-heading">
                  {o.title}
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" strokeWidth={2} />
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-2xs text-muted">
                  {o.organization && <span className="flex items-center gap-1"><Building2 className="h-3 w-3" strokeWidth={2} />{o.organization.name}</span>}
                  <span className="flex items-center gap-1">
                    {o.workMode === "REMOTE" ? <Globe className="h-3 w-3" strokeWidth={2} /> : <MapPin className="h-3 w-3" strokeWidth={2} />}
                    {o.location ?? "Global"}
                  </span>
                  {o.salaryMinor ? (
                    <span className="flex items-center gap-1"><Banknote className="h-3 w-3" strokeWidth={2} />{o.currency} {(o.salaryMinor / 100).toLocaleString()}</span>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {o.skills.slice(0, 3).map((s) => {
                  const held = verified.has(s.skill.name);
                  const demo = demonstrated.has(s.skill.name);
                  return (
                    <span
                      key={s.id}
                      className={[
                        "rounded-full px-2 py-0.5 text-2xs",
                        held ? "bg-jade-50 text-jade-700 dark:bg-jade-500/15 dark:text-jade-300"
                        : demo ? "bg-line text-body"
                        : "border border-dashed border-line-strong text-muted",
                      ].join(" ")}
                      title={held ? "Verified on your passport" : demo ? "Demonstrated, not yet verified" : "Not on your passport"}
                    >
                      {s.skill.name}
                    </span>
                  );
                })}
                {o.skills.length > 3 && <span className="font-mono text-2xs text-muted">+{o.skills.length - 3}</span>}
              </div>

              <div className="space-y-1.5">
                {score === null ? (
                  <p className="text-2xs text-muted">No skills listed</p>
                ) : (
                  <>
                    <Meter label="" value={coverage} size="sm" tone="jade" />
                    <p className="font-mono text-2xs tabular text-muted">
                      cover {Math.round((coverage ?? 0) * 100)} · fit {Math.round((fit ?? 0) * 100)}
                    </p>
                  </>
                )}
              </div>

              <div className="flex items-baseline justify-between gap-2 lg:flex-col lg:items-end">
                <span className="font-mono text-2xs uppercase tracking-wide text-muted lg:hidden">readiness</span>
                <span className="font-display text-xl tabular leading-none text-heading" style={{ fontWeight: 500 }}>
                  {score === null ? "—" : Math.round(score * 100)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <p className="mt-5 max-w-[76ch] text-xs leading-relaxed text-muted">
        Readiness = 60% of required skills held + 40% of those held with verification. A skill you have claimed but not
        proven counts toward coverage, never toward fit — which is why the same role can rank differently for two people
        with identical skill lists.
      </p>
    </AppShell>
  );
}
