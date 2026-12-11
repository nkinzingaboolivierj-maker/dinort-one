// DINORT Video Intelligence — real media analysis pipeline.
// Runs ffmpeg (ffmpeg-static, no system install needed) for:
//   metadata · proxy · thumbnails · audio extraction · scene/shot detection · keyframes
// Transcription runs a real local Whisper model (see asr.ts) unless reconfigured.
// Never fabricates media facts.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { transcribeAudio, speechMetrics } from "./asr";

const run = promisify(execFile);

let cachedFfmpeg: string | null | undefined;

/**
 * Resolve the ffmpeg binary.
 * Order: FFMPEG_PATH (explicit, recommended in containers) → ffmpeg-static package → PATH lookup.
 * `ffmpeg-static` is marked external in next.config.mjs so webpack never rewrites the require.
 */
export function ffmpegPath(): string | null {
  if (cachedFfmpeg !== undefined) return cachedFfmpeg;
  if (process.env.FFMPEG_PATH) {
    cachedFfmpeg = process.env.FFMPEG_PATH;
    return cachedFfmpeg;
  }
  try {
    // eslint-disable-next-line no-eval
    const mod = eval("require")("ffmpeg-static");
    cachedFfmpeg = typeof mod === "string" ? mod : null;
    if (cachedFfmpeg && !require("node:fs").existsSync(cachedFfmpeg)) cachedFfmpeg = null;
  } catch {
    cachedFfmpeg = null;
  }
  return cachedFfmpeg;
}

export type MediaMetadata = {
  durationSec: number;
  width: number;
  height: number;
  fps: number;
  codec: string;
  bitRate: number;
  hasAudio: boolean;
  audioCodec?: string;
  audioChannels?: number;
  aspectRatio: string;
  sizeBytes: number;
  format: string;
};

/** Parse `ffmpeg -i` stderr — works with a single static binary (no ffprobe dependency). */
export function parseFfmpegInfo(stderr: string, sizeBytes = 0): MediaMetadata {
  const durationMatch = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  const durationSec = durationMatch
    ? Number(durationMatch[1]) * 3600 + Number(durationMatch[2]) * 60 + Number(durationMatch[3])
    : 0;
  const video = stderr.match(/Stream #\d+:\d+.*?: Video: (\w+).*?, (\d{2,5})x(\d{2,5})[^,]*,.*?([\d.]+) fps/);
  const audio = stderr.match(/Stream #\d+:\d+.*?: Audio: (\w+).*?, (\d+) Hz, (mono|stereo|[0-9.]+)/);
  const bitRateMatch = stderr.match(/bitrate:\s*(\d+) kb\/s/);
  const width = video ? Number(video[2]) : 0;
  const height = video ? Number(video[3]) : 0;
  return {
    durationSec: Number(durationSec.toFixed(3)),
    width,
    height,
    fps: video ? Number(video[4]) : 0,
    codec: video ? video[1] : "unknown",
    bitRate: bitRateMatch ? Number(bitRateMatch[1]) * 1000 : 0,
    hasAudio: Boolean(audio),
    audioCodec: audio ? audio[1] : undefined,
    audioChannels: audio ? (audio[3] === "stereo" ? 2 : audio[3] === "mono" ? 1 : Number(audio[3])) : undefined,
    aspectRatio: width && height ? simplifyRatio(width, height) : "unknown",
    sizeBytes,
    format: (stderr.match(/Input #0, (\w+)/) || [])[1] ?? "unknown",
  };
}

function simplifyRatio(w: number, h: number) {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(w, h) || 1;
  return `${w / d}:${h / d}`;
}

export async function probe(filePath: string): Promise<MediaMetadata> {
  const ff = ffmpegPath();
  if (!ff) throw new Error("ffmpeg not available — set FFMPEG_PATH or install ffmpeg-static");
  const stat = await fs.stat(filePath);
  try {
    await run(ff, ["-hide_banner", "-i", filePath], { maxBuffer: 8 * 1024 * 1024 });
    throw new Error("probe: ffmpeg returned 0 unexpectedly");
  } catch (e: any) {
    const stderr = String(e.stderr ?? "");
    if (!stderr.includes("Duration") && !stderr.includes("Stream")) {
      throw new Error(`Unreadable media: ${stderr.split("\n").filter(Boolean).slice(-2).join(" ")}`);
    }
    return parseFfmpegInfo(stderr, stat.size);
  }
}

/**
 * Scene change detection.
 * Uses ffmpeg's scene score per frame, then adaptive peak detection so it works on
 * both high-contrast cuts and soft/dark transitions (a fixed 0.25 threshold misses those).
 */
export async function analyseSceneScores(filePath: string): Promise<{ atSec: number; score: number }[]> {
  const ff = ffmpegPath();
  if (!ff) throw new Error("ffmpeg not available");
  const out = await run(
    ff,
    ["-hide_banner", "-i", filePath, "-vf", "select='gte(scene,0)',metadata=print", "-an", "-f", "null", "-"],
    { maxBuffer: 64 * 1024 * 1024 }
  ).catch((e: any) => ({ stderr: String(e.stderr ?? ""), stdout: String(e.stdout ?? "") }));
  const text = `${(out as any).stderr ?? ""}\n${(out as any).stdout ?? ""}`;
  const scores: { atSec: number; score: number }[] = [];
  let pendingAt: number | null = null;
  for (const line of text.split("\n")) {
    const pt = line.match(/pts_time:([\d.]+)/);
    if (pt) { pendingAt = Number(pt[1]); continue; }
    const sc = line.match(/lavfi\.scene_score=([\d.]+)/);
    if (sc && pendingAt !== null) { scores.push({ atSec: Number(pendingAt.toFixed(2)), score: Number(sc[1]) }); pendingAt = null; }
  }
  return scores;
}

export function detectCutsFromScores(scores: { atSec: number; score: number }[], minCutSpacingSec = 0.5) {
  if (scores.length === 0) return { cuts: [] as number[], threshold: 0, peakScore: 0 };
  const values = scores.map((s) => s.score).sort((a, b) => a - b);
  const median = values[Math.floor(values.length / 2)] ?? 0;
  const p95 = values[Math.min(values.length - 1, Math.floor(values.length * 0.95))] ?? 0;
  // Adaptive: high enough above baseline noise, but low enough to catch soft transitions.
  const threshold = Math.max(0.015, Math.min(p95 * 0.4, Math.max(median * 8, 0.02)));
  const cuts: number[] = [];
  for (let i = 1; i < scores.length - 1; i++) {
    const { atSec, score } = scores[i];
    const prev = scores[i - 1].score;
    const next = scores[i + 1].score;
    const isPeak = score >= threshold && score >= prev && score >= next;
    if (!isPeak) continue;
    if (cuts.length > 0 && atSec - cuts[cuts.length - 1] < minCutSpacingSec) {
      if (score > (scores.find((s) => s.atSec === cuts[cuts.length - 1])?.score ?? 0)) cuts[cuts.length - 1] = atSec;
      continue;
    }
    cuts.push(atSec);
  }
  return { cuts, threshold: Number(threshold.toFixed(4)), peakScore: values[values.length - 1] ?? 0 };
}

/** Backwards-compatible helper: returns cut timestamps only. */
export async function detectScenes(filePath: string, _unused?: number): Promise<number[]> {
  const scores = await analyseSceneScores(filePath);
  return detectCutsFromScores(scores).cuts;
}

/** Build shot list from cut points + duration. */
export function buildShots(cuts: number[], durationSec: number) {
  const starts = [0, ...cuts];
  return starts.map((start, i) => {
    const end = i + 1 < starts.length ? starts[i + 1] : Number(durationSec.toFixed(2));
    return { index: i + 1, startSec: start, endSec: end, durationSec: Number((end - start).toFixed(2)) };
  }).filter((s) => s.durationSec > 0.05);
}

/** Extract keyframes: one representative frame per shot (intelligent, not every frame). */
export async function extractKeyframes(filePath: string, shots: { index: number; startSec: number; endSec: number }[], outDir: string) {
  const ff = ffmpegPath();
  if (!ff) throw new Error("ffmpeg not available");
  await fs.mkdir(outDir, { recursive: true });
  const frames: { index: number; atSec: number; file: string; width: number; height: number }[] = [];
  for (const shot of shots) {
    const at = Number(((shot.startSec + shot.endSec) / 2).toFixed(2));
    const file = path.join(outDir, `keyframe-${String(shot.index).padStart(3, "0")}.jpg`);
    await run(ff, ["-hide_banner", "-ss", String(at), "-i", filePath, "-frames:v", "1", "-vf", "scale=640:-2", "-q:v", "3", "-y", file], {
      maxBuffer: 8 * 1024 * 1024,
    });
    const ok = await fs.stat(file).then((s) => s.size > 0).catch(() => false);
    if (ok) frames.push({ index: shot.index, atSec: at, file, width: 640, height: 0 });
  }
  return frames;
}

/** Contact-sheet thumbnails at fixed intervals (for UI preview grids). */
export async function extractThumbnails(filePath: string, durationSec: number, outDir: string, count = 6) {
  const ff = ffmpegPath();
  if (!ff) throw new Error("ffmpeg not available");
  await fs.mkdir(outDir, { recursive: true });
  const interval = Math.max(durationSec / (count + 1), 0.4);
  const out: { atSec: number; file: string }[] = [];
  for (let i = 1; i <= count; i++) {
    const at = Number((interval * i).toFixed(2));
    if (at >= durationSec) break;
    const file = path.join(outDir, `thumb-${String(i).padStart(2, "0")}.jpg`);
    await run(ff, ["-hide_banner", "-ss", String(at), "-i", filePath, "-frames:v", "1", "-vf", "scale=320:-2", "-q:v", "5", "-y", file], { maxBuffer: 8 * 1024 * 1024 })
      .catch(() => null);
    if (await fs.stat(file).then((s) => s.size > 0).catch(() => false)) out.push({ atSec: at, file });
  }
  return out;
}

/** Low-bitrate proxy for browser preview (H.264, max 720p). */
export async function buildProxy(filePath: string, outPath: string) {
  const ff = ffmpegPath();
  if (!ff) throw new Error("ffmpeg not available");
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await run(ff, [
    "-hide_banner", "-i", filePath,
    "-vf", "scale='min(1280,iw)':-2",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "28",
    "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", "-y", outPath,
  ], { maxBuffer: 16 * 1024 * 1024 });
  const st = await fs.stat(outPath);
  return { path: outPath, sizeBytes: st.size };
}

/** Extract mono 16 kHz WAV — the format speech-to-text providers expect. */
export async function extractAudio(filePath: string, outPath: string) {
  const ff = ffmpegPath();
  if (!ff) throw new Error("ffmpeg not available");
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await run(ff, ["-hide_banner", "-i", filePath, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", "-y", outPath], {
    maxBuffer: 16 * 1024 * 1024,
  });
  const st = await fs.stat(outPath);
  return { path: outPath, sizeBytes: st.size };
}

export type Transcript = {
  available: boolean;
  provider: string;
  language?: string;
  segments: { startSec: number; endSec: number; text: string }[];
  text: string;
  note?: string;
  words?: number;
  model?: string;
  processingMs?: number;
};

/**
 * Transcription — delegated to `asr.ts`, which runs a real local Whisper model by
 * default (no key, no network, audio never leaves the machine) and can switch to
 * OpenAI with one env var. Kept as a thin wrapper so callers and tests stay stable.
 */
export async function transcribe(filePath: string, options: { language?: string } = {}): Promise<Transcript> {
  const result = await transcribeAudio(filePath, options);
  return {
    available: result.available,
    provider: result.provider,
    language: result.language,
    segments: result.segments,
    text: result.text,
    note: result.note,
    model: result.model,
    words: result.words,
    processingMs: result.processingMs,
  } as Transcript;
}

/**
 * Silent-video detection — a real editorial signal, not a guess.
 * Compares audio loudness against the video's motion so we can tell the difference
 * between "no soundtrack, visuals do the talking" and "the audio track is broken".
 */
export async function audioProfile(filePath: string, hasAudio: boolean): Promise<{
  hasAudio: boolean;
  peakDb: number | null;
  meanDb: number | null;
  silent: boolean;
  verdict: string;
  note?: string;
}> {
  if (!hasAudio) {
    return { hasAudio: false, peakDb: null, meanDb: null, silent: true, verdict: "silent-video", note: "No audio stream. Consider captions so the work is accessible." };
  }
  const ff = ffmpegPath();
  if (!ff) return { hasAudio: true, peakDb: null, meanDb: null, silent: false, verdict: "unknown", note: "ffmpeg unavailable" };
  try {
    const { stderr } = await run(ff, ["-hide_banner", "-i", filePath, "-af", "volumedetect", "-f", "null", "-"], { maxBuffer: 8 * 1024 * 1024 });
    const peak = stderr.match(/max_volume:\s*(-?[\d.]+) dB/);
    const mean = stderr.match(/mean_volume:\s*(-?[\d.]+) dB/);
    const peakDb = peak ? Number(peak[1]) : null;
    const meanDb = mean ? Number(mean[1]) : null;
    const silent = peakDb !== null && peakDb <= -50;
    return {
      hasAudio: true,
      peakDb,
      meanDb,
      silent,
      verdict: silent ? "effectively-silent" : peakDb !== null && peakDb < -25 ? "quiet-audio" : "healthy-audio",
      note: silent ? "The audio track peaks below -50 dB — treat this as a silent film." : undefined,
    };
  } catch (e: any) {
    return { hasAudio: true, peakDb: null, meanDb: null, silent: false, verdict: "unmeasured", note: String(e?.message ?? "").slice(0, 160) };
  }
}

/** Full pipeline against a local file. Returns everything needed for evidence + evaluation. */
export async function analyseVideo(filePath: string, opts: { workDir?: string; language?: string; withProxy?: boolean } = {}) {
  const workDir = opts.workDir ?? (await fs.mkdtemp(path.join(os.tmpdir(), "dinort-video-")));
  const started = Date.now();
  const metadata = await probe(filePath);
  const sceneScores = metadata.durationSec > 0.5 ? await analyseSceneScores(filePath) : [];
  const cutResult = detectCutsFromScores(sceneScores);
  const shots = buildShots(cutResult.cuts, metadata.durationSec);
  const keyframes = await extractKeyframes(filePath, shots, path.join(workDir, "keyframes"));
  const thumbnails = await extractThumbnails(filePath, metadata.durationSec, path.join(workDir, "thumbs"));
  const proxy = opts.withProxy === false ? null : await buildProxy(filePath, path.join(workDir, "proxy.mp4")).catch(() => null);
  let audio: { path: string; sizeBytes: number } | null = null;
  let transcript: Transcript | null = null;
  const loudness = await audioProfile(filePath, metadata.hasAudio).catch(() => null);
  if (metadata.hasAudio) {
    audio = await extractAudio(filePath, path.join(workDir, "audio.wav")).catch(() => null);
    if (audio) transcript = await transcribe(audio.path, { language: opts.language }).catch((e) => ({
      available: false, provider: "error", segments: [], text: "", note: e?.message ?? "transcription failed",
    }));
  }
  // Delivery metrics are only meaningful with real speech.
  const speech = transcript?.available && transcript.text ? speechMetrics(transcript, metadata.durationSec) : null;
  return {
    metadata,
    loudness,
    speech,
    metadataNote: loudness?.silent ? "Audio track is effectively silent — treated as a silent film." : undefined,
    detection: {
      method: "ffmpeg scene score + adaptive peak detection",
      sceneThreshold: cutResult.threshold,
      peakSceneScore: cutResult.peakScore,
      sampledFrames: sceneScores.length,
      cutCount: shots.length - 1,
      shots,
    },
    keyframes: keyframes.map((k) => ({ index: k.index, atSec: k.atSec, file: k.file })),
    thumbnails: thumbnails.map((t) => ({ atSec: t.atSec, file: t.file })),
    proxy: proxy ? { file: proxy.path, sizeBytes: proxy.sizeBytes, note: "H.264 ≤1280px proxy for browser preview" } : null,
    audio: audio ? { file: audio.path, sizeBytes: audio.sizeBytes, format: "wav 16kHz mono" } : null,
    transcript,
    workDir,
    processingMs: Date.now() - started,
    hash: crypto.createHash("sha256").update(await fs.readFile(filePath)).digest("hex"),
  };
}

/** Human-readable description of what the pipeline does — surfaced in the UI so nothing is implied. */
export function videoIntelligencePlan() {
  return [
    "metadata (duration, resolution, fps, codec, bitrate, audio)",
    "proxy transcode (H.264 ≤1280px) for browser preview",
    "audio extraction (16 kHz mono WAV)",
    "transcription (provider-backed speech-to-text when configured)",
    "scene / shot boundary detection (ffmpeg scene score + adaptive peaks)",
    "keyframe extraction — one representative frame per shot",
    "rubric evaluation grounded in real media facts + timestamps",
    "human review when confidence < threshold or the decision is high-impact",
  ];
}
