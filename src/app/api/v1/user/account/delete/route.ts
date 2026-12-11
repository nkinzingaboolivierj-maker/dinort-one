import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { accountDeleteSchema } from "@/lib/validation";
import bcrypt from "bcryptjs";
import { audit } from "@/lib/audit";
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const body = await req.json().catch(() => null);
  const parsed = accountDeleteSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());
  const userId = (session.user as any).id;
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user?.passwordHash || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return fail("Invalid password", 401, "UNAUTHORIZED");
  // Soft delete + anonymize (legal retention handled by policy; hard delete via admin job)
  await db.user.update({ where: { id: userId }, data: { deletedAt: new Date(), email: `deleted-${userId}@deleted.local`, name: "Deleted User", passwordHash: null, isSuspended: true } });
  await audit(userId, "ACCOUNT_DELETE", "User", userId, { reason: parsed.data.reason });
  return ok({ deleted: true, note: "Account soft-deleted. Hard deletion + legal retention per Data Governance policy." });
}
