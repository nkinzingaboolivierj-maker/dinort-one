import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { opportunityCreateSchema } from "@/lib/validation";
import { serializeOpportunity } from "@/lib/serializers";
import { emit } from "@/lib/events";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const opps = await db.opportunity.findMany({ where: { status: "OPEN", ...(type ? { type: type as any } : {}) }, include: { organization: true, skills: { include: { skill: true } } }, take: 50, orderBy: { createdAt: "desc" } });
  return ok(opps.map(serializeOpportunity));
}
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id;
  const body = await req.json().catch(() => null);
  const parsed = opportunityCreateSchema.safeParse(body);
  if (parsed.success && parsed.data.organizationId) {
    const role = (session.user as any).role;
    const member = await db.organizationMember.findFirst({ where: { organizationId: parsed.data.organizationId, userId } });
    if (!member && role !== "ADMIN") return fail("You are not a member of this organization", 403, "FORBIDDEN");
  }
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());
  const { skillIds, ...oppData } = parsed.data;
  const opp = await db.opportunity.create({ data: { ...oppData, slug: parsed.data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(), deadline: parsed.data.deadline ? new Date(parsed.data.deadline) : undefined, skills: { create: skillIds.map((skillId) => ({ skillId })) } }, include: { skills: { include: { skill: true } } } });
  await emit("opportunity.created", { opportunityId: opp.id });
  return ok(serializeOpportunity(opp), 201);
}
