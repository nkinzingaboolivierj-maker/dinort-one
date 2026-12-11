import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { currentUser } from "@/lib/session";
export const dynamic = "force-dynamic";
export default async function ApplicationsPage() {
  const user = await currentUser();
  if (!user) redirect("/signin");
  const apps = await db.application.findMany({
    where: { userId: user.id },
    include: { opportunity: { include: { organization: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <AppShell>
      <h1 className="text-3xl font-bold tracking-tight">My applications</h1>
      <p className="mt-2 text-muted">Every application stores its match explanation and the evidence used.</p>
      <div className="mt-6 space-y-3">
        {apps.length === 0 ? <Card><CardTitle>No applications yet</CardTitle><CardDescription><Link href="/opportunities" className="font-semibold text-heading underline">Browse opportunities</Link></CardDescription></Card> :
          apps.map((a) => (
            <Card key={a.id}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><CardTitle>{a.opportunity.title}</CardTitle><CardDescription>{a.opportunity.organization?.name ?? "DINORT"} · applied {new Date(a.createdAt).toLocaleDateString()}</CardDescription></div>
                <div className="flex items-center gap-2"><Badge variant="navy">{a.matchScore ?? 0}% match</Badge><Badge>{a.status}</Badge></div>
              </div>
              {a.matchExplanation && <p className="mt-2 text-xs text-muted">Why: {a.matchExplanation}</p>}
            </Card>
          ))}
      </div>
    </AppShell>
  );
}
