import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { currentUser } from "@/lib/session";
import { HiringBuilder } from "./HiringBuilder";
export const dynamic = "force-dynamic";
export default async function OrgDashboard({ params }: { params: { slug: string } }) {
  const user = await currentUser();
  if (!user) redirect("/signin");
  const org = await db.organization.findUnique({
    where: { slug: params.slug },
    include: {
      opportunities: { include: { _count: { select: { applications: true } } }, orderBy: { createdAt: "desc" }, take: 20 },
      missions: { take: 10 },
      members: { include: { user: { select: { name: true, email: true } } } },
    },
  });
  if (!org) notFound();
  const membership = await db.organizationMember.findFirst({ where: { organizationId: org.id, userId: user.id } });
  if (!membership) notFound();
  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div><div className="flex items-center gap-2"><h1 className="text-3xl font-bold tracking-tight">{org.name}</h1>{org.verified && <Badge variant="success">Verified</Badge>}</div><p className="mt-2 text-muted">{org.type} · {org.location ?? "Global"} · {org.members.length} members</p></div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Card>
            <CardTitle>Open opportunities</CardTitle>
            {org.opportunities.length === 0 ? <CardDescription className="mt-2">Nothing posted yet — use the AI job builder on the right.</CardDescription> : (
              <ul className="mt-3 divide-y divide-dinort-gray100">
                {org.opportunities.map((o) => (
                  <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                    <span>{o.title}</span>
                    <span className="flex items-center gap-2"><Badge>{o.type}</Badge><span className="text-xs text-muted">{o._count.applications} applicants</span></span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card>
            <CardTitle>Team</CardTitle>
            <ul className="mt-2 space-y-1.5 text-sm">{org.members.map((m) => <li key={m.id} className="flex justify-between"><span>{m.user.name}</span><Badge>{m.role}</Badge></li>)}</ul>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardTitle>AI job builder</CardTitle>
            <CardDescription>Draft a fair, evidence-based listing. You approve before it publishes. Never include age, gender, ethnicity, religion or disability in screening criteria.</CardDescription>
            <HiringBuilder organizationId={org.id} />
          </Card>
          <Card>
            <CardTitle>Hiring missions</CardTitle>
            <CardDescription>Post a real brief, assess with rubric + human review. AI never decides alone.</CardDescription>
            <p className="mt-2 text-sm text-muted">{org.missions.length} missions</p>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
