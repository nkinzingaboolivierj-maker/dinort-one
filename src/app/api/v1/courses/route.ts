import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { courseCreateSchema } from "@/lib/validation";
import { serializeCourse } from "@/lib/serializers";
import { checkEntitlement } from "@/lib/entitlements";
import { audit } from "@/lib/audit";
export const dynamic = "force-dynamic";
export async function GET() {
  const courses = await db.course.findMany({ where: { status: "PUBLISHED" }, include: { skills: { include: { skill: true } }, modules: { include: { lessons: true } } }, take: 50 });
  return ok(courses.map(serializeCourse));
}
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const user = await db.user.findUnique({ where: { id: (session.user as any).id }, include: { subscription: true } });
  const plan = user?.subscription?.plan ?? "FREE";
  const check = checkEntitlement(plan, "publish_course");
  if (!check.allowed) return fail("Publishing courses requires Plus plan or higher", 403, "ENTITLEMENT_REQUIRED", { plan, entitlement: "publish_course" });
  const body = await req.json().catch(() => null);
  const parsed = courseCreateSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());
  const { skillIds, ...courseData } = parsed.data;
  const course = await db.course.create({ data: { ...courseData, slug: parsed.data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(), creatorId: user!.id, status: "DRAFT", skills: { create: skillIds.map((skillId) => ({ skillId })) } }, include: { skills: { include: { skill: true } } } });
  await audit(user!.id, "COURSE_CREATE", "Course", course.id);
  return ok(serializeCourse(course), 201);
}
