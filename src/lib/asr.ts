/**
 * Speech-to-text with a real local engine.
 *
 * Provider order (first that is usable wins):
 *   1. TRANSCRIPTION_PROVIDER=local      → Whisper running in-process (transformers.js / ONNX)
 *   2. TRANSCRIPTION_PROVIDER=openai     → OpenAI whisper-1 / gpt-4o-mini-transcribe
 *   3. TRANSCRIPTION_PROVIDER=none       → honest "unavailable" (never invent text)
 *
 * The local engine is a quantised Whisper (~40 MB for tiny.en) cached under MODELS_DIR.
 * No key, no network at inference time, no audio leaving the machine — which is the
 * right default for learner work.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { ffmpegPath } from "./video-intelligence";

export type TranscriptSegment = { startSec: number; endSec: number; text: string };

export type Transcript = {
  available: boolean;
  provider: string;
  language?: string;
  text: string;
  segments: TranscriptSegment[];
  words?: number;
  note?: string;
  model?: string;
  processingMs?: number;
};

export type TranscriptionProvider = "local" | "openai" | "deepgram" | "mock" | "none";

export const LOCAL_MODELS: Record<string, string> = {
  "tiny.en": "Xenova/whisper-tiny.en",
  tiny: "Xenova/whisper-tiny",
  "base.en": "Xenova/whisper-base.en",
  base: "Xenova/whisper-base",
  "small.en": "Xenova/whisper-small.en",
};

/** Which provider will actually be used — used by the admin panel, never guessed. */
export function transcriptionProvider(): TranscriptionProvider {
  const explicit = (process.env.TRANSCRIPTION_PROVIDER || "").toLowerCase().trim();
  if (explicit === "openai") return process.env.OPENAI_API_KEY ? "openai" : "none";
  if (explicit === "deepgram") return process.env.DEEPGRAM_API_KEY ? "deepgram" : "none";
  if (explicit === "local" || explicit === "whisper" || explicit === "whisper-local") return "local";
  if (explicit === "mock") return "mock";
  if (explicit === "none" || explicit === "unavailable") return "none";
  // Default: use the local engine, which needs no key. This is what makes the
  // feature work out of the box instead of degrading to "unavailable".
  return "local";
}

export function transcriptionModel(): string {
  const key = (process.env.TRANSCRIPTION_MODEL || process.env.WHISPER_MODEL || "tiny.en").toLowerCase();
  return LOCAL_MODELS[key] ?? LOCAL_MODELS["tiny.en"];
}

// ---------------------------------------------------------------------------
// audio conversion (any container → 16 kHz mono float32, what Whisper expects)
// ---------------------------------------------------------------------------

async function toFloat32Mono16k(inputPath: string): Promise<Float32Array> {
  const ff = ffmpegPath();
  if (!ff) throw new Error("ffmpeg not available");

  const pcm = await new Promise<Buffer>((resolve, reject) => {
    const child = spawn(ff, ["-v", "error", "-i", inputPath, "-ar", "16000", "-ac", "1", "-f", "s16le", "-acodec", "pcm_s16le", "pipe:1"]);
    const chunks: Buffer[] = [];
    let stderr = "";
    child.stdout.on("data", (c: Buffer) => chunks.push(c));
    child.stderr.on("data", (c) => (stderr += c.toString()));
    child.on("error", reject);
    child.on("close", (code) => (code === 0 ? resolve(Buffer.concat(chunks)) : reject(new Error(`ffmpeg decode failed: ${stderr.slice(-300)}`))));
  });

  const out = new Float32Array(Math.floor(pcm.length / 2));
  for (let i = 0; i < out.length; i++) out[i] = pcm.readInt16LE(i * 2) / 32768;
  return out;
}


// ---------------------------------------------------------------------------
// Voice activity detection — Whisper hallucinates confidently on non-speech
// (a 440 Hz tone came back as "(phone ringing)"). We gate on measured spectral
// and temporal features *before* trusting the model, so a silent or musical clip
// yields `available:false` instead of an invented transcript.
// ---------------------------------------------------------------------------

export type VadResult = {
  hasSpeech: boolean;
  speechRatio: number;
  rmsDb: number;
  zeroCrossingRate: number;
  reason: string;
};

/**
 * Cheap, honest VAD: frame energy + zero-crossing rate.
 * - Speech has bursts of energy separated by pauses (speechRatio between 0.05 and 0.95).
 * - Pure tones have near-constant energy and a very low zero-crossing rate.
 * - Silence sits far below the -45 dBFS floor.
 */
export function detectSpeech(audio: Float32Array, sampleRate = 16000): VadResult {
  const frame = Math.floor(sampleRate * 0.02); // 20 ms
  const frames = Math.floor(audio.length / frame);
  if (frames < 5) return { hasSpeech: false, speechRatio: 0, rmsDb: -100, zeroCrossingRate: 0, reason: "audio too short" };

  const energies: number[] = [];
  let crossings = 0;
  for (let f = 0; f < frames; f++) {
    let sum = 0;
    for (let i = 0; i < frame; i++) {
      const v = audio[f * frame + i];
      sum += v * v;
      if (i > 0 && ((v >= 0) !== (audio[f * frame + i - 1] >= 0))) crossings++;
    }
    energies.push(sum / frame);
  }

  const rms = Math.sqrt(energies.reduce((a, b) => a + b, 0) / energies.length);
  const rmsDb = 20 * Math.log10(rms + 1e-9);
  const zcr = crossings / (frames * frame);

  // Adaptive floor: frames louder than 20% of the peak count as "active".
  const peak = Math.max(...energies);
  const floor = Math.max(peak * 0.2, 1e-6);
  const active = energies.filter((e) => e > floor).length;
  const speechRatio = active / energies.length;

  // Variance of frame energy distinguishes speech (bursty) from tones (flat).
  const mean = energies.reduce((a, b) => a + b, 0) / energies.length;
  const variance = energies.reduce((a, b) => a + (b - mean) ** 2, 0) / energies.length;
  const variability = mean > 0 ? Math.sqrt(variance) / mean : 0;

  if (rmsDb < -45) {
    return { hasSpeech: false, speechRatio, rmsDb: Number(rmsDb.toFixed(1)), zeroCrossingRate: Number(zcr.toFixed(4)), reason: "below the silence floor (-45 dBFS)" };
  }
  // Pure/sustained tones: flat energy envelope AND few zero crossings (a 440 Hz sine
  // crosses ~880 times/s => zcr ≈ 0.055; speech sits far higher and is bursty).
  if (variability < 0.5 && zcr < 0.12) {
    return { hasSpeech: false, speechRatio, rmsDb: Number(rmsDb.toFixed(1)), zeroCrossingRate: Number(zcr.toFixed(4)), reason: "steady tone — no speech-like modulation" };
  }
  if (speechRatio < 0.05) {
    return { hasSpeech: false, speechRatio, rmsDb: Number(rmsDb.toFixed(1)), zeroCrossingRate: Number(zcr.toFixed(4)), reason: "almost no active audio frames" };
  }
  return { hasSpeech: true, speechRatio, rmsDb: Number(rmsDb.toFixed(1)), zeroCrossingRate: Number(zcr.toFixed(4)), reason: "speech-like modulation detected" };
}

// ---------------------------------------------------------------------------
// local Whisper (transformers.js) — model is cached and reused across jobs
// ---------------------------------------------------------------------------


/**
 * Resolve @xenova/transformers at runtime through Node's own resolver.
 * A static `import` makes bundlers inline the whole ONNX runtime (and a dynamic
 * `import()` breaks when a transpiler rewrites this module to a data: URL).
 * Keeping it external + required lazily is what makes the same code work in
 * `next start`, in `tsx`, and in plain node.
 */
function loadTransformers(): any {
  // eslint-disable-next-line no-eval
  const req = eval("require") as NodeRequire;
  return req("@xenova/transformers");
}

let localPipeline: any = null;
let localPipelineModel = "";

async function getLocalPipeline(modelId: string) {
  if (localPipeline && localPipelineModel === modelId) return localPipeline;
  const { pipeline, env } = loadTransformers();
  env.cacheDir = process.env.MODELS_DIR || path.join(process.cwd(), ".models");
  env.allowLocalModels = true;
  env.allowRemoteModels = true;
  // Silence onnxruntime's very chatty graph warnings — they are not errors.
  const origWarn = console.warn;
  console.warn = (...args: any[]) => {
    const first = String(args[0] ?? "");
    if (first.includes("onnxruntime")) return;
    origWarn(...args);
  };
  try {
    localPipeline = await pipeline("automatic-speech-recognition", modelId, { quantized: true });
    localPipelineModel = modelId;
  } finally {
    console.warn = origWarn;
  }
  return localPipeline;
}

/** Warm the model at worker boot so the first learner's job is not slow. */
export async function warmTranscription(): Promise<{ ok: boolean; model: string; ms: number; error?: string }> {
  const started = Date.now();
  const model = transcriptionModel();
  try {
    await getLocalPipeline(model);
    return { ok: true, model, ms: Date.now() - started };
  } catch (e: any) {
    return { ok: false, model, ms: Date.now() - started, error: e?.message ?? "model load failed" };
  }
}

async function transcribeLocal(filePath: string, language?: string): Promise<Transcript> {
  const started = Date.now();
  const audio = await toFloat32Mono16k(filePath);
  if (audio.length < 1600) {
    return { available: false, provider: "local", segments: [], text: "", note: "Audio is shorter than 0.1 s — nothing to transcribe." };
  }
  // Never trust the model on non-speech audio: it will invent a caption.
  const vad = detectSpeech(audio);
  if (!vad.hasSpeech) {
    return {
      available: false,
      provider: "local",
      model: transcriptionModel(),
      segments: [],
      text: "",
      words: 0,
      processingMs: Date.now() - started,
      note: `No speech detected (${vad.reason}); rms ${vad.rmsDb} dBFS. Nothing was transcribed rather than inventing captions.`,
    };
  }

  const model = transcriptionModel();
  const asr = await getLocalPipeline(model);

  const out: any = await asr(audio, {
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: true,
    language: language && /^[a-z]{2}$/i.test(language) ? language.toLowerCase() : undefined,
  });

  const chunks: { timestamp: [number, number | null]; text: string }[] = out?.chunks ?? [];
  const segments: TranscriptSegment[] = chunks.map((c) => ({
    startSec: Number(c.timestamp?.[0] ?? 0),
    endSec: Number(c.timestamp?.[1] ?? (c.timestamp?.[0] ?? 0) + 1),
    text: String(c.text ?? "").trim(),
  })).filter((s) => s.text.length > 0);

  let text = String(out?.text ?? segments.map((s) => s.text).join(" ")).trim();
  // Whisper's known non-speech captions — drop them rather than pass them as speech.
  const HALLUCINATIONS = /^\((phone ringing|music|silence|applause|laughter|inaudible)\)$/i;
  if (HALLUCINATIONS.test(text)) text = "";
  const words = text ? text.split(/\s+/).length : 0;

  return {
    available: text.length > 0,
    provider: "local",
    model,
    language: language ?? "auto",
    text,
    segments: segments.length ? segments : text ? [{ startSec: 0, endSec: Number((audio.length / 16000).toFixed(2)), text }] : [],
    words,
    processingMs: Date.now() - started,
    note: text.length ? undefined : "The local model detected no speech in this audio.",
  };
}

// ---------------------------------------------------------------------------
// OpenAI (hosted) — kept for teams that prefer it
// ---------------------------------------------------------------------------

async function transcribeOpenai(filePath: string, language?: string): Promise<Transcript> {
  const started = Date.now();
  const OpenAI = (await import("openai")).default;
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });
  const buf = await fs.readFile(filePath);
  const file = new File([buf], path.basename(filePath), { type: "audio/wav" });
  const res: any = await client.audio.transcriptions.create({
    file: file as any,
    model: process.env.TRANSCRIPTION_MODEL_OPENAI || "whisper-1",
    response_format: "verbose_json",
    language,
  });
  const segments = (res.segments ?? []).map((s: any) => ({ startSec: s.start, endSec: s.end, text: String(s.text).trim() }));
  const text = res.text ?? segments.map((s: any) => s.text).join(" ");
  return {
    available: true,
    provider: "openai",
    language: res.language,
    segments,
    text,
    words: text ? text.split(/\s+/).length : 0,
    processingMs: Date.now() - started,
  };
}

// ---------------------------------------------------------------------------
// Deepgram (hosted) — pre-recorded speech-to-text for uploaded audio/video.
// ---------------------------------------------------------------------------

async function transcribeDeepgram(filePath: string, language?: string): Promise<Transcript> {
  const started = Date.now();
  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey) throw new Error("DEEPGRAM_API_KEY is not configured");

  const params = new URLSearchParams({
    model: process.env.DEEPGRAM_STT_MODEL || "nova-3",
    smart_format: "true",
    punctuate: "true",
    utterances: "true",
  });
  if (language && /^[a-z]{2}(-[A-Z]{2})?$/.test(language)) params.set("language", language);
  else params.set("detect_language", "true");

  const audio = await fs.readFile(filePath);
  const response = await fetch("https://api.deepgram.com/v1/listen?" + params.toString(), {
    method: "POST",
    headers: { "Authorization": "Token " + apiKey, "Content-Type": "audio/wav" },
    body: new Uint8Array(audio),
    signal: AbortSignal.timeout(10 * 60 * 1000),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 400);
    throw new Error("Deepgram transcription failed (" + response.status + "): " + detail);
  }

  const result: any = await response.json();
  const channel = result.results?.channels?.[0];
  const alternative = channel?.alternatives?.[0];
  const text = String(alternative?.transcript ?? "").trim();
  const utterances = result.results?.utterances ?? [];
  const segments: TranscriptSegment[] = utterances.map((item: any) => ({
    startSec: Number(item.start ?? 0),
    endSec: Number(item.end ?? item.start ?? 0),
    text: String(item.transcript ?? "").trim(),
  })).filter((item: TranscriptSegment) => item.text.length > 0);

  return {
    available: text.length > 0,
    provider: "deepgram",
    model: process.env.DEEPGRAM_STT_MODEL || "nova-3",
    language: channel?.detected_language ?? language ?? "auto",
    text,
    segments: segments.length ? segments : text ? [{ startSec: 0, endSec: Number(result.metadata?.duration ?? 0), text }] : [],
    words: text ? text.split(/\s+/).length : 0,
    processingMs: Date.now() - started,
    note: text ? undefined : "Deepgram did not detect speech in this media file.",
  };
}

// ---------------------------------------------------------------------------
// public entry point
// ---------------------------------------------------------------------------

export async function transcribeAudio(filePath: string, options: { language?: string } = {}): Promise<Transcript> {
  const provider = transcriptionProvider();
  try {
    if (provider === "openai") return await transcribeOpenai(filePath, options.language);
    if (provider === "deepgram") return await transcribeDeepgram(filePath, options.language);
    if (provider === "local") return await transcribeLocal(filePath, options.language);
    if (provider === "mock") {
      return {
        available: true,
        provider: "mock",
        segments: [{ startSec: 0, endSec: 2, text: "[mock transcript — pipeline test only]" }],
        text: "[mock transcript — pipeline test only]",
        words: 6,
        note: "Mock transcription is for pipeline testing and is never treated as verified evidence.",
      };
    }
  } catch (e: any) {
    return {
      available: false,
      provider: `${provider}-error`,
      segments: [],
      text: "",
      note: `Transcription failed: ${e?.message ?? "unknown error"}. The audio is stored and can be re-processed.`,
    };
  }
  return {
    available: false,
    provider: "none",
    segments: [],
    text: "",
    note: "Transcription is turned off (TRANSCRIPTION_PROVIDER=none). The audio was extracted and stored.",
  };
}

/** Search the transcript for timestamped mentions — evidence, not vibes. */
export function findInTranscript(t: Transcript, terms: string[]): { term: string; hits: { startSec: number; endSec: number; text: string }[] }[] {
  const lowered = terms.map((x) => x.toLowerCase()).filter(Boolean);
  return lowered.map((term) => ({
    term,
    hits: t.segments
      .filter((s) => s.text.toLowerCase().includes(term))
      .map((s) => ({ startSec: s.startSec, endSec: s.endSec, text: s.text })),
  })).filter((r) => r.hits.length > 0);
}

/** Fillers per minute — a real, measurable delivery signal. */
export function speechMetrics(t: Transcript, durationSec: number) {
  const words = t.words ?? (t.text ? t.text.split(/\s+/).length : 0);
  const minutes = Math.max(durationSec / 60, 1 / 60);
  const wpm = Math.round(words / minutes);
  const fillers = (t.text.toLowerCase().match(/\b(um|uh|erm|ah|like|you know|sort of|kind of)\b/g) ?? []).length;
  const pauses = t.segments.reduce((n, s, i, arr) => (i > 0 && s.startSec - arr[i - 1].endSec > 1.2 ? n + 1 : n), 0);
  return {
    words,
    wordsPerMinute: wpm,
    fillers,
    fillersPerMinute: Number((fillers / minutes).toFixed(1)),
    longPauses: pauses,
    speakingTimeSec: Number(t.segments.reduce((n, s) => n + Math.max(0, s.endSec - s.startSec), 0).toFixed(1)),
    verdict: wpm === 0 ? "no-speech" : wpm < 90 ? "slow" : wpm > 190 ? "fast" : "good pace",
  };
}
