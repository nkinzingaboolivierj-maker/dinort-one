import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  return ok(await db.credential.findMany({ where: { userId: (session.user as any).id }, orderBy: { issueDate: "desc" } }));
}
