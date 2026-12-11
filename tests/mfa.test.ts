import { describe, it, expect, beforeAll } from "vitest";
import { authenticator } from "otplib";
import { encryptSecret, decryptSecret, newSecret, otpauthUrl, verifyToken } from "@/lib/mfa";

beforeAll(() => {
  process.env.NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET || "test-secret-for-mfa-encryption-32ch";
});

describe("MFA — secret encryption", () => {
  it("round-trips a secret", () => {
    const secret = newSecret();
    const enc = encryptSecret(secret);
    expect(enc.secretCipher).not.toContain(secret);
    expect(decryptSecret(enc)).toBe(secret);
  });

  it("uses a random IV per encryption", () => {
    const a = encryptSecret("SAMEVALUE");
    const b = encryptSecret("SAMEVALUE");
    expect(a.secretIv).not.toBe(b.secretIv);
    expect(a.secretCipher).not.toBe(b.secretCipher);
  });

  it("rejects tampered ciphertext (GCM integrity)", () => {
    const enc = encryptSecret("SECRET");
    const tampered = { ...enc, secretCipher: Buffer.from("garbage").toString("base64") };
    expect(() => decryptSecret(tampered)).toThrow();
  });

  it("rejects a tampered auth tag", () => {
    const enc = encryptSecret("SECRET");
    const tampered = { ...enc, secretTag: Buffer.alloc(16, 1).toString("base64") };
    expect(() => decryptSecret(tampered)).toThrow();
  });
});

describe("MFA — TOTP", () => {
  it("accepts the current code", () => {
    const secret = newSecret();
    const token = authenticator.generate(secret);
    expect(verifyToken(secret, token)).toBe(true);
  });

  it("rejects a wrong code", () => {
    const secret = newSecret();
    expect(verifyToken(secret, "000000")).toBe(false);
  });

  it("rejects malformed input without throwing", () => {
    const secret = newSecret();
    expect(verifyToken(secret, "")).toBe(false);
    expect(verifyToken(secret, "abcdef")).toBe(false);
  });

  it("builds a valid otpauth URL with issuer and account", () => {
    const secret = newSecret();
    const url = otpauthUrl(secret, "demo@dinort.one");
    expect(url).toContain("otpauth://totp/");
    expect(url).toContain("DINORT");
    expect(url).toContain(encodeURIComponent("demo@dinort.one").replace(/%40/g, "%40"));
  });
});
