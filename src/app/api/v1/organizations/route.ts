/**
 * The caller's institutions.
 *
 * The tenant is never read from the query string: it is resolved from the signed-in user's
 * membership rows, inside a transaction whose row-level-security context is that user. A request
 * that supplies `?organizationId=...` is ignored for authorisation purposes — it can only ever
 * return institutions the user already belongs to.
 */
import { requireSession, ok, fail } from "@/lib/api";
import { membershipsFor, TenantError } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as { id?: string }).id;
  if (!userId) return fail("Unauthorized", 401, "UNAUTHORIZED");

  try {
    const memberships = await membershipsFor(userId);
    return ok(
      memberships.map((m) => ({
        id: m.organizationId,
        name: m.organization.name,
        slug: m.organization.slug,
        type: m.organization.type,
        role: m.role,
      }))
    );
  } catch (e) {
    if (e instanceof TenantError) return fail(e.message, 403, e.code);
    throw e;
  }
}
