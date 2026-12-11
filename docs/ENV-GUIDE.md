# DINORT ONE — Environment Guide

Copy `.env.example` → `.env.local` and fill in. **You fill these — nothing else is left for you.**

The app boots with **only** `DATABASE_URL` and `NEXTAUTH_SECRET`. Every other value unlocks an optional integration, and when it is absent the product says so instead of pretending (e.g. "Transcription needs a provider key", `provider: local` in the semantic index panel, `PAYMENTS_MODE=test` references labelled `TEST-`).

## Core (required)

| Variable | Where to get it | Notes |
|---|---|---|
| `DATABASE_URL` | Postgres provider / `docker compose` | `postgresql://user:pass@host:5432/dinort_one` |
| `DIRECT_DATABASE_URL` | the same database, as the **owner** role | same string locally; in production a role that owns the tables. Required by Prisma because the schema declares `directUrl`. The application must never use it |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` | Signs sessions. Never commit. |
| `NEXTAUTH_URL` | Your public origin | Must match the deployed domain, or OAuth callbacks fail. |
| `NEXT_PUBLIC_APP_URL` | Same origin | Used in emails, share links, PWA. |

## Cache & background work

| Variable | Effect |
|---|---|
| `REDIS_URL` set | Media jobs are queued in BullMQ and processed by `npm run worker` — retryable, isolated, horizontally scalable. |
| `REDIS_URL` empty | Jobs run inline after the HTTP response, and **rate limits fall back to in-process counters** (single box only). The API reports `driver: "inline"` and `rateLimitDriver()` reports `memory`, so you always know which path ran. |

Start the worker with `npm run worker` (see `worker.ts`). It probes ffmpeg and refuses to start silently broken.

## Media intelligence

| Variable | Default | Notes |
|---|---|---|
| `FFMPEG_PATH` | bundled `ffmpeg-static` | Set it if you already ship ffmpeg (smaller image). |
| `LOCAL_STORAGE_DIR` | `./.data/storage` | Must be a **persistent** volume in production. |
| `S3_*` | empty | Any S3-compatible store (AWS, R2, MinIO, Spaces). When set, uploads go to object storage and `/api/v1/files/...` redirects. |
| `TRANSCRIPTION_PROVIDER` | `local` | `local` → **Whisper (ONNX) in-process, no key, audio never leaves the machine** (default). `openai` → OpenAI transcription. `deepgram` → Deepgram Nova-3 hosted transcription (`DEEPGRAM_API_KEY`). `none` → honest `available:false`. The local Whisper path retains its voice-activity gate. |
| `TRANSCRIPTION_MODEL` | `tiny.en` | `tiny.en` \| `base.en` \| `tiny` \| `base`. Run `npm run models:fetch -- base` to upgrade. |
| `TRANSCRIPTION_API_KEY` | — | Only for `TRANSCRIPTION_PROVIDER=openai`. |
| `MODELS_DIR` | `./.models` | Where ONNX models are cached. Mount as a shared volume for web + worker. Fetch once with `npm run models:fetch` (~65 MB). |
| `OMP_NUM_THREADS` | — | Set to `1` on small instances to keep inference memory predictable. |
| `MAX_UPLOAD_*_BYTES` | 300 MB video / 100 MB audio / 15 MB image / 25 MB doc | Enforced server-side, not just in the UI. |

The pipeline (verified end-to-end in this build): **upload → `MediaAsset` → `MediaJob` → ffmpeg probe → scene cuts (adaptive, not a fixed threshold) → shot list → keyframes at shot midpoints → thumbnails → 16 kHz mono WAV → optional transcript → `.scene-report.json`**. Audio-only submissions get the audio and transcript path and skip video analysis.

## Semantic search

| Variable | Values | Notes |
|---|---|---|
| `EMBEDDING_PROVIDER` | `local` \| `openai` \| `hashed` | `local` (default) = **all-MiniLM-L6-v2 sentence vectors (384d, ONNX, no key, offline)** — semantic, not word-matching. `openai` = hosted. `hashed` = deterministic n-gram fallback used only when model files are absent. |
| `LOCAL_EMBEDDING_MODEL` | `Xenova/all-MiniLM-L6-v2` | Sentence-transformer used when the provider is `local`. |
| `EMBEDDING_MODEL` | — | `text-embedding-3-small` etc. |
| `EMBEDDING_API_KEY` | — | Falls back to `OPENAI_API_KEY`. |

Switching provider only requires rebuilding the index (`POST /api/v1/admin/semantic-index`). Ranking is hybrid and explainable: **semantic 55% + keyword 45% + verified boost (≤0.10)**; sponsored results are labelled and never silently ranked higher. Every search result carries its `_signals`.

## MFA (TOTP)

| Variable | Notes |
|---|---|
| `MFA_ENCRYPTION_KEY` | `openssl rand -base64 32`. Encrypts TOTP secrets with AES-256-GCM. Falls back to `NEXTAUTH_SECRET` — set it explicitly in production so rotating the session secret does not lock every user out of their authenticator. |
| `MFA_ISSUER` | Label shown in the authenticator app. Default `DINORT ONE`. |

Recovery codes are stored as bcrypt hashes, single-use, and shown exactly once.

## Payments

| Variable | Notes |
|---|---|
| `PAYMENTS_MODE` | `test` (default) or `live`. In `test`, no provider is called and references are prefixed `TEST-`. In `live`, missing keys make the endpoint fail loudly with `PROVIDER_NOT_CONFIGURED` — never a fake success. |
| `STRIPE_SECRET_KEY` | Live/test secret key. |
| `STRIPE_WEBHOOK_SECRET` | Required in live. Signatures are verified with `constructEvent` on the raw body. |
| `MOMOPAY_*` | MTN MoMo collection. `MOMOPAY_CALLBACK_SECRET` verifies inbound callbacks with a timing-safe HMAC. |
| `FLUTTERWAVE_SECRET_KEY` | Card + mobile money fallback. |

Plans and prices live in code (`PLAN_PRICES`, minor units) so a webhook can never activate a plan whose price the client invented. Settlement only happens from a **verified** webhook or a reconciliation poll — never from the browser returning to a success URL.

## AI

| Variable | Notes |
|---|---|
| `AI_PROVIDER` | `mock` \| `openai` \| `anthropic` \| `google`. `mock` produces deterministic assessments so the whole product is testable offline. |
| `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `GOOGLE_AI_API_KEY` or `GEMINI_API_KEY` | Provider keys. Either Google key name is accepted. |

## Optional services

| Variable | Notes |
|---|---|
| `RESEND_API_KEY`, `EMAIL_FROM` | Transactional email. Without it, notifications are stored in-app. |
| `SENTRY_DSN` | Error monitoring. |
| `GOOGLE_CLIENT_ID`/`SECRET`, `GITHUB_CLIENT_ID`/`SECRET` | Social login. |
| `SEED_DEMO_DATA`, `FEATURE_FLAGS_JSON` | Seeding and per-feature switches. |

## Rules

1. Never hard-code keys; never commit `.env.local`.
2. Start with `PAYMENTS_MODE=test` and switch to `live` only after webhook delivery is confirmed in the provider dashboard.
3. Rotate on leak; `MFA_ENCRYPTION_KEY` rotation requires re-enrolment.
4. `LOCAL_STORAGE_DIR` and the Postgres volume are the two things you must back up.

## Security headers

| Variable | Default | Meaning |
|---|---|---|
| `CSP_MODE` | `enforce` | `enforce` sends the policy as a blocking header. `report-only` sends `Content-Security-Policy-Report-Only` (safe first deploy while you watch for violations). `off` disables the CSP header only — HSTS, COOP/CORP, `X-Frame-Options` and the rest are always sent. |

The policy is defined in `src/middleware.ts`; the `script-src 'unsafe-inline'` exception is deliberate and explained in `docs/SECURITY.md`.


## Live AI chat and voice

The central `/ai` chat streams text as it is generated (SSE) from the selected provider. Set `AI_PROVIDER=openai` and `AI_PROVIDER_FALLBACKS=google,anthropic` to use OpenAI first, then the other configured providers if the primary request cannot be established or fails. `GEMINI_API_KEY` is accepted as an alias for `GOOGLE_AI_API_KEY`.

The authenticated `POST /api/v1/ai/voice` endpoint streams ElevenLabs MP3 audio for assistant replies. The web chat has a listen action and uses `eleven_v4` by default, which supports Kinyarwanda. A push-to-talk microphone action sends a short recording to `POST /api/v1/ai/transcribe`; Deepgram Nova-3 returns the transcript in Kinyarwanda, English, French or Swahili, and the learner can review it before sending it to the AI chat. Uploaded media transcription can also use Deepgram by setting `TRANSCRIPTION_PROVIDER=deepgram`. This microphone flow is turn-based (record → transcribe → send), not an always-open full-duplex phone call. Provider usage is billable according to each provider account. Keep all keys server-side in Railway Variables.


Provider model defaults: OpenAI `gpt-4o-mini`, Gemini `gemini-3.8-flash`, Claude `claude-haiku-5-5`. Speech output defaults to ElevenLabs `eleven_v4` so Kinyarwanda can be generated. Speech input uses Deepgram `nova-3` with a selectable language.
