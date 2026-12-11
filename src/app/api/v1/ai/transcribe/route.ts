import { requireSession, ok, fail } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_LANGUAGES = new Set(["rw", "en", "fr", "sw"]);

export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");

  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey) return fail("Serivisi yo guhindura ijwi mu nyandiko ntirashyirwaho.", 503, "TRANSCRIPTION_NOT_CONFIGURED");

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Ohereza amajwi yafashwe muri dosiye.", 422, "INVALID_AUDIO");
  }

  const file = form.get("file");
  if (!(file instanceof File)) return fail("Nta dosiye y'amajwi yabonetse.", 422, "INVALID_AUDIO");
  if (file.size < 512) return fail("Amajwi ni make cyane.", 422, "AUDIO_TOO_SHORT");
  if (file.size > 20 * 1024 * 1024) return fail("Amajwi arengeje 20 MB.", 413, "AUDIO_TOO_LARGE");

  const languageValue = form.get("language");
  const language = typeof languageValue === "string" && ALLOWED_LANGUAGES.has(languageValue) ? languageValue : "rw";
  const params = new URLSearchParams({
    model: process.env.DEEPGRAM_STT_MODEL || "nova-3",
    language,
    smart_format: "true",
    punctuate: "true",
    utterances: "true",
  });

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const upstream = await fetch("https://api.deepgram.com/v1/listen?" + params.toString(), {
      method: "POST",
      headers: {
        Authorization: "Token " + apiKey,
        "Content-Type": file.type || "application/octet-stream",
      },
      body: bytes,
      signal: AbortSignal.timeout(90000),
    });

    if (!upstream.ok) {
      const detail = (await upstream.text()).slice(0, 400);
      console.error("[DINORT voice input] Deepgram returned", upstream.status, detail);
      return fail("Ijwi ntiryashoboye guhindurwa inyandiko. Reba Deepgram API key na konti yayo.", 502, "TRANSCRIPTION_PROVIDER_ERROR");
    }

    const result: any = await upstream.json();
    const channel = result.results?.channels?.[0];
    const alternative = channel?.alternatives?.[0];
    const text = String(alternative?.transcript ?? "").trim();
    if (!text) return fail("Nta mvugo yumvikanye muri ayo majwi. Ongera uyafate uvuga neza.", 422, "NO_SPEECH");

    return ok({
      text,
      language: channel?.detected_language || language,
      provider: "deepgram",
      model: process.env.DEEPGRAM_STT_MODEL || "nova-3",
      durationSeconds: Number(result.metadata?.duration ?? 0),
    });
  } catch (error) {
    console.error("[DINORT voice input] request failed:", error instanceof Error ? error.message : "unknown");
    return fail("Serivisi yo kumva ijwi ntibashije kuboneka ubu.", 503, "TRANSCRIPTION_UNAVAILABLE");
  }
}
