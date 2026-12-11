import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const notifications = await db.notification.findMany({ where: { userId: (session.user as any).id }, orderBy: { createdAt: "desc" }, take: 50 });
  return ok(notifications);
}
export async function PATCH(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const body = await req.json().catch(() => ({}));
  if (body.markAllRead) { await db.notification.updateMany({ where: { userId: (session.user as any).id, read: false }, data: { read: true } }); return ok({ marked: true }); }
  if (body.id) { await db.notification.update({ where: { id: body.id, userId: (session.user as any).id }, data: { read: true } }); return ok({ marked: true }); }
  return fail("Invalid request", 422, "VALIDATION");
}
