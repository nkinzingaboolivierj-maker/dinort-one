import { db } from "@/lib/db";
import { requireRole, ok, fail } from "@/lib/api";
import { readiness } from "@/lib/readiness";
export const dynamic = "force-dynamic";
export async function GET() {
  const session = await requireRole(["ADMIN", "MODERATOR"]);
  if (!session) return fail("Forbidden", 403, "FORBIDDEN");
  const [users, skills, courses, missions, opportunities, applications, payments, aiTasks, reports, disputes] = await Promise.all([
    db.user.count(), db.skill.count(), db.course.count(), db.mission.count(), db.opportunity.count(),
    db.application.count(), db.payment.count(), db.aiTask.count(), db.report.count({ where: { status: "OPEN" } }), db.dispute.count({ where: { status: "OPEN" } }),
  ]);
  // Measured, not written. The previous version returned "healthy" for every subsystem
  // without asking any of them.
  const health = await readiness();
  return ok({
    users, skills, courses, missions, opportunities, applications, payments, aiTasks,
    openReports: reports, openDisputes: disputes,
    systemHealth: { ready: health.ready, checks: health.checks, at: health.at },
  });
}
