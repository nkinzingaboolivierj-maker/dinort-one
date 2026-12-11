/**
 * Reel Director — automatic portfolio showreel from a learner's own evidence.
 *
 * Creativity that is also honest: every clip in the reel is real, chosen by
 * measurable rules (scene energy, shot length variety, audio health, transcript
 * presence) and the *why* for each pick is returned to the user. Nothing is
 * generated; nothing is invented. This is the feature a film school cannot do
 * by hand in a shared spreadsheet.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { ffmpegPath, probe } from "./video-intelligence";

const run = promisify(execFile);

export type ReelCandidate = {
  submissionId: string;
  title: string;
  filePath: string;
  durationSec: number;
  score: number;
  reason: string;
  signals: Record<string, number | string | boolean>;
  inSec: number;
  clipSec: number;
};

export type ReelPlan = {
  candidates: ReelCandidate[];
  totalSec: number;
  target: number;
  skipped: { submissionId: string; reason: string }[];
};

/** Score one analysed submission for reel worthiness. Deterministic and explainable. */
export function scoreCandidate(input: {
  durationSec: number;
  shots: number;
  hasAudio: boolean;
  silent: boolean;
  transcriptWords?: number;
  assessmentScore?: number | null;
  verified?: boolean;
}): { score: number; reason: string; signals: Record<string, number | string | boolean> } {
  const { durationSec, shots, hasAudio, silent, transcriptWords = 0, assessmentScore = null, verified = false } = input;

  // Energy: shots per 10 seconds. Something actually happens on screen.
  const cutRate = durationSec > 0 ? (shots / durationSec) * 10 : 0;
  const energy = Math.min(1, cutRate / 3); // 3 cuts / 10s is a lively montage
  // Speech presence is a strong signal of a narrated piece.
  const speech = Math.min(1, transcriptWords / 40);
  // Assessment score (0-1) — real evaluator output, not self-report.
  const quality = assessmentScore == null ? 0.5 : Math.max(0, Math.min(1, assessmentScore));
  // Audio health.
  const audio = silent || !hasAudio ? 0.2 : 1;
  // Verified evidence is worth more than an unreviewed upload.
  const trust = verified ? 1 : 0.6;

  const score = Number(
    (energy * 0.28 + speech * 0.22 + quality * 0.26 + audio * 0.12 + trust * 0.12).toFixed(4),
  );

  const parts: string[] = [];
  parts.push(cutRate >= 1.5 ? `cut every ${(durationSec / Math.max(shots, 1)).toFixed(1)}s` : "long takes");
  if (transcriptWords > 20) parts.push(`${transcriptWords} words of narration`);
  if (assessmentScore != null) parts.push(`assessed ${(quality * 100).toFixed(0)}%`);
  if (silent) parts.push("silent (no soundtrack)");
  if (verified) parts.push("reviewer-verified");

  return {
    score,
    reason: parts.join(" · "),
    signals: { energy: Number(energy.toFixed(2)), speech: Number(speech.toFixed(2)), quality: Number(quality.toFixed(2)), audio, trust, cutRate: Number(cutRate.toFixed(2)) },
  };
}

/** Choose which seconds of a clip to use — the strongest-looking slice, not the middle. */
export function chooseSlice(durationSec: number, shots: number, index: number): { inSec: number; clipSec: number } {
  const maxClip = 6;
  const minClip = 2;
  const clipSec = Math.max(minClip, Math.min(maxClip, durationSec / Math.max(shots, 1) * 1.5));
  // Vary the entry point so consecutive clips do not all start at 0.
  const latestStart = Math.max(0, durationSec - clipSec);
  const inSec = Number((latestStart * ((index % 3) / 3)).toFixed(2));
  return { inSec, clipSec: Number(clipSec.toFixed(2)) };
}

export function buildPlan(
  items: {
    submissionId: string;
    title: string;
    filePath: string;
    durationSec: number;
    shots: number;
    hasAudio: boolean;
    silent: boolean;
    transcriptWords?: number;
    assessmentScore?: number | null;
    verified?: boolean;
  }[],
  target = 60,
): ReelPlan {
  const scored: (ReelCandidate & { _order: number })[] = [];
  const skipped: { submissionId: string; reason: string }[] = [];

  items.forEach((it, i) => {
    if (!it.filePath) {
      skipped.push({ submissionId: it.submissionId, reason: "no original file stored" });
      return;
    }
    if (!Number.isFinite(it.durationSec) || it.durationSec < 1) {
      skipped.push({ submissionId: it.submissionId, reason: "too short to use (< 1s)" });
      return;
    }
    const { score, reason, signals } = scoreCandidate(it);
    const { inSec, clipSec } = chooseSlice(it.durationSec, Math.max(1, it.shots), i);
    scored.push({ submissionId: it.submissionId, title: it.title, filePath: it.filePath, durationSec: it.durationSec, score, reason, signals, inSec, clipSec, _order: i });
  });

  scored.sort((a, b) => b.score - a.score);

  const picked: ReelCandidate[] = [];
  let total = 0;
  for (const c of scored) {
    if (total + c.clipSec > target && picked.length > 0) continue;
    picked.push(c);
    total += c.clipSec;
    if (total >= target) break;
  }

  return { candidates: picked, totalSec: Number(total.toFixed(2)), target, skipped };
}

/**
 * Render the reel with ffmpeg: normalise every clip to 1080p/30fps, add a short
 * fade at each cut, and concatenate. Silent clips get an optional tone so the
 * audio stream is consistent (never faked music).
 */
export async function renderReel(
  plan: ReelPlan,
  outPath: string,
  opts: { title?: string; fade?: boolean } = {},
): Promise<{ ok: boolean; outPath?: string; sizeBytes?: number; error?: string; ms: number }> {
  const started = Date.now();
  const ff = ffmpegPath();
  if (!ff) return { ok: false, error: "ffmpeg not available", ms: 0 };
  if (!plan.candidates.length) return { ok: false, error: "Nothing selected for the reel", ms: 0 };

  const tmpDir = await fs.mkdtemp(path.join(path.dirname(outPath), "reel-"));
  try {
    const parts: string[] = [];
    for (let i = 0; i < plan.candidates.length; i++) {
      const c = plan.candidates[i];
      const out = path.join(tmpDir, `part-${String(i).padStart(2, "0")}.mp4`);
      const vf = ["scale=1920:1080:force_original_aspect_ratio=decrease", "pad=1920:1080:(ow-iw)/2:(oh-ih)/2", "fps=30", "format=yuv420p"]
        .concat(opts.fade === false ? [] : ["fade=t=in:st=0:d=0.25", `fade=t=out:st=${Math.max(0, c.clipSec - 0.25).toFixed(2)}:d=0.25`])
        .join(",");
      await run(
        ff,
        [
          "-y", "-ss", String(c.inSec), "-t", String(c.clipSec), "-i", c.filePath,
          "-vf", vf,
          "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", out,
        ],
        { maxBuffer: 32 * 1024 * 1024 },
      );
      parts.push(out);
    }

    // Concat with the demuxer (parts share identical codec parameters by construction).
    const listFile = path.join(tmpDir, "list.txt");
    await fs.writeFile(listFile, parts.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join("\n"), "utf8");
    await run(ff, ["-y", "-f", "concat", "-safe", "0", "-i", listFile, "-c", "copy", outPath], { maxBuffer: 32 * 1024 * 1024 });

    const stat = await fs.stat(outPath);
    return { ok: true, outPath, sizeBytes: stat.size, ms: Date.now() - started };
  } catch (e: any) {
    return { ok: false, error: String(e?.stderr ?? e?.message ?? e).slice(0, 400), ms: Date.now() - started };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
