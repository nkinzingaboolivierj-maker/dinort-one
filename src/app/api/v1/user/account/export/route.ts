import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { serializePassport } from "@/lib/serializers";
import { audit } from "@/lib/audit";
export async function GET(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id;
  const user = await db.user.findUnique({ where: { id: userId }, include: { profile: true, skills: { include: { skill: true } }, evidence: true, projects: true, experiences: true, credentials: true, enrollments: { include: { course: true } }, submissions: true, applications: true, payments: true, notifications: true } });
  await audit(userId, "ACCOUNT_EXPORT", "User", userId);
  return ok({ exportedAt: new Date().toISOString(), passport: serializePassport(user), raw: user });
}
