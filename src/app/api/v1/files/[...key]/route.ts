import { readObject } from "@/lib/storage";
import { fail, requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

/**
 * Serve locally-stored objects (development and self-hosted).
 *
 * Object keys are `uploads/<userId>/<...>`, so ownership is unambiguous. A request without a
 * session is refused; a request for somebody else's object answers 404 (the same as a missing
 * object) so the endpoint cannot be used to discover what exists. In production with S3 the bucket
 * serves signed URLs and this route is not used.
 */
export async function GET(_req: Request, { params }: { params: { key: string[] } }) {
  const key = params.key.map((p) => decodeURIComponent(p)).join("/");
  if (key.includes("..") || key.startsWith("/")) return fail("Invalid key", 400, "VALIDATION");

  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const me = session.user as { id?: string; role?: string };

  const parts = key.split("/");
  const ownerId = parts[0] === "uploads" ? parts[1] : null;
  const privileged = me.role === "ADMIN" || me.role === "REVIEWER";
  if (!privileged && ownerId !== me.id) return fail("Not found", 404, "NOT_FOUND");

  const obj = await readObject(key);
  if (!obj) return fail("Not found", 404, "NOT_FOUND");

  return new Response(new Uint8Array(obj.data), {
    headers: {
      "Content-Type": obj.contentType,
      "Cache-Control": "private, max-age=0, must-revalidate",
      "Content-Length": String(obj.data.byteLength),
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
    },
  });
}
