import { requireSession, ok, fail } from "@/lib/api";
import { buildExam, markExam, type Exam } from "@/lib/exam";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  subject: z.string().min(2).max(120),
  level: z.enum(["foundation", "intermediate", "advanced"]).default("intermediate"),
});

const markSchema = z.object({
  exam: z.object({
    id: z.string(),
    title: z.string(),
    subject: z.string(),
    level: z.enum(["foundation", "intermediate", "advanced"]),
    items: z.array(
      z.object({
        id: z.string(),
        kind: z.enum(["SINGLE", "MULTI", "SHORT", "LONG"]),
        prompt: z.string(),
        options: z.array(z.object({ key: z.string(), label: z.string() })).optional(),
        answerKey: z.array(z.string()),
        marks: z.number(),
        markScheme: z.string(),
      }),
    ),
    totalMarks: z.number(),
    passMark: z.number(),
    minutes: z.number(),
    createdAt: z.string(),
    setBy: z.string(),
  }),
  answers: z.record(z.union([z.string(), z.array(z.string())])),
});

/**
 * POST /api/v1/exams        → set an exam (items + keys + mark scheme)
 * PUT  /api/v1/exams        → mark a submitted attempt
 *
 * The exam object travels back with the paper so marking is reproducible: the
 * client cannot alter the marks without altering the item, and a re-mark of the
 * same object gives the same result.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());

  const exam = buildExam(parsed.data.subject, parsed.data.level, "mock-authoring");

  return ok({
    exam,
    // Never send the candidate a paper without saying who marks the long answers.
    marking: {
      automatic: exam.items.filter((i) => i.kind !== "LONG").length,
      human: exam.items.filter((i) => i.kind === "LONG").length,
      passMark: exam.passMark,
      totalMarks: exam.totalMarks,
      rule: "AI marking is evidence, never verification. Anything that claims a verified skill is confirmed by a human.",
    },
  });
}

export async function PUT(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");

  const body = await req.json().catch(() => null);
  const parsed = markSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());

  const exam = parsed.data.exam as Exam;
  const result = markExam(exam, parsed.data.answers);

  return ok({ result, markedBy: "mock-marker-and-rules", at: new Date().toISOString() });
}
