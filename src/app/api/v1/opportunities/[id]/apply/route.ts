import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { applicationCreateSchema } from "@/lib/validation";
import { computeMatch } from "@/lib/matching";
import { emit } from "@/lib/events";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");

  const body = await req.json().catch(() => null);
  const parsed = applicationCreateSchema.safeParse({
    ...body,
    coverLetter: body?.coverNote ?? body?.coverLetter,
    opportunityId: params.id,
  });
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());

  const userId = (session.user as any).id;

  const opp = await db.opportunity.findUnique({ where: { id: params.id }, include: { skills: true } });
  if (!opp) return fail("Opportunity not found", 404, "NOT_FOUND");
  if (opp.status !== "OPEN") return fail("This opportunity is closed", 409, "CLOSED");

  // Idempotent apply: an existing application is returned instead of erroring.
  const existing = await db.application.findUnique({ where: { userId_opportunityId: { userId, opportunityId: params.id } } });
  if (existing) return ok({ application: existing, alreadyApplied: true }, 200);

  const userSkills = await db.userSkill.findMany({ where: { userId } });
  const match = computeMatch({
    requiredSkillIds: opp.skills.map((s) => s.skillId),
    userSkillIds: userSkills.map((s) => s.skillId),
    verifiedSkillIds: userSkills.filter((s) => s.status === "VERIFIED").map((s) => s.skillId),
    evidenceCount: await db.evidence.count({ where: { userId } }),
    experienceCount: await db.experience.count({ where: { userId } }),
  });

  try {
    const app = await db.application.create({
      data: {
        userId,
        opportunityId: params.id,
        coverLetter: parsed.data.coverLetter,
        matchScore: match.score,
        matchExplanation: match.explanation.join("; "),
      },
    });
    await emit("application.submitted", { applicationId: app.id, userId, opportunityId: params.id });
    await audit(userId, "APPLICATION_SUBMIT", "Application", app.id, { opportunityId: params.id, matchScore: match.score });
    return ok({ application: app, match, alreadyApplied: false }, 201);
  } catch (e: any) {
    if (e?.code === "P2002") {
      const app = await db.application.findUnique({ where: { userId_opportunityId: { userId, opportunityId: params.id } } });
      return ok({ application: app, alreadyApplied: true }, 200);
    }
    throw e;
  }
}

export async function GET() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const apps = await db.application.findMany({
    where: { userId: (session.user as any).id },
    include: { opportunity: { include: { organization: true } } },
    orderBy: { createdAt: "desc" },
  });
  return ok(apps);
}
