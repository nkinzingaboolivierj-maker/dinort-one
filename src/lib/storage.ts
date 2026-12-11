// Storage abstraction — S3-compatible when configured, local disk fallback for self-hosting/dev.
// Uploads never pass unvalidated types/sizes; every stored asset gets a content hash.
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export const LIMITS = {
  video: 500 * 1024 * 1024,
  audio: 100 * 1024 * 1024,
  image: 20 * 1024 * 1024,
  pdf: 50 * 1024 * 1024,
  zip: 200 * 1024 * 1024,
  other: 50 * 1024 * 1024,
} as const;

const ALLOWED: Record<string, string[]> = {
  image: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"],
  video: ["video/mp4", "video/quicktime", "video/webm", "video/x-matroska", "video/mpeg"],
  audio: ["audio/mpeg", "audio/wav", "audio/x-wav", "audio/mp4", "audio/aac", "audio/ogg", "audio/webm"],
  pdf: ["application/pdf"],
  zip: ["application/zip", "application/x-zip-compressed"],
  code: ["text/plain", "application/json", "text/x-python", "application/javascript", "text/javascript", "text/x-typescript"],
};

export function classifyType(mime: string): keyof typeof LIMITS | "unknown" {
  for (const [kind, list] of Object.entries(ALLOWED)) if (list.includes(mime)) return kind as keyof typeof LIMITS;
  if (mime === "application/pdf") return "pdf";
  return "unknown";
}

/** Validate MIME + size. Returns a reason when rejected. */
export function validateUpload(mime: string, size: number) {
  const kind = classifyType(mime);
  if (kind === "unknown") return { ok: false as const, reason: `Unsupported file type: ${mime || "unknown"}` };
  const limit = LIMITS[kind] ?? LIMITS.other;
  if (size > limit) return { ok: false as const, reason: `File too large: ${(size / 1024 / 1024).toFixed(1)} MB (max ${(limit / 1024 / 1024).toFixed(0)} MB for ${kind})` };
  if (size <= 0) return { ok: false as const, reason: "Empty file" };
  return { ok: true as const, kind };
}

export function storageDriver(): "s3" | "local" {
  const hasS3 = Boolean(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY && process.env.S3_ENDPOINT);
  return hasS3 ? "s3" : "local";
}

export function localRoot() {
  return process.env.LOCAL_STORAGE_DIR || path.join(process.cwd(), ".data", "storage");
}

/** Build a storage key that cannot escape its prefix: single segment, no dot-runs, no traversal. */
export function buildKey(userId: string, fileName: string) {
  const base = path.basename(fileName.replace(/\\/g, "/"));
  const safe = base
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/\.{2,}/g, "_")
    .replace(/^[._]+/, "")
    .slice(-120) || "upload";
  const safeUser = String(userId).replace(/[^a-zA-Z0-9_-]/g, "");
  return `uploads/${safeUser}/${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safe}`;
}

/** Save a buffer. S3 when configured, otherwise local disk (git-ignored). */
export async function saveObject(key: string, data: Buffer, contentType: string) {
  const driver = storageDriver();
  if (driver === "s3") {
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT,
      credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
    });
    await client.send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: key, Body: data, ContentType: contentType }));
    const base = process.env.S3_PUBLIC_URL?.replace(/\/$/, "");
    return { driver, key, url: base ? `${base}/${key}` : `s3://${process.env.S3_BUCKET}/${key}` };
  }
  const full = path.join(localRoot(), key);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, data);
  return { driver, key, url: `/api/v1/files/${encodeURIComponent(key)}`, localPath: full };
}

export async function readObject(key: string): Promise<{ data: Buffer; contentType: string } | null> {
  if (storageDriver() === "s3") {
    const { S3Client, GetObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT,
      credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
    });
    const res: any = await client.send(new GetObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: key }));
    const chunks: Buffer[] = [];
    for await (const chunk of res.Body as any) chunks.push(Buffer.from(chunk));
    return { data: Buffer.concat(chunks), contentType: res.ContentType ?? "application/octet-stream" };
  }
  const full = path.join(localRoot(), key);
  try {
    const data = await fs.readFile(full);
    return { data, contentType: guessContentType(full) };
  } catch {
    return null;
  }
}

export function guessContentType(file: string) {
  const ext = path.extname(file).toLowerCase();
  const map: Record<string, string> = {
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif",
    ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime", ".mkv": "video/x-matroska",
    ".mp3": "audio/mpeg", ".wav": "audio/wav", ".m4a": "audio/mp4", ".pdf": "application/pdf", ".json": "application/json",
    ".txt": "text/plain", ".zip": "application/zip",
  };
  return map[ext] ?? "application/octet-stream";
}

export function sha256(buf: Buffer) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}
