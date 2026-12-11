// Semantic index maintenance + hybrid retrieval.
// Embeddings are stored in Postgres; retrieval blends semantic similarity with keyword
// ranking so exact terms never lose to fuzzy vectors, and vice versa.
import { db } from "@/lib/db";
import { embed, entityText, cosine, embeddingModel } from "@/lib/embeddings";

export type IndexableType = "COURSE" | "OPPORTUNITY" | "SKILL" | "COMMUNITY" | "PROJECT" | "ORGANIZATION" | "MISSION" | "PERSON";

/** Index (or re-index) one entity. Idempotent thanks to the unique (type,id,model) constraint. */
export async function indexEntity(entityType: IndexableType, entity: any) {
  const content = entityText(entityType, entity);
  if (!content.trim()) return null;
  const { vector, model, dim } = await embed(content);
  return db.embedding.upsert({
    where: { entityType_entityId_model: { entityType, entityId: entity.id, model } },
    update: { vector, content, dim, updatedAt: new Date() },
    create: { entityType, entityId: entity.id, model, dim, vector, content },
  });
}

export async function removeEntityIndex(entityType: IndexableType, entityId: string) {
  await db.embedding.deleteMany({ where: { entityType, entityId } });
}

export async function indexAll(options: { types?: IndexableType[]; limitPerType?: number } = {}) {
  const types = options.types ?? (["COURSE", "OPPORTUNITY", "SKILL", "COMMUNITY", "PROJECT", "ORGANIZATION", "MISSION", "PERSON"] as IndexableType[]);
  const limit = options.limitPerType ?? 200;
  const results: Record<string, number> = {};

  for (const type of types) {
    let rows: any[] = [];
    if (type === "COURSE") rows = await db.course.findMany({ where: { status: "PUBLISHED" }, include: { skills: { include: { skill: true } } }, take: limit });
    if (type === "OPPORTUNITY") rows = await db.opportunity.findMany({ where: { status: "OPEN" }, include: { skills: { include: { skill: true } } }, take: limit });
    if (type === "SKILL") rows = await db.skill.findMany({ take: limit });
    if (type === "COMMUNITY") rows = await db.community.findMany({ take: limit });
    if (type === "PROJECT") rows = await db.project.findMany({ where: { visibility: "PUBLIC" }, take: limit });
    if (type === "ORGANIZATION") rows = await db.organization.findMany({ take: limit });
    if (type === "MISSION") rows = await db.mission.findMany({ where: { status: "PUBLISHED" }, take: limit });
    if (type === "PERSON") rows = await db.user.findMany({ where: { isSuspended: false, profile: { visibility: { in: ["PUBLIC", "SHARED"] } } }, include: { profile: true }, take: limit });

    let count = 0;
    for (const row of rows) {
      try { await indexEntity(type, row); count++; } catch { /* a single bad row must not stop the index */ }
    }
    results[type] = count;
  }
  return { model: embeddingModel(), indexed: results, total: Object.values(results).reduce((a, b) => a + b, 0) };
}

export type SemanticHit = {
  entityType: string;
  entityId: string;
  score: number;
  content: string;
  /** Resolved display title — null when the entity was deleted after indexing. */
  title?: string | null;
  /** Deep link for the hit. */
  href?: string | null;
};

/** Vector search over stored embeddings, filtered by entity type. */
export async function semanticSearch(query: string, entityTypes?: IndexableType[], limit = 10): Promise<SemanticHit[]> {
  const { vector } = await embed(query);
  const model = embeddingModel();
  const rows = await db.embedding.findMany({
    where: { model, ...(entityTypes?.length ? { entityType: { in: entityTypes } } : {}) },
    select: { entityType: true, entityId: true, vector: true, content: true },
  });
  const scored = rows
    .map((r) => ({ entityType: r.entityType, entityId: r.entityId, score: Number(cosine(vector, r.vector).toFixed(4)), content: r.content }))
    .filter((r) => r.score > 0.02)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return enrichHits(scored);
}

/**
 * Resolve display fields for hits so callers never render a bare id.
 * One query per entity type (grouped), not one per row.
 */
export async function enrichHits(hits: SemanticHit[]): Promise<SemanticHit[]> {
  if (!hits.length) return hits;
  const byType = new Map<string, string[]>();
  for (const h of hits) {
    const list = byType.get(h.entityType) ?? [];
    list.push(h.entityId);
    byType.set(h.entityType, list);
  }
  const titles = new Map<string, { title: string; href: string }>();

  const add = (type: string, rows: { id: string; title: string }[], href: (id: string) => string) => {
    for (const r of rows) titles.set(`${type}:${r.id}`, { title: r.title, href: href(r.id) });
  };

  await Promise.all(
    Array.from(byType.entries()).map(async ([type, ids]) => {
      switch (type) {
        case "COURSE": {
          const rows = await db.course.findMany({ where: { id: { in: ids } }, select: { id: true, title: true, slug: true } });
          add(type, rows, (id) => `/learn/${rows.find((r) => r.id === id)?.slug ?? id}`);
          break;
        }
        case "OPPORTUNITY": {
          const rows = await db.opportunity.findMany({ where: { id: { in: ids } }, select: { id: true, title: true } });
          add(type, rows, (id) => `/opportunities/${id}`);
          break;
        }
        case "MISSION": {
          const rows = await db.mission.findMany({ where: { id: { in: ids } }, select: { id: true, title: true, slug: true } });
          add(type, rows, (id) => `/missions/${rows.find((r) => r.id === id)?.slug ?? id}`);
          break;
        }
        case "SKILL": {
          const rows = await db.skill.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
          for (const r of rows) titles.set(`${type}:${r.id}`, { title: r.name, href: `/learn?skill=${encodeURIComponent(r.name)}` });
          break;
        }
        case "COMMUNITY": {
          const rows = await db.community.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, slug: true } });
          for (const r of rows) titles.set(`${type}:${r.id}`, { title: r.name, href: `/community/${r.slug}` });
          break;
        }
        case "ORGANIZATION": {
          const rows = await db.organization.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
          for (const r of rows) titles.set(`${type}:${r.id}`, { title: r.name, href: `/organizations/${r.id}` });
          break;
        }
        case "PROJECT": {
          const rows = await db.project.findMany({ where: { id: { in: ids } }, select: { id: true, title: true } });
          add(type, rows, (id) => `/projects/${id}`);
          break;
        }
        case "PERSON": {
          const rows = await db.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
          for (const r of rows) titles.set(`${type}:${r.id}`, { title: r.name ?? "Member", href: `/passport/${r.id}` });
          break;
        }
        default:
          break;
      }
    }),
  );

  return hits.map((h) => {
    const meta = titles.get(`${h.entityType}:${h.entityId}`);
    return { ...h, title: meta?.title ?? null, href: meta?.href ?? null };
  });
}

/**
 * Hybrid ranking: combines semantic score (0-1) with keyword score (0-1) and graph signals.
 * Weights are explicit so ranking stays explainable ("why this result").
 */
export function hybridScore(input: { semantic: number; keyword: number; verified?: boolean; verifiedOrg?: boolean; sponsored?: boolean }) {
  const base = input.semantic * 0.55 + input.keyword * 0.45;
  const boost = (input.verified ? 0.06 : 0) + (input.verifiedOrg ? 0.04 : 0);
  const sponsoredAdjustment = input.sponsored ? 0 : 0; // sponsored never ranked higher silently
  return { score: Number(Math.min(1, base + boost + sponsoredAdjustment).toFixed(4)), boost };
}
