# DINORT ONE — Architecture

## Principles
Modular monolith first (clear domain boundaries, background workers), splittable later. No fragmented microservices on day one. Every object: id, owner, createdAt, updatedAt, status, visibility, permissions, source, version.

## Domains
Identity · Profiles · Goals · Skills · Learning · Missions · Assessments · Evidence · Credentials · Career · Opportunities · Hiring · Organizations · Community · Collaboration · Payments · AI · Search · Trust & Safety · Admin · Analytics

## Core loop
Learn → Build → Prove → Verify → Connect → Work → Grow. One ecosystem, one design language, one AI brain, one Career Passport.

## AI
DINORT Director routes to specialized agents with explicit tool permissions. Context is minimal per agent (privacy + token efficiency). Memory layers: session, project, learning, career, preferences, org — user-inspectable/removable/exportable. Every assessment preserves agent, model/version, prompt/rubric versions, assets, output, confidence, timestamps, human override, final decision, cost.

## Video Intelligence
Upload → validate → store → queue → process (metadata, proxy, audio, transcription, scenes/shots, keyframes) → task-specific analysis (intelligent sampling, not every frame to an expensive model) → rubric evaluation with timestamped evidence → human review when required.

## Search
Intent Engine → Keyword + Semantic + Graph retrieval → Ranking → Personalization → Explanation AI. Sponsored always labeled.

## Payments
Provider abstraction, currency-aware, integer minor units, idempotency keys, webhook verification, reconciliation. Plans map to entitlements/limits/usage — never hard-code plan names in feature logic.

## Events
`user.created`, `course.completed`, `mission.submitted`, `assessment.completed`, `skill.verified`, `application.submitted`, `candidate.hired`, `payment.completed`, etc. keep domains decoupled.

## Security & Governance
Data classes (Public/Internal/Private/Sensitive/Restricted), retention/deletion/export policies, audit logs for sensitive + admin actions, rate limiting, file validation, sandboxed code execution, human review for high-impact decisions.

## Media pipeline (v2, implemented)

`api/v1/uploads` → `MediaAsset` → submission `VIDEO|AUDIO` → `MediaJob` → BullMQ (`REDIS_URL`) or inline → `video-intelligence.ts` (probe, adaptive scene detection, shots, keyframes, thumbnails, proxy, 16 kHz WAV, optional transcript) → `MediaAsset[]` → `MediaAnalysis` UI and AI evidence context.

Storage is abstracted (`storage.ts`): local disk by default, S3-compatible when configured. The driver is reported at runtime, never assumed.

## Semantic layer (v2, implemented)

`embeddings.ts` (local hashed n-gram vectors or OpenAI) → `Embedding` table keyed by `(entityType, entityId, model)` → `semantic-index.ts` builds and queries the index → the public search route merges vector hits with keyword hits through `hybridScore` (semantic 55% / keyword 45% / verified boost ≤0.10) and attaches `_signals` so ranking is explainable. Sponsored status never raises a score.

## Payments (v2, implemented)

Checkout writes a `Payment` with an integer minor-unit amount and a unique idempotency key, then asks the provider for an intent. **Only** a verified webhook (`constructEvent` for Stripe, timing-safe HMAC for MoMo) or a reconciliation poll may call `settlePayment()`, which is the single place a `Subscription` is activated. Provider event ids are recorded in `AuditLog` for replay protection.

## MFA (v2, implemented)

TOTP secrets are AES-256-GCM encrypted with `MFA_ENCRYPTION_KEY`; recovery codes are bcrypt hashes, single-use. `auth.ts` throws `MFA_REQUIRED`/`MFA_INVALID` from `authorize`, and the sign-in page turns those into a code step. Enrolment lives at `/settings/security`.
