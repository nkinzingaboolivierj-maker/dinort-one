import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { mentorshipRequestSchema } from "@/lib/validation";
import { notify } from "@/lib/notifications";
export const dynamic = "force-dynamic";
export async function GET() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id;
  const list = await db.mentorship.findMany({ where: { OR: [{ mentorId: userId }, { menteeId: userId }] }, include: { mentor: { include: { profile: true } }, mentee: { include: { profile: true } } }, orderBy: { createdAt: "desc" } });
  return ok(list);
}
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const body = await req.json().catch(() => null);
  const menteeId = (session.user as any).id;
  let mentorId: string | undefined = body?.mentorId;
  if (!mentorId && body?.mentorEmail) {
    const mentor = await db.user.findUnique({ where: { email: String(body.mentorEmail).toLowerCase() } });
    if (!mentor) return fail("No DINORT account with that email", 404, "NOT_FOUND");
    mentorId = mentor.id;
  }
  const parsed = mentorshipRequestSchema.safeParse({ mentorId, topic: body?.topic, scheduledAt: body?.scheduledAt });
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());
  if (parsed.data.mentorId === menteeId) return fail("Cannot mentor yourself", 422, "VALIDATION");
  const existing = await db.mentorship.findFirst({ where: { mentorId: parsed.data.mentorId, menteeId, status: { in: ["PENDING", "ACCEPTED"] } } });
  if (existing) return ok({ mentorship: existing, alreadyRequested: true });
  const m = await db.mentorship.create({ data: { mentorId: parsed.data.mentorId, menteeId, topic: parsed.data.topic, scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : undefined } });
  await notify(parsed.data.mentorId, "MENTORSHIP_REQUEST", "New mentorship request", parsed.data.topic);
  return ok(m, 201);
}
