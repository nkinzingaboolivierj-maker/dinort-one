import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatBlock, Meter, ScoreRing } from "@/components/ui/data";
import { StageRibbon } from "@/components/brand/marks";
import { currentUser } from "@/lib/session";
import { computeMatch } from "@/lib/matching";
import { buildLearningDna } from "@/lib/learning-dna";
import { ArrowRight, ArrowUpRight, ClipboardCheck, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/signin");

  const [openMissions, opportunities, recentSubs, evidenceCount, assessedSubs] = await Promise.all([
    db.mission.findMany({ where: { status: "PUBLISHED" }, take: 3, orderBy: { createdAt: "desc" } }),
    db.opportunity.findMany({ where: { status: "OPEN" }, include: { skills: true, organization: true }, take: 3 }),
    db.submission.findMany({ where: { userId: user.id }, include: { assessments: true, mission: true }, orderBy: { createdAt: "desc" }, take: 4 }),
    db.evidence.count({ where: { userId: user.id } }),
    db.submission.findMany({ where: { userId: user.id }, include: { assessments: { select: { score: true } } }, orderBy: { createdAt: "desc" }, take: 60 }),
  ]);

  const verifiedSkills = user.skills.filter((s) => s.status === "VERIFIED");
  const userSkillIds = user.skills.map((s) => s.skillId);
  const verifiedIds = verifiedSkills.map((s) => s.skillId);
  const matches = opportunities.map((o) => ({
    o,
    m: computeMatch({
      requiredSkillIds: o.skills.map((s) => s.skillId),
      userSkillIds,
      verifiedSkillIds: verifiedIds,
      evidenceCount: user.credentials.length,
      experienceCount: user.enrollments.length,
    }),
  }));

  // Real DNA, computed from the same code path the API uses.
  const dna = buildLearningDna(
    {
      submissions: assessedSubs.map((s) => ({
        createdAt: s.createdAt,
        type: s.type,
        status: s.status,
        score: s.assessments[0]?.score ?? null,
      })),
      enrollments: user.enrollments.map((e) => ({ createdAt: e.createdAt, progress: e.progressPct, courseSkills: [] })),
      skills: user.skills.map((s) => ({ name: s.skill.name, status: s.status })),
      evidenceCount,
      distinctTypes: new Set(assessedSubs.map((s) => s.type)).size,
    },
    { projectsShared: 0, communityPosts: 0, mentorSessions: 0 },
  );

  const firstName = (user.profile?.displayName ?? user.name).split(" ")[0];
  const stage = verifiedSkills.length > 0 ? 5 : evidenceCount > 0 ? 3 : user.enrollments.length > 0 ? 1 : 0;
  const strongest = dna.axes.filter((a) => a.value !== null).sort((a, b) => (b.value ?? 0) - (a.value ?? 0))[0];
  const weakest = dna.axes.filter((a) => a.value !== null).sort((a, b) => (a.value ?? 0) - (b.value ?? 0))[0];

  return (
    <AppShell>
      {/* ---------------------------------------------------------------- */}
      <header className="border-b border-line pb-7">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="eyebrow">Your workspace</p>
            <h1 className="mt-2.5 text-3xl display-tight text-balance sm:text-4xl">
              {firstName}, here is where the evidence stands.
            </h1>
            <p className="mt-2.5 max-w-[58ch] text-sm leading-relaxed text-muted">
              {dna.headline}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/studio/reel"><Button variant="secondary" size="sm">Open studio</Button></Link>
            <Link href="/missions"><Button size="sm">Start a mission <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} /></Button></Link>
          </div>
        </div>
        <StageRibbon className="mt-6" active={stage} />
      </header>

      {/* ---------------------------------------------------------------- */}
      {/* Metrics + DNA                                                    */}
      {/* ---------------------------------------------------------------- */}
      <div className="mt-7 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardBody className="grid gap-7 sm:grid-cols-3">
            <StatBlock
              label="Verified skills"
              value={verifiedSkills.length}
              sub={verifiedSkills.length ? "Human-reviewed claims" : "Earn one by submitting assessed work"}
            />
            <StatBlock
              label="Evidence items"
              value={evidenceCount}
              sub="Artefacts tied to submissions"
            />
            <StatBlock
              label="Assessed work"
              value={assessedSubs.filter((s) => s.status === "ASSESSED").length}
              sub={`${user.subscription?.plan ?? "FREE"} plan`}
            />
          </CardBody>
          <div className="rule" />
          <CardBody className="pt-4">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Momentum</p>
              <Link href="/passport/dna" className="inline-flex items-center gap-1 text-xs font-medium text-heading hover:underline underline-offset-4">
                Full DNA <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
              </Link>
            </div>
            <div className="mt-4 space-y-3.5">
              {dna.axes.slice(0, 4).map((a) => (
                <Meter key={a.key} label={a.label} value={a.value} size="sm" tone={a.key === "collaboration" ? "accent" : "brand"} />
              ))}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Signal quality</CardTitle>
              <CardDescription>How much the numbers above can be trusted.</CardDescription>
            </div>
          </CardHeader>
          <CardBody className="flex flex-col items-center pt-5">
            <ScoreRing
              value={dna.confidence === "solid" ? 1 : dna.confidence === "emerging" ? 0.6 : 0.25}
              label={dna.confidence}
              size={124}
              tone={dna.confidence === "solid" ? "jade" : dna.confidence === "emerging" ? "brand" : "amber"}
            />
            <dl className="mt-6 grid w-full grid-cols-2 gap-x-4 gap-y-3 text-xs">
              {[
                ["Submissions", dna.sampleSize.submissions],
                ["Assessed", dna.sampleSize.assessed],
                ["Courses", dna.sampleSize.enrollments],
                ["Evidence", dna.sampleSize.evidence],
              ].map(([k, v]) => (
                <div key={k as string} className="flex items-baseline justify-between border-b border-line pb-1.5">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-mono tabular text-heading">{v}</dd>
                </div>
              ))}
            </dl>
            {weakest && (
              <p className="mt-4 w-full text-xs leading-relaxed text-muted">
                Focus next on <span className="font-medium text-heading">{weakest.label}</span> — {weakest.howToImprove}
              </p>
            )}
          </CardBody>
        </Card>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Next steps + notifications                                       */}
      {/* ---------------------------------------------------------------- */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-accent" strokeWidth={1.8} /> Next best actions
              </CardTitle>
              <CardDescription>Ranked by what moves your readiness most.</CardDescription>
            </div>
          </CardHeader>
          <CardBody className="pt-4">
            <ul className="divide-y divide-line">
              {openMissions.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-heading">{m.title}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {m.type} · ~{m.estimatedMinutes ?? 60} min
                    </p>
                  </div>
                  <Link href={`/missions/${m.slug}`} className="shrink-0">
                    <Button size="sm" variant="secondary">Start</Button>
                  </Link>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardBody className="pt-4">
            {recentSubs.length === 0 ? (
              <CardDescription>Nothing yet. Your first submission starts the record.</CardDescription>
            ) : (
              <ul className="space-y-3">
                {recentSubs.map((s) => {
                  const score = s.assessments[0]?.score;
                  return (
                    <li key={s.id} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-line-strong" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-heading">{s.mission?.title ?? s.type}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {s.status.toLowerCase().replace("_", " ")}
                          {score != null && <span className="font-mono tabular"> · {Math.round(score * 100)}</span>}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Matches                                                          */}
      {/* ---------------------------------------------------------------- */}
      <Card className="mt-5">
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" strokeWidth={1.8} /> Matches for you
            </CardTitle>
            <CardDescription>Skill coverage plus evidence similarity — both shown, never hidden.</CardDescription>
          </div>
          <Link href="/opportunities/radar" className="shrink-0 text-xs font-medium text-heading underline decoration-line-strong underline-offset-4 hover:decoration-accent">
            Open Radar
          </Link>
        </CardHeader>
        <CardBody className="grid gap-3 pt-4 sm:grid-cols-3">
          {matches.map(({ o, m }) => (
            <Link
              key={o.id}
              href={`/opportunities/${o.slug}`}
              className="group rounded-md border border-line p-4 transition-all duration-200 ease-editorial hover:-translate-y-px hover:border-line-strong hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium leading-snug text-heading">{o.title}</p>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
              </div>
              <p className="mt-1 text-xs text-muted">{o.organization?.name ?? "DINORT"}</p>
              <div className="mt-3.5 flex items-center gap-2">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-ink-700 dark:bg-ink-300" style={{ width: `${Math.round(m.score * 100)}%` }} />
                </div>
                <span className="font-mono text-2xs tabular text-muted">{Math.round(m.score * 100)}</span>
              </div>
            </Link>
          ))}
        </CardBody>
      </Card>
    </AppShell>
  );
}
