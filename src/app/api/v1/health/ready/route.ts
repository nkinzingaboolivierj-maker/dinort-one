/**
 * Readiness: can this instance serve real work right now?
 *
 * The probe itself lives in src/lib/readiness.ts so that the admin overview reports the same
 * measured values. The response never contains a host name, a connection string, a driver error
 * message or any credential.
 */
import { readiness } from "@/lib/readiness";

export const dynamic = "force-dynamic";

export async function GET() {
  const r = await readiness();
  const status = r.ready ? 200 : 503;
  return new Response(
    JSON.stringify({
      success: r.ready,
      data: { status: r.ready ? "ready" : "not_ready", checks: r.checks, at: r.at },
    }),
    { status, headers: { "content-type": "application/json", "cache-control": "no-store" } }
  );
}
