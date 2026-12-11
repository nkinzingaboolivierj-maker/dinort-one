// Event bus — decoupled domain events (in-process; swap for Redis/Kafka in scale-out)
export type DinortEvent =
  | "user.created" | "onboarding.completed" | "course.enrolled" | "course.completed" | "lesson.completed" | "mission.submitted"
  | "assessment.completed" | "skill.verified" | "project.completed" | "opportunity.created"
  | "application.submitted" | "candidate.hired" | "payment.completed" | "credential.issued" | "credential.revoked"
  | "subscription.changed" | "post.created" | "mentorship.requested" | "report.created";
type Handler = (payload: any) => Promise<void> | void;
const handlers = new Map<DinortEvent, Handler[]>();
export function on(event: DinortEvent, handler: Handler) {
  const list = handlers.get(event) ?? []; list.push(handler); handlers.set(event, list);
}
export async function emit(event: DinortEvent, payload: any = {}) {
  const list = handlers.get(event) ?? [];
  for (const h of list) { try { await h(payload); } catch (e) { console.error(`[events] ${event} handler failed`, e); } }
  // Audit trail for sensitive events
  if (["skill.verified", "payment.completed", "candidate.hired", "credential.revoked"].includes(event)) {
    console.log(`[event] ${event}`, JSON.stringify(payload).slice(0, 500));
  }
}
