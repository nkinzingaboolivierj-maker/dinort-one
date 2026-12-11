import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notifications";
import { beginEnrolment, confirmEnrolment, disableMfa, mfaStatus, regenerateRecoveryCodes } from "@/lib/mfa";

export const dynamic = "force-dynamic";

/** Current MFA state for the signed-in user. */
export async function GET() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  return ok(await mfaStatus((session.user as any).id));
}

/**
 * begin   → { qrDataUrl, manualKey }
 * confirm → { recoveryCodes } (shown once)
 * disable → { password } required
 * recover → regenerate recovery codes with a valid code
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id;
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) return fail("Unauthorized", 401, "UNAUTHORIZED");

  const body = await req.json().catch(() => ({}));
  const action = String(body?.action ?? "");

  try {
    if (action === "begin") {
      const enrolment = await beginEnrolment(userId, user.email);
      return ok({ ...enrolment, note: "Scan the QR with your authenticator app, then confirm with a 6-digit code." });
    }

    if (action === "confirm") {
      if (!body?.code) return fail("code is required", 422, "VALIDATION");
      const { recoveryCodes } = await confirmEnrolment(userId, String(body.code));
      await audit(userId, "MFA_ENABLED", "User", userId);
      await notify(userId, "MFA_ENABLED", "Two-factor authentication enabled", "You will be asked for a code at every login.");
      return ok({ enabled: true, recoveryCodes, note: "Store these recovery codes somewhere safe. They are shown only once." });
    }

    if (action === "disable") {
      const passwordOk = Boolean(body?.password) && Boolean(user.passwordHash) && (await bcrypt.compare(String(body.password), user.passwordHash!));
      await disableMfa(userId, passwordOk);
      await audit(userId, "MFA_DISABLED", "User", userId);
      await notify(userId, "MFA_DISABLED", "Two-factor authentication disabled", "If this wasn't you, change your password immediately.");
      return ok({ enabled: false });
    }

    if (action === "recover") {
      if (!body?.code) return fail("code is required", 422, "VALIDATION");
      const { recoveryCodes } = await regenerateRecoveryCodes(userId, String(body.code));
      await audit(userId, "MFA_RECOVERY_REGENERATED", "User", userId);
      return ok({ recoveryCodes });
    }

    return fail("Unknown action", 422, "VALIDATION");
  } catch (e: any) {
    return fail(e?.message ?? "MFA operation failed", 422, "MFA_ERROR");
  }
}
