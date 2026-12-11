import Link from "next/link";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Target } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function MissionsPage() {
  const missions = await db.mission.findMany({ where: { status: "PUBLISHED" }, include: { skills: { include: { skill: true } } }, orderBy: { createdAt: "desc" }, take: 40 });
  return (
    <AppShell>
      <div className="mb-8"><h1 className="text-3xl font-bold tracking-tight">Missions</h1><p className="mt-2 max-w-2xl text-muted">Practice, projects, assessments and real-world work. Submit text, video, audio, images, PDF, code or URLs — assessed with evidence and timestamped feedback.</p></div>
      <div className="grid gap-4 sm:grid-cols-2">
        {missions.map((m) => (
          <Card key={m.id} className="flex flex-col">
            <div className="flex items-center gap-2"><Badge variant={m.type === "HIRING" ? "navy" : "default"}>{m.type.replace(/_/g, " ")}</Badge><Badge>{m.difficulty}</Badge></div>
            <CardTitle className="mt-3">{m.title}</CardTitle>
            <CardDescription className="line-clamp-3">{m.description}</CardDescription>
            <div className="mt-3 flex flex-wrap gap-1.5">{m.skills.map((s) => <span key={s.id} className="rounded-full bg-line/60 px-2 py-0.5 text-xs">{s.skill.name}</span>)}</div>
            <div className="mt-4 flex items-center gap-4 text-xs text-muted"><span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />~{m.estimatedMinutes ?? 60} min</span><span className="flex items-center gap-1"><Target className="h-3.5 w-3.5" />{m.skills.length} skills</span></div>
            <Link href={`/missions/${m.slug}`} className="mt-4"><Button className="w-full">Start mission</Button></Link>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
