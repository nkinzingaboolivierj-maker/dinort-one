import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { updateProfileSchema } from "@/lib/validation";
import { audit } from "@/lib/audit";
export async function PATCH(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const body = await req.json().catch(() => null);
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());
  const userId = (session.user as any).id;
  const profile = await db.profile.upsert({ where: { userId }, update: parsed.data, create: { userId, displayName: parsed.data.displayName ?? session.user?.name ?? "User", ...parsed.data } });
  await audit(userId, "PROFILE_UPDATE", "Profile", profile.id);
  return ok(profile);
}
