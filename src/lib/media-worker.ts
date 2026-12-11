// DINORT media worker — processes video/audio submissions.
// Runs as a separate process (npm run worker) so heavy ffmpeg work never blocks the web server.
// Queue: BullMQ + Redis when configured, in-process fallback queue for single-node deploys.
import path from "node:path";
import fs from "node:fs/promises";
import os from "node:os";
import { db } from "@/lib/db";
import { analyseVideo, videoIntelligencePlan } from "@/lib/video-intelligence";
import { saveObject, readObject, storageDriver } from "@/lib/storage";
import { assessSubmission } from "@/lib/assessment";
import { notify } from "@/lib/notifications";
import { emit } from "@/lib/events";
import { logger } from "@/lib/logger";

export type MediaJobPayload = { submissionId: string; language?: string };

const QUEUE_NAME = "dinort-media";

export function redisConfigured() {
  return Boolean(process.env.REDIS_URL);
}

/** Enqueue a media analysis job (BullMQ if Redis is configured, otherwise local fallback). */
export async function enqueueMediaJob(payload: MediaJobPayload) {
  await db.mediaJob.upsert({
    where: { submissionId: payload.submissionId },
    update: { status: "QUEUED", stage: "queued", progress: 0, error: null },
    create: { submissionId: payload.submissionId, status: "QUEUED", stage: "queued" },
  });

  if (redisConfigured()) {
    const { Queue } = await import("bullmq");
    const queue = new Queue(QUEUE_NAME, { connection: { url: process.env.REDIS_URL } });
    await queue.add("analyse", payload, { attempts: 3, backoff: { type: "exponential", delay: 5000 }, removeOnComplete: 100, removeOnFail: 200 });
    await queue.close();
    return { queued: true, driver: "bullmq" as const };
  }

  // Fallback: process after the response is sent, in this process. Still isolated by try/catch
  // and reflected in MediaJob so the UI shows real state.
  setTimeout(() => {
    runMediaJob(payload).catch((e) => logger.error({ err: e }, "media job failed"));
  }, 50);
  return { queued: true, driver: "inline" as const };
}

async function setProgress(submissionId: string, stage: string, progress: number) {
  await db.mediaJob.update({ where: { submissionId }, data: { stage, progress, status: "RUNNING", startedAt: new Date() } }).catch(() => null);
}

/**
 * The actual job. Idempotent: safe to retry; replaces prior assets.
 * Downloads the source, analyses it, stores derived assets, writes a real assessment.
 */
export async function runMediaJob(payload: MediaJobPayload) {
  const started = Date.now();
  const { submissionId } = payload;
  const submission = await db.submission.findUnique({ where: { id: submissionId } });
  if (!submission) throw new Error("submission not found");

  await db.mediaJob.update({
    where: { submissionId },
    data: { status: "RUNNING", stage: "fetching", startedAt: new Date(), attempts: { increment: 1 } },
  }).catch(async () => {
    await db.mediaJob.create({ data: { submissionId, status: "RUNNING", stage: "fetching", startedAt: new Date(), attempts: 1 } });
  });

  let workDir: string | null = null;
  try {
    // 1 — fetch source media (storage key or remote URL)
    await setProgress(submissionId, "fetching", 10);
    const source = await fetchSource(submission);
    if (!source) throw new Error("no media source available for this submission");

    workDir = await fs.mkdtemp(path.join(os.tmpdir(), "dinort-media-"));
    const inputPath = path.join(workDir, source.fileName);
    await fs.writeFile(inputPath, source.data);

    // 2 — analyse (ffmpeg: metadata, scenes, keyframes, thumbnails, proxy, audio)
    await setProgress(submissionId, "analysing", 30);
    const analysis = await analyseVideo(inputPath, { workDir, language: payload.language, withProxy: true });

    // 3 — persist derived assets
    await setProgress(submissionId, "storing", 60);
    await db.mediaAsset.deleteMany({ where: { submissionId } });
    const assetBase = `media/${submission.userId}/${submissionId}`;
    const stored: { kind: any; key: string; url: string; mime: string; size: number; order: number; atSec?: number; sha?: string }[] = [];

    async function store(kind: any, localPath: string, mime: string, order: number, atSec?: number) {
      const buf = await fs.readFile(localPath);
      const key = `${assetBase}/${kind.toLowerCase()}-${String(order + 1).padStart(3, "0")}${path.extname(localPath)}`;
      const saved = await saveObject(key, buf, mime);
      const { createHash } = await import("node:crypto");
      stored.push({ kind, key, url: saved.url, mime, size: buf.byteLength, order, atSec, sha: createHash("sha256").update(buf).digest("hex") });
    }

    for (const [i, k] of analysis.keyframes.entries()) await store("KEYFRAME", k.file, "image/jpeg", i, k.atSec);
    for (const [i, t] of analysis.thumbnails.entries()) await store("THUMBNAIL", t.file, "image/jpeg", i, t.atSec);
    if (analysis.proxy) await store("PROXY", analysis.proxy.file, "video/mp4", 0);
    if (analysis.audio) await store("AUDIO", analysis.audio.file, "audio/wav", 0);

    // transcript + scene report as JSON assets (auditable, downloadable)
    if (analysis.transcript) {
      const tPath = path.join(workDir, "transcript.json");
      await fs.writeFile(tPath, JSON.stringify(analysis.transcript, null, 2));
      await store("TRANSCRIPT", tPath, "application/json", 0);
    }
    const reportPath = path.join(workDir, "scenes.json");
    await fs.writeFile(reportPath, JSON.stringify({ metadata: analysis.metadata, detection: analysis.detection, processingMs: analysis.processingMs }, null, 2));
    await store("SCENE_REPORT", reportPath, "application/json", 0);

    for (const a of stored) {
      await db.mediaAsset.create({
        data: {
          submissionId,
          kind: a.kind,
          storageKey: a.key,
          publicUrl: a.url,
          mimeType: a.mime,
          sizeBytes: a.size,
          orderIndex: a.order,
          atSec: a.atSec,
          sha256: a.sha,
          metadata: { driver: storageDriver() },
        },
      });
    }

    // 4 — rubric evaluation informed by real media facts (video agent)
    await setProgress(submissionId, "evaluating", 80);
    const mediaSummary = {
      durationSec: analysis.metadata.durationSec,
      resolution: `${analysis.metadata.width}x${analysis.metadata.height}`,
      fps: analysis.metadata.fps,
      aspectRatio: analysis.metadata.aspectRatio,
      shots: analysis.detection.shots.length,
      averageShotSec: Number((analysis.metadata.durationSec / Math.max(analysis.detection.shots.length, 1)).toFixed(2)),
      keyframes: analysis.keyframes.length,
      hasAudio: analysis.metadata.hasAudio,
      transcriptAvailable: Boolean(analysis.transcript?.available),
      transcriptExcerpt: analysis.transcript?.text?.slice(0, 800) ?? "",
      audioHealth: analysis.loudness?.verdict ?? null,
      delivery: analysis.speech
        ? { wordsPerMinute: analysis.speech.wordsPerMinute, fillersPerMinute: analysis.speech.fillersPerMinute, longPauses: analysis.speech.longPauses, verdict: analysis.speech.verdict }
        : null,
      plan: videoIntelligencePlan(),
    };

    await assessSubmission({
      submissionId,
      missionId: submission.missionId,
      type: submission.type,
      text: [submission.text, `MEDIA FACTS: ${JSON.stringify(mediaSummary)}`].filter(Boolean).join("\n\n"),
      fileUrl: submission.fileUrl,
      fileName: submission.fileName,
      mimeType: submission.mimeType,
    });

    // 5 — finish
    const durationMs = Date.now() - started;
    await db.mediaJob.update({
      where: { submissionId },
      data: {
        status: "COMPLETED",
        stage: "completed",
        progress: 100,
        finishedAt: new Date(),
        durationMs,
        result: {
          metadata: analysis.metadata,
          detection: analysis.detection,
          assets: stored.length,
          // Keep the full transcript (with timestamps) and the measured delivery
          // signals — the UI and the assessor both read these, so truncating them
          // here would throw away the most valuable part of the analysis.
          transcript: analysis.transcript
            ? {
                available: analysis.transcript.available,
                provider: analysis.transcript.provider,
                model: analysis.transcript.model,
                language: analysis.transcript.language,
                text: analysis.transcript.text,
                words: analysis.transcript.words,
                processingMs: analysis.transcript.processingMs,
                note: analysis.transcript.note,
                segments: analysis.transcript.segments,
              }
            : null,
          loudness: analysis.loudness,
          speech: analysis.speech,
          hash: analysis.hash,
        },
      },
    });
    await db.submission.update({ where: { id: submissionId }, data: { status: "ASSESSED" } });
    await notify(submission.userId, "MEDIA_ANALYSIS_COMPLETE", "Video analysis complete", `Your ${submission.type.toLowerCase()} submission was analysed: ${analysis.detection.shots.length} shots, ${analysis.keyframes.length} keyframes.`);
    await emit("assessment.completed", { submissionId, media: true });
    logger.info({ submissionId, durationMs, assets: stored.length }, "media job completed");
    return { ok: true, durationMs, assets: stored.length };
  } catch (e: any) {
    const message = e?.message ?? "media processing failed";
    await db.mediaJob.update({
      where: { submissionId },
      data: { status: "FAILED", stage: "failed", error: message.slice(0, 1000), finishedAt: new Date(), durationMs: Date.now() - started },
    }).catch(() => null);
    logger.error({ err: e, submissionId }, "media job failed");
    throw e;
  } finally {
    if (workDir) await fs.rm(workDir, { recursive: true, force: true }).catch(() => null);
  }
}

async function fetchSource(submission: { storageKey: string | null; fileUrl: string | null; fileName: string | null }) {
  if (submission.storageKey) {
    const obj = await readObject(submission.storageKey);
    if (obj) return { data: obj.data, fileName: submission.fileName ?? "source.bin", contentType: obj.contentType };
  }
  if (submission.fileUrl?.startsWith("http")) {
    const res = await fetch(submission.fileUrl);
    if (!res.ok) throw new Error(`could not download source (${res.status})`);
    const buf = Buffer.from(await res.arrayBuffer());
    return { data: buf, fileName: submission.fileName ?? (path.basename(new URL(submission.fileUrl).pathname) || "source.bin"), contentType: res.headers.get("content-type") ?? "" };
  }
  return null;
}
