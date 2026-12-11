// TOTP MFA — real enrolment, verification, recovery codes and encrypted secret storage.
// Secrets are encrypted at rest (AES-256-GCM) with a key derived from NEXTAUTH_SECRET.
// Recovery codes are stored as bcrypt hashes, never in plaintext.
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { authenticator } from "otplib";
import { db } from "@/lib/db";

authenticator.options = { window: 1, step: 30 };

function key() {
  const secret = process.env.MFA_ENCRYPTION_KEY || process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET (or MFA_ENCRYPTION_KEY) must be set to use MFA");
  return crypto.createHash("sha256").update(secret).digest();
}

/** Encrypt a TOTP secret for storage. Field names match the Prisma columns exactly. */
export function encryptSecret(plain: string) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return {
    secretCipher: enc.toString("base64"),
    secretIv: iv.toString("base64"),
    secretTag: cipher.getAuthTag().toString("base64"),
  };
}

export function decryptSecret(parts: { secretCipher: string; secretIv: string; secretTag: string }) {
  const decipher = crypto.createDecipheriv("aes-256-gcm", key(), Buffer.from(parts.secretIv, "base64"));
  decipher.setAuthTag(Buffer.from(parts.secretTag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(parts.secretCipher, "base64")), decipher.final()]).toString("utf8");
}

export function newSecret() {
  return authenticator.generateSecret(20);
}

export function otpauthUrl(secret: string, account: string, issuer = "DINORT ONE") {
  return authenticator.keyuri(account, issuer, secret);
}

export async function qrDataUrl(otpauth: string) {
  const QR = (await import("qrcode")).default;
  return QR.toDataURL(otpauth, { margin: 1, width: 240, errorCorrectionLevel: "M" });
}

export function verifyToken(secret: string, token: string) {
  try {
    return authenticator.verify({ token: String(token).replace(/\s+/g, ""), secret });
  } catch {
    return false;
  }
}

function generateRecoveryCodes(count = 8) {
  return Array.from({ length: count }, () => crypto.randomBytes(5).toString("hex").toUpperCase().match(/.{1,5}/g)!.join("-"));
}

/** Begin enrolment: store an unconfirmed, encrypted secret and return QR + manual key. */
export async function beginEnrolment(userId: string, email: string) {
  const existing = await db.mfaCredential.findUnique({ where: { userId } });
  if (existing?.confirmedAt) throw new Error("MFA is already enabled. Disable it first.");

  const secret = newSecret();
  const enc = encryptSecret(secret);
  await db.mfaCredential.upsert({
    where: { userId },
    update: { secretCipher: enc.secretCipher, secretIv: enc.secretIv, secretTag: enc.secretTag, confirmedAt: null, lastUsedAt: null },
    create: { userId, secretCipher: enc.secretCipher, secretIv: enc.secretIv, secretTag: enc.secretTag },
  });

  const url = otpauthUrl(secret, email);
  const qr = await qrDataUrl(url);
  return { otpauthUrl: url, qrDataUrl: qr, manualKey: secret };
}

/** Confirm enrolment with a valid code; returns one-time recovery codes. */
export async function confirmEnrolment(userId: string, token: string) {
  const cred = await db.mfaCredential.findUnique({ where: { userId } });
  if (!cred) throw new Error("Start enrolment first");
  if (cred.confirmedAt) throw new Error("MFA is already enabled");

  const secret = decryptSecret(cred);
  if (!verifyToken(secret, token)) throw new Error("Invalid code — check your authenticator clock and try again");

  const plainCodes = generateRecoveryCodes();
  const hashed = await Promise.all(plainCodes.map((c) => bcrypt.hash(c.replace(/-/g, ""), 10)));
  await db.mfaCredential.update({ where: { userId }, data: { confirmedAt: new Date(), recoveryCodes: hashed, lastUsedAt: new Date() } });
  await db.user.update({ where: { id: userId }, data: { mfaEnabled: true } });
  return { recoveryCodes: plainCodes };
}

export async function verifySecondFactor(userId: string, token: string) {
  const cred = await db.mfaCredential.findUnique({ where: { userId } });
  if (!cred?.confirmedAt) return { ok: false, reason: "MFA not enabled" };

  const clean = String(token ?? "").trim();
  const secret = decryptSecret(cred);
  if (verifyToken(secret, clean)) {
    await db.mfaCredential.update({ where: { userId }, data: { lastUsedAt: new Date() } });
    return { ok: true, via: "totp" as const };
  }

  // Recovery code: single-use, remove on success.
  const normalized = clean.replace(/[-\s]/g, "").toUpperCase();
  for (const [i, hash] of cred.recoveryCodes.entries()) {
    if (await bcrypt.compare(normalized, hash)) {
      const remaining = cred.recoveryCodes.filter((_, idx) => idx !== i);
      await db.mfaCredential.update({ where: { userId }, data: { recoveryCodes: remaining, lastUsedAt: new Date() } });
      return { ok: true, via: "recovery" as const, remainingRecoveryCodes: remaining.length };
    }
  }
  return { ok: false, reason: "Invalid code" };
}

export async function disableMfa(userId: string, passwordValid: boolean) {
  if (!passwordValid) throw new Error("Password required to disable MFA");
  await db.mfaCredential.deleteMany({ where: { userId } });
  await db.user.update({ where: { id: userId }, data: { mfaEnabled: false, mfaSecret: null } });
}

export async function mfaStatus(userId: string) {
  const cred = await db.mfaCredential.findUnique({ where: { userId } });
  return {
    enabled: Boolean(cred?.confirmedAt),
    pending: Boolean(cred && !cred.confirmedAt),
    recoveryCodesRemaining: cred?.recoveryCodes.length ?? 0,
    lastUsedAt: cred?.lastUsedAt ?? null,
  };
}

export async function regenerateRecoveryCodes(userId: string, token: string) {
  const check = await verifySecondFactor(userId, token);
  if (!check.ok) throw new Error(check.reason ?? "Invalid code");
  const plain = generateRecoveryCodes();
  const hashed = await Promise.all(plain.map((c) => bcrypt.hash(c.replace(/-/g, ""), 10)));
  await db.mfaCredential.update({ where: { userId }, data: { recoveryCodes: hashed } });
  return { recoveryCodes: plain };
}
