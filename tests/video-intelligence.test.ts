import { describe, it, expect } from "vitest";
import { parseFfmpegInfo, buildShots, detectCutsFromScores } from "@/lib/video-intelligence";

const SAMPLE = `Input #0, mov,mp4,m4a,3gp,3g2,mj2, from 'demo.mp4':
  Duration: 00:00:06.00, start: 0.000000, bitrate: 210 kb/s
  Stream #0:0[0x1](und): Video: h264 (Constrained Baseline) (avc1 / 0x31637661), yuv420p(progressive), 640x360, 136 kb/s, 10 fps, 10 tbr, 10240 tbn (default)
  Stream #0:1[0x2](und): Audio: aac (LC) (mp4a / 0x6134706D), 44100 Hz, mono, fltp, 69 kb/s (default)`;

describe("video intelligence — metadata", () => {
  it("parses duration, resolution, fps, codec, audio from ffmpeg stderr", () => {
    const m = parseFfmpegInfo(SAMPLE, 158055);
    expect(m.durationSec).toBe(6);
    expect(m.width).toBe(640);
    expect(m.height).toBe(360);
    expect(m.fps).toBe(10);
    expect(m.codec).toBe("h264");
    expect(m.hasAudio).toBe(true);
    expect(m.audioCodec).toBe("aac");
    expect(m.audioChannels).toBe(1);
    expect(m.aspectRatio).toBe("16:9");
    expect(m.sizeBytes).toBe(158055);
  });

  it("handles video without audio", () => {
    const silent = SAMPLE.split("\n").filter((l) => !l.includes("Audio:")).join("\n");
    expect(parseFfmpegInfo(silent).hasAudio).toBe(false);
  });

  it("handles hour-length media", () => {
    const long = SAMPLE.replace("00:00:06.00", "01:23:45.50");
    expect(parseFfmpegInfo(long).durationSec).toBeCloseTo(5025.5, 1);
  });
});

describe("video intelligence — shots", () => {
  it("builds a shot list from cut points", () => {
    const shots = buildShots([2, 4], 6);
    expect(shots).toHaveLength(3);
    expect(shots[0]).toMatchObject({ index: 1, startSec: 0, endSec: 2 });
    expect(shots[2]).toMatchObject({ index: 3, startSec: 4, endSec: 6 });
  });

  it("single continuous shot when there are no cuts", () => {
    expect(buildShots([], 12)).toEqual([{ index: 1, startSec: 0, endSec: 12, durationSec: 12 }]);
  });

  it("drops degenerate shots", () => {
    expect(buildShots([2, 2.01], 6).length).toBe(2);
  });
});

describe("video intelligence — adaptive cut detection", () => {
  it("finds soft transitions a fixed 0.25 threshold would miss", () => {
    // Realistic profile: near-zero baseline, peaks 0.14 and 0.02 at real cuts.
    const scores = Array.from({ length: 60 }, (_, i) => ({ atSec: Number((i * 0.1).toFixed(2)), score: 0.0005 }));
    scores[20].score = 0.145685;
    scores[40].score = 0.021542;
    const { cuts, threshold } = detectCutsFromScores(scores);
    expect(cuts).toEqual([2, 4]);
    expect(threshold).toBeLessThan(0.145685);
  });

  it("ignores a flat video with no motion", () => {
    const scores = Array.from({ length: 30 }, (_, i) => ({ atSec: i * 0.1, score: 0.0004 }));
    expect(detectCutsFromScores(scores).cuts).toEqual([]);
  });

  it("respects minimum cut spacing", () => {
    const scores = Array.from({ length: 40 }, (_, i) => ({ atSec: i * 0.05, score: 0.001 }));
    scores[10].score = 0.5;
    scores[11].score = 0.4;
    const { cuts } = detectCutsFromScores(scores, 0.5);
    expect(cuts).toHaveLength(1);
    expect(cuts[0]).toBeCloseTo(0.5, 2);
  });

  it("handles empty input", () => {
    expect(detectCutsFromScores([]).cuts).toEqual([]);
  });
});
