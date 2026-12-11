// Semantic search layer.
//
// Three providers, in order of quality:
//   1. openai  — text-embedding-3-small (1536d), needs a key
//   2. local   — real sentence-transformer (all-MiniLM-L6-v2, 384d) running in-process
//                via transformers.js/ONNX. No key, no network at inference, and it
//                actually generalises ("build me a website" ≈ "web developer wanted").
//   3. hashed  — deterministic n-gram fallback when the model files are unavailable,
//                so ranking never hard-fails; it is clearly labelled in the admin panel.
//
// Vectors live in Postgres (Float[]); cosine is computed in one pass. pgvector can
// replace `semanticSearch` without changing callers.
import crypto from "node:crypto";

export const DIM_HASHED = 384;
export const DIM_LOCAL = 384;
export const DIM_OPENAI = 1536;

export type EmbeddingProvider = "openai" | "local" | "hashed";

export function embeddingProvider(): EmbeddingProvider {
  const requested = (process.env.EMBEDDING_PROVIDER ?? "").toLowerCase();
  if (process.env.OPENAI_API_KEY && requested === "openai") return "openai";
  if (requested === "hashed") return "hashed";
  // Default to the real local model; `embed()` falls back to hashed if it cannot load.
  return "local";
}

export function embeddingModel(): string {
  const p = embeddingProvider();
  if (p === "openai") return process.env.EMBEDDING_MODEL || "text-embedding-3-small";
  if (p === "hashed") return `local-hash-ngram-${DIM_HASHED}`;
  return localEmbeddingModel();
}

export function localEmbeddingModel(): string {
  return process.env.LOCAL_EMBEDDING_MODEL || "Xenova/all-MiniLM-L6-v2";
}

/** Deterministic fallback: hashed word + bigram features, L2-normalised. */
export function hashEmbed(text: string, dim = DIM_HASHED): number[] {
  const vec = new Array(dim).fill(0);
  const clean = text.toLowerCase().replace(/[^a-z0-9\s'-]/g, " ").replace(/\s+/g, " ").trim();
  if (!clean) return vec;
  const words = clean.split(" ");
  const features: { token: string; weight: number }[] = [];
  for (const w of words) {
    features.push({ token: `w:${w}`, weight: 1 });
    if (w.length > 4) features.push({ token: `p:${w.slice(0, 4)}`, weight: 0.5 });
  }
  for (let i = 0; i < words.length - 1; i++) features.push({ token: `b:${words[i]}_${words[i + 1]}`, weight: 0.8 });
  for (const f of features) {
    const h = crypto.createHash("sha256").update(f.token).digest();
    const idx = h.readUInt32BE(0) % dim;
    const sign = h[4] % 2 === 0 ? 1 : -1;
    vec[idx] += sign * f.weight;
  }
  const norm = Math.sqrt(vec.reduce((n, v) => n + v * v, 0)) || 1;
  return vec.map((v) => Number((v / norm).toFixed(6)));
}


/**
 * Resolve @xenova/transformers at runtime through Node's own resolver.
 * A static `import` makes bundlers inline the whole ONNX runtime (and a dynamic
 * `import()` breaks when a transpiler rewrites this module to a data: URL).
 * Keeping it external + required lazily is what makes the same code work in
 * `next start`, in `tsx`, and in plain node.
 */
function loadTransformers(): any {
  // eslint-disable-next-line no-eval
  const req = eval("require") as NodeRequire;
  return req("@xenova/transformers");
}

// --- local sentence-transformer (cached across calls) -----------------------
let localEmbedder: any = null;
let localEmbedderModel = "";
let localEmbedderFailed = false;

async function getLocalEmbedder() {
  const model = localEmbeddingModel();
  if (localEmbedder && localEmbedderModel === model) return localEmbedder;
  if (localEmbedderFailed) return null;
  try {
    const { pipeline, env } = loadTransformers();
    env.cacheDir = process.env.MODELS_DIR || `${process.cwd()}/.models`;
    env.allowLocalModels = true;
    env.allowRemoteModels = true;
    const origWarn = console.warn;
    console.warn = (...args: any[]) => (String(args[0] ?? "").includes("onnxruntime") ? undefined : origWarn(...args));
    try {
      localEmbedder = await pipeline("feature-extraction", model, { quantized: true });
      localEmbedderModel = model;
    } finally {
      console.warn = origWarn;
    }
    return localEmbedder;
  } catch (e: any) {
    console.error("[embeddings] local model unavailable:", e?.message ?? e, e?.stack?.split("\n").slice(0,3).join(" | "));
    localEmbedderFailed = true;
    return null;
  }
}

/** Warm the embedding model at boot (worker + admin index rebuild). */
export async function warmEmbeddings(): Promise<{ ok: boolean; model: string; ms: number; provider: EmbeddingProvider }> {
  const started = Date.now();
  const p = embeddingProvider();
  if (p !== "local") return { ok: true, model: embeddingModel(), ms: 0, provider: p };
  const m = await getLocalEmbedder();
  return { ok: Boolean(m), model: localEmbeddingModel(), ms: Date.now() - started, provider: m ? "local" : "hashed" };
}

export async function embed(text: string): Promise<{ vector: number[]; model: string; dim: number; provider: EmbeddingProvider }> {
  const trimmed = text.slice(0, 8000);
  const provider = embeddingProvider();

  if (provider === "openai") {
    const OpenAI = (await import("openai")).default;
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const res = await client.embeddings.create({ model: embeddingModel(), input: trimmed });
    const vector = res.data[0].embedding;
    return { vector, model: embeddingModel(), dim: vector.length, provider: "openai" };
  }

  if (provider === "local") {
    const embedder = await getLocalEmbedder();
    if (embedder) {
      try {
        const out: any = await embedder(trimmed || " ", { pooling: "mean", normalize: true });
        const vector = Array.from(out.data as Float32Array).map((v) => Number(v.toFixed(6)));
        return { vector, model: localEmbeddingModel(), dim: vector.length, provider: "local" };
      } catch {
        // fall through to hashed below
      }
    }
  }

  const vector = hashEmbed(trimmed, DIM_HASHED);
  return { vector, model: `local-hash-ngram-${DIM_HASHED}`, dim: DIM_HASHED, provider: "hashed" };
}

export function cosine(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < len; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

/** Human-readable content per entity type — the text that gets embedded. */
export function entityText(entityType: string, e: any): string {
  switch (entityType) {
    case "COURSE":
      return [e.title, e.description, (e.skills ?? []).map((s: any) => s.skill?.name).filter(Boolean).join(", ")].filter(Boolean).join(" — ");
    case "OPPORTUNITY":
      return [e.title, e.description, e.type, e.workMode, e.location, (e.skills ?? []).map((s: any) => s.skill?.name).filter(Boolean).join(", ")].filter(Boolean).join(" — ");
    case "SKILL":
      return [e.name, e.category, e.description, (e.aliases ?? []).join(", ")].filter(Boolean).join(" — ");
    case "COMMUNITY":
      return [e.name, e.description].filter(Boolean).join(" — ");
    case "PROJECT":
      return [e.title, e.description].filter(Boolean).join(" — ");
    case "ORGANIZATION":
      return [e.name, e.type, e.description].filter(Boolean).join(" — ");
    case "MISSION":
      return [e.title, e.description, e.type, e.difficulty].filter(Boolean).join(" — ");
    case "PERSON":
      return [e.profile?.displayName ?? e.name, e.profile?.headline, e.profile?.bio].filter(Boolean).join(" — ");
    default:
      return JSON.stringify(e).slice(0, 2000);
  }
}
