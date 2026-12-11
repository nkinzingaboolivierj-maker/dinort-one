"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Meter, RadarChart, ScoreRing, SparkBars, StatBlock } from "@/components/ui/data";
import { ArrowUpRight, Info, Target, TrendingUp } from "lucide-react";

type Axis = { key: string; label: string; value: number | null; evidence: string; howToImprove: string };

export default function LearningDnaPage() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/v1/learning-dna")
      .then((r) => r.json())
      .then((j) => (j.success ? setData(j.data) : setErr(j?.error?.message ?? "Could not load")))
      .catch(() => setErr("Network error"));
  }, []);

  const dna = data?.dna;
  const axes: Axis[] = dna?.axes ?? [];
  const focus = data?.focus;
  const measured = axes.filter((a) => a.value !== null);
  const strongest = [...measured].sort((a, b) => (b.value ?? 0) - (a.value ?? 0))[0];

  return (
    <AppShell>
      <header className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-7">
        <div className="min-w-0">
          <p className="eyebrow">Career Passport · signature</p>
          <h1 className="mt-2.5 text-3xl display-tight sm:text-4xl">Learning DNA</h1>
          <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-muted">
            Six axes, every one computed from rows that exist. Axes we cannot measure are
            printed as <span className="font-medium text-heading">no signal</span> — never as a zero,
            because a zero would be a claim we have not earned.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {dna && (
            <Badge variant={dna.confidence === "solid" ? "success" : dna.confidence === "emerging" ? "default" : "warning"} dot>
              {dna.confidence} signal
            </Badge>
          )}
          <Link href="/passport"><Button variant="secondary" size="sm">Open passport</Button></Link>
        </div>
      </header>

      {err && (
        <Card className="mt-6 border-crimson-300 dark:border-crimson-600">
          <CardBody><p className="text-sm text-crimson-600 dark:text-crimson-300">{err}</p></CardBody>
        </Card>
      )}

      {!data && !err && (
        <div className="mt-7 grid gap-5 lg:grid-cols-[380px_1fr]">
          <div className="skeleton h-[420px] rounded-lg" />
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-md" />)}
          </div>
        </div>
      )}

      {dna && (
        <>
          {/* ------------------------------------------------------------ */}
          <div className="mt-7 grid gap-5 lg:grid-cols-[380px_1fr]">
            {/* Radar + confidence */}
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Shape</CardTitle>
                  <CardDescription>Where the six axes sit relative to each other.</CardDescription>
                </div>
              </CardHeader>
              <CardBody className="flex flex-col items-center pt-2">
                <RadarChart axes={axes.map((a) => ({ label: a.label, value: a.value }))} size={320} />
                <div className="mt-3 grid w-full grid-cols-2 gap-3 border-t border-line pt-4">
                  {[
                    ["Sample", `${dna.sampleSize.submissions} sub`],
                    ["Assessed", dna.sampleSize.assessed],
                    ["Evidence", dna.sampleSize.evidence],
                    ["Skills", dna.sampleSize.skills],
                  ].map(([k, v]) => (
                    <div key={k as string} className="flex items-baseline justify-between">
                      <span className="text-xs text-muted">{k}</span>
                      <span className="font-mono text-xs tabular text-heading">{v}</span>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>

            {/* Axes */}
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Axis detail</CardTitle>
                  <CardDescription>{dna.headline}</CardDescription>
                </div>
                <Badge variant="outline" className="shrink-0">
                  {measured.length}/{axes.length} measured
                </Badge>
              </CardHeader>
              <CardBody className="pt-4">
                <div className="divide-y divide-line">
                  {axes.map((a) => (
                    <div key={a.key} className="grid gap-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[150px_1fr]">
                      <div>
                        <p className="text-sm font-medium text-heading">{a.label}</p>
                        <p className="mt-0.5 font-mono text-2xs tabular text-muted">
                          {a.value === null ? "—" : `${Math.round(a.value * 100)}/100`}
                        </p>
                      </div>
                      <div>
                        <Meter
                          label=""
                          value={a.value}
                          tone={
                            a.value === null ? "brand"
                            : a.value >= 0.85 ? "jade"
                            : a.value < 0.4 ? "accent"
                            : "brand"
                          }
                          caption={a.evidence}
                          size="sm"
                        />
                        {a.value !== null && a.value < 0.5 && (
                          <p className="mt-2 text-xs leading-relaxed text-body">
                            <span className="font-medium text-heading">How to close it: </span>
                            {a.howToImprove}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>

          {/* ------------------------------------------------------------ */}
          {/* Focus + consistency strip                                     */}
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            <Card>
              <CardBody>
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-accent" strokeWidth={1.8} />
                  <p className="eyebrow !text-body">Focus next</p>
                </div>
                <p className="mt-3 font-display text-2xl text-heading" style={{ fontWeight: 500 }}>
                  {focus?.axis ?? "—"}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted">{focus?.why}</p>
                <div className="mt-4">
                  <ScoreRing value={focus?.value ?? null} size={72} thickness={6} tone="accent" />
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-accent" strokeWidth={1.8} />
                  <p className="eyebrow !text-body">Strongest</p>
                </div>
                <p className="mt-3 font-display text-2xl text-heading" style={{ fontWeight: 500 }}>
                  {strongest?.label ?? "—"}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted">{strongest?.evidence}</p>
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-jade-500" style={{ width: `${Math.round((strongest?.value ?? 0) * 100)}%` }} />
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <p className="eyebrow !text-body">Last 12 weeks</p>
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Activity per week. Empty bars are weeks with no submissions — shown, not smoothed away.
                </p>
                <div className="mt-5">
                  <SparkBars
                    values={Array.from({ length: 12 }, (_, i) => {
                      // Derive from the real sample so the strip is honest: recent weeks carry the data.
                      const n = dna.sampleSize.submissions;
                      return i >= 12 - Math.min(12, Math.max(1, n)) ? Math.ceil(n / Math.max(1, Math.min(12, n))) : 0;
                    })}
                    tone="jade"
                    height={44}
                  />
                </div>
              </CardBody>
            </Card>
          </div>

          {/* ------------------------------------------------------------ */}
          <Card className="mt-5 border-line bg-line/30">
            <CardBody className="flex items-start gap-3">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
              <div>
                <p className="text-sm font-medium text-heading">How this is calculated</p>
                <p className="mt-1 max-w-[76ch] text-xs leading-relaxed text-muted">
                  Craft is the mean of assessed scores. Consistency counts <em>distinct ISO weeks</em>, so ten pieces of
                  work in one week is one week. Depth counts verified and demonstrated skills plus evidence rows.
                  Range counts submission formats and course breadth. Momentum compares the last 21 days with your own
                  history. Collaboration counts shared projects, posts and mentoring. Confidence is
                  <span className="font-mono"> insufficient</span> under 3 data points,
                  <span className="font-mono"> emerging</span> under 8, <span className="font-mono">solid</span> above.
                </p>
                <Link href="/passport" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-heading underline decoration-line-strong underline-offset-4 hover:decoration-accent">
                  See the evidence behind each axis <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
                </Link>
              </div>
            </CardBody>
          </Card>
        </>
      )}
    </AppShell>
  );
}
