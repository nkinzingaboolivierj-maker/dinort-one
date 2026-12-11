import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { missionCreateSchema } from "@/lib/validation";
import { serializeMission } from "@/lib/serializers";
import { checkEntitlement } from "@/lib/entitlements";
export const dynamic = "force-dynamic";
export async function GET() {
  const missions = await db.mission.findMany({ where: { status: "PUBLISHED" }, include: { skills: { include: { skill: true } } }, take: 50 });
  return ok(missions.map(serializeMission));
}
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const user = await db.user.findUnique({ where: { id: (session.user as any).id }, include: { subscription: true } });
  if (!checkEntitlement(user?.subscription?.plan ?? "FREE", "publish_mission").allowed) return fail("Entitlement required: publish_mission", 403, "ENTITLEMENT_REQUIRED");
  const body = await req.json().catch(() => null);
  const parsed = missionCreateSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());
  const { skillIds, ...missionData } = parsed.data;
  const mission = await db.mission.create({ data: { ...missionData, slug: parsed.data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(), creatorId: user!.id, status: "DRAFT", skills: { create: skillIds.map((skillId) => ({ skillId })) } }, include: { skills: { include: { skill: true } } } });
  return ok(serializeMission(mission), 201);
}
