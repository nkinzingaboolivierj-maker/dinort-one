import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { currentUser } from "@/lib/session";
import { SubmissionForm } from "./SubmissionForm";
export const dynamic = "force-dynamic";
export default async function MissionPage({ params }: { params: { slug: string } }) {
  const mission = await db.mission.findUnique({ where: { slug: params.slug }, include: { skills: { include: { skill: true } } } });
  if (!mission) notFound();
  const user = await currentUser();
  const mySubs = user ? await db.submission.findMany({ where: { userId: user.id, missionId: mission.id }, include: { assessments: true }, orderBy: { createdAt: "desc" } }) : [];
  return (
    <AppShell>
      <Link href="/missions" className="text-sm text-muted hover:underline">← All missions</Link>
      <div className="mt-2 mb-6">
        <div className="flex flex-wrap items-center gap-2"><Badge variant="navy">{mission.type}</Badge><Badge>{mission.difficulty}</Badge>{mission.estimatedMinutes && <Badge>~{mission.estimatedMinutes} min</Badge>}</div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">{mission.title}</h1>
        <p className="mt-2 max-w-3xl text-muted">{mission.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">{mission.skills.map((s) => <Badge key={s.id}>{s.skill.name}</Badge>)}</div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardTitle>Submit your work</CardTitle>
          <CardDescription>Accepted: video, image, audio, PDF, ZIP, code repo, text, or a live URL. AI assessments are clearly labeled and never the sole authority for high-impact decisions.</CardDescription>
          {user ? <SubmissionForm missionId={mission.id} /> : <p className="mt-4 text-sm"><Link href="/signin" className="font-semibold text-heading underline">Log in</Link> to submit.</p>}
        </Card>
        <div className="space-y-4">
          <Card>
            <CardTitle>Assessment criteria</CardTitle>
            <CardDescription>Rubric is versioned and stored with every assessment for auditability.</CardDescription>
            <pre className="mt-3 max-h-64 overflow-auto rounded-xl bg-line/40 p-3 text-xs">{JSON.stringify(mission.rubric ?? { criteria: ["Technique", "Story", "Craft", "Delivery"], weights: [0.3, 0.3, 0.25, 0.15] }, null, 2)}</pre>
          </Card>
          <Card>
            <CardTitle>Your submissions ({mySubs.length})</CardTitle>
            {mySubs.length === 0 ? <CardDescription>Nothing submitted yet.</CardDescription> : (
              <ul className="mt-2 space-y-2 text-sm">
                {mySubs.map((s) => (
                  <li key={s.id} className="rounded-xl border border-line p-3">
                    <div className="flex items-center justify-between"><span className="font-medium">{s.type}</span><Badge variant={s.status === "APPROVED" ? "success" : s.status === "REJECTED" ? "danger" : "default"}>{s.status}</Badge></div>
                    {s.assessments.length > 0 && <p className="mt-1 text-xs text-muted">AI score {Math.round((s.assessments[0].score ?? 0) * 100)}% · confidence {Math.round((s.assessments[0].confidence ?? 0) * 100)}% · {s.assessments[0].agent}</p>}
                    <Link href={`/submissions/${s.id}`} className="mt-1 inline-block text-xs font-semibold text-heading underline">View assessment</Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
