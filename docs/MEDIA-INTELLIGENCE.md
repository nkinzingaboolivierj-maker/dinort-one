# Media Intelligence

Video and audio submissions are not stored and forgotten — they are analysed, and the analysis is what the AI assessor reads.

## What happens to an uploaded file

```
POST /api/v1/uploads            → validated, hashed (sha256), stored, MediaAsset row
POST /api/v1/submissions        → submission created; VIDEO/AUDIO enqueue a MediaJob
                                  (BullMQ when REDIS_URL is set, otherwise inline)
worker (worker.ts)              → ffmpeg probe → adaptive scene detection → shots
                                  → keyframe per shot → thumbnails → 16 kHz mono WAV
                                  → optional transcript → .scene-report.json
GET  /api/v1/submissions/:id/media → job state + every asset, with signed URLs
```

Everything is a real file on disk (or S3) with a real MIME type served through `/api/v1/files/[...key]`. Nothing is a placeholder thumbnail.

## Scene detection: adaptive, not a magic number

A fixed `scene > 0.25` threshold misses soft cuts; a very low one splits on camera shake. The detector:

1. Runs ffmpeg's `select='gt(scene,0)'` to get the scene-score profile.
2. Finds the **peak score** and derives a threshold relative to it (with a floor), so a gentle dissolve is still a cut in a gentle video.
3. Enforces a **minimum shot length** so a flicker never becomes a "shot".
4. Emits `shots: [{index, startSec, endSec, durationSec}]` and records `sceneThreshold` + `peakSceneScore` in the report so a human can audit the decision.

Verified on the 6-second demo clip (cuts at 2s and 4s): `shots = [0–2, 2–4, 4–6]`, `keyframe at 1s, 3s, 5s`.

## Assets produced

| Asset | Purpose |
|---|---|
| `PROXY` | Lower-bitrate mp4 for preview without downloading the original |
| `KEYFRAME` | One JPEG per shot, at the shot midpoint — this is what the AI sees |
| `THUMBNAIL` | Evenly-spaced small JPEGs for the timeline strip |
| `AUDIO` | 16 kHz mono WAV — the canonical input for transcription |
| `TRANSCRIPT` | JSON with segments; `available:false` and a reason when no provider key is configured |
| `SCENE_REPORT` | Full machine-readable analysis: metadata, shots, threshold, keyframe times |

## What the assessor gets

`MediaAnalysis` on the submission page shows the metadata grid, the shot chips, the keyframes, the thumbnail strip, the proxy player, and download links — plus an honest notice when transcription is not configured.

For AI assessment, the media summary is appended to the submission text: duration, resolution, fps, shot count, shot lengths, and the transcript when available. A 90-second video therefore arrives at the assessor as structure, not a black box.

## Re-running safely

`POST /api/v1/submissions/:id/media` re-enqueues analysis. It is idempotent per submission (the previous job row is reused/updated), so retrying after a failed run does not duplicate assets. Failed jobs keep their `error` and are visible in **Admin → Operations**, with counts, average duration and the last failures.

## Operating it

- `npm run worker` processes the queue. Without `REDIS_URL`, jobs run inline and the API reports `driver: "inline"`.
- `FFMPEG_PATH` overrides the bundled binary.
- `GET /api/v1/admin/media-jobs` returns queue depth, per-status counts, average duration and recent failures — the same data the Operations page renders.

## Limits and honesty

- Uploads are capped per type (300 MB video / 100 MB audio / 15 MB image / 25 MB doc) **server-side**.
- Filenames are sanitised into a single key segment — no traversal, no dot-runs.
- Transcription returns `available:false` with a **measured** reason rather than an empty string pretending to be a transcript.

## Transcription (v3 — local, no key, with a hallucination gate)

`transcribeAudio()` runs Whisper (`Xenova/whisper-tiny.en`) in-process. Before the model is invoked, `detectSpeech()` inspects the 16 kHz WAV in 20 ms frames:

| Check | Rejects when |
|---|---|
| Level | RMS below **−45 dBFS** |
| Tonality | flat energy envelope **and** low zero-crossing rate (a sustained tone) |
| Activity | fewer than 5% of frames active |

Whisper's known non-speech captions (`(music)`, `(silence)`, `(phone ringing)`…) are also discarded after inference. This exists because the model **did** return `"(phone ringing)"` for a 440 Hz tone during development — see `docs/LOCAL-AI.md`.

Output stored on the job and returned by the API:

```json
{
  "available": true,
  "provider": "local",
  "model": "Xenova/whisper-tiny.en",
  "text": "And so my fellow Americans ask not what your country can do for you ask what you can do for your country.",
  "words": 22,
  "segments": [{ "startSec": 0, "endSec": 7.74, "text": "…" }],
  "loudness": { "meanDb": -17, "peakDb": -1.9, "silent": false, "verdict": "healthy-audio" },
  "speech": { "wordsPerMinute": 120, "fillersPerMinute": 0, "longPauses": 0, "verdict": "good pace" }
}
```

Those facts are summarised into the assessor prompt (`audioHealth`, `delivery`), so a video submission is judged on narration pace and audio health — not on its filename.
- If ffmpeg is missing the job fails with a clear message instead of silently producing nothing.
