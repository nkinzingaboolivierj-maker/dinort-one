import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { serializeUser } from "@/lib/serializers";
export const dynamic = "force-dynamic";
export async function GET() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const user = await db.user.findUnique({ where: { id: (session.user as any).id }, include: { profile: true, skills: { include: { skill: true } }, subscription: true, wallet: true } });
  return ok(serializeUser(user));
}
