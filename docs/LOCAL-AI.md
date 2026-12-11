# Local AI — speech, meaning and reasoning on your own machine

DINORT runs three transformer models **in-process**, with no API key and no audio or text leaving the server. That is a product decision, not a shortcut: learner work is personal, and a platform that cannot transcribe a video without uploading it to a third party is a platform many learners should not use.

## Models

| Purpose | Model | Size (quantised) | Where |
|---|---|---|---|
| Speech-to-text | `Xenova/whisper-tiny.en` (or `base.en`) | ~40 MB | `asr.ts` |
| Sentence embeddings | `Xenova/all-MiniLM-L6-v2` | ~23 MB | `embeddings.ts` |
| Media analysis | ffmpeg (bundled `ffmpeg-static`) | ~70 MB | `video-intelligence.ts` |

Fetch them once:

```bash
npm run models:fetch            # tiny.en + MiniLM  (~65 MB on disk)
npm run models:fetch -- base    # a stronger Whisper (~145 MB)
```

Models are cached under `MODELS_DIR` (default `./.models`). Mount that directory as a volume in production so workers share one copy.

## Speech-to-text that cannot lie

Whisper is excellent and also confidently wrong: given a 440 Hz test tone it returned `"(phone ringing)"`. A transcript that invents speech is worse than no transcript, because an assessor may score it.

So `transcribeAudio()` runs a **voice activity detector before the model**:

1. 20 ms frames → energy + zero-crossing rate.
2. Reject below **−45 dBFS** (silence).
3. Reject **flat energy envelope with low crossing rate** (a sustained tone — this is the exact case above).
4. Reject when fewer than 5% of frames are active.
5. After transcription, discard known non-speech captions (`(music)`, `(silence)`, …).

Measured on this build:

| Input | Result |
|---|---|
| 440 Hz sine, 4 s | `available: false` — *"steady tone — no speech-like modulation"* |
| JFK 11 s speech | `available: true` — **"And so my fellow Americans ask not what your country can do for you ask what you can do for your country."** with segment timestamps `0–7.74 s`, `7.74–10.64 s` |
| Full pipeline (upload → API) | COMPLETED in **3.2 s**, 22 words, 2 segments |

## Delivery metrics, not vibes

With a real transcript the pipeline also reports measurable delivery:

```
words 22 · 120 wpm · fillers 0 · long pauses 0 · speaking time 10.6 s · verdict "good pace"
```

Plus audio health from `volumedetect`: `peak −2.1 dBFS, mean −17 dBFS, verdict healthy-audio`. A silent film is detected and labelled — it is not scored as if the audio were broken.

Both are stored on the job result and shown in the UI, and the summarised facts are passed to the assessor, so a video submission is evaluated on structure and delivery rather than a filename.

## Embeddings that actually generalise

The hashed n-gram fallback matched words; a sentence transformer matches **meaning**:

| Pair | Hashed (old) | MiniLM (now) |
|---|---|---|
| "video editing and documentary storytelling" ↔ "film post-production and editing software" | 0.27 | **0.61** |
| same ↔ "accounting ledger cash flow" | 0.00 | 0.10 |
| "I need someone to build me a website" ↔ "web developer wanted for a site" | — | **0.53** |

That third row is the point: no shared keywords, correct match. It powers the Opportunity Radar.

Provider precedence: `EMBEDDING_PROVIDER=openai` (if a key exists) → `local` (default) → `hashed` (only if the model files are missing, and the admin panel says so).

## Runtime notes

- Bundling: `@xenova/transformers` and `onnxruntime-node` are **external** in `next.config.mjs`; the loader uses a runtime `require` so the same code works in `next start`, `tsx`, and plain node.
- Warm-up: `worker.ts` loads both models at boot (`Whisper 1.3 s, embeddings 182 ms` in this build), so the first learner's job is not the one paying for model loading.
- Memory: one ONNX session per process. Set `OMP_NUM_THREADS=1` on small instances and keep worker concurrency low (default 2).
- Turning it off: `TRANSCRIPTION_PROVIDER=none` restores the honest "no speech-to-text configured" state without touching code.

## Swapping to hosted models

Nothing else changes — `EMBEDDING_PROVIDER=openai` + `OPENAI_API_KEY`, or `TRANSCRIPTION_PROVIDER=openai`. The index records the model name per vector, so you can rebuild (`POST /api/v1/admin/semantic-index`) and compare, and old vectors are never silently mixed with new ones.
