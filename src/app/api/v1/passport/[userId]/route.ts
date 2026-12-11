import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { passportFor } from "@/lib/passport";

export const dynamic = "force-dynamic";

/**
 * Public passport, filtered by what the viewer is allowed to see.
 * Anonymous readers never receive contact details, private items, unverified evidence or
 * non-active credentials; the owner and reviewers see the fuller view.
 */
export async function GET(_req: Request, { params }: { params: { userId: string } }) {
  const user = await db.user.findUnique({
    where: { id: params.userId },
    include: {
      profile: true,
      skills: { include: { skill: true } },
      evidence: true,
      projects: true,
      experiences: true,
      credentials: true,
    },
  });
  if (!user || user.deletedAt) return fail("User not found", 404, "NOT_FOUND");
  if (user.isSuspended) return fail("User not available", 404, "NOT_FOUND");

  const session = await requireSession();
  const viewerId = (session?.user as { id?: string } | undefined)?.id;
  const viewerRole = (session?.user as { role?: string } | undefined)?.role;
  const viewer =
    viewerId === user.id ? { kind: "owner" as const }
    : viewerRole === "ADMIN" || viewerRole === "REVIEWER" ? { kind: "reviewer" as const }
    : viewerRole === "EMPLOYER" ? { kind: "employer" as const }
    : { kind: "anonymous" as const };

  const result = passportFor(user, viewer);
  if (!result) return fail("User not found", 404, "NOT_FOUND");
  if ("blocked" in result) return fail("Profile is private", 403, "FORBIDDEN");
  return ok(result.passport);
}
