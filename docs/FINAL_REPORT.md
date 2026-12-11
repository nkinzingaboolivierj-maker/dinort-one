# DINORT ONE — completion report

Product: DINORT ONE, DINORT Group Ltd. Date: 23 November 2026. Release candidate `v1.0.0-rc1`.
Every claim below is tied to a command that was run and an output that was observed in this
environment. Where something was not run, it says so; nothing is inferred from a design document.

Environment: Node 20.20.2 · PostgreSQL 19.0 on `127.0.0.1:55432` · database `dinort_dev` · runtime
role `dinort_app_local` (no superuser, no BYPASSRLS, owns no tables) · owner role `dinort` ·
`next build` + `next start -p 3000` · no Docker, no managed database, no hosting account, no browser
automation available.

---

## A. What exists and was verified

| Area | State | Evidence |
|---|---|---|
| Application | builds and serves | `next build` → 59 pages, 0 errors; live server answering 200 |
| API surface | 53 route handlers | `find src/app/api -name route.ts`; 41 require a session or role |
| Database | 60 models, 13 migrations applied | `prisma migrate deploy` clean |
| Tenant isolation | RLS enabled **and forced** on 32 tables | 61 checks across three suites |
| Runtime privileges | unprivileged role, owns nothing | `rolsuper=false`, `rolbypassrls=false`, no `CREATE` |
| First administrator | generated, never defaulted | `scripts/create-admin.mjs`, 21 checks |
| Credentials + verification | separate minimal role and view | verifier sees active credentials only, no personal data |
| Files | owner-gated | 401 unauthenticated, 404 for another owner's key |
| Passport | audience-aware | 6 tests: public, employer, private, owner |
| Health | live + ready | `/api/v1/health/live`, `/ready` (2.5 s bounded DB probe, no connection detail) |
| Brand guard | no customer identity anywhere | `verify-brand.mjs`, 9 checks, part of the gate |
| Gate | 26 suites · 608 checks, identical across three consecutive runs | `DINORT_GATE.json` |

The gate: `PRODUCTION GATE PASSED — 26/26 suites · 608 checks`. A suite that cannot run reports
`BLOCKED` and the verdict degrades to `GATE PASSED WITH BLOCKERS`; nothing was blocked in this run.

## B. Route-by-route status

53 handlers, mapped by source scan and by what was actually exercised. Full table in
`docs/IMPLEMENTATION_STATUS.md`.

| Status | Routes |
|---|---|
| **Implemented and integration-tested over HTTP** | 4 — `health`, `health/live`, `health/ready`, `organizations` (401 without a session, verified on the live build) |
| **Implemented, unit-tested** | 9 — passport, files, signup, credentials, submissions, reports, placements, assessments review, learn/* |
| **Implemented, not tested** | 38 — compile and are reachable; behaviour under a real session is unverified |
| **Partial** | 2 — `opportunities/radar` (missing dependency in a hook), `admin/reconcile` (no scheduler) |
| **Mocked** | 0 |
| **Blocked** | 2 — `billing/webhooks/stripe`, `billing/webhooks/momopay` (need real provider signatures) |
| **Missing** | 0 |

That table is the honest bottleneck: **38 routes are asserted to work, not proven to work.** No route
has been driven with a signed session cookie in this environment.

## C. The eight journeys

Full detail (test, command, actual result per row) in `docs/JOURNEYS.md`.

| Journey | Status | What proves it |
|---|---|---|
| A. First administrator + institution | **passed at the database layer** | bootstrap 21 checks: CSPRNG password, bcrypt cost 12, OWNER membership, audit row, refused re-run, cleanup |
| B. Learner → evidence → decision → credential → passport | **partial** | workspace 59, platform 31, passport 6 |
| C. Assessor → rubric → human decision | **partial** | competency 51, curriculum 7, blueprints 13 |
| D. Industry project → IP | **partial** | platform 31 |
| E. Internship → sign-off | **partial** | pathways 29 (no host portal) |
| F. Offline → sync | **partial** | queue, retry, duplicate, conflict tested; no device |
| G. Institutional reporting | **partial** | aggregates + small-group suppression; no export |
| H. Two institutions isolated | **passed at the database layer** | 27 SQL + 13 Prisma + 21 bootstrap checks = 61 |

Six of eight are partial for one shared reason: the outer HTTP/session layer is unverified. That is a
single, closable gap — not eight separate ones.

## D. Security

Severity table in `docs/SECURITY_REVIEW.md`.

**Critical, fixed and tested**
1. `/api/v1/files/[...key]` served any stored object to any caller → 401/404 with owner check.
2. No database-level tenant isolation; 20 tenant-owned tables had no tenant column → RLS + FORCE on
   32 tables, 61 isolation checks.

**High, fixed**
3. `/api/v1/passport/[userId]` leaked email, wallet and unverified evidence to anonymous readers →
   visibility policy, 6 tests.
4. The runtime could connect as the schema owner → separate owner/runtime roles (`directUrl` in the
   schema; migrations as owner, application as `dinort_app`).
5. No first-administrator mechanism → bootstrap script, no default account anywhere.

**High, open**
6. **Tenant context is resolved in 2 of 53 routes.** RLS still refuses unscoped queries (0 rows), so
   this fails closed, but the wiring is incomplete.

**Medium, open or accepted**
7. `AuditLog` rows written outside a tenant are invisible to every tenant (fails quietly).
8. `User` is a global table with RLS off, by design for sign-in; every route returning user fields
   must scope by session — checked for `/user/me`, passport, files, search, skills; not proven
   exhaustively.
9. Rate limiting, MFA and the password flows exist but were not exercised end to end.

**Two findings came out of testing rather than reading the code** — recorded so they are not
rediscovered in production: PostgreSQL applies the SELECT policy to `INSERT … RETURNING`, which
Prisma always emits, so a write-only policy fails with `42501`; and `SET ROLE` for the verification
role requires a privileged harness connection.

Verified not a finding: CSP, HSTS and `X-Frame-Options: DENY` are enforced by middleware and present
on the live server (`script-src 'unsafe-inline'` is required by Next 14's inline bootstrap and is
documented in `SECURITY.md`).

## E. Infrastructure

| Item | State |
|---|---|
| Local production build + server | **done** — `next build`, `next start`, 13 live HTTP checks |
| Migrations on the local database | **done** — 13 applied |
| Migrations on **staging** | **not done** — no staging database exists |
| Production hosting, domain, TLS | **not done** — no account, no DNS |
| Object storage | **not done** — local disk stand-in |
| Backups | **not done** — nothing managed to back up |
| Restore drill | **not done** — and therefore no claim that backups work |
| GitHub push | **not done** — repository is local, branch `release/2026-11-23`, commit `55a902a`, tag `v1.0.0-rc1` |
| Monitoring | **not done** |

The deployment procedure and the restore drill are written down (`PRODUCTION_DEPLOYMENT.md`,
`BACKUP_AND_RECOVERY.md`) so that they are executable by whoever holds the credentials — but they
were not executed here, and no document claims they were.

## F. What stands between this and a GO

In order, each with a pass condition:

1. **Wire tenant context into the remaining data routes** — `withTenant()` (or an equivalent
   resolved-tenant guard) in every route that touches tenant data. Pass when a cross-tenant HTTP test
   with two real sessions returns zero rows for the wrong tenant.
2. **Browser-verified authentication and journeys A–H** — a Playwright (or scripted HTTP) run of the
   eight journeys against the deployed build. Pass when each journey row in `JOURNEYS.md` reads
   `passed`, not `partial`.
3. **Staging deployment** — migrate and smoke-test a staging database restored from a backup. Pass
   when `migrate deploy`, the 61 isolation checks and the 13 smoke checks are green on staging.
4. **Backup and restore drill** — perform and record it in `BACKUP_AND_RECOVERY.md`. Pass when the
   restored database passes the isolation suite and row counts match.
5. **Production hosting** — domain, TLS, secrets, storage, monitoring, first administrator created by
   the documented bootstrap. Pass when the production smoke test is green and no default account
   exists.

Items 1–2 are engineering work inside this repository; 3–5 need credentials for infrastructure that
this environment does not have.

## Verdict

The application is real and it runs. The database isolation is real and it is proven — 61 checks
against PostgreSQL with row-level security enforced on 32 tables under a role that cannot bypass it.
The secrets are absent from the tree, the brand is clean, the gate is green and reproducible.

It is not production-ready, and nothing here should be presented as though it were: there is no
deployment, no staging migration, no restore that has ever been performed, and 38 of 53 routes have
never been exercised with a session. A release that claimed GO today would be resting on inference,
which is exactly what this report was asked not to do.

**NO-GO — NOT READY**
---

## Addendum — work completed after the verdict (verdict unchanged)

| Change | Why | Evidence |
|---|---|---|
| `/admin` printed a hard-coded "System healthy — API ✓ · Database ✓ · Storage ✓ · AI ✓ · Video ✓ · Payments ✓" badge, and `/api/v1/admin/overview` returned every subsystem as healthy without asking any of them | a status that is written rather than measured is false the moment the database is down | one probe in `src/lib/readiness.ts`; the admin page shows what it measured, including "mock" AI, local storage and test-mode payments |
| `/admin` rendered for anonymous callers | it maps what exists and invites probing | requires a session and ADMIN/MODERATOR; `/dashboard` otherwise |
| The public catalogue and the credential verification page returned **404 to anonymous visitors** on the seeded demonstration database | tenant isolation had no tenant to match, so published courses and active credentials were invisible to the public who are supposed to read them | `20261205120000_public_catalog_and_verification`: published courses/missions and open opportunities are public; `credential_verification` is granted to the runtime role and reports REVOKED/EXPIRED instead of hiding them |
| A verification page could not say "revoked" | a credential that silently disappears is indistinguishable from one that never existed | isolation suite now asserts the revoked credential is returned as `REVOKED`, and still that no email, user id, wallet or evidence link is exposed — 28 checks |

The gate after these changes: `PRODUCTION GATE PASSED — 26/26 suites · 608 checks`.

None of this closes items 1–5 of section F. There is still no deployment, no staging migration, no
restore drill, and 38 routes remain unexercised with a session. The verdict stands.

**NO-GO — NOT READY**

