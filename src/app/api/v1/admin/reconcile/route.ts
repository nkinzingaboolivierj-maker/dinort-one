import { ok, fail } from "@/lib/api";
import { requireRole } from "@/lib/api";
import { reconcilePayments } from "@/lib/reconciliation";

export const dynamic = "force-dynamic";

/**
 * Admin: run payment reconciliation on demand.
 * Also scheduled via cron in production (see docs/DEPLOYMENT.md).
 */
export async function POST(req: Request) {
  const session = await requireRole(["ADMIN"]);
  if (!session) return fail("Forbidden — admin only", 403, "FORBIDDEN");

  const body = await req.json().catch(() => ({}));
  const report = await reconcilePayments({ olderThanMinutes: Number(body?.olderThanMinutes ?? 15), limit: Number(body?.limit ?? 100) });
  return ok(report);
}
