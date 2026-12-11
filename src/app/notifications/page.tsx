import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { currentUser } from "@/lib/session";
export const dynamic = "force-dynamic";
export default async function NotificationsPage() {
  const user = await currentUser();
  if (!user) redirect("/signin");
  const items = await db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <AppShell>
      <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
      <p className="mt-2 text-muted">Course progress, missions, assessments, skill verification, applications, mentorship and payments.</p>
      <div className="mt-6 space-y-2">
        {items.length === 0 ? <Card><CardTitle>Nothing yet</CardTitle><CardDescription>Activity across DINORT appears here. Channel preferences live in Settings → Notifications.</CardDescription></Card> :
          items.map((n) => (
            <Card key={n.id} className="py-4">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-sm font-medium">{n.title}</p><p className="mt-0.5 text-sm text-muted">{n.body}</p></div>
                <div className="flex shrink-0 flex-col items-end gap-1"><Badge>{n.type}</Badge><span className="text-xs text-muted">{new Date(n.createdAt).toLocaleDateString()}</span></div>
              </div>
            </Card>
          ))}
      </div>
    </AppShell>
  );
}
