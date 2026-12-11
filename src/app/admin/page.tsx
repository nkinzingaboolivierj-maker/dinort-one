import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { SystemStatus } from "@/components/admin/SystemStatus";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const PANELS: [string, string][] = [
  ["Users", "Manage, verify, suspend, export"],
  ["Organizations", "Verification, members, billing"],
  ["Trust & Safety", "Risk queue, reports, disputes, fraud"],
  ["AI Control", "Models, prompts, cost, quality, overrides"],
  ["Billing", "Subscriptions, payments, payouts, reconciliation"],
  ["Feature Flags", "Rollout by %, country, org, plan"],
  ["System Health", "Measured readiness — see the panel below"],
  ["Audit Logs", "Every sensitive action, admin included"],
];

export default async function Admin() {
  // This page carries no tenant data, but an administration surface should not render for a caller
  // who is not signed in: it maps what exists and invites probing. The operational data behind it
  // (/api/v1/admin/overview) was already role-gated; the shell should be too.
  const user = await currentUser();
  if (!user) redirect("/signin");
  if (user.role !== "ADMIN" && user.role !== "MODERATOR") redirect("/dashboard");

  return (
    <AppShell>
      <h1 className="mb-2 text-3xl font-bold tracking-tight">Admin Control Plane</h1>
      <p className="mb-6 text-muted">
        Command center for DINORT ONE — people, product, AI and platform operations.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PANELS.map(([title, description]) => (
          <Card key={title}>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </Card>
        ))}
      </div>
      <div className="mt-6">
        <a
          href="/admin/operations"
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-brand-fg"
        >
          Open Operations — media pipeline, semantic index, reconciliation →
        </a>
      </div>
      <Card className="mt-6">
        <SystemStatus />
      </Card>
    </AppShell>
  );
}
