import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { submissionCreateSchema } from "@/lib/validation";
import { validateUpload } from "@/lib/storage";
import { emit } from "@/lib/events";
import { assessSubmission } from "@/lib/assessment";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const subs = await db.submission.findMany({
    where: { userId: (session.user as any).id },
    include: { assessments: { orderBy: { createdAt: "desc" } }, mission: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return ok(subs);
}

export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const body = await req.json().catch(() => null);
  const parsed = submissionCreateSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());

  if (parsed.data.fileSize && parsed.data.mimeType) {
    const v = validateUpload(parsed.data.mimeType, parsed.data.fileSize);
    if (!v.ok) return fail(v.reason!, 422, "VALIDATION");
  }

  // Require actual content: text, file, or external link.
  if (!parsed.data.text && !parsed.data.fileUrl && !parsed.data.externalUrl && !parsed.data.repoUrl) {
    return fail("Submission needs text, a file, or a link", 422, "VALIDATION");
  }

  const userId = (session.user as any).id;
  const submission = await db.submission.create({
    data: { ...parsed.data, userId, status: "PENDING" },
  });

  // Video/audio: queue the real media pipeline (metadata, scenes, keyframes, transcript).
  let mediaQueued: { queued: boolean; driver: string } | null = null;
  if (["VIDEO", "AUDIO"].includes(parsed.data.type)) {
    try {
      const { enqueueMediaJob } = await import("@/lib/media-worker");
      mediaQueued = await enqueueMediaJob({ submissionId: submission.id });
    } catch {
      mediaQueued = null; // never block the submission on queue availability
    }
  }

  await emit("mission.submitted", { submissionId: submission.id, userId });

  // Synchronous assessment for text/metadata-level signals (video/scene workers run async in production).
  let assessment = null;
  let needsHuman = false;
  try {
    let rubric: any = undefined;
    if (parsed.data.missionId) {
      const mission = await db.mission.findUnique({ where: { id: parsed.data.missionId } });
      rubric = mission?.rubric ?? undefined;
    }
    const result = await assessSubmission({
      submissionId: submission.id,
      missionId: parsed.data.missionId,
      type: parsed.data.type,
      text: parsed.data.text,
      fileUrl: parsed.data.fileUrl,
      fileName: parsed.data.fileName,
      mimeType: parsed.data.mimeType,
      rubric,
    });
    assessment = result.assessment;
    needsHuman = result.needsHuman;
    await emit("assessment.completed", { submissionId: submission.id, assessmentId: assessment.id, needsHuman });
  } catch (e) {
    // Assessment failure must never lose the submission.
    await db.submission.update({ where: { id: submission.id }, data: { status: "PENDING" } });
  }

  return ok({ ...submission, status: assessment ? "ASSESSED" : submission.status, assessment, needsHuman, media: mediaQueued }, 201);
}
