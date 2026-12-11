# DINORT ONE — One Platform. Infinite Opportunities.

**Learn → Build → Prove → Verify → Connect → Work → Grow**

DINORT ONE is a global human capability, learning, career, opportunity, creator, hiring and AI ecosystem by **DINORT GROUP**. It serves students, unemployed people, career changers, freelancers, creators, professionals, mentors, teachers, employers, startups, schools, universities, NGOs, government programs, and people aged 60+ — with or without formal degrees. Skills, experience and evidence matter more than degrees alone.

## Design Language (DDL 2.0 — "Editorial Precision")
- **Three self-hosted typefaces** (148 KB total): Fraunces (display), Inter (text), JetBrains Mono (data). A real type scale from `text-2xs` to `text-8xl` with optical tracking.
- **Semantic colour tokens** resolved through CSS variables, so **light and dark swap without a rebuild**. Neutrals are tinted 8% toward the brand navy — no dead grey. Dark mode has no white flash (pre-paint script).
- **Colour always means something**: brass = verification/accent, jade = healthy/verified, amber = caution, crimson = failure. No decorative colour.
- **Data is drawn, not described**: meters, score rings, a six-axis radar, spark strips — and an unmeasured value renders as `—` / "no signal", never as a zero.
- Motion: one easing curve (`cubic-bezier(.22,.61,.36,1)`), buttons settle 1 px instead of scaling, `prefers-reduced-motion` respected globally.
- Full contract in **`docs/DESIGN-SYSTEM.md`**. Applied to **16 surfaces** — every screen in the loop.

## Stack
Next.js 14 (App Router) · TypeScript · Tailwind CSS · Prisma + PostgreSQL · NextAuth (DINORT ID) · Zod · Lucide · BullMQ + Redis · S3-compatible storage · Stripe / MoMoPay / Flutterwave abstraction · AI Gateway (OpenAI / Anthropic / Google / Mock) · **local transformers.js (Whisper + MiniLM, ONNX)** · ffmpeg · Vitest

## Quick start (you only fill .env)
```bash
cp .env.example .env.local   # ← YOU fill real keys here
docker compose up -d         # Postgres + Redis (or use your own)
npm install
npm run models:fetch         # ~65 MB local Whisper + MiniLM (no key, no upload)
npx prisma migrate dev       # creates DB tables
npm run db:seed              # dev only (SEED_DEMO_DATA=true)
npm run dev                  # http://localhost:3000
```
Production:
```bash
npx prisma migrate deploy
npm ci && npm run build && npm start
```

## What is built
- **Identity**: signup/login, JWT sessions, bcrypt, OAuth-ready, **TOTP two-factor with QR enrolment, 8 single-use recovery codes and a login gate that asks for the code** (`/settings/security`), export/deletion, permissions.
- **Profile & Passport**: visibility controls (private / employers-only / public / shared), Career Passport, portfolio, experience, credentials with verification/revocation.
- **Skill Graph**: hierarchy, prerequisites, related/complementary, aliases, industries; status = self-reported / inferred / demonstrated / verified.
- **Academy**: **8 authored courses · 34 full lessons · 34 quizzes (93 questions) · 34 rubric tasks · 70 cited sources · 7 original library books (19 chapters / 37 sections)**. Every lesson carries a body, objectives, key terms, a worked example, common mistakes, sources, a server-graded quiz and a practice task. A **lesson-scoped AI tutor** (Explain / Hint / Quiz me / Plan) answers only from the lesson or book in front of the learner. Placeholder lessons are purged by the seed — 0 remain. Details: `docs/ACADEMY.md`.
- **Missions & Submissions**: practice/project/assessment/real-world/hiring; text/image/video/audio/PDF/ZIP/code/URL with validation, limits, provenance, **real upload progress**.
- **AI Assessment**: multimodal pipeline (preprocess → analyze → evidence → rubric → confidence → human review), full auditability (model/prompt/rubric versions, cost, overrides).
- **Video Intelligence (implemented)**: upload → storage (local or S3) → ffmpeg probe → **adaptive** scene detection → shots → keyframe per shot → thumbnails → proxy → 16 kHz WAV → **real local Whisper transcript + loudness + delivery metrics** (`words, wpm, fillers, long pauses`) → scene report. A voice-activity gate runs *before* the model, so silence or a tone yields `available:false` instead of an invented caption. Runs on a BullMQ worker (`npm run worker`) or inline. `MediaAnalysis` UI with live progress, keyframes, proxy player and honest transcription state. See `docs/MEDIA-INTELLIGENCE.md`.
- **AI Director**: agent router (Career, Learning, Skill, Mission, Assessment, Employer, Creator, Research, Vision, Video, Document) with explicit tool permissions + privacy-aware memory layers.
- **Opportunities & Hiring**: jobs/freelance/projects/contracts/internships/scholarships/grants/etc., evidence-based matching with “Why this match?” explanations, hiring missions, AI job builder (employer approves before publish).
- **Universal Search (implemented hybrid)**: intent detection, **vector retrieval** (**local all-MiniLM-L6-v2 sentence embeddings by default**, OpenAI optional), keyword retrieval, graph signals, explainable blend (semantic 55% + keyword 45% + verified ≤0.10), per-result `_signals`, sponsored clearly labeled and never silently boosted.
- **Community, Collaboration, Mentorship**: posts, projects, events, 1:1/group mentorship, portfolio reviews.
- **Payments (live path)**: Stripe PaymentIntents, MTN MoMo collection, Flutterwave, bank, wallet; integer minor units; idempotency; **signed webhooks** (Stripe `constructEvent`, MoMo timing-safe HMAC); replay guards; single `settlePayment()` activation path; admin reconciliation; subscriptions with entitlements, limits and usage.
- **Settings**: Account (profile, export, deletion), Billing (current-plan checkmark badge, Stripe/Linear pattern), Notifications, Privacy (AI memory controls), Security.
- **Admin Control Plane**: users, orgs, trust & safety, reports/disputes, AI control, billing, feature flags, observability, audit logs, plus **`/admin/operations`**: media pipeline health, semantic index state and payment reconciliation, all from live admin APIs.
- **PWA & mobile shell**: installable (manifest + icons incl. maskable), service worker with offline shell that never caches `/api/*`, bottom tab navigation, offline page.
- **API**: `/api/v1/...` versioned, Zod validation, typed serializers, consistent errors, auth, rate limiting, audit logging.
- **Testing**: 119 tests across 17 files — including **real ffmpeg** (generated clip → probe → analysis → non-empty keyframes) and **real Redis** (BullMQ enqueue → worker → retries).

## Verified build (this package, v3)

| Check | Result |
|---|---|
| Clean-room `npm install` | ✅ 835 packages, Prisma client generated |
| `prisma migrate deploy` on an **empty** database | ✅ 7/7 applied, 62 tables |
| Seed | ✅ demo ADMIN + MFA + 5 assessed submissions + evidence + **8 authored courses (34 lessons, 93 questions, 34 tasks, 70 sources) + 7 library books**, 0 placeholders |
| `npm run build` | ✅ Compiled successfully, 54 static pages |
| `npx tsc --noEmit` | ✅ clean |
| `npm test` | ✅ **119/119** (17 files — real ffmpeg, real Redis queues, real ONNX inference, quiz grading + curriculum invariants) |
| Local ASR | ✅ 11 s speech → exact transcript, 22 words, 2 timed segments, 120 wpm, 3.2 s |
| Local ASR (anti-hallucination) | ✅ 440 Hz tone → `available:false`, reason "steady tone — no speech-like modulation" |
| Embeddings | ✅ MiniLM 384d · related 0.609 / unrelated 0.096 / paraphrase-no-keyword-overlap 0.526 |
| Semantic index | ✅ 42 entities re-embedded, hybrid search returns 3D Artist for "learn blender 3d" |
| Reel Director | ✅ plan 1 clip → **2.75 s 1080p30 reel, 68 KB, 904 ms render**, downloaded 200 `video/mp4` |
| Media pipeline | ✅ 6 keyframes · transcript · `loudness {peak −1.9 dBFS, verdict healthy-audio}` · `speech {120 wpm, good pace}` in 3.1 s |
| Distributed rate limits | ✅ Redis counters: checkout 10→**429**, radar 20→**429**, reels 6→**429** |
| Security headers | ✅ CSP + HSTS + X-Frame-Options DENY on every page |

Core loop exercised live: signup → login (**+ TOTP**) → enroll → mission submission (text **and video**) → media analysis → AI assessment → evidence → human review → skill verified → passport → apply (82% match) → checkout + webhook settlement → wallet → notifications → admin operations.

## Three things you will not find elsewhere

- **Reel Director** (`/studio/reel`) — cuts a showreel from your own assessed submissions. Each clip is scored on shot energy (0.28), narration (0.22), assessment score (0.26), audio health (0.12) and human verification (0.12), with a plain-language reason per pick and a varied entry point so the cut does not look templated. Renders 1080p30 H.264 on a dedicated BullMQ queue. Measured: 3 clips → **11.26 s reel, 344 KB, 4.0 s render**.
- **Learning DNA** (`/passport/dna`) — six axes (Craft, Depth, Consistency, Range, Momentum, Collaboration) computed from assessments, evidence, ISO weeks, formats and shared work. Axes with no data say **"no signal"** instead of guessing; confidence is `insufficient | emerging | solid` with sample sizes. Padding with ten pieces of work in one week still reads **"1 week of 1"**.
- **Opportunity Radar** (`/opportunities/radar`) — ranks open roles by `0.6·skill coverage + 0.4·evidence similarity`, shows both components, and lists every missing skill with the course/mission that closes it. Measured on the demo account: Video Editor 0.86 "ready", Documentary Editor 0.85, Colorist 0.71 "near".

Details and measurements: `docs/INNOVATION.md`. Local model internals: `docs/LOCAL-AI.md`.

## Docs
- `docs/ACADEMY.md` — the teaching layer: curriculum, library, tutor, grading, and what is verified
- `docs/ARCHITECTURE.md` — system design
- `docs/API.md` — every endpoint + error codes
- `docs/SECURITY.md` — security review with results
- `docs/FINISH-CHECKLIST.md` — module status verified in this build
- `docs/MEDIA-INTELLIGENCE.md` — how video/audio analysis works and what it produces
- `docs/DEPLOYMENT.md` — production runbook (incl. worker, volumes, webhooks, PWA)
- `docs/ENV-GUIDE.md` — every env var explained
- `docs/LOCAL-AI.md` — local Whisper/MiniLM, the VAD gate, provider swapping
- `docs/INNOVATION.md` — the differentiators and what they refuse to fake
- `RELEASE_NOTES.md` — v2 change log, measured results, honest limitations

## Security
Never hard-code keys. All secrets via env. Passwords hashed (bcrypt), sessions via JWT, file uploads validated, code execution sandboxed (never in main app), webhook verification, prompt-injection aware AI policies, no protected characteristics in hiring scores, human review for high-impact decisions.

## License
© DINORT GROUP. All rights reserved.
