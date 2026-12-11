import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { reportCreateSchema } from "@/lib/validation";
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const body = await req.json().catch(() => null);
  const parsed = reportCreateSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());
  const report = await db.report.create({ data: { ...parsed.data, reporterId: (session.user as any).id } });
  return ok(report, 201);
}
