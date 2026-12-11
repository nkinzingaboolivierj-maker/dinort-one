# DINORT ONE — Module Status (v3, verified in this build)

Every line below was produced by an actual production build, real Postgres migrations, and live HTTP calls against a running server. Where something is optional (a provider key), the doc says what happens without it.

## Verified end-to-end on a running server

| Flow | Result |
|---|---|
| Signup → login (DINORT ID) | ✅ 302 session, `/api/v1/user/me` returns profile + 12 skills + plan |
| Course enrollment | ✅ created idempotently, `course.enrolled` emitted |
| Mission submission (text) | ✅ status `ASSESSED` |
| **Mission submission (video)** | ✅ upload stored (sha256 verified), submission `ASSESSED`, media job queued |
| **Media analysis — inline driver** | ✅ COMPLETED in 500 ms: 3 shots `0–2 / 2–4 / 4–6s`, 3 keyframes, 6 thumbnails, proxy, 16 kHz WAV, scene report, transcript placeholder marked `available:false` |
| **Media analysis — BullMQ driver** | ✅ server enqueued (`driver: "bullmq"`), separate `worker.ts` process consumed it, COMPLETED in 519 ms, Redis queue drained (wait 0 / completed 1) |
| **Media asset delivery** | ✅ all 6 asset kinds served `200` with correct MIME (video/mp4, image/jpeg, audio/wav, application/json) |
| **Keyframe content check** | ✅ fetched keyframe #2 and visually confirmed it is the real frame at 3 s (Scene 2) |
| **Semantic index** | ✅ 42 vectors across 8 entity types (courses, opportunities, skills, missions, communities, organizations, projects, people) |
| **Semantic search quality** | ✅ "video editing remote" → Skill 0.592, Opportunity 0.586, Course 0.470, Community 0.120, with resolved titles + deep links |
| **Hybrid public search** | ✅ `/api/v1/search?q=video editing` 200, semantic + keyword signals on every result (Course 0.777, Skill 0.862) |
| **MFA enrolment** | ✅ begin → QR (4.5 KB data URL) + manual key → confirm → 8 recovery codes, status `enabled:true` |
| **MFA login gate** | ✅ no code → `MFA_REQUIRED`; wrong code → `MFA_INVALID`; valid TOTP → session; wrong recovery code → `MFA_INVALID` |
| **Checkout (test mode)** | ✅ minor units 1900, labelled `TEST-`, `mock: true` |
| **Idempotent checkout** | ✅ same key → `replayed: true`, same payment id |
| **Webhook signature rejection** | ✅ unsigned → 401, bad HMAC → 401 |
| **Webhook settlement** | ✅ valid HMAC → `settled: true`, plan `PRO`, subscription `ACTIVE` |
| **Admin media metrics** | ✅ `queue: bullmq`, `workerConfigured: true`, avg 519 ms, counts by status |
| AI multimodal assessment | ✅ score 0.60, confidence 0.72, 4 rubric criteria with evidence, stored audit trail |
| Evidence creation with provenance | ✅ 1 evidence row linked to skill + assessment |
| Human review gate | ✅ `USER` → 403; `ADMIN` approval → skill promoted to `VERIFIED`, `skill.verified` emitted |
| Career Passport | ✅ 12 skills, 1 evidence, 1 project, 1 credential |
| Opportunity apply | ✅ match 82%, explanation stored, idempotent on repeat |
| AI Director chat | ✅ agent routed, real reply text, `AiTask` logged, mock labeled |
| Wallet & subscription | ✅ balances, plan, entitlements, cancel flow |
| Notifications | ✅ seeded and listed live |

## Tests

`npm test` → **78 passing / 78** (was 25 in v1):

- `video-intelligence.test.ts` — metadata parsing (fps/codec/audio/hour-long), shot building, adaptive cut detection incl. the soft-cut case a fixed threshold misses, minimum shot spacing, empty input.
- `media-worker.integration.test.ts` — **real ffmpeg**: generates a clip, probes it, runs the full analysis, asserts keyframes are non-empty JPEGs, WAV > 1 KB, transcript honesty.
- `storage.test.ts` — allow-list, per-type limits, zero-byte rejection, path-traversal key sanitisation, hashing, MIME guessing.
- `semantic.test.ts` — unit vectors, determinism, related-above-unrelated, cosine NaN safety, entity text, hybrid weights, verified boost cap, sponsored-never-boosts.
- `mfa.test.ts` — AES-GCM round-trip, random IV, tamper detection (cipher and tag), TOTP accept/reject/malformed, otpauth URL.
- `payments.test.ts` — minor-unit conversion, float rejection, plan prices, unknown plan throws, test-mode safety, zero/negative refusal, HMAC accept/reject.
- `queue.integration.test.ts` — **real Redis**: enqueue → worker processes, retry with attempt counting, queue health metrics. Skips cleanly when no Redis.
- Existing v1 suites (validation, entitlements, serializers, matching, skill engine, search, AI gateway, e2e critical) all still pass.

## Build & packaging

- `npx tsc --noEmit` — clean.
- `npm run build` — ✓ Compiled successfully, 40 routes (was 37), `/admin/operations` 2.93 kB.
- ESLint — clean (`next/core-web-vitals`).
- Server boots in ~300 ms and serves the full app.

## What is deliberately honest rather than faked

| Area | Behaviour without configuration |
|---|---|
| Transcription | `TRANSCRIPT` asset written with `available:false` and a reason; UI shows "needs a provider key" |
| Embeddings | Deterministic local hashed vectors; admin panel shows `provider: local`, and switching to OpenAI needs no code change |
| Payments | `PAYMENTS_MODE=test` default; `TEST-` refs; live without keys → `PROVIDER_NOT_CONFIGURED`, never fake success |
| Email | Notification rows stored in-app when `RESEND_API_KEY` is absent |
| Media queue | Inline processing when `REDIS_URL` is absent, reported as `driver: "inline"` |
| AI | `AI_PROVIDER=mock` produces deterministic, clearly-labelled assessments |

## Updated in v2 (delta from v1)

1. **Video intelligence**: upload API, storage abstraction (local + S3), ffmpeg pipeline with adaptive scene detection, keyframes, thumbnails, proxy, audio extraction, transcript path, scene report, media worker (BullMQ + inline fallback), `/api/v1/submissions/:id/media`, `MediaAnalysis` UI with live progress.
2. **Semantic search**: embeddings (local + OpenAI), `Embedding` table, index build/rebuild, cosine retrieval, hybrid ranking merged into the public search API, `_signals` on every result, admin index panel.
3. **MFA**: TOTP with AES-256-GCM secrets, QR enrolment UI at `/settings/security`, 8 single-use recovery codes, login gate that surfaces `MFA_REQUIRED` / `MFA_INVALID`.
4. **Payments live/webhooks**: provider abstraction (Stripe, MoMo, Flutterwave, bank, wallet), integer minor units, idempotency, HMAC + Stripe signature verification, replay guards, settlement service, Stripe + MoMo webhook routes, admin reconciliation, subscription GET/DELETE.
5. **PWA + mobile**: web manifest with shortcuts, service worker with offline shell, installable icons (incl. maskable), bottom tab navigation, offline page.
6. **Operations**: `/admin/operations` showing media pipeline health, semantic index state, and reconciliation results — reading real endpoints.
7. **Hardening**: storage key sanitisation, ffmpeg resolution that survives Next bundling, payments/audit column fixes, ESLint config fix, search relation-query fix.

## v3 additions — verified

| Area | Result |
|---|---|
| Local transcription (no key) | ✅ Whisper in-process: 11 s speech → exact transcript, 22 words, 2 timed segments, 3.1 s |
| Anti-hallucination gate | ✅ 440 Hz tone → `available:false`, "steady tone — no speech-like modulation" |
| Delivery metrics | ✅ `{wordsPerMinute 120, fillersPerMinute 0, longPauses 0, verdict "good pace"}` |
| Audio health | ✅ `{meanDb −17, peakDb −1.9, silent false, verdict "healthy-audio"}` |
| Local embeddings | ✅ MiniLM 384d — related 0.609 / unrelated 0.096 / paraphrase 0.526 |
| Semantic re-index | ✅ 42 entities; "learn blender 3d" → 3D Artist (semantic 0.400) |
| Reel Director | ✅ QUEUED → COMPLETED, 2.75 s 1080p30, 68 388 B, 904 ms, downloaded 200 `video/mp4` |
| Learning DNA | ✅ 6 axes, confidence `emerging`, sample {5,5,1,5,12}, focus Collaboration |
| Opportunity Radar | ✅ 5 roles ranked, readiness + fit shown, missing skills → course/mission links |
| Redis rate limits | ✅ checkout 10→429, radar 20→429, reels 6→429 |
| CSP enforced | ✅ on every HTML route with HSTS + COOP/CORP + `X-Frame-Options: DENY` |
| Tests | ✅ 101/101 across 16 files |

See `docs/AREA-STATUS.md` for the full matrix.

## v4 — Design Language 2.0 gate

| # | Check | Command | Result |
|---|---|---|---|
| 1 | Type-check | `npx tsc --noEmit` | ✅ 0 errors |
| 2 | Tests | `npm test` | ✅ 101/101 |
| 3 | Build | `npm run build` | ✅ Compiled, 42 pages |
| 4 | Runtime pages | authenticated sweep of 29 routes | ✅ 29/29 = 200 |
| 5 | Fonts self-hosted | `GET /fonts/*.woff2` | ✅ 3/3 = 200, `font/woff2` |
| 6 | Dark mode | dashboard, passport, DNA, radar, studio | ✅ no unstyled surfaces |
| 7 | Mobile 390 px | dashboard, passport, DNA | ✅ no horizontal overflow |
| 8 | Clean room | unzip → fresh DB → `npm ci` → migrate → seed → build → start | ✅ 6/6 migrations, 54 tables, 18/18 pages |
| 9 | CSP enforced | response header on `/` | ✅ present |
| 10 | Numeric binding audit | `hasSkillCoverage`, `signals.speech`, DNA axes | ✅ all read as 0–1 ratios |

### Defects found by looking at the rendered UI (all fixed)

- **`Meter` multiplied every value by 100** while the Learning DNA API returns 0–1 ratios *and* some callers passed 0–100. Craft 71 drew a full bar. Now normalises both ranges; same fix applied to `ScoreRing` and `RadarChart`.
- **Radar labels were sliced to ten characters** — "Collaboration" became "Collaborat.", which reads as a typo. Now uses an authored abbreviation table, with the value printed on a second line and the full label in `<title>`.
- **Axis tone was hard-coded per key**, so Collaboration 60 rendered amber (a warning) when nothing was wrong. Tone now follows the value.
- **`text-brand-fg` on `ink-800` surfaces** turned near-black in dark mode because `brand-fg` inverts with the theme. Fixed across avatars, the CTA band and the auth panel.
- **45 files still used v1 utilities** (`dinort-gray`, `bg-white`); migrated to semantic tokens so dark mode is complete rather than partial.
- **Horizontal overflow at 390 px** (398 px scroll width) from the mobile tab bar and long mono IDs; constrained.
- **Stale `.next` chunks** produced `ChunkLoadError` on `/passport`; clean rebuild resolved it (not a code defect).

## v5 — "Finish all vision" gate

Every screen in the loop now carries DDL 2.0. No page renders v1 utilities.

| # | Check | Result |
|---|---|---|
| 1 | Type-check | ✅ 0 errors |
| 2 | Tests | ✅ 101/101 |
| 3 | Build | ✅ 42 pages |
| 4 | Runtime sweep | ✅ 29/29 = 200 |
| 5 | Clean room | ✅ 6/6 migrations · 54 tables · 18/18 pages |
| 6 | Mobile 390 px | ✅ no overflow on 9 surfaces |
| 7 | Screens on DDL 2.0 | ✅ 16 (home, auth ×2, dashboard, passport, DNA, radar, reel, learn, opportunities, studio, pricing, wallet, community, shell, palette) |
| 8 | ⌘K keyboard path | ✅ arrows + enter navigate |

### Surfaces rebuilt in v5

Learn · Opportunities · Pricing · Wallet · Community · Creator Studio · ⌘K palette · Media analysis.

### Defects found by looking at the rendered pages

- **Opportunities ranked on a saturated metric** — every role required one skill and the demo passport held all
  twelve, so all rows scored 100 and the order was arbitrary. Tie-break added (a role asking for more held skills
  ranks higher) and a saturation notice replaces the illusion of ranking.
- **`Meter` × 100 on 0–1 data** — Craft 71 drew a full bar. Normalised for `Meter`, `ScoreRing` and `RadarChart`.
- **Community counted `posts.length`** on a capped query — now `post.count()`.
- **Radar label slicing** produced "Collaborat."; replaced with authored abbreviations and the value on a second line.
- **Hard-coded axis tone** made Collaboration 60 look like a warning when nothing was wrong.
- **`text-brand-fg` on ink surfaces** inverted in dark mode.
- **45 files on v1 utilities** — migrated, so dark mode is complete.
- **390 px overflow** from the tab bar and long mono IDs.
- **Orphaned headline words** — display headings now `text-balance`.
