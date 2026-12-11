import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreRing, StatBlock, Meter } from "@/components/ui/data";
import { DinortMark } from "@/components/brand/marks";
import { currentUser } from "@/lib/session";
import { buildLearningDna } from "@/lib/learning-dna";
import { ArrowUpRight, Award, Download, FileText, Share2, ShieldCheck, FolderKanban, ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

const STATUS = {
  VERIFIED: { label: "Verified", tone: "success" as const, rank: 3 },
  DEMONSTRATED: { label: "Demonstrated", tone: "navy" as const, rank: 2 },
  INFERRED: { label: "Inferred", tone: "warning" as const, rank: 1 },
  SELF_REPORTED: { label: "Self-reported", tone: "default" as const, rank: 0 },
};

export default async function PassportPage() {
  const user = await currentUser();
  if (!user) redirect("/signin");

  const [projects, evidence, experiences, subs] = await Promise.all([
    db.project.findMany({ where: { ownerId: user.id }, orderBy: { createdAt: "desc" }, take: 12 }),
    db.evidence.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 12, include: { skill: true } }),
    db.experience.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 12 }),
    db.submission.findMany({ where: { userId: user.id }, include: { assessments: { select: { score: true } } }, orderBy: { createdAt: "desc" }, take: 60 }),
  ]);

  const verified = user.skills.filter((s) => s.status === "VERIFIED");
  const demonstrated = user.skills.filter((s) => s.status === "DEMONSTRATED");
  const grouped = (["VERIFIED", "DEMONSTRATED", "INFERRED", "SELF_REPORTED"] as const).map((key) => ({
    key,
    ...STATUS[key],
    skills: user.skills.filter((s) => s.status === key),
  }));

  const dna = buildLearningDna(
    {
      submissions: subs.map((s) => ({ createdAt: s.createdAt, type: s.type, status: s.status, score: s.assessments[0]?.score ?? null })),
      enrollments: user.enrollments.map((e) => ({ createdAt: e.createdAt, progress: e.progressPct, courseSkills: [] })),
      skills: user.skills.map((s) => ({ name: s.skill.name, status: s.status })),
      evidenceCount: evidence.length,
      distinctTypes: new Set(subs.map((s) => s.type)).size,
    },
    { projectsShared: 0, communityPosts: 0, mentorSessions: 0 },
  );

  const name = user.profile?.displayName ?? user.name;
  const credibility = user.skills.length ? verified.length / user.skills.length : 0;

  return (
    <AppShell>
      {/* ---------------------------------------------------------------- */}
      {/* Masthead — the passport is a document, so it opens like one.      */}
      {/* ---------------------------------------------------------------- */}
      <header className="relative overflow-hidden rounded-xl border border-line bg-surface">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-accent/60 via-accent/30 to-transparent" aria-hidden />
        <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-start sm:p-8">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <DinortMark size={20} className="text-brand" />
              <span className="mono-label">career passport</span>
              <span className="h-3 w-px bg-line-strong" aria-hidden />
              <Badge variant="outline" className="font-mono">{user.profile?.visibility ?? "PRIVATE"}</Badge>
            </div>

            <h1 className="mt-4 text-3xl display-tight text-balance sm:text-4xl">{name}</h1>
            <p className="mt-1.5 text-sm text-body">
              {user.profile?.headline ?? "Add a headline in Settings"} · {user.profile?.location ?? "Location not set"}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/passport/dna"><Button variant="secondary" size="sm">Learning DNA <ArrowUpRight className="h-3 w-3" strokeWidth={2} /></Button></Link>
              <Link href="/studio/reel"><Button variant="secondary" size="sm">Reel Director <ArrowUpRight className="h-3 w-3" strokeWidth={2} /></Button></Link>
              <Button variant="ghost" size="sm"><Download className="h-3.5 w-3.5" strokeWidth={1.8} /> Export</Button>
              <Button variant="ghost" size="sm"><Share2 className="h-3.5 w-3.5" strokeWidth={1.8} /> Share</Button>
            </div>
          </div>

          <div className="flex items-center gap-6 sm:flex-col sm:items-end">
            <ScoreRing value={credibility} label="verified" size={104} thickness={6} tone="jade" />
            <p className="max-w-[22ch] text-right text-xs leading-relaxed text-muted">
              {verified.length} of {user.skills.length} claims carry evidence and human review.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-line border-t border-line sm:grid-cols-4">
          {[
            { k: "Verified skills", v: verified.length, sub: "Human-reviewed" },
            { k: "Evidence", v: evidence.length, sub: "Artefacts on file" },
            { k: "Projects", v: projects.length, sub: "Portfolio pieces" },
            { k: "Credentials", v: user.credentials.length, sub: "Publicly verifiable" },
          ].map((s) => (
            <div key={s.k} className="px-5 py-4">
              <p className="eyebrow">{s.k}</p>
              <p className="mt-1.5 font-display text-2xl tabular leading-none text-heading" style={{ fontWeight: 500 }}>{s.v}</p>
              <p className="mt-1.5 text-2xs text-muted">{s.sub}</p>
            </div>
          ))}
        </div>
      </header>

      {/* ---------------------------------------------------------------- */}
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        {/* Skills by evidence strength */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-accent" strokeWidth={1.8} /> Skills, by how they were earned
              </CardTitle>
              <CardDescription>
                Self-reported is a claim. Verified is a claim someone checked against an artefact.
                The gap between them is the whole point.
              </CardDescription>
            </div>
          </CardHeader>
          <CardBody className="pt-4">
            {user.skills.length === 0 ? (
              <div className="rounded-md border border-dashed border-line-strong p-8 text-center">
                <p className="text-sm font-medium text-heading">No skills recorded yet</p>
                <p className="mx-auto mt-1.5 max-w-[40ch] text-xs text-muted">
                  Complete a mission and submit the work. Assessment creates evidence, and evidence creates skills.
                </p>
                <Link href="/missions" className="mt-4 inline-block"><Button size="sm" variant="secondary">Browse missions</Button></Link>
              </div>
            ) : (
              <div className="space-y-6">
                {grouped.filter((g) => g.skills.length > 0).map((g) => (
                  <div key={g.key}>
                    <div className="flex items-center gap-2">
                      <Badge variant={g.tone} dot>{g.label}</Badge>
                      <span className="font-mono text-2xs text-muted">{g.skills.length}</span>
                      <span className="h-px flex-1 bg-line" aria-hidden />
                    </div>
                    <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                      {g.skills.map((s) => (
                        <li key={s.id} className="flex items-baseline justify-between gap-2 rounded-md border border-line px-3 py-2">
                          <span className="min-w-0 truncate text-sm text-heading">{s.skill.name}</span>
                          <span className="shrink-0 font-mono text-2xs uppercase tracking-wide text-muted">
                            {s.level.replace(/_/g, " ").toLowerCase()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Right rail */}
        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Award className="h-4 w-4 text-accent" strokeWidth={1.8} /> Credentials</CardTitle></CardHeader>
            <CardBody className="space-y-2 pt-3">
              {user.credentials.length === 0 ? (
                <CardDescription>No credentials yet.</CardDescription>
              ) : user.credentials.map((c) => (
                <Link key={c.id} href={`/verify/${c.publicId}`} className="group block rounded-md border border-line p-3 transition-colors hover:border-line-strong hover:bg-line/30">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-snug text-heading">{c.title}</p>
                    <ExternalLink className="h-3 w-3 shrink-0 text-muted" strokeWidth={2} />
                  </div>
                  <p className="mt-1 font-mono text-2xs text-muted">{c.publicId}</p>
                </Link>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="h-4 w-4 text-accent" strokeWidth={1.8} /> Evidence</CardTitle></CardHeader>
            <CardBody className="pt-3">
              {evidence.length === 0 ? (
                <CardDescription>No evidence yet — submit work to create the first row.</CardDescription>
              ) : (
                <ul className="divide-y divide-line">
                  {evidence.slice(0, 6).map((e) => (
                    <li key={e.id} className="py-2.5 first:pt-0 last:pb-0">
                      <p className="truncate text-sm text-heading">{e.title}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-2xs text-muted">
                        <span className="font-mono uppercase">{e.type}</span>
                        {e.skill && <><span>·</span><span>{e.skill.name}</span></>}
                        {e.verified && <><span>·</span><span className="text-jade-600 dark:text-jade-300">verified</span></>}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FolderKanban className="h-4 w-4 text-accent" strokeWidth={1.8} /> Projects</CardTitle>
            <span className="font-mono text-2xs text-muted">{projects.length}</span>
          </CardHeader>
          <CardBody className="pt-3">
            {projects.length === 0 ? (
              <CardDescription>No projects on the passport yet.</CardDescription>
            ) : (
              <ul className="divide-y divide-line">
                {projects.map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-heading">{p.title}</p>
                      {p.description && <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">{p.description}</p>}
                    </div>
                    {p.featured && <Badge variant="sponsored" className="shrink-0">featured</Badge>}
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Signature axes</CardTitle>
            <Link href="/passport/dna" className="shrink-0 text-xs font-medium text-heading hover:underline underline-offset-4">Full DNA</Link>
          </CardHeader>
          <CardBody className="space-y-3 pt-3">
            {dna.axes.map((a) => (
              <Meter key={a.key} label={a.label} value={a.value} size="sm" tone={a.key === "collaboration" ? "accent" : "brand"} />
            ))}
          </CardBody>
        </Card>
      </div>

      {/* Empty experiences are common; say so plainly instead of an empty box. */}
      {experiences.length > 0 && (
        <Card className="mt-5">
          <CardHeader><CardTitle>Experience</CardTitle></CardHeader>
          <CardBody className="pt-3">
            <ul className="divide-y divide-line">
              {experiences.map((x) => (
                <li key={x.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-medium text-heading">{x.title}{x.organization ? ` · ${x.organization}` : ""}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {x.startDate ? new Date(x.startDate).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : "—"}
                    {x.endDate ? ` – ${new Date(x.endDate).toLocaleDateString(undefined, { month: "short", year: "numeric" })}` : " – present"}
                  </p>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}
    </AppShell>
  );
}
