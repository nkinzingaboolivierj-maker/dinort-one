import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { emit } from "@/lib/events";
export const dynamic = "force-dynamic";
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id;
  const course = await db.course.findUnique({ where: { id: params.id } });
  if (!course) return fail("Course not found", 404, "NOT_FOUND");
  if (course.status !== "PUBLISHED") return fail("Course is not published", 409, "NOT_PUBLISHED");
  const enrollment = await db.enrollment.upsert({
    where: { userId_courseId: { userId, courseId: course.id } },
    update: {},
    create: { userId, courseId: course.id },
  });
  await emit("course.enrolled", { userId, courseId: course.id });
  return ok(enrollment, 201);
}
