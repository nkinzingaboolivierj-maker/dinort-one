import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
export default function Page() {
  return <AppShell><div className="mb-8"><h1 className="text-3xl font-bold tracking-tight">Workspace</h1><p className="mt-2 text-muted">DINORT ONE — Learn → Build → Prove → Verify → Connect → Work → Grow</p></div>
<Card><CardTitle>Project workspace</CardTitle><CardDescription>Team, tasks, notes, AI, files, calendar, meetings, budget and timeline — in one place.</CardDescription></Card>
</AppShell>;
}
