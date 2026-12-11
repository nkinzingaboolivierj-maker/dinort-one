import { ok, fail, requireRole } from "@/lib/api";
import { indexAll, semanticSearch } from "@/lib/semantic-index";
import { embeddingModel, embeddingProvider } from "@/lib/embeddings";

export const dynamic = "force-dynamic";

/** Admin: current semantic index state. */
export async function GET(req: Request) {
  const session = await requireRole(["ADMIN"]);
  if (!session) return fail("Forbidden — admin only", 403, "FORBIDDEN");

  const { db } = await import("@/lib/db");
  const url = new URL(req.url);
  const q = url.searchParams.get("q");

  const counts = await db.embedding.groupBy({ by: ["entityType"], _count: { _all: true } });
  const sample = q ? await semanticSearch(q, undefined, 8) : null;

  return ok({
    provider: embeddingProvider(),
    model: embeddingModel(),
    dimensions: embeddingProvider() === "openai" ? 1536 : 384,
    indexed: counts.reduce<Record<string, number>>((acc, c) => ({ ...acc, [c.entityType]: c._count._all }), {}),
    total: counts.reduce((n, c) => n + c._count._all, 0),
    sample,
    note:
      embeddingProvider() === "openai"
        ? "Vectors from your embedding provider; stored in Postgres."
        : "Deterministic hashed n-gram vectors (no key needed). Set OPENAI_API_KEY + EMBEDDING_PROVIDER=openai for provider embeddings — same API, no code change.",
  });
}

/** Admin: (re)build the index. Idempotent. */
export async function POST(req: Request) {
  const session = await requireRole(["ADMIN"]);
  if (!session) return fail("Forbidden — admin only", 403, "FORBIDDEN");
  const body = await req.json().catch(() => ({}));
  const result = await indexAll({ limitPerType: Number(body?.limitPerType ?? 200) });
  return ok(result);
}
