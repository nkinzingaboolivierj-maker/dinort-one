/**
 * Real BullMQ integration test against a live Redis (docker/CI service or local
 * `redis-server --port 6399`). Skips cleanly when REDIS_TEST_URL is not reachable,
 * so the suite stays green on machines without Redis.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Queue, Worker, Job } from "bullmq";
import Redis from "ioredis";
import { randomUUID } from "node:crypto";

const URL = process.env.REDIS_TEST_URL || "redis://127.0.0.1:6399";

async function redisReachable() {
  const probe = new Redis(URL, { maxRetriesPerRequest: 1, retryStrategy: () => null, lazyConnect: true });
  try {
    await probe.connect();
    await probe.ping();
    return true;
  } catch {
    return false;
  } finally {
    probe.disconnect();
  }
}

const reachable = await redisReachable();
const maybe = reachable ? describe : describe.skip;
const PREFIX = `dinort-test-${randomUUID().slice(0, 8)}`;

if (!reachable) {
  describe("BullMQ media queue", () => {
    it.skip(`skipped — no Redis at ${URL} (set REDIS_TEST_URL)`, () => {});
  });
}

maybe("BullMQ media queue (live Redis)", () => {
  let queue: Queue;
  let worker: Worker;
  const handled: string[] = [];

  beforeAll(async () => {
    queue = new Queue(`${PREFIX}-media`, { connection: { url: URL } });
    worker = new Worker(
      `${PREFIX}-media`,
      async (job: Job) => {
        handled.push(job.data.submissionId);
        return { ok: true };
      },
      { connection: { url: URL }, concurrency: 4 },
    );
    await worker.waitUntilReady();
  }, 30_000);

  afterAll(async () => {
    await worker?.close();
    await queue?.obliterate({ force: true }).catch(() => {});
    await queue?.close();
  });

  it("processes an enqueued job end to end", async () => {
    const job = await queue.add("analyse", { submissionId: "sub_live_1", assetKey: "uploads/u/a.mp4" }, { attempts: 3 });
    await new Promise<void>((resolve) => {
      const t = setInterval(() => {
        if (handled.includes("sub_live_1")) { clearInterval(t); resolve(); }
      }, 50);
      setTimeout(() => { clearInterval(t); resolve(); }, 8000);
    });
    expect(handled).toContain("sub_live_1");
    expect(job.id).toBeTruthy();
  }, 20_000);

  it("retries a failing job and preserves the attempt count", async () => {
    const seen: number[] = [];
    const q2 = new Queue(`${PREFIX}-retry`, { connection: { url: URL } });
    const w2 = new Worker(
      `${PREFIX}-retry`,
      async (job: Job) => {
        seen.push(job.attemptsMade);
        if (job.attemptsMade < 2) throw new Error("transient ffmpeg failure");
        return { ok: true };
      },
      { connection: { url: URL } },
    );
    await q2.add("analyse", { submissionId: "sub_retry" }, { attempts: 3, backoff: { type: "fixed", delay: 50 } });
    await new Promise<void>((resolve) => {
      const t = setInterval(async () => {
        const counts = await q2.getJobCounts("completed", "failed");
        if (counts.completed > 0) { clearInterval(t); resolve(); }
      }, 100);
      setTimeout(() => { clearInterval(t); resolve(); }, 10_000);
    });
    const counts = await q2.getJobCounts("completed", "failed");
    expect(counts.completed).toBe(1);
    expect(seen.length).toBeGreaterThanOrEqual(3);
    await w2.close();
    await q2.obliterate({ force: true }).catch(() => {});
    await q2.close();
  }, 25_000);

  it("reports queue health metrics an admin can read", async () => {
    await queue.add("analyse", { submissionId: "sub_metrics" }, { attempts: 1 });
    const counts = await queue.getJobCounts("waiting", "active", "completed", "failed", "delayed");
    expect(counts).toHaveProperty("waiting");
    expect(counts).toHaveProperty("failed");
    expect(typeof counts.waiting).toBe("number");
  }, 15_000);
});
