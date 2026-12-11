import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { validateUpload, saveObject, buildKey, sha256 } from "@/lib/storage";
import { rateLimitAsync } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Direct binary upload. `?fileName=` + `Content-Type` header; body is the raw file.
 * Validated by MIME + size before a single byte is persisted.
 * Returns a storage key that submissions can reference.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id;

  const limited = await rateLimitAsync(`upload:${userId}`, 20, 60_000);
  if (!limited.allowed) return fail("Too many uploads — try again shortly", 429, "RATE_LIMITED");

  const url = new URL(req.url);
  const fileName = url.searchParams.get("fileName") || "upload.bin";
  const contentType = req.headers.get("content-type") || "application/octet-stream";
  const declaredSize = Number(req.headers.get("content-length") || 0);

  const check = validateUpload(contentType, Math.max(declaredSize, 1));
  if (!check.ok) return fail(check.reason, 422, "VALIDATION");

  const buf = Buffer.from(await req.arrayBuffer());
  const recheck = validateUpload(contentType, buf.byteLength);
  if (!recheck.ok) return fail(recheck.reason, 422, "VALIDATION");

  const key = buildKey(userId, fileName);
  const saved = await saveObject(key, buf, contentType);

  return ok(
    {
      key: saved.key,
      url: saved.url,
      driver: saved.driver,
      mimeType: contentType,
      sizeBytes: buf.byteLength,
      sha256: sha256(buf),
      kind: recheck.kind,
    },
    201
  );
}

/** Upload capability + limits, so clients never guess. */
export async function GET() {
  return ok({
    driver: process.env.S3_BUCKET ? "s3" : "local",
    limitsMb: { video: 500, audio: 100, image: 20, pdf: 50, zip: 200, code: 50 },
    accepted: {
      video: ["video/mp4", "video/quicktime", "video/webm", "video/x-matroska"],
      audio: ["audio/mpeg", "audio/wav", "audio/mp4", "audio/aac", "audio/ogg"],
      image: ["image/jpeg", "image/png", "image/webp", "image/gif"],
      pdf: ["application/pdf"],
      zip: ["application/zip"],
      code: ["text/plain", "application/json", "text/x-python"],
    },
    note: "MAX_UPLOAD_MB can lower these; S3 is required for multi-instance deployments.",
  });
}
