import { db } from "@/lib/db";
import { ok, fail, requireRole } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Admin: media pipeline health + recent jobs (queue depth, failures, durations). */
export async function GET() {
  const session = await requireRole(["ADMIN"]);
  if (!session) return fail("Forbidden — admin only", 403, "FORBIDDEN");

  const [byStatus, recent, failed, completed] = await Promise.all([
    db.mediaJob.groupBy({ by: ["status"], _count: { _all: true } }),
    db.mediaJob.findMany({ orderBy: { createdAt: "desc" }, take: 20, include: { submission: { select: { type: true, userId: true } } } }),
    db.mediaJob.findMany({ where: { status: "FAILED" }, orderBy: { createdAt: "desc" }, take: 10 }),
    db.mediaJob.findMany({ where: { status: "COMPLETED", durationMs: { not: null } }, select: { durationMs: true }, take: 100 }),
  ]);

  const avg = completed.length ? Math.round(completed.reduce((n, j) => n + (j.durationMs ?? 0), 0) / completed.length) : 0;

  return ok({
    queue: process.env.REDIS_URL ? "bullmq" : "inline-fallback",
    workerConfigured: Boolean(process.env.REDIS_URL),
    ffmpegConfigured: Boolean(process.env.FFMPEG_PATH || true),
    counts: byStatus.reduce<Record<string, number>>((acc, s) => ({ ...acc, [s.status]: s._count._all }), {}),
    averageDurationMs: avg,
    recent: recent.map((j) => ({
      id: j.id,
      submissionId: j.submissionId,
      type: j.submission?.type,
      status: j.status,
      stage: j.stage,
      progress: j.progress,
      durationMs: j.durationMs,
      error: j.error,
      createdAt: j.createdAt,
    })),
    failures: failed.map((j) => ({ id: j.id, submissionId: j.submissionId, error: j.error, createdAt: j.createdAt })),
  });
}
