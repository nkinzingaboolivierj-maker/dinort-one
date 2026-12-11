import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { currentUser } from "@/lib/session";
import { computeMatch } from "@/lib/matching";
import { ApplyForm } from "./ApplyForm";
import { Building2, MapPin, Clock, Sparkles } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function OpportunityPage({ params }: { params: { slug: string } }) {
  const opp = await db.opportunity.findUnique({
    where: { slug: params.slug },
    include: { organization: true, skills: { include: { skill: true } }, _count: { select: { applications: true } } },
  });
  if (!opp) notFound();
  const user = await currentUser();
  let match: any = null;
  let applied = false;
  if (user) {
    const requiredSkillIds = opp.skills.map((s) => s.skillId);
    const userSkillIds = user.skills.map((s) => s.skillId);
    const verifiedSkillIds = user.skills.filter((s) => s.status === "VERIFIED").map((s) => s.skillId);
    const evidenceCount = await db.evidence.count({ where: { userId: user.id } });
    const experienceCount = await db.experience.count({ where: { userId: user.id } });
    match = computeMatch({ requiredSkillIds, userSkillIds, verifiedSkillIds, evidenceCount, experienceCount });
    applied = Boolean(await db.application.findFirst({ where: { opportunityId: opp.id, userId: user.id } }));
  }
  return (
    <AppShell>
      <Link href="/opportunities" className="text-sm text-muted hover:underline">← All opportunities</Link>
      <div className="mt-3 mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2"><Badge variant="navy">{opp.type}</Badge><Badge>{opp.workMode}</Badge>{opp.isSponsored && <Badge variant="sponsored">Sponsored — labeled</Badge>}</div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">{opp.title}</h1>
          <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted">
            {opp.organization && <span className="flex items-center gap-1"><Building2 className="h-4 w-4" />{opp.organization.name}{opp.organization.verified && " · Verified"}</span>}
            <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{opp.location ?? "Global"}</span>
            {opp.salaryMinor ? <span>{opp.currency} {(opp.salaryMinor / 100).toLocaleString()}</span> : null}
            {opp.deadline && <span className="flex items-center gap-1"><Clock className="h-4 w-4" />Closes {new Date(opp.deadline).toLocaleDateString()}</span>}
          </div>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Card><CardTitle>About this opportunity</CardTitle><p className="mt-2 whitespace-pre-wrap text-sm text-body">{opp.description}</p></Card>
          <Card>
            <div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-heading" /><CardTitle>Why this match?</CardTitle></div>
            {match ? (
              <>
                <div className="mt-3 flex items-baseline gap-2"><span className="text-4xl font-bold">{match.score}%</span><span className="text-sm text-muted">evidence-based match</span></div>
                <ul className="mt-3 space-y-1.5 text-sm text-body">{match.explanation.map((e: string, i: number) => <li key={i} className="flex gap-2"><span className="text-heading">→</span>{e}</li>)}</ul>
              </>
            ) : (
              <CardDescription className="mt-2"><Link href="/signin" className="font-semibold text-heading underline">Log in</Link> to see your match explanation based on verified skills and evidence.</CardDescription>
            )}
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardTitle>{applied ? "Application submitted" : "Apply"}</CardTitle>
            <CardDescription>Applications go to the employer with your Career Passport summary. AI screening is labeled and never the sole basis for rejection in high-impact roles.</CardDescription>
            {applied ? <Badge variant="success" className="mt-3">Applied</Badge> : user ? <ApplyForm opportunityId={opp.id} /> : <Link href="/signin" className="mt-3 block"><span className="font-semibold text-heading underline text-sm">Log in to apply</span></Link>}
            <p className="mt-3 text-xs text-muted">{opp._count.applications} applicants</p>
          </Card>
          <Card>
            <CardTitle>Required skills</CardTitle>
            <div className="mt-2 flex flex-wrap gap-1.5">{opp.skills.map((s) => <Badge key={s.id} variant={s.required ? "navy" : "default"}>{s.skill.name}</Badge>)}</div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
