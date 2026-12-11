/**
 * Liveness: the process is up and serving requests. It touches nothing external, so a database
 * outage never restarts a healthy process.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return new Response(
    JSON.stringify({ success: true, data: { status: "live", service: "dinort-one", at: new Date().toISOString() } }),
    { status: 200, headers: { "content-type": "application/json", "cache-control": "no-store" } }
  );
}
