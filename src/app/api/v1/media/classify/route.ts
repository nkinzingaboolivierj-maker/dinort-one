import { requireSession, ok, fail } from "@/lib/api";
import { classifyMedia, decodeSample, pipelineFor } from "@/lib/media-detect";

export const dynamic = "force-dynamic";

/**
 * POST /api/v1/media/classify
 *
 * Body: { mimeType?, fileName?, sampleBase64? }
 *
 * Answers the question the submission flow has to answer before it can choose a
 * pipeline: is this a video, a photo, audio or a document? It answers from the
 * container header when a sample is supplied, and says plainly when it is only
 * guessing from metadata.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return fail("Expected a JSON body", 422, "VALIDATION");

  const mimeType = typeof body.mimeType === "string" ? body.mimeType.slice(0, 100) : null;
  const fileName = typeof body.fileName === "string" ? body.fileName.slice(0, 255) : null;
  if (!mimeType && !fileName) {
    return fail("Provide mimeType, fileName, or sampleBase64", 422, "VALIDATION");
  }

  const bytes = decodeSample(typeof body.sampleBase64 === "string" ? body.sampleBase64 : null);
  const result = classifyMedia({ mimeType, fileName, bytes });

  return ok({
    ...result,
    pipeline: pipelineFor(result.kind),
    // The rule that governs every downstream decision, stated in the response so
    // a client cannot silently skip it.
    rule: "A conflict between the header and the declared type is resolved in favour of the header, and is recorded on the submission so a reviewer can see it.",
  });
}
