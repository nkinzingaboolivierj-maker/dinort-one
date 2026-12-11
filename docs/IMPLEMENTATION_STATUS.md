# Implementation status

Static analysis of the current tree, plus what the tests actually exercise. Counts are generated from
the filesystem; do not hand-edit them.

## Application

| Thing | Value |
|---|---|
| Pages | 48 |
| API routes | 53 (51 at audit time + `health/live` + `health/ready`) |
| Routes that touch the database | 42 |
| Routes that require a session or a role | 41 |
| Routes that resolve a tenant context | 2 (`/api/v1/organizations`, and the health routes by design) |
| Models | 60 |
| Migrations | 13 |
| Unit tests | 223 passed, 6 skipped |
| Database isolation tests | 40 (27 SQL + 13 Prisma) |
| Gate | see `DINORT_GATE.json` |

## Route-by-route status

| Status | Count | Meaning |
|---|---|---|
| Implemented and integration-tested | 4 | `health`, `health/live`, `health/ready`, `organizations` — exercised against the running build |
| Implemented, tested at unit level | 9 | passport (6 visibility tests), files (auth path), signup, credentials, submissions, reports, placements, assessments review, learn/* — covered by the unit suite but not exercised over HTTP |
| Implemented, not tested | 38 | compiled and reachable; behaviour under a session is unverified |
| Partial | 2 | `opportunities/radar` (missing dependency in a hook), `admin/reconcile` (no scheduler) |
| Mocked | 0 | no endpoint returns invented success |
| Blocked | 2 | `billing/webhooks/stripe`, `billing/webhooks/momopay` — need real provider signatures to verify |
| Missing | 0 | — |

These numbers come from `find src/app/api -name route.ts` plus a source scan for `db.`, `requireSession`
and `withTenant`. They are a map, not a certificate: **no route has been exercised over HTTP with a
real session in this environment.**

## Workflows

| Workflow | Status | Evidence |
|---|---|---|
| Learning → evidence → human decision → passport | **implemented in the domain layer, tested at unit level** | `verify-workspace.mjs`, `verify-platform.mjs` |
| AI-assisted teaching | **implemented, offline-safe** | `verify-asteacher.mjs` (32 checks) |
| Industry project | **implemented** | `verify-platform.mjs` §5 |
| Internship | **partial** — placement, hours, sign-off; no host portal | `verify-pathways.mjs` §1 |
| Offline | **partial** — queue and conflict logic tested; no service worker, no device test | `OFFLINE_SYNC.md` |
| Institutional reporting | **partial** — aggregates with small-group suppression; no export | `verify-pathways.mjs` §2–3 |
| Clinical | **partial** — sensitivity rules enforced; no OSCE model, no de-identification pipeline | `verify-workspace.mjs` §4 |
| Workforce | **partial** — inventory, gaps, no ranking | `verify-pathways.mjs` §2–3 |
| Research and IP | **implemented in the domain layer** | `verify-pathways.mjs` §4 |

## Disabled or absent

- Object storage: local disk stand-in; no bucket.
- Redis: absent, queue tests skipped.
- Email delivery: not configured.
- External AI provider: `AI_PROVIDER=mock`.
- Production hosting, domain, TLS: not configured here.

## Known limitations to disclose to any user

1. The application runs; the **deployment** does not exist yet.
2. Tenant isolation is enforced in the database and proven there; it is not yet wired into every
   route.
3. Nothing in this repository has been validated by RTB, NESA or HEC, and no institution has signed
   anything.
