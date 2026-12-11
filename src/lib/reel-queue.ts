/**
 * Reel rendering: BullMQ when REDIS_URL is set, inline (after the HTTP response)
 * otherwise — the same contract as the media worker, so operators see one story.
 */
import { db } from "./db";
import { logger } from "./logger";
import { renderReel, type ReelPlan } from "./reel-director";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export const REEL_QUEUE = "dinort-reel";

/** Render one reel by id. Safe to call repeatedly; a finished reel is not re-rendered. */
export async function processReel(reelId: string): Promise<{ ok: boolean; error?: string }> {
  const reel = await db.portfolioReel.findUnique({ where: { id: reelId } });
  if (!reel) return { ok: false, error: "reel not found" };
  if (reel.status === "COMPLETED") return { ok: true };

  const started = Date.now();
  await db.portfolioReel.update({ where: { id: reelId }, data: { status: "RUNNING" } });

  try {
    const plan = reel.plan as unknown as ReelPlan;
    const dir = process.env.LOCAL_STORAGE_DIR || "./.data/storage";
    const outDir = path.join(dir, "reels", reel.userId);
    await fs.mkdir(outDir, { recursive: true });
    const fileName = `${reel.id}-${crypto.randomBytes(3).toString("hex")}.mp4`;
    const outPath = path.join(outDir, fileName);

    const result = await renderReel(plan, outPath, { fade: true });
    if (!result.ok) {
      await db.portfolioReel.update({
        where: { id: reelId },
        data: { status: "FAILED", error: (result.error ?? "render failed").slice(0, 900), renderMs: Date.now() - started },
      });
      return { ok: false, error: result.error };
    }

    const durationSec = plan.candidates.reduce((n, c) => n + c.clipSec, 0);
    await db.portfolioReel.update({
      where: { id: reelId },
      data: {
        status: "COMPLETED",
        storageKey: `reels/${reel.userId}/${fileName}`,
        sizeBytes: result.sizeBytes ?? null,
        durationSec: Number(durationSec.toFixed(2)),
        renderMs: Date.now() - started,
        error: null,
      },
    });
    logger.info({ reelId, ms: Date.now() - started, sizeBytes: result.sizeBytes }, "reel rendered");
    return { ok: true };
  } catch (e: any) {
    await db.portfolioReel.update({
      where: { id: reelId },
      data: { status: "FAILED", error: String(e?.message ?? e).slice(0, 900), renderMs: Date.now() - started },
    });
    return { ok: false, error: String(e?.message ?? e) };
  }
}

export async function enqueueReel(reelId: string): Promise<{ ok: boolean; driver: "bullmq" | "inline"; error?: string }> {
  const redisUrl = process.env.REDIS_URL;
  if (redisUrl) {
    try {
      const { Queue } = await import("bullmq");
      const queue = new Queue(REEL_QUEUE, { connection: { url: redisUrl } as any });
      await queue.add("render", { reelId }, { attempts: 2, backoff: { type: "exponential", delay: 800 }, removeOnComplete: 100, removeOnFail: 200 });
      await queue.close();
      return { ok: true, driver: "bullmq" };
    } catch (e: any) {
      // Do not fail the request because Redis is unreachable — fall back honestly.
      logger.warn({ err: e?.message }, "reel queue unavailable, rendering inline");
    }
  }
  // Inline after the response so the client still gets 200 immediately.
  setTimeout(() => {
    processReel(reelId).catch((e) => logger.error({ err: e?.message, reelId }, "inline reel render failed"));
  }, 50);
  return { ok: true, driver: "inline" };
}
