// Plan → Entitlements → Limits → Usage  (never hard-code plan names in feature logic)
export type EntitlementKey =
  | "publish_course" | "publish_mission" | "ai_video_assessment" | "ai_text"
  | "storage_gb" | "seats" | "hire_postings" | "mentor_sessions" | "advanced_search" | "api_access";

export const PLANS: Record<string, Partial<Record<EntitlementKey, number | boolean>>> = {
  FREE: { publish_course: false, publish_mission: false, ai_video_assessment: 1, ai_text: 50, storage_gb: 2, seats: 1, hire_postings: 0, mentor_sessions: 0, advanced_search: false, api_access: false },
  PLUS: { publish_course: true, publish_mission: true, ai_video_assessment: 10, ai_text: 500, storage_gb: 20, seats: 1, hire_postings: 1, mentor_sessions: 2, advanced_search: true, api_access: false },
  PRO: { publish_course: true, publish_mission: true, ai_video_assessment: 50, ai_text: 2000, storage_gb: 100, seats: 1, hire_postings: 5, mentor_sessions: 10, advanced_search: true, api_access: true },
  BUSINESS: { publish_course: true, publish_mission: true, ai_video_assessment: 200, ai_text: 10000, storage_gb: 500, seats: 10, hire_postings: 50, mentor_sessions: 50, advanced_search: true, api_access: true },
  ENTERPRISE: { publish_course: true, publish_mission: true, ai_video_assessment: Infinity, ai_text: Infinity, storage_gb: Infinity, seats: Infinity, hire_postings: Infinity, mentor_sessions: Infinity, advanced_search: true, api_access: true },
  EDUCATION: { publish_course: true, publish_mission: true, ai_video_assessment: 100, ai_text: 5000, storage_gb: 200, seats: 100, hire_postings: 10, mentor_sessions: 100, advanced_search: true, api_access: true },
};

export function getEntitlements(plan: string) { return PLANS[plan.toUpperCase()] ?? PLANS.FREE; }
export function hasEntitlement(plan: string, key: EntitlementKey): boolean {
  const v = getEntitlements(plan)[key];
  return v === true || (typeof v === "number" && v > 0);
}
export function checkEntitlement(plan: string, key: EntitlementKey, used = 0): { allowed: boolean; limit: number | boolean; remaining: number } {
  const limit = getEntitlements(plan)[key] ?? false;
  if (limit === true) return { allowed: true, limit, remaining: Infinity };
  if (typeof limit === "number") return { allowed: used < limit, limit, remaining: Math.max(0, limit - used) };
  return { allowed: false, limit, remaining: 0 };
}
