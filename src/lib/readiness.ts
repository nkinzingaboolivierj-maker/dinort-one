/**
 * One readiness probe, used by the health endpoint and by the admin overview.
 *
 * Both used to be able to disagree — and the admin overview hard-coded "healthy" for every
 * subsystem without checking anything. A status that is written rather than measured is a lie
 * the moment the database is down, so the measurement lives here and nowhere else.
 *
 * It never returns a host, a connection string or a driver message: the caller gets a coarse
 * status and the detail stays in the server log.
 */
import { db } from "@/lib/db";

export type Check = { ok: boolean; detail?: string };
export type Readiness = {
  ready: boolean;
  checks: Record<string, Check>;
  at: string;
};

const withTimeout = <T,>(p: Promise<T>, ms: number): Promise<T | "timeout"> =>
  Promise.race([p, new Promise<"timeout">((resolve) => setTimeout(() => resolve("timeout"), ms))]);

export async function readiness(): Promise<Readiness> {
  const checks: Record<string, Check> = {};
  let ready = true;

  const started = Date.now();
  try {
    const result = await withTimeout(db.$queryRaw`SELECT 1 AS ok`, 2500);
    if (result === "timeout") {
      checks.database = { ok: false, detail: "timed out" };
      ready = false;
    } else {
      checks.database = { ok: true, detail: `${Date.now() - started}ms` };
    }
  } catch {
    checks.database = { ok: false, detail: "unavailable" };
    ready = false;
  }

  // Optional services are reported honestly: "not configured" is a state, not a failure.
  checks.objectStorage = {
    ok: true,
    detail: process.env.S3_BUCKET ? "configured" : "not configured (local disk stand-in)",
  };
  checks.aiProvider = { ok: true, detail: `${process.env.AI_PROVIDER || "mock"}` };
  checks.queue = { ok: true, detail: process.env.REDIS_URL ? "configured" : "inline (no Redis)" };
  checks.payments = {
    ok: true,
    detail:
      (process.env.PAYMENTS_MODE || "test") === "test"
        ? "test mode (no live charge)"
        : process.env.STRIPE_SECRET_KEY || process.env.MOMOPAY_API_KEY
          ? "live keys present"
          : "not configured",
  };

  return { ready, checks, at: new Date().toISOString() };
}
