import { requireSession, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { recalcEnrolment } from "@/lib/enrolment";

/**
 * Mark a lesson complete. Refused when the lesson carries a practice task —
 * that lesson is completed by submitting work, not by clicking.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id as string;

  const body = await req.json().catch(() => null);
  const lessonId = body?.lessonId as string | undefined;
  const completed = body?.completed !== false;

  if (!lessonId) return fail("lessonId is required", 422, "VALIDATION");

  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: { _count: { select: { tasks: true } }, module: { select: { courseId: true } } },
  });
  if (!lesson) return fail("Lesson not found", 404, "NOT_FOUND");

  if (completed && lesson._count.tasks > 0) {
    return fail(
      "This lesson is completed by submitting its practice task, not by marking it done.",
      422,
      "TASK_REQUIRED",
    );
  }

  await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    update: { completed, completedAt: completed ? new Date() : null },
    create: { userId, lessonId, completed, completedAt: completed ? new Date() : null },
  });

  const pct = await recalcEnrolment(userId, lesson.module.courseId);
  return ok({ completed, progressPct: pct });
}
