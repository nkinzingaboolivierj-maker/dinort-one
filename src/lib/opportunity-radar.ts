/**
 * Opportunity Radar — surfaces the work a learner is *almost* ready for.
 *
 * Most job boards rank by recency or sponsorship. This ranks by a three-part,
 * auditable gap analysis:
 *
 *   fit      = semantic similarity between the learner's evidence text and the role
 *   coverage = share of the role's required skills the learner actually has
 *   gap      = the specific skills missing, each with the course/mission that closes it
 *
 * "Readiness" is deliberately not a single opaque number: the response carries the
 * components, and a learner who is 60% ready sees exactly which two skills stand
 * between them and applying. That is the difference between a job board and a coach.
 */
import { db } from "./db";
import { embed, cosine, entityText } from "./embeddings";

export type RadarItem = {
  opportunityId: string;
  title: string;
  organization: string | null;
  type: string;
  workMode: string | null;
  location: string | null;
  hasSkillCoverage: number;
  missingSkills: { name: string; closesWith: { kind: "course" | "mission"; title: string; href: string }[] }[];
  fitScore: number;
  readiness: number;
  verdict: "ready" | "near" | "stretch";
  why: string;
};

export type RadarResult = {
  items: RadarItem[];
  profileSummary: string;
  skillsConsidered: number;
  note: string;
};

/** Build the learner's text profile from real evidence, not their bio. */
export async function buildProfileText(userId: string): Promise<{ text: string; skillNames: string[]; evidenceCount: number }> {
  const [skills, evidence, submissions, projects] = await Promise.all([
    db.userSkill.findMany({ where: { userId }, select: { status: true, skill: { select: { name: true, category: true } } } }),
    db.evidence.findMany({ where: { userId }, select: { title: true, description: true, skill: { select: { name: true } } }, take: 40 }),
    db.submission.findMany({ where: { userId }, select: { text: true, mission: { select: { title: true } } }, take: 20, orderBy: { createdAt: "desc" } }),
    db.project.findMany({ where: { OR: [{ ownerId: userId }, { members: { some: { userId } } }] }, select: { title: true, description: true }, take: 10 }),
  ]);

  const parts: string[] = [];
  // Skills first: they are the strongest signal and match how roles are written.
  for (const s of skills) parts.push(`${s.skill.name}${s.status === "VERIFIED" ? " (verified)" : ""}`);
  for (const e of evidence) parts.push([e.title, e.description, e.skill?.name].filter(Boolean).join(" "));
  for (const s of submissions) parts.push([s.mission?.title, s.text?.slice(0, 400)].filter(Boolean).join(" "));
  for (const p of projects) parts.push([p.title, p.description?.slice(0, 300)].filter(Boolean).join(" "));

  return {
    text: parts.filter(Boolean).join(" — ").slice(0, 6000),
    skillNames: skills.map((s) => s.skill.name),
    evidenceCount: evidence.length,
  };
}

/** Which course or mission closes a given skill gap — the actionable part. */
async function closingResources(skillName: string) {
  const [courses, missions] = await Promise.all([
    db.course.findMany({
      where: { status: "PUBLISHED", skills: { some: { skill: { name: { equals: skillName, mode: "insensitive" } } } } },
      select: { title: true, slug: true },
      take: 1,
    }),
    db.mission.findMany({
      where: { skills: { some: { skill: { name: { equals: skillName, mode: "insensitive" } } } } },
      select: { title: true, slug: true },
      take: 1,
    }),
  ]);
  const out: { kind: "course" | "mission"; title: string; href: string }[] = [];
  if (courses[0]) out.push({ kind: "course", title: courses[0].title, href: `/learn/${courses[0].slug}` });
  if (missions[0]) out.push({ kind: "mission", title: missions[0].title, href: `/missions/${missions[0].slug}` });
  return out;
}

export async function buildRadar(userId: string, limit = 12): Promise<RadarResult> {
  const profile = await buildProfileText(userId);

  const opportunities = await db.opportunity.findMany({
    where: { status: "OPEN" },
    include: { organization: { select: { name: true, verified: true } }, skills: { include: { skill: true } } },
    take: 120,
  });

  if (!opportunities.length) {
    return { items: [], profileSummary: profile.text.slice(0, 300), skillsConsidered: profile.skillNames.length, note: "No open opportunities to compare against yet." };
  }
  if (!profile.text) {
    return { items: [], profileSummary: "", skillsConsidered: 0, note: "Add skills or submit work first — the radar compares your evidence, not your wishes." };
  }

  const profileVec = (await embed(profile.text)).vector;
  const have = new Set(profile.skillNames.map((s) => s.toLowerCase()));

  const scored: RadarItem[] = [];
  for (const o of opportunities) {
    const required = o.skills.map((s) => s.skill.name);
    const missing = required.filter((r) => !have.has(r.toLowerCase()));
    const coverage = required.length ? (required.length - missing.length) / required.length : 1;

    const oppText = entityText("OPPORTUNITY", o as any);
    const fit = Math.max(0, Math.min(1, cosine(profileVec, (await embed(oppText)).vector)));

    // Readiness weights coverage above similarity: you can be textually similar to a
    // role and still lack the two skills it actually requires.
    const readiness = Number((coverage * 0.6 + fit * 0.4).toFixed(4));
    const verdict: RadarItem["verdict"] = readiness >= 0.75 ? "ready" : readiness >= 0.45 ? "near" : "stretch";

    scored.push({
      opportunityId: o.id,
      title: o.title,
      organization: o.organization?.name ?? null,
      type: o.type,
      workMode: (o as any).workMode ?? null,
      location: o.location ?? null,
      hasSkillCoverage: Number(coverage.toFixed(3)),
      missingSkills: [],
      fitScore: Number(fit.toFixed(3)),
      readiness,
      verdict,
      why:
        verdict === "ready"
          ? `You cover ${Math.round(coverage * 100)}% of the required skills and your evidence reads like this role.`
          : `You cover ${Math.round(coverage * 100)}% of the skills. Close ${missing.slice(0, 2).join(" and ") || "the remaining requirement"} to move up.`,
    });
  }

  scored.sort((a, b) => b.readiness - a.readiness);
  const top = scored.slice(0, limit);

  // Resolve the closing resources only for what we return (keeps the query count sane).
  for (const item of top) {
    const opp = opportunities.find((o) => o.id === item.opportunityId)!;
    const required = opp.skills.map((s) => s.skill.name);
    const missing = required.filter((r) => !have.has(r.toLowerCase())).slice(0, 3);
    item.missingSkills = await Promise.all(
      missing.map(async (name) => ({ name, closesWith: await closingResources(name) })),
    );
  }

  return {
    items: top,
    profileSummary: profile.text.slice(0, 300),
    skillsConsidered: profile.skillNames.length,
    note: "Readiness = 60% skill coverage + 40% evidence similarity. Both parts are shown so you can check the maths.",
  };
}
