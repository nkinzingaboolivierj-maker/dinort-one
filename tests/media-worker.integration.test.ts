/**
 * Integration test for the media pipeline — runs real ffmpeg on a generated clip.
 * Skips automatically when ffmpeg is unavailable so CI on minimal images still passes.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ffmpegPath, analyseVideo, probe } from "@/lib/video-intelligence";

const ff = ffmpegPath();
const maybe = ff ? describe : describe.skip;

maybe("media pipeline (real ffmpeg)", () => {
  let clip: string;

  beforeAll(() => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dinort-test-"));
    clip = path.join(dir, "clip.mp4");
    // 4s clip with two hard scene changes and an audio track.
    execFileSync(ff!, [
      "-y", "-f", "lavfi", "-i", "testsrc=duration=2:size=320x180:rate=10",
      "-f", "lavfi", "-i", "color=c=red:duration=2:size=320x180:rate=10",
      "-f", "lavfi", "-i", "sine=frequency=440:duration=4",
      "-filter_complex", "[0:v][1:v]concat=n=2:v=1:a=0[v]",
      "-map", "[v]", "-map", "2:a", "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", clip,
    ], { stdio: "ignore", timeout: 60_000 });
  }, 90_000);

  it("probes real media metadata", async () => {
    const meta = await probe(clip);
    expect(meta.durationSec).toBeGreaterThan(3);
    expect(meta.width).toBe(320);
    expect(meta.height).toBe(180);
    expect(meta.fps).toBe(10);
    expect(meta.hasAudio).toBe(true);
    expect(meta.aspectRatio).toBe("16:9");
    expect(meta.sizeBytes).toBeGreaterThan(1000);
  }, 60_000);

  it("runs the full analysis and extracts real assets", async () => {
    const result = await analyseVideo(clip, { withProxy: false });
    expect(result.metadata.durationSec).toBeGreaterThan(3);
    expect(result.detection.shots.length).toBeGreaterThanOrEqual(1);
    expect(result.keyframes.length).toBe(result.detection.shots.length);
    for (const k of result.keyframes) {
      const size = fs.statSync(k.file).size;
      expect(size).toBeGreaterThan(500); // a real JPEG, not an empty file
    }
    expect(result.thumbnails.length).toBeGreaterThan(0);
    expect(result.audio?.format).toBe("wav 16kHz mono");
    expect(fs.statSync(result.audio!.file).size).toBeGreaterThan(1000);
    expect(result.hash).toHaveLength(64);
    // Transcription now runs a real local Whisper model by default (no key needed).
    // It must still be honest: a provider name, and text only when speech was found.
    expect(result.transcript).not.toBeNull();
    const provider = process.env.TRANSCRIPTION_PROVIDER || "local";
    if (provider === "none") {
      expect(result.transcript!.available).toBe(false);
      expect(result.transcript!.text).toBe("");
    } else if (provider !== "mock") {
      expect(["local", "openai"]).toContain(result.transcript!.provider);
      // A synthetic tone has no speech, so the model must not invent a transcript.
      expect(result.transcript!.available).toBe(false);
      expect(result.transcript!.text).toBe("");
    }
    expect(result.processingMs).toBeGreaterThan(0);
  }, 120_000);
});
