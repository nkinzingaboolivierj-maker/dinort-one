import { requireSession, fail } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_VOICE_ID = "JBFqnCBsd6RMkjVDRZzb";

export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) return fail("Serivisi y'ijwi ntiyashyizweho.", 503, "VOICE_NOT_CONFIGURED");

  const body = await req.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) return fail("Andika inyandiko igomba gusomwa.", 422, "VALIDATION");
  if (text.length > 5000) return fail("Inyandiko irarenze inyuguti 5,000.", 422, "TOO_LONG");

  const voiceId = typeof body?.voiceId === "string" && /^[a-zA-Z0-9_-]{5,80}$/.test(body.voiceId)
    ? body.voiceId
    : process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID;
  const modelId = process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2";

  try {
    const upstream = await fetch(
      "https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(voiceId) + "/stream?output_format=mp3_44100_128",
      {
        method: "POST",
        headers: { "xi-api-key": apiKey, "content-type": "application/json", accept: "audio/mpeg" },
        body: JSON.stringify({
          text,
          model_id: modelId,
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
        signal: AbortSignal.timeout(60000),
      }
    );

    if (!upstream.ok) {
      const detail = (await upstream.text()).slice(0, 500);
      console.error("[DINORT voice] ElevenLabs returned", upstream.status, detail);
      return fail("Serivisi y'ijwi yanze gukora. Reba ko API key, voice ID na konti ya ElevenLabs bikora.", 502, "VOICE_PROVIDER_ERROR");
    }
    if (!upstream.body) return fail("Serivisi y'ijwi ntiyagaruye amajwi.", 502, "VOICE_EMPTY");

    return new Response(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("content-type") || "audio/mpeg",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[DINORT voice] request failed:", error instanceof Error ? error.message : "unknown");
    return fail("Serivisi y'ijwi ntibashije kuboneka ubu.", 503, "VOICE_UNAVAILABLE");
  }
}
