import { db } from "@/lib/db";
import { ok } from "@/lib/api";
import { detectIntent, expandSynonyms } from "@/lib/search";
import { semanticSearch, hybridScore } from "@/lib/semantic-index";
import { embeddingModel } from "@/lib/embeddings";
import { matchSubjects, matchCourses } from "@/lib/subject-router";

export const dynamic = "force-dynamic";

/**
 * Universal search — keyword + intent + graph expansion.
 * Semantic/vector retrieval can be layered on top without changing the API shape.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  const type = searchParams.get("type") || "ALL";
  const intent = detectIntent(q);
  const synonyms = expandSynonyms(q);

  // Token-based matching: "remote video editor" should still match "Video Editor — Remote".
  // Subject routing: "kudoda", "guteka", "kompyuta" are not in any course title,
  // so the local vocabulary is what turns them into searchable words.
  const routed = matchSubjects(q, 3);
  const subjectWords = routed.flatMap((m) => [m.name, m.courseTitle ?? ""]).filter(Boolean);

  const tokens = Array.from(new Set([...q.toLowerCase().split(/\s+/), ...synonyms.flatMap((s) => s.split(/\s+/)), ...subjectWords.flatMap((s) => s.toLowerCase().split(/\s+/))]))
    .map((t) => t.replace(/[^a-z0-9]/g, ""))
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .slice(0, 8);

  const like = (field: string, value: string) => ({ [field]: { contains: value, mode: "insensitive" as const } });
  const whereLocalized = (fields: string[]) =>
    tokens.length === 0 ? {} : { OR: tokens.flatMap((t) => fields.map((f) => like(f, t))) };

  const wants = (t: string) => type === "ALL" || type === t.toUpperCase();

  // Semantic retrieval (runs alongside keyword retrieval, merged below).
  const semantic = tokens.length || q.length > 2 ? await semanticSearch(q, undefined, 40).catch(() => []) : [];
  const semByType = semantic.reduce<Record<string, Map<string, number>>>((acc, h) => {
    (acc[h.entityType] ??= new Map()).set(h.entityId, h.score);
    return acc;
  }, {});
  const semOf = (entityType: string, id: string) => semByType[entityType]?.get(id) ?? 0;

  const [courses, opportunities, skills, communities, posts, people, projects, organizations] = await Promise.all([
    wants("courses")
      ? db.course.findMany({
          where: { status: "PUBLISHED", ...(tokens.length ? { OR: tokens.flatMap((t) => [like("title", t), like("description", t)]) } : {}) },
          include: { skills: { include: { skill: true } }, _count: { select: { modules: true, enrollments: true } } },
          take: 12,
          orderBy: { createdAt: "desc" },
        })
      : [],
    wants("opportunities")
      ? db.opportunity.findMany({
          where: { status: "OPEN", ...(tokens.length ? { OR: tokens.flatMap((t) => [like("title", t), like("description", t), like("location", t)]) } : {}) },
          include: { organization: true, skills: { include: { skill: true } } },
          take: 12,
          orderBy: { createdAt: "desc" },
        })
      : [],
    wants("skills")
      ? db.skill.findMany({ where: { ...(tokens.length ? { OR: tokens.flatMap((t) => [like("name", t), like("category", t)]) } : {}) }, take: 12 })
      : [],
    wants("communities")
      ? db.community.findMany({ where: { ...(tokens.length ? { OR: tokens.flatMap((t) => [like("name", t), like("description", t)]) } : {}) }, include: { _count: { select: { posts: true } } }, take: 8 })
      : [],
    wants("posts")
      ? db.post.findMany({ where: { ...(tokens.length ? { OR: tokens.flatMap((t) => [like("title", t), like("body", t)]) } : {}) }, take: 8, orderBy: { createdAt: "desc" } })
      : [],
    wants("people")
      ? db.user.findMany({
          where: {
            isSuspended: false,
            profile: { is: { visibility: { in: ["PUBLIC", "SHARED"] } } },
            // Each token may match the display name OR the profile headline (nested relation needs `is`).
            ...(tokens.length
              ? {
                  OR: tokens.flatMap((t) => [
                    like("name", t),
                    { profile: { is: { headline: { contains: t, mode: "insensitive" as const } } } },
                  ]),
                }
              : {}),
          },
          include: { profile: true, skills: { include: { skill: true }, take: 6 } },
          take: 10,
        })
      : [],
    wants("projects")
      ? db.project.findMany({ where: { visibility: "PUBLIC", ...(tokens.length ? { OR: tokens.flatMap((t) => [like("title", t), like("description", t)]) } : {}) }, take: 8, orderBy: { createdAt: "desc" } })
      : [],
    wants("organizations")
      ? db.organization.findMany({ where: { ...(tokens.length ? { OR: tokens.flatMap((t) => [like("name", t), like("description", t)]) } : {}) }, take: 8 })
      : [],
  ]);

  // Hybrid ranking: keyword (title > description) + semantic similarity + verified signals.
  const scoreText = (text: string) => tokens.reduce((acc, t) => acc + (text.toLowerCase().includes(t) ? 1 : 0), 0);
  const norm = (raw: number, max: number) => (max > 0 ? Math.min(1, raw / max) : 0);
  const maxKw = Math.max(1, ...courses.map((c) => scoreText(c.title) * 3 + scoreText(c.description ?? "")), ...opportunities.map((o) => scoreText(o.title) * 3 + scoreText(o.description ?? "")), 6);

  const rank = <T extends { id: string }>(rows: T[], entityType: string, keywordOf: (r: T) => number, extra: (r: T) => { verified?: boolean; verifiedOrg?: boolean; sponsored?: boolean } = () => ({})) =>
    rows
      .map((r) => {
        const kw = norm(keywordOf(r), maxKw);
        const sem = semOf(entityType, r.id);
        const h = hybridScore({ semantic: sem, keyword: kw, ...extra(r) });
        return { ...r, _score: h.score, _signals: { semantic: Number(sem.toFixed(3)), keyword: Number(kw.toFixed(3)), boost: h.boost } };
      })
      .sort((a, b) => b._score - a._score);

  const ranked = {
    courses: rank(courses, "COURSE", (c) => scoreText(c.title) * 3 + scoreText(c.description ?? "")),
    opportunities: rank(opportunities, "OPPORTUNITY", (o) => scoreText(o.title) * 3 + scoreText(o.description ?? ""), (o) => ({ verifiedOrg: Boolean(o.organization?.verified), sponsored: o.isSponsored })),
    skills: rank(skills, "SKILL", (s) => scoreText(s.name) * 4),
    communities: rank(communities, "COMMUNITY", (c) => scoreText(c.name) * 3),
    people: rank(people, "PERSON", (p) => scoreText(p.name) * 3 + scoreText(p.profile?.headline ?? "")),
    projects: rank(projects, "PROJECT", (p: any) => scoreText(p.title ?? "") * 2),
    organizations: rank(organizations, "ORGANIZATION", (o: any) => scoreText(o.name ?? "") * 2, (o: any) => ({ verified: Boolean(o.verified) })),
    posts,
  };

  const sponsored = ranked.opportunities.filter((o: any) => o.isSponsored).map((o: any) => ({ id: o.id, title: o.title, label: "Sponsored" }));
  const organic = { ...ranked, opportunities: ranked.opportunities.filter((o: any) => !o.isSponsored) };

  return ok({
    query: q,
    intent,
    synonyms,
    tokens,
    retrieval: {
      mode: "hybrid",
      semantic: { enabled: true, model: embeddingModel(), hits: semantic.length },
      keyword: { tokens: tokens.length },
      ranking: "semantic 55% + keyword 45% + verified boost (max 0.10); sponsored never boosts rank",
    },
    total: Object.values(organic).reduce((n: number, arr: any) => n + (Array.isArray(arr) ? arr.length : 0), 0),
    results: organic,
    sponsored,
    sponsoredPolicy: "Sponsored results are always labeled and never ranked above organic results silently.",
    explanation:
      tokens.length === 0
        ? "Showing the newest items across DINORT. Type a goal, skill or intent to narrow results."
        : `Matched on keywords (${tokens.join(", ")}) and meaning. Intent interpreted as ${intent.replace(/_/g, " ").toLowerCase()}. Each result carries its semantic/keyword signal.`,
  });
}

const STOPWORDS = new Set([
  "i","me","my","we","our","you","your","a","an","the","and","or","but","in","on","at","to","for","of","with","need","want","looking","find","someone","something","that","this","is","are","be","can","strong","good","best","top","near","nearby","from","by","as","it","remote","global",
]);
