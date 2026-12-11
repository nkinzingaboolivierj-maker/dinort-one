# DINORT ONE — Area Status (v6)

Every row was executed against a clean database in this build. "Verified" means an HTTP call, a worker log line, a file on disk, or a test assertion — never a plan.


## v6 — Academy added (measured in this build)

| Area | State | Evidence |
|---|---|---|
| Curriculum | **8 courses · 34 lessons** authored, 0 placeholders | seed prints `Purged 4 unauthored courses and 48 placeholder lessons` then `Curriculum: 8 courses · 34 lessons · 34 quizzes (93 questions) · 34 tasks · 70 resources` |
| Lesson reader | Working | `/learn/[slug]/lessons/[lessonId]` 200; body, objectives, worked example, mistakes, key terms, sources, quiz, task, companion book |
| Quiz grading | Working, server-side | `POST /api/v1/learn/quiz` 200 → `{score, passed, perQuestion}`; `QuizAttempt` row written; 18 unit tests |
| Practice task | Working | `POST /api/v1/learn/task` 200 → submission stored, lesson completed, enrolment recomputed; reload shows `1/7 lessons complete` |
| Mark complete | Working, with a guard | `POST /api/v1/learn/complete` → `422 TASK_REQUIRED` for lessons that carry a task |
| AI tutor | Working, lesson- and book-scoped | `POST /api/v1/learn/tutor` 200; answers drawn from the passed lesson/book fields; 4 modes; thread per user |
| Library | Working | `/library` 200 (static), `/library/[slug]` 200 ×7 pre-rendered |
| Placeholder audit | Passing | `SELECT count(*) FROM "Lesson"` → **34**, all with a body; seed warns if any body is empty |
| Markdown safety | Verified | all 71 documents rendered and asserted free of escaped markup; parser is escape-first with no HTML passthrough |

## The four v2 limitations — all closed

| # | v2 limitation | v3 state | Evidence |
|---|---|---|---|
| 1 | Transcription needed a provider key; without it `available:false` | **Local Whisper runs in-process, no key.** Plus a VAD gate so non-speech cannot produce a fake caption | 11 s speech → exact 22-word transcript, 2 timed segments, 120 wpm, 3.1 s end-to-end · 440 Hz tone → `available:false`, "steady tone — no speech-like modulation" |
| 2 | Embeddings were hashed n-grams (word matching, not meaning) | **all-MiniLM-L6-v2 sentence embeddings, 384d, local** | related 0.609 · unrelated 0.096 · paraphrase with no shared keywords 0.526 · 42 entities re-indexed · "learn blender 3d" → 3D Artist |
| 3 | Rate limiting was in-process only | **Atomic Redis sliding window** when `REDIS_URL` is set; memory fallback otherwise; `rateLimitDriver()` reports which | checkout 10 → **429** · radar 20 → **429** · reels 6 → **429** · keys `rl:checkout=13`, `rl:radar=22`, `rl:reel=9` |
| 4 | CSP deferred to the reverse proxy | **Enforced in middleware** with `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, HSTS, COOP/CORP, `X-Frame-Options: DENY`; `CSP_MODE` switch | header present on every HTML route; `'unsafe-inline'` documented honestly (three nonce attempts failed to reach Next 14's inline bootstrap — see SECURITY.md) |

## New capability (v3)

| Area | State | Evidence |
|---|---|---|
| **Reel Director** | Built, on its own BullMQ queue | 1 clip → 2.75 s 1080p30 reel, 68 388 B, 904 ms; 3 clips → 11.26 s, 344 KB, 4 000 ms; download 200 `video/mp4`; every pick carries a reason and its signals |
| **Learning DNA** | Built, 6 axes, anti-padding | Craft 0.744 ("average 74%"), Depth 1.00, Consistency "5 weeks of 5", Range 1.00, Momentum 1.00, Collaboration 0.60; empty learner → all `null` + "no signal" |
| **Opportunity Radar** | Built, explainable readiness | Video Editor 0.86 ready · Documentary Editor 0.85 ready · 3D Artist 0.75 near · Colorist 0.71 near; missing skills resolve to course + mission links |
| **Media intelligence** | Transcript, loudness and delivery now reach the API and the assessor | `text`, `segments`, `words`, `loudness {peak −1.9 dBFS, healthy-audio}`, `speech {120 wpm, good pace}`; 6 keyframes, 6 thumbnails, proxy, WAV, scene report |

## Core platform — re-verified in this build

| Area | State | Evidence |
|---|---|---|
| Auth + MFA | Working | login 302 · session shows `role: ADMIN` · TOTP gate enforced · recovery codes |
| Database | Working | 6/6 migrations on an empty DB → 54 tables; seed idempotent, prints `DEMO_TOTP_SECRET` |
| Build | Working | `next build` ✓ 42 pages; `tsc --noEmit` clean |
| Tests | Working | **101/101** across 16 files (real ffmpeg, real Redis, real ONNX inference) |
| Pages | Working | `/dashboard`, `/passport`, `/passport/dna`, `/studio/reel`, `/opportunities/radar`, `/admin`, `/admin/operations` all 200 |
| APIs | Working | `/api/v1/reels`, `/api/v1/learning-dna`, `/api/v1/opportunities/radar`, `/api/v1/search`, `/api/v1/health` all 200 |
| Semantic search | Working | hybrid: semantic 55% + keyword 45% + verified ≤0.10, per-result `_signals` |
| Payments | Working | checkout rate-limited, webhooks signed, `settlePayment()` single path |
| Storage | Working | local driver; `uploads/`, `media/`, `reels/` all served through the authenticated file route |

## Still open (unchanged, and stated in the README)

- In-process vector scan → `pgvector` at scale.
- Whisper `tiny.en` is English-only; `base` is one env var away.
- Reels cut one slice per clip (no beat detection yet).
- Collaboration axis measures activity, not depth.
- `script-src 'unsafe-inline'` — documented Next 14 constraint.

## Clean-room verification (the zip, not the working tree)

The release archive was unzipped into an empty directory, pointed at an **empty** database, and run from scratch. This is the check that proves the package is self-contained.

| Step | Result |
|---|---|
| `unzip` → 319 files, 434 KB (no `node_modules`, `.models`, `.next`, `.data`, no nested archives) | ✅ |
| `npm ci` | ✅ Prisma CLI resolves to **5.22.0** (pinned — a floating `^5.16.0` silently installed Prisma **7.10.1**, which rejects `url = env("DATABASE_URL")` and breaks migrate/generate; this was caught here and fixed) |
| `prisma migrate deploy` on empty DB | ✅ **6/6 applied → 54 tables** |
| `npx tsx prisma/seed.ts` | ✅ demo **ADMIN** + printed `DEMO_TOTP_SECRET` |
| `npx tsc --noEmit` | ✅ 0 errors |
| `npm test` | ✅ **101/101** (16 files) |
| `npm run build` | ✅ compiled, real `BUILD_ID` |
| `npm start` on :3001 → login + MFA | ✅ 302, session `role: ADMIN` |
| Pages | ✅ **16/16 = 200** |
| APIs (`/reels`, `/learning-dna`, `/opportunities/radar`, `/health`) | ✅ 200 |
| CSP header | ✅ present |

## How this was run

```
PostgreSQL 17.12 (:5434) · Redis (:6399) · Next.js 14.2.35 (:3000)
worker: npx tsx worker.ts  (queues dinort-media + dinort-reel, models warmed at boot)
```

Reproduce:

```bash
npm install && npm run models:fetch
npx prisma migrate deploy && npm run db:seed
npm run build && npm start
npm run worker      # separate process
```
