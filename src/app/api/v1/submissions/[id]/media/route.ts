import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Media analysis state + derived assets for a submission (owner or reviewer). */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const user = session.user as any;

  const submission = await db.submission.findUnique({ where: { id: params.id } });
  if (!submission) return fail("Submission not found", 404, "NOT_FOUND");

  const isOwner = submission.userId === user.id;
  const isReviewer = ["ADMIN", "REVIEWER", "MODERATOR"].includes(user.role);
  if (!isOwner && !isReviewer) return fail("Forbidden", 403, "FORBIDDEN");

  const [job, assets] = await Promise.all([
    db.mediaJob.findUnique({ where: { submissionId: params.id } }),
    db.mediaAsset.findMany({ where: { submissionId: params.id }, orderBy: [{ kind: "asc" }, { orderIndex: "asc" }] }),
  ]);

  const grouped = assets.reduce<Record<string, any[]>>((acc, a) => {
    (acc[a.kind] ??= []).push({ id: a.id, url: a.publicUrl, mimeType: a.mimeType, sizeBytes: a.sizeBytes, atSec: a.atSec, sha256: a.sha256, storageKey: a.storageKey });
    return acc;
  }, {});

  return ok({
    submissionId: params.id,
    job: job ? { status: job.status, stage: job.stage, progress: job.progress, attempts: job.attempts, durationMs: job.durationMs, error: job.error, startedAt: job.startedAt, finishedAt: job.finishedAt, result: job.result } : null,
    assets: grouped,
    counts: Object.fromEntries(Object.entries(grouped).map(([k, v]) => [k, v.length])),
  });
}

/** Re-run analysis (owner or reviewer). Idempotent: replaces derived assets. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const user = session.user as any;

  const submission = await db.submission.findUnique({ where: { id: params.id } });
  if (!submission) return fail("Submission not found", 404, "NOT_FOUND");
  if (submission.userId !== user.id && !["ADMIN", "REVIEWER"].includes(user.role)) return fail("Forbidden", 403, "FORBIDDEN");
  if (!["VIDEO", "AUDIO"].includes(submission.type)) return fail("Only video and audio submissions have media analysis", 422, "VALIDATION");

  const body = await req.json().catch(() => ({}));
  const { enqueueMediaJob } = await import("@/lib/media-worker");
  const queued = await enqueueMediaJob({ submissionId: params.id, language: body?.language });

  return ok({ queued: true, driver: queued.driver, note: queued.driver === "bullmq" ? "Job queued for the media worker." : "REDIS_URL not set — processing inline after response." }, 202);
}
