import { requireSession, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { recalcEnrolment } from "@/lib/enrolment";

/**
 * Submit a practice task.
 *
 * A task produces evidence. Completing it marks the lesson done — but the
 * submission is stored separately and permanently, so a reviewer can later
 * check what was actually handed in rather than trusting a checkbox.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id as string;

  const body = await req.json().catch(() => null);
  const taskId = body?.taskId as string | undefined;
  const text = typeof body?.body === "string" ? body.body.trim() : "";
  const link = typeof body?.link === "string" ? body.link.trim() : "";

  if (!taskId) return fail("taskId is required", 422, "VALIDATION");
  if (text.length < 40) {
    return fail("Write at least a sentence or two — a task with an empty submission is not evidence.", 422, "TOO_SHORT");
  }
  if (link && !/^https?:\/\//i.test(link)) {
    return fail("The link must start with http:// or https://", 422, "BAD_LINK");
  }

  const task = await db.lessonTask.findUnique({
    where: { id: taskId },
    include: { lesson: { select: { id: true, module: { select: { courseId: true } } } } },
  });
  if (!task) return fail("Task not found", 404, "NOT_FOUND");

  const existing = await db.lessonTaskSubmission.findFirst({ where: { taskId, userId } });
  const submission = existing
    ? await db.lessonTaskSubmission.update({
        where: { id: existing.id },
        data: { body: text, link: link || null, status: "SUBMITTED", feedback: null, score: null },
      })
    : await db.lessonTaskSubmission.create({
        data: { taskId, userId, body: text, link: link || null },
      });

  await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId: task.lesson.id } },
    update: { completed: true, completedAt: new Date() },
    create: { userId, lessonId: task.lesson.id, completed: true, completedAt: new Date() },
  });

  const pct = await recalcEnrolment(userId, task.lesson.module.courseId);

  return ok({ submissionId: submission.id, progressPct: pct });
}

/** Nobody can review their own work — this endpoint is for the learner's view only. */
export async function GET(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id as string;
  const taskId = new URL(req.url).searchParams.get("taskId");
  if (!taskId) return fail("taskId is required", 422, "VALIDATION");

  const sub = await db.lessonTaskSubmission.findFirst({ where: { taskId, userId } });
  return ok({ submission: sub });
}
