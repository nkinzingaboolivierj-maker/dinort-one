import { db } from "@/lib/db";
import { ok, fail, requireSession } from "@/lib/api";
import { buildLearningDna } from "@/lib/learning-dna";

export const dynamic = "force-dynamic";

/** GET /api/v1/learning-dna — the signed-in learner's measurable signature. */
export async function GET() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id as string;

  const [subs, enrollments, skills, evidenceCount, projects, posts, mentorSessions] = await Promise.all([
    db.submission.findMany({
      where: { userId },
      select: {
        createdAt: true,
        type: true,
        status: true,
        mediaJob: { select: { result: true } },
        assessments: { orderBy: { createdAt: "desc" }, take: 1, select: { score: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    db.enrollment.findMany({
      where: { userId },
      select: { createdAt: true, progressPct: true, course: { select: { skills: { select: { skill: { select: { name: true } } } } } } },
      take: 100,
    }),
    db.userSkill.findMany({ where: { userId }, select: { status: true, evidenceIds: true, skill: { select: { name: true } } } }),
    db.evidence.count({ where: { userId } }),
    db.projectMember.count({ where: { userId } }),
    db.post.count({ where: { authorId: userId } }),
    db.mentorship.count({ where: { OR: [{ mentorId: userId }, { menteeId: userId }] } }).catch(() => 0),
  ]);

  const signal = {
    submissions: subs.map((s: any) => ({
      createdAt: s.createdAt,
      type: s.type,
      status: s.status as string,
      score: s.assessments[0]?.score ?? null,
      durationSec: Number((s.mediaJob?.result as any)?.metadata?.durationSec ?? 0) || null,
    })),
    enrollments: enrollments.map((e: any) => ({
      createdAt: e.createdAt,
      progress: e.progressPct ?? 0,
      courseSkills: e.course?.skills?.map((x: any) => x.skill.name) ?? [],
    })),
    skills: skills.map((s: { status: string; evidenceIds: string[]; skill: { name: string } }) => ({ name: s.skill.name, status: s.status, endorsementCount: (s.evidenceIds ?? []).length })),
    evidenceCount,
    distinctTypes: new Set(subs.map((s: any) => s.type)).size,
  };

  const dna = buildLearningDna(signal, { projectsShared: projects, communityPosts: posts, mentorSessions });

  // Concrete next actions derived from the weakest axes — no generic advice.
  const weakest = [...dna.axes].filter((a) => a.value !== null).sort((a, b) => (a.value! - b.value!))[0];
  return ok({
    dna,
    nextActions: dna.axes
      .filter((a) => a.value === null || a.value < 0.5)
      .slice(0, 3)
      .map((a) => ({ axis: a.label, action: a.howToImprove })),
    focus: weakest ? { axis: weakest.label, value: weakest.value, why: weakest.evidence } : null,
  });
}
