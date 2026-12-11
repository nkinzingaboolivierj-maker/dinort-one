// Universal search: keyword (Postgres full-text ready) + intent detection + graph expansion
export type Intent = "FIND_JOB" | "FIND_FREELANCE" | "FIND_COURSE" | "FIND_MENTOR" | "FIND_COLLABORATOR" | "FIND_COMPANY" | "FIND_SCHOLARSHIP" | "FIND_PROJECT" | "FIND_SKILL" | "FIND_EXPERT" | "FIND_EVENT" | "FIND_COMMUNITY" | "FIND_TALENT" | "RESEARCH" | "LEARN" | "ANALYZE" | "CREATE";
export function detectIntent(query: string): Intent {
  const q = query.toLowerCase();
  if (q.includes("job") || q.includes("akazi")) return "FIND_JOB";
  if (q.includes("course") || q.includes("learn") || q.includes("kwiga")) return "FIND_COURSE";
  if (q.includes("mentor")) return "FIND_MENTOR";
  if (q.includes("scholarship")) return "FIND_SCHOLARSHIP";
  if (q.includes("company") || q.includes("companies")) return "FIND_COMPANY";
  if (q.includes("project")) return "FIND_PROJECT";
  if (q.includes("skill")) return "FIND_SKILL";
  if (q.includes("freelance")) return "FIND_FREELANCE";
  if (q.includes("become") || q.includes("kuba")) return "RESEARCH";
  return "RESEARCH";
}
export function expandSynonyms(query: string): string[] {
  const map: Record<string, string[]> = {
    "video editor": ["film editing", "post-production", "documentary editor"],
    "video editing": ["film editing", "post-production editing", "editorial"],
    "designer": ["ui design", "graphic design", "brand identity"],
  };
  const q = query.toLowerCase();
  return map[q] ?? [];
}
