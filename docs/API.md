# DINORT ONE — API Reference (`/api/v1`)

All endpoints are versioned. Response envelope:

```json
{ "success": true, "data": { ... } }
{ "success": false, "error": { "message": "...", "code": "UNAUTHORIZED", "details": { ... } } }
```

Auth: NextAuth session cookie. `requireSession()` → 401; `requireRole()` → 403.

## Public
| Method | Path | Notes |
|---|---|---|
| GET | `/api/v1/health` | service + version + timestamp |
| GET | `/api/v1/courses` | published courses (10 seeded in dev) |
| GET | `/api/v1/missions` | published missions |
| GET | `/api/v1/opportunities?type=JOB` | open opportunities, sponsored included but labeled |
| GET | `/api/v1/skills` | skill graph nodes |
| GET | `/api/v1/search?q=...&type=ALL` | universal search: intent, tokens, ranked results, sponsored block |
| GET | `/api/v1/passport/[userId]` | Career Passport (respects `visibility`; PRIVATE → 403) |
| GET | `/api/v1/community/posts` | community posts |
| GET | `/api/v1/organizations` | organizations |

## Identity & account
| Method | Path | Notes |
|---|---|---|
| POST | `/api/v1/auth/signup` | Zod-validated, bcrypt, wallet + subscription auto-created |
| GET | `/api/v1/user/me` | profile, skills, plan, wallet, notifications |
| PATCH | `/api/v1/user/profile` | visibility, headline, bio, languages, interests |
| GET | `/api/v1/user/account/export` | full data export (JSON) |
| POST | `/api/v1/user/account/delete` | requires `{ confirm: "DELETE", password }`; soft-delete + anonymize |
| POST/GET | `/api/auth/[...nextauth]` | session, credentials login, OAuth callbacks |

## Learning
| Method | Path | Notes |
|---|---|---|
| POST | `/api/v1/courses` | create draft; requires `publish_course` entitlement |
| POST | `/api/v1/courses/[id]/publish` | DRAFT → PUBLISHED |
| POST | `/api/v1/courses/[id]/enroll` | idempotent enrollment, emits `course.enrolled` |

## Missions & assessment
| Method | Path | Notes |
|---|---|---|
| POST | `/api/v1/submissions` | validates type/file; runs multimodal assessment; creates evidence |
| GET | `/api/v1/submissions` | my submissions with assessments |
| POST | `/api/v1/assessments/[id]/review` | reviewer only; `id` = assessment *or* submission id; APPROVE promotes skill to VERIFIED |

Submission types: `TEXT, IMAGE, VIDEO, AUDIO, PDF, DOCUMENT, ZIP, CODE, URL`. Requires text **or** file **or** link. AI disclosure required (`NONE → MOSTLY_AI`).

## Opportunities & hiring
| Method | Path | Notes |
|---|---|---|
| POST | `/api/v1/opportunities` | org membership enforced for non-admins |
| POST | `/api/v1/opportunities/[id]/apply` | idempotent; stores match score + explanation |
| GET | `/api/v1/opportunities/[id]/apply` | my applications |

## Billing & wallet
| Method | Path | Notes |
|---|---|---|
| POST | `/api/v1/billing/checkout` | plan + currency + provider + `idempotencyKey` (required) |
| GET | `/api/v1/billing/subscription` | plan + entitlement summary |
| GET | `/api/v1/wallet` | balance, pending, transactions |

## Social & support
| Method | Path | Notes |
|---|---|---|
| GET/POST | `/api/v1/community/posts` | create post (auth) |
| GET/POST | `/api/v1/mentorship` | request by `mentorId` or `mentorEmail`; duplicate-safe |
| POST | `/api/v1/reports` | trust & safety report with reason enum |
| GET | `/api/v1/notifications` | my notifications |
| GET/POST | `/api/v1/credentials` | list / issue credential with public verification id |

## AI
| Method | Path | Notes |
|---|---|---|
| POST | `/api/v1/ai/chat` | routes to agent (director/career/learning/skill/assessment/employer/creator/video/vision/document); logs `AiTask`; real reply text |

## Media & uploads

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/uploads` | Upload constraints + remaining capacity before the client sends bytes |
| POST | `/api/v1/uploads` | Raw binary upload (`application/octet-stream`), `x-file-name` header. Returns `{ key, url, sha256, size, contentType }` |
| GET | `/api/v1/files/{encodedKey}` | Serves a stored asset with the correct MIME type (owner or admin) |
| GET | `/api/v1/submissions/{id}/media` | Job state, progress, metadata, shots, and every asset with URLs |
| POST | `/api/v1/submissions/{id}/media` | Re-run analysis (idempotent per submission) |

`Video/Audio` submissions queue a `MediaJob` automatically. With `REDIS_URL` set the response reports `driver: "bullmq"`; otherwise `driver: "inline"` and processing starts after the response.

## Semantic search (admin)

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/admin/semantic-index?q=...` | Index state by entity type, model/dimensions, optional sample query |
| POST | `/api/v1/admin/semantic-index` | Rebuild the index (`{ limitPerType }`), idempotent |
| GET | `/api/v1/admin/media-jobs` | Media queue health: counts, average duration, recent jobs, failures |
| POST | `/api/v1/admin/reconcile` | Poll providers for PENDING payments older than 15 min; settles missed webhooks |

`GET /api/v1/search?q=` now returns `retrieval` (mode, embedding model, hit counts, ranking formula) and each result carries `_signals: { semantic, keyword, boost }`.

## MFA

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/user/mfa` | `{ enabled, pending, recoveryCodesRemaining, lastUsedAt }` |
| POST | `/api/v1/user/mfa` | `{ action: "begin" }` → `{ qrDataUrl, manualKey }`<br>`{ action: "confirm", code }` → `{ recoveryCodes[] }` (shown once)<br>`{ action: "recover" }` → regenerates recovery codes (requires password)<br>`{ action: "disable", password }` |

Login accepts `mfaCode` (TOTP or a recovery code). Errors surface as `MFA_REQUIRED` / `MFA_INVALID`.

## Billing — checkout & webhooks

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/v1/billing/checkout` | `{ plan, currency?, provider?, idempotencyKey? }` → payment + intent. Replays return the same payment. |
| GET | `/api/v1/billing/subscription` | Current plan, entitlements, prices, `providers` availability flags, `mode` |
| DELETE | `/api/v1/billing/subscription` | Cancel (sets upstream `cancel_at_period_end` in live mode first) |
| POST | `/api/v1/billing/webhooks/stripe` | Stripe events, signature verified on the raw body, replay-guarded by event id |
| POST | `/api/v1/billing/webhooks/momopay` | MTN MoMo callback, HMAC (`x-signature`) verified, settles on `SUCCESSFUL` |

## Admin
| Method | Path | Notes |
|---|---|---|
| GET | `/api/v1/admin/overview` | users, skills, courses, missions, opportunities, applications, payments, system health |
| GET/POST | `/api/v1/admin/feature-flags` | rollout control |

## Error codes
`UNAUTHORIZED` 401 · `FORBIDDEN` 403 · `NOT_FOUND` 404 · `CLOSED` 409 · `ENTITLEMENT_REQUIRED` 403 · `VALIDATION` 422
