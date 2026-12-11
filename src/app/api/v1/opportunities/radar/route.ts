import { ok, fail, requireSession } from "@/lib/api";
import { buildRadar } from "@/lib/opportunity-radar";
import { rateLimitAsync, limitKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/opportunities/radar
 * Ranks open roles by a transparent gap analysis instead of recency.
 * Computational (embeddings per role), so it is cached per request and rate-limited.
 */
export async function GET(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id as string;

  const limited = await rateLimitAsync(limitKey(req, "radar", userId), 20, 60_000);
  if (!limited.allowed) return fail("Too many refreshes — radar updates when your evidence changes.", 429, "RATE_LIMITED");

  const limit = Math.min(30, Math.max(3, Number(new URL(req.url).searchParams.get("limit") ?? 12)));
  const result = await buildRadar(userId, limit);
  return ok(result);
}
