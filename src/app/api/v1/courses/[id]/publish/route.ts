import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { checkEntitlement } from "@/lib/entitlements";
import { audit } from "@/lib/audit";
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const user = await db.user.findUnique({ where: { id: (session.user as any).id }, include: { subscription: true } });
  const plan = user?.subscription?.plan ?? "FREE";
  if (!checkEntitlement(plan, "publish_course").allowed) return fail("Entitlement required: publish_course", 403, "ENTITLEMENT_REQUIRED");
  const course = await db.course.update({ where: { id: params.id }, data: { status: "PUBLISHED" } });
  await audit(user!.id, "COURSE_PUBLISH", "Course", course.id);
  return ok(course);
}
