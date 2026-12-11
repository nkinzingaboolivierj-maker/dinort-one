import { db } from "@/lib/db";
import { ok, fail, requireSession } from "@/lib/api";
import { buildPlan } from "@/lib/reel-director";
import { logger } from "@/lib/logger";
import { rateLimitAsync, limitKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * GET  /api/v1/reels      — the user's reels + the live plan preview
 * POST /api/v1/reels      — queue a new reel render from the user's analysed video evidence
 *
 * The plan is returned to the client *before* rendering so the user can see why
 * each clip was chosen. Nothing is hidden behind the AI.
 */
export async function GET() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id as string;

  const reels = await db.portfolioReel.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20 });
  const preview = await planFor(userId);

  return ok({
    reels: reels.map((r) => ({
      id: r.id,
      title: r.title,
      status: r.status,
      targetSec: r.targetSec,
      durationSec: r.durationSec,
      sizeBytes: r.sizeBytes,
      error: r.error,
      renderMs: r.renderMs,
      url: r.storageKey ? `/api/v1/files/${encodeURIComponent(r.storageKey)}` : null,
      createdAt: r.createdAt,
      picks: ((r.plan as any)?.candidates ?? []).map((c: any) => ({ title: c.title, score: c.score, reason: c.reason, clipSec: c.clipSec })),
    })),
    preview,
  });
}

export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id as string;

  const limited = await rateLimitAsync(limitKey(req, "reel", userId), 6, 60_000);
  if (!limited.allowed) return fail("Slow down — reel rendering is CPU heavy.", 429, "RATE_LIMITED");

  const body = await req.json().catch(() => ({}));
  const targetSec = Math.max(15, Math.min(180, Number(body?.targetSec ?? 60)));
  const title = typeof body?.title === "string" && body.title.trim() ? body.title.trim().slice(0, 80) : "Showreel";

  const preview = await planFor(userId);
  if (!preview.candidates.length) {
    return fail("No analysed video evidence yet. Submit a video mission first — the reel is built only from your own work.", 409, "NO_EVIDENCE");
  }

  const reel = await db.portfolioReel.create({
    data: { userId, title, targetSec, status: "QUEUED", plan: preview as any },
  });

  // Render inline after the response (or via worker when REDIS_URL is set).
  const { enqueueReel } = await import("@/lib/reel-queue");
  const queued = await enqueueReel(reel.id).catch((e: any) => ({ ok: false, driver: "inline" as const, error: String(e?.message ?? e) }));

  logger.info({ reelId: reel.id, userId, candidates: preview.candidates.length, totalSec: preview.totalSec, queued }, "reel queued");

  return ok({ id: reel.id, status: queued.ok ? "QUEUED" : "FAILED", driver: queued.driver, preview, note: queued.ok ? undefined : queued.error });
}

/** Build a plan from the user's real analysed submissions. */
async function planFor(userId: string) {
  const subs = await db.submission.findMany({
    where: { userId, type: { in: ["VIDEO", "AUDIO"] }, mediaJob: { status: "COMPLETED" } },
    include: {
      mediaJob: true,
      mission: { select: { title: true } },
      assessments: { orderBy: { createdAt: "desc" }, take: 1, select: { score: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 40,
  });

  const items = subs.map((s) => {
    const result: any = s.mediaJob?.result ?? {};
    const meta = result.metadata ?? {};
    const shots = Array.isArray(result.detection?.shots) ? result.detection.shots.length : 1;
    const transcript = result.transcript ?? {};
    const words = transcript.available ? String(transcript.text ?? "").split(/\s+/).filter(Boolean).length : 0;
    return {
      submissionId: s.id,
      title: s.mission?.title ?? "Untitled submission",
      filePath: storedFilePath(s.storageKey),
      durationSec: Number(meta.durationSec ?? 0),
      shots,
      hasAudio: Boolean(meta.hasAudio),
      silent: Boolean(result.loudness?.silent),
      transcriptWords: words,
      assessmentScore: s.assessments[0]?.score ?? null,
      verified: s.status === "APPROVED",
    };
  });

  return buildPlan(items, 60);
}

/** Resolve a stored object key to an absolute path ffmpeg can open (local driver). */
function storedFilePath(key: string | null | undefined): string {
  if (!key) return "";
  if (key.startsWith("/")) return key;
  const base = process.env.LOCAL_STORAGE_DIR || "./.data/storage";
  return `${base}/${key}`;
}
