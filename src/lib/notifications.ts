import { db } from "./db";
export type NotificationType =
  | "COURSE_COMPLETED" | "MISSION_SUBMITTED" | "ASSESSMENT_COMPLETED" | "SKILL_VERIFIED"
  | "PROJECT_COMPLETED" | "OPPORTUNITY_CREATED" | "APPLICATION_SUBMITTED" | "CANDIDATE_HIRED"
  | "PAYMENT_COMPLETED" | "MENTORSHIP_REQUEST" | "MENTORSHIP_ACCEPTED" | "MENTORSHIP_SESSION"
  | "COMMUNITY_POST" | "SEARCH_ALERT" | "SYSTEM" | "MEDIA_ANALYSIS_COMPLETE" | "MEDIA_ANALYSIS_FAILED"
  | "MFA_ENABLED" | "MFA_DISABLED" | "SECURITY_ALERT";

export async function notify(userId: string, type: NotificationType, title: string, body?: string, data: any = {}) {
  return db.notification.create({ data: { userId, type, title, body, data } });
}
export async function notifyMany(userIds: string[], type: NotificationType, title: string, body?: string, data: any = {}) {
  if (!userIds.length) return;
  await db.notification.createMany({ data: userIds.map((userId) => ({ userId, type, title, body, data })) });
}
