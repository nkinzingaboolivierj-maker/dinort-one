import { db } from "@/lib/db";
import { requireRole, ok, fail } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() {
  const session = await requireRole(["ADMIN"]);
  if (!session) return fail("Forbidden", 403, "FORBIDDEN");
  return ok(await db.featureFlag.findMany());
}
export async function POST(req: Request) {
  const session = await requireRole(["ADMIN"]);
  if (!session) return fail("Forbidden", 403, "FORBIDDEN");
  const body = await req.json().catch(() => null);
  if (!body?.key) return fail("key required", 422, "VALIDATION");
  const flag = await db.featureFlag.upsert({ where: { key: body.key }, update: { enabled: body.enabled, rolloutPct: body.rolloutPct, targeting: body.targeting }, create: { key: body.key, enabled: body.enabled ?? false, rolloutPct: body.rolloutPct ?? 0, targeting: body.targeting ?? {} } });
  return ok(flag);
}
