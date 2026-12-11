import { requireSession, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { recalcEnrolment } from "@/lib/enrolment";
import { gradeQuiz } from "@/lib/quiz-grading";

/**
 * Score a quiz attempt.
 *
 * Grading happens on the server and the answer key never leaves it — the client
 * receives only what it needs to explain a result it has already produced.
 * Short answers are marked correct if any accepted string appears as a substring
 * of the normalised response, which matches how the questions are written
 * ("name one reason…" has many right phrasings).
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id as string;

  const body = await req.json().catch(() => null);
  const quizId = body?.quizId as string | undefined;
  const answers = (body?.answers ?? {}) as Record<string, string[]>;
  if (!quizId) return fail("quizId is required", 422, "VALIDATION");

  const quiz = await db.quiz.findUnique({
    where: { id: quizId },
    include: { questions: { orderBy: { order: "asc" } }, lesson: { select: { id: true, module: { select: { courseId: true } } } } },
  });
  if (!quiz) return fail("Quiz not found", 404, "NOT_FOUND");

  const { score, passed, perQuestion } = gradeQuiz(
    quiz.questions.map((q) => ({
      id: q.id,
      kind: q.kind,
      options: (q.options as { key: string; correct?: boolean }[]) ?? null,
      answerKey: (q.answerKey as string[]) ?? null,
      explanation: q.explanation ?? null,
    })),
    answers,
    quiz.passMark,
  );

  await db.quizAttempt.create({
    data: { quizId, userId, score, passed, answers },
  });

  // Passing the quiz completes the lesson *only if* no practice task is pending.
  // A quiz proves recall; the task proves the skill. We record the quiz either
  // way and let the task decide completion, so a learner cannot finish a lesson
  // by clicking through multiple choice.
  const taskCount = await db.lessonTask.count({ where: { lessonId: quiz.lesson.id } });
  if (passed && taskCount === 0) {
    await db.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId: quiz.lesson.id } },
      update: { completed: true, completedAt: new Date() },
      create: { userId, lessonId: quiz.lesson.id, completed: true, completedAt: new Date() },
    });
    await recalcEnrolment(userId, quiz.lesson.module.courseId);
  }

  return ok({ score, passed, perQuestion, passMark: quiz.passMark });
}
