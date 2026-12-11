// DINORT background worker — `npm run worker`
//
// Two queues, one process:
//   dinort-media → ffmpeg analysis of video/audio submissions
//   dinort-reel  → portfolio showreel rendering
//
// Keep this process separate from the web server: ffmpeg is CPU-heavy and must never
// slow down API responses. It also warms the local AI models (Whisper + embeddings),
// so the first learner's job is not the one that pays for loading 65 MB of weights.
import { runMediaJob } from "./src/lib/media-worker";
import { processReel, REEL_QUEUE } from "./src/lib/reel-queue";
import { logger } from "./src/lib/logger";

async function main() {
  // Warm what we can before taking traffic — failures are reported, not fatal.
  const { ffmpegPath } = await import("./src/lib/video-intelligence");
  const ff = ffmpegPath();
  logger.info({ ffmpeg: ff ?? "(missing)" }, ff ? "ffmpeg ready" : "ffmpeg MISSING — media jobs will fail");

  if (process.env.WARM_MODELS !== "false") {
    try {
      const { warmTranscription, transcriptionProvider } = await import("./src/lib/asr");
      if (transcriptionProvider() === "local") {
        const t = await warmTranscription();
        logger.info({ model: t.model, ms: t.ms, ok: t.ok }, t.ok ? "speech-to-text model warm" : "speech model failed to load");
      }
      const { warmEmbeddings } = await import("./src/lib/embeddings");
      const e = await warmEmbeddings();
      logger.info({ model: e.model, ms: e.ms, provider: e.provider }, e.ok ? "embedding model warm" : "embedding model degraded");
    } catch (e: any) {
      logger.warn({ err: e?.message }, "model warm-up skipped");
    }
  }

  if (process.env.REDIS_URL) {
    const { Worker } = await import("bullmq");

    const media = new Worker(
      "dinort-media",
      async (job) => {
        logger.info({ jobId: job.id, submissionId: job.data?.submissionId }, "media job started");
        return runMediaJob(job.data);
      },
      { connection: { url: process.env.REDIS_URL }, concurrency: Number(process.env.MEDIA_WORKER_CONCURRENCY || 2) },
    );
    media.on("failed", (job, err) => logger.error({ jobId: job?.id, err: err.message }, "media job failed"));
    media.on("completed", (job) => logger.info({ jobId: job.id }, "media job completed"));

    const reels = new Worker(
      REEL_QUEUE,
      async (job) => {
        logger.info({ jobId: job.id, reelId: job.data?.reelId }, "reel render started");
        return processReel(job.data.reelId);
      },
      { connection: { url: process.env.REDIS_URL }, concurrency: Number(process.env.REEL_WORKER_CONCURRENCY || 1) },
    );
    reels.on("failed", (job, err) => logger.error({ jobId: job?.id, err: err.message }, "reel render failed"));
    reels.on("completed", (job) => logger.info({ jobId: job.id }, "reel render completed"));

    logger.info(
      { queues: ["dinort-media", REEL_QUEUE], mediaConcurrency: process.env.MEDIA_WORKER_CONCURRENCY || 2 },
      "worker listening (BullMQ)",
    );

    const shutdown = async () => {
      await Promise.allSettled([media.close(), reels.close()]);
      process.exit(0);
    };
    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
    return;
  }

  logger.warn(
    "REDIS_URL is not set — the worker is running in standalone probe mode. " +
      "Video submissions and reels will be processed inline by the web process instead. " +
      "Set REDIS_URL and run this worker for isolated, retryable processing.",
  );
  if (!ff) process.exit(1);
  // Keep the process alive in probe mode so orchestrators see a healthy worker.
  setInterval(() => {}, 1e9);
}

main().catch((e) => {
  logger.error({ err: e }, "worker crashed");
  process.exit(1);
});
