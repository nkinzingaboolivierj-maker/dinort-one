import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { z } from "zod";

export const dynamic = "force-dynamic";

const reviewSchema = z.object({
  decision: z.enum(["REVIEWED", "NEEDS_MORE_EVIDENCE", "DECLINED"]),
  note: z.string().max(4000).optional(),
});

/**
 * POST /api/v1/placements/[id]/review
 *
 * The only route that can move a placement out of PENDING_REVIEW, and it requires
 * a reviewer role. Deliberately not a PATCH on the placement itself: a learner
 * must never be able to set their own review status through an update they are
 * otherwise allowed to call.
 */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");

  const role = (session.user as any).role as string | undefined;
  const reviewerId = (session.user as any).id as string;
  if (role !== "ADMIN" && role !== "REVIEWER") {
    return fail("Only a reviewer or admin can review a placement", 403, "FORBIDDEN");
  }

  const body = await req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());

  const existing = await db.placement.findUnique({ where: { id: params.id } });
  if (!existing) return fail("Placement not found", 404, "NOT_FOUND");
  if (existing.userId === reviewerId) {
    // Self-review is the one shortcut that would make the whole table worthless.
    return fail("You cannot review your own placement", 403, "SELF_REVIEW");
  }

  const placement = await db.placement.update({
    where: { id: params.id },
    data: {
      status: parsed.data.decision,
      reviewedById: reviewerId,
      reviewedAt: new Date(),
      reviewNote: parsed.data.note,
    },
  });

  // A REVIEWED placement becomes evidence a passport can cite. The provenance
  // records the reviewer, so the claim is traceable to a person.
  if (parsed.data.decision === "REVIEWED") {
    await db.evidence.create({
      data: {
        userId: existing.userId,
        type: existing.kind === "EXAM" ? "ASSESSMENT" : "INTERVIEW",
        title:
          existing.kind === "EXAM"
            ? `Exam — ${existing.subject} (${Math.round(existing.score * 100)}%)`
            : `Interview — ${existing.subject} (${Math.round(existing.score * 100)}% STAR coverage)`,
        description: parsed.data.note ?? "Reviewed and confirmed by a human reviewer.",
        // A person read the record and signed it. That is the only thing that
        // sets verified — no score, no payment, and no automated check can.
        verified: true,
        provenance: {
          kind: "PLACEMENT_REVIEW",
          placementId: existing.id,
          reviewerId,
          reviewedAt: new Date().toISOString(),
          score: existing.score,
        },
      },
    });
  }

  return ok({ placement });
}
