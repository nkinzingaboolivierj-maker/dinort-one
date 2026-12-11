import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  kind: z.enum(["EXAM", "INTERVIEW"]),
  subject: z.string().min(2).max(160),
  level: z.enum(["foundation", "intermediate", "advanced"]).optional(),
  /** 0..1. The caller sends the ratio it computed; the server clamps it. */
  score: z.number().min(0).max(1),
  passed: z.boolean(),
  detail: z.record(z.any()).default({}),
  intent: z.string().max(2000).optional(),
});

/**
 * POST /api/v1/placements  → record an exam or interview result
 * GET  /api/v1/placements  → list (own, or the review queue for staff)
 *
 * A placement is created `PENDING_REVIEW`. Nothing here can mark it reviewed —
 * that is a separate endpoint with a separate role check, because the entire
 * point of the table is that a reviewer's decision is distinguishable from a
 * test result.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id as string;

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());

  const placement = await db.placement.create({
    data: {
      userId,
      kind: parsed.data.kind,
      subject: parsed.data.subject.trim(),
      level: parsed.data.level,
      score: parsed.data.score,
      passed: parsed.data.passed,
      detail: parsed.data.detail,
      intent: parsed.data.intent,
      status: "PENDING_REVIEW",
    },
  });

  return ok(
    {
      placement,
      next: "A human reviewer sees this in the review queue. Until then it does not appear on your passport as verified.",
    },
    201,
  );
}

export async function GET(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id as string;
  const role = (session.user as any).role as string | undefined;

  const url = new URL(req.url);
  const scope = url.searchParams.get("scope");
  const wantsQueue = scope === "review";

  // The review queue is staff-only. A learner asking for it gets their own list —
  // not an error, because the UI links both from the same page.
  const isReviewer = role === "ADMIN" || role === "REVIEWER" || role === "EMPLOYER";

  const where = wantsQueue && isReviewer
    ? { status: "PENDING_REVIEW" as const }
    : { userId };

  const placements = await db.placement.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
  });

  return ok({
    placements,
    scope: wantsQueue && isReviewer ? "review" : "own",
    // Stated in the payload so a client cannot pretend the queue was empty
    // because there was nothing — it might be because the caller is a learner.
    isReviewer,
  });
}
