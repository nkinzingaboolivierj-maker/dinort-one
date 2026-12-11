import { ok } from "@/lib/api";
import { matchSubjects, matchCourses, routingAnswer } from "@/lib/subject-router";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/subjects/find?q=kudoda
 *
 * Public, unauthenticated routing: what subject does this sentence mean, is
 * there a course for it, and what should the person do next. Deliberately open
 * because a person deciding whether DINORT is worth signing up for should be
 * able to ask a question and get a straight answer first.
 *
 * When a subject has no course, `authored: false` is returned and `answer` says
 * so. The gap is the feature: it tells us what to author next.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  if (!q) return ok({ query: "", subjects: [], courses: [], answer: null });

  return ok({
    query: q,
    subjects: matchSubjects(q, 6),
    courses: matchCourses(q, 6),
    answer: routingAnswer(q),
  });
}
