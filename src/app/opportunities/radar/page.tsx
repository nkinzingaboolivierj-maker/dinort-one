"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "@/components/ui/data";
import { ArrowUpRight, BookOpen, Compass, Target, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

type Closer = { kind: string; title: string; href: string };
type Missing = { name: string; closesWith: Closer[] };
type Item = {
  opportunityId: string; title: string; organization: string | null; type: string;
  workMode: string | null; location: string | null; hasSkillCoverage: number;
  missingSkills: Missing[]; fitScore: number; readiness: number; verdict: string; why: string;
};

const VERDICT: Record<string, { label: string; tone: "success" | "default" | "warning" | "outline"; meaning: string }> = {
  ready: { label: "Ready", tone: "success", meaning: "You can apply today" },
  near: { label: "Near", tone: "default", meaning: "One or two skills away" },
  stretch: { label: "Stretch", tone: "warning", meaning: "A real gap — still worth a plan" },
};

export default function RadarPage() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(12);

  const load = async (n = limit) => {
    setLoading(true);
    setErr("");
    try {
      const r = await fetch(`/api/v1/opportunities/radar?limit=${n}`);
      const j = await r.json();
      if (j.success) setData(j.data);
      else setErr(j?.error?.message ?? "Could not scan");
    } catch {
      setErr("Network error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const items: Item[] = data?.items ?? [];
  const ready = items.filter((i) => i.verdict === "ready").length;
  const near = items.filter((i) => i.verdict === "near").length;
  const gapCounts = new Map<string, number>();
  for (const i of items) for (const m of i.missingSkills) gapCounts.set(m.name, (gapCounts.get(m.name) ?? 0) + 1);
  const topGaps = [...gapCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <AppShell>
      <header className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-7">
        <div className="min-w-0">
          <p className="eyebrow">Opportunities · readiness</p>
          <h1 className="mt-2.5 text-3xl display-tight sm:text-4xl">Opportunity Radar</h1>
          <p className="mt-2.5 max-w-[64ch] text-sm leading-relaxed text-muted">
            Readiness is <span className="font-medium text-heading">60% skill coverage + 40% evidence similarity</span>.
            Both components are printed on every card, and each missing skill resolves to the exact
            course or mission that closes it.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => load()} disabled={loading}>
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} strokeWidth={2} /> Rescan
        </Button>
      </header>

      {err && <Card className="mt-6"><CardBody><p className="text-sm text-crimson-600 dark:text-crimson-300">{err}</p></CardBody></Card>}
      {loading && !data && (
        <div className="mt-7 space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-24 rounded-lg" />)}</div>
      )}

      {data && (
        <>
          {/* Summary strip */}
          <div className="mt-7 grid gap-3 sm:grid-cols-4">
            {[
              { k: "Roles scanned", v: items.length, sub: `${data.skillsConsidered} skills considered` },
              { k: "Ready now", v: ready, sub: "Apply today", tone: "text-jade-600 dark:text-jade-300" },
              { k: "One skill away", v: near, sub: "Worth a two-week plan", tone: "text-heading" },
              { k: "Distinct gaps", v: gapCounts.size, sub: "Across all roles", tone: "text-heading" },
            ].map((s) => (
              <Card key={s.k}>
                <CardBody className="py-4">
                  <p className="eyebrow">{s.k}</p>
                  <p className={cn("mt-2 font-display text-3xl tabular leading-none", s.tone ?? "text-heading")} style={{ fontWeight: 500 }}>
                    {s.v}
                  </p>
                  <p className="mt-1.5 text-xs text-muted">{s.sub}</p>
                </CardBody>
              </Card>
            ))}
          </div>

          {topGaps.length > 0 && (
            <Card className="mt-5">
              <CardBody className="py-4">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-accent" strokeWidth={1.8} />
                    <p className="text-sm font-medium text-heading">Where the market is asking</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {topGaps.map(([name, count]) => (
                      <Badge key={name} variant="outline">
                        {name} <span className="font-mono text-2xs text-muted">×{count}</span>
                      </Badge>
                    ))}
                  </div>
                  <p className="ml-auto text-xs text-muted">Close the ones that repeat — that is leverage.</p>
                </div>
              </CardBody>
            </Card>
          )}

          {/* Role list */}
          <div className="mt-5 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {items.map((it) => {
              const v = VERDICT[it.verdict] ?? VERDICT.stretch;
              return (
                <article key={it.opportunityId} className="grid gap-5 p-5 transition-colors hover:bg-line/20 sm:grid-cols-[auto_1fr_auto] sm:items-center">
                  <div className="flex items-center gap-4">
                    <ScoreRing value={it.readiness} size={64} thickness={5} tone={it.verdict === "ready" ? "jade" : it.verdict === "near" ? "brand" : "amber"} />
                    <div className="sm:hidden">
                      <Badge variant={v.tone} dot>{v.label}</Badge>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-heading">{it.title}</h2>
                      <Badge variant={v.tone} dot className="hidden sm:inline-flex">{v.label}</Badge>
                      <span className="text-2xs uppercase tracking-[0.1em] text-muted">{it.type.replace("_", " ")}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {it.organization ?? "DINORT"} · {it.location ?? "Remote"} · {it.workMode ?? "On-site"}
                    </p>

                    {/* The two halves of readiness, each drawn, so the formula is checkable. */}
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-2xs uppercase tracking-wide text-muted">coverage</span>
                        <div className="h-1 w-16 overflow-hidden rounded-full bg-line" title={`${Math.round(it.hasSkillCoverage * 100)}% of required skills held`}>
                          <div className="h-full rounded-full bg-jade-500" style={{ width: `${Math.round(it.hasSkillCoverage * 100)}%` }} />
                        </div>
                        <span className="font-mono text-2xs tabular text-heading">{Math.round(it.hasSkillCoverage * 100)}%</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-2xs uppercase tracking-wide text-muted">fit</span>
                        <div className="h-1 w-16 overflow-hidden rounded-full bg-line" title={`evidence similarity ${it.fitScore.toFixed(2)}`}>
                          <div className="h-full rounded-full bg-ink-600 dark:bg-ink-300" style={{ width: `${Math.round(it.fitScore * 100)}%` }} />
                        </div>
                        <span className="font-mono text-2xs tabular text-heading">{it.fitScore.toFixed(2)}</span>
                      </div>
                      <span className="font-mono text-2xs text-muted">
                        = 0.6·coverage + 0.4·fit = <span className="text-heading">{it.readiness.toFixed(2)}</span>
                      </span>
                    </div>

                    {it.missingSkills.length > 0 ? (
                      <div className="mt-3 space-y-1.5">
                        {it.missingSkills.slice(0, 3).map((m) => (
                          <div key={m.name} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                            <span className="text-muted">Missing</span>
                            <span className="font-medium text-heading">{m.name}</span>
                            {m.closesWith.slice(0, 2).map((c) => (
                              <Link key={c.href} href={c.href} className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-muted transition-colors hover:border-line-strong hover:text-heading">
                                {c.kind === "course" ? <BookOpen className="h-2.5 w-2.5" strokeWidth={2} /> : <Compass className="h-2.5 w-2.5" strokeWidth={2} />}
                                {c.title.length > 34 ? c.title.slice(0, 34) + "…" : c.title}
                              </Link>
                            ))}
                          </div>
                        ))}
                        {it.missingSkills.length > 3 && (
                          <p className="text-xs text-muted">+{it.missingSkills.length - 3} more gaps</p>
                        )}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-jade-600 dark:text-jade-300">No skill gaps — your evidence already covers this brief.</p>
                    )}
                  </div>

                  <div className="shrink-0 self-start pt-1 sm:self-center">
                    <Link href={`/opportunities`} className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-xs font-medium text-heading transition-colors hover:border-line-strong hover:bg-line/40">
                      View role <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
                    </Link>
                  </div>
                </article>
              );
            })}
            {items.length === 0 && (
              <div className="p-10 text-center">
                <p className="text-sm text-muted">No open opportunities matched this scan.</p>
              </div>
            )}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-muted">
            {data.note} · scan cost is rate-limited to 20 per minute per account.
          </p>
        </>
      )}
    </AppShell>
  );
}
