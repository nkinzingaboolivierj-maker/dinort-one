import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
export default function Page() {
  return <AppShell><div className="mb-8"><h1 className="text-3xl font-bold tracking-tight">Portfolio</h1><p className="mt-2 text-muted">DINORT ONE — Learn → Build → Prove → Verify → Connect → Work → Grow</p></div>
<div className="grid gap-4 sm:grid-cols-3">{[1,2,3].map((i) => <Card key={i}><CardTitle>Featured project {i}</CardTitle><CardDescription>Media, roles, skills, collaborators, assessments and external links. You control publishing.</CardDescription></Card>)}</div>
</AppShell>;
}
