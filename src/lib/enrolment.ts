import { db } from "@/lib/db";

/**
 * Enrolment progress = completed lessons ÷ total lessons, recomputed from rows.
 * Never incremented by hand — an increment can drift, a recount cannot.
 */
export async function recalcEnrolment(userId: string, courseId: string) {
  const modules = await db.module.findMany({ where: { courseId }, select: { id: true } });
  const lessons = await db.lesson.findMany({
    where: { moduleId: { in: modules.map((m) => m.id) } },
    select: { id: true },
  });
  if (lessons.length === 0) return 0;

  const done = await db.lessonProgress.count({
    where: { userId, lessonId: { in: lessons.map((l) => l.id) }, completed: true },
  });
  const pct = Math.round((done / lessons.length) * 100);

  await db.enrollment.upsert({
    where: { userId_courseId: { userId, courseId } },
    update: { progressPct: pct, completedAt: pct >= 100 ? new Date() : null },
    create: { userId, courseId, progressPct: pct, completedAt: pct >= 100 ? new Date() : null },
  });
  return pct;
}
