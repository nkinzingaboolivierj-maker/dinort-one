import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { currentUser } from "@/lib/session";
import { Building2 } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function OrganizationsPage() {
  const user = await currentUser();
  if (!user) redirect("/signin");
  const memberships = await db.organizationMember.findMany({
    where: { userId: user.id },
    include: { organization: { include: { _count: { select: { members: true, opportunities: true, courses: true, missions: true } } } } },
  });
  return (
    <AppShell>
      <div className="mb-6"><h1 className="text-3xl font-bold tracking-tight">Organizations</h1><p className="mt-2 text-muted">Employer, school, NGO, government and creator organizations — verification, members, hiring, courses and missions.</p></div>
      {memberships.length === 0 ? (
        <Card><CardTitle>No organizations yet</CardTitle><CardDescription>Organizations are created by employers, schools and programs. Contact DINORT to register one.</CardDescription></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {memberships.map((m) => (
            <Card key={m.id}>
              <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Building2 className="h-5 w-5 text-heading" /><CardTitle>{m.organization.name}</CardTitle></div>{m.organization.verified && <Badge variant="success">Verified</Badge>}</div>
              <CardDescription className="mt-1">{m.organization.type} · {m.role}</CardDescription>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
                <div className="rounded-xl bg-line/40 p-2"><p className="text-lg font-bold">{m.organization._count.members}</p><p className="text-xs text-muted">Members</p></div>
                <div className="rounded-xl bg-line/40 p-2"><p className="text-lg font-bold">{m.organization._count.opportunities}</p><p className="text-xs text-muted">Opportunities</p></div>
                <div className="rounded-xl bg-line/40 p-2"><p className="text-lg font-bold">{m.organization._count.missions}</p><p className="text-xs text-muted">Missions</p></div>
              </div>
              <Link href={`/organizations/${m.organization.slug}`} className="mt-3 block"><Button variant="secondary" className="w-full">Open dashboard</Button></Link>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
