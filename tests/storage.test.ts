import { describe, it, expect } from "vitest";
import { validateUpload, classifyType, buildKey, sha256, guessContentType, LIMITS, storageDriver } from "@/lib/storage";

describe("storage — upload validation", () => {
  it("accepts supported video", () => {
    const r = validateUpload("video/mp4", 50 * 1024 * 1024);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.kind).toBe("video");
  });

  it("rejects unsupported types", () => {
    expect(validateUpload("application/x-msdownload", 1024).ok).toBe(false);
    expect(validateUpload("text/html", 1024).ok).toBe(false); // HTML uploads are an XSS vector
    expect(validateUpload("", 1024).ok).toBe(false);
  });

  it("enforces per-type size limits", () => {
    expect(validateUpload("video/mp4", LIMITS.video + 1).ok).toBe(false);
    expect(validateUpload("video/mp4", LIMITS.video).ok).toBe(true);
    expect(validateUpload("image/png", LIMITS.image + 1).ok).toBe(false);
    expect(validateUpload("audio/wav", LIMITS.audio + 1).ok).toBe(false);
  });

  it("rejects empty files", () => {
    expect(validateUpload("video/mp4", 0).ok).toBe(false);
  });

  it("classifies types correctly", () => {
    expect(classifyType("image/jpeg")).toBe("image");
    expect(classifyType("audio/mpeg")).toBe("audio");
    expect(classifyType("application/pdf")).toBe("pdf");
    expect(classifyType("application/zip")).toBe("zip");
    expect(classifyType("video/quicktime")).toBe("video");
    expect(classifyType("application/octet-stream")).toBe("unknown");
  });
});

describe("storage — keys and hashing", () => {
  it("scopes keys per user and sanitises the filename", () => {
    const key = buildKey("user_1", "../../etc/passwd.mp4");
    expect(key.startsWith("uploads/user_1/")).toBe(true);
    expect(key).not.toContain("..");
    expect(key).toMatch(/\.mp4$/);
  });

  it("produces unique keys for repeated uploads", () => {
    const a = buildKey("u", "a.mp4");
    const b = buildKey("u", "a.mp4");
    expect(a).not.toBe(b);
  });

  it("hashes content deterministically", () => {
    const buf = Buffer.from("dinort");
    expect(sha256(buf)).toBe(sha256(Buffer.from("dinort")));
    expect(sha256(buf)).toHaveLength(64);
    expect(sha256(Buffer.from("other"))).not.toBe(sha256(buf));
  });

  it("guesses content types for served files", () => {
    expect(guessContentType("/a/b.jpg")).toBe("image/jpeg");
    expect(guessContentType("x.mp4")).toBe("video/mp4");
    expect(guessContentType("x.unknown")).toBe("application/octet-stream");
  });

  it("reports the active driver honestly", () => {
    const driver = storageDriver();
    expect(["s3", "local"]).toContain(driver);
    if (!process.env.S3_BUCKET) expect(driver).toBe("local");
  });
});
