import { db } from "@/lib/db";
import { requireRole, ok, fail } from "@/lib/api";
import { reviewDecisionSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
import { emit } from "@/lib/events";

export const dynamic = "force-dynamic";

/**
 * Human review of an AI assessment.
 * `id` accepts either an assessment id or a submission id — reviewers work from submissions.
 * Decisions: APPROVE | ADJUST | REQUEST_REVISION | REJECT (aliases accepted).
 */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await requireRole(["ADMIN", "REVIEWER", "MODERATOR"]);
  if (!session) return fail("Forbidden — reviewer role required", 403, "FORBIDDEN");

  const body = await req.json().catch(() => null);
  const parsed = reviewDecisionSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());

  const raw = String((body as any)?.decision ?? "").toUpperCase();
  const decision = raw === "APPROVED" ? "APPROVE" : raw === "REJECTED" ? "REJECT" : raw === "NEEDS_REVISION" ? "REQUEST_REVISION" : raw;

  const assessment =
    (await db.assessment.findUnique({ where: { id: params.id } }).catch(() => null)) ??
    (await db.assessment.findFirst({ where: { submissionId: params.id }, orderBy: { createdAt: "desc" } }));

  if (!assessment) return fail("No assessment found for this submission", 404, "NOT_FOUND");

  const submissionStatus =
    decision === "APPROVE" ? "APPROVED" : decision === "REJECT" ? "REJECTED" : decision === "REQUEST_REVISION" ? "NEEDS_REVISION" : "ASSESSED";

  const { decision: _d, notes, adjustedScore, ...rest } = parsed.data as any;

  const updated = await db.assessment.update({
    where: { id: assessment.id },
    data: {
      humanOverride: { decision, notes: notes ?? null, reviewerId: (session.user as any).id, at: new Date().toISOString(), ...rest },
      finalDecision: decision,
      score: adjustedScore != null ? adjustedScore / 100 : undefined,
      status: "COMPLETED",
    },
  });

  await db.submission.update({ where: { id: assessment.submissionId }, data: { status: submissionStatus } });

  await audit((session.user as any).id, "ASSESSMENT_REVIEW", "Assessment", updated.id, { decision, notes });

  // Approval can promote the linked skill from demonstrated → verified, still human-approved.
  if (decision === "APPROVE") {
    const sub = await db.submission.findUnique({ where: { id: assessment.submissionId } });
    if (sub?.missionId) {
      const skills = await db.missionSkill.findMany({ where: { missionId: sub.missionId } });
      for (const ms of skills) {
        await db.userSkill.upsert({
          where: { userId_skillId: { userId: sub.userId, skillId: ms.skillId } },
          update: { status: "VERIFIED", verifiedAt: new Date(), verifiedBy: (session.user as any).id },
          create: { userId: sub.userId, skillId: ms.skillId, status: "VERIFIED", verifiedAt: new Date(), verifiedBy: (session.user as any).id },
        });
        await emit("skill.verified", { userId: sub.userId, skillId: ms.skillId, by: "human-review" });
      }
    }
  }

  return ok(updated);
}
