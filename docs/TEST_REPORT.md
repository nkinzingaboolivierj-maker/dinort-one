# Test report

Environment: Node 20.20.2 · PostgreSQL 19.0 (embedded, local, port 55432) · database `dinort_dev` ·
production build `next 14.2.35` · run 2026-11-23.

Statuses are `passed`, `failed`, `blocked` (could not run here) and `not run`. A skipped test is
reported as skipped, never as passed.

## 1. Build and static checks

| Check | Command | Result | Detail |
|---|---|---|---|
| Dependency install | `npm ci` | **passed** | 835 packages from the committed lockfile; Prisma client generated |
| Type checking | `npx tsc --noEmit` | **passed** | 0 errors |
| Linting | `npx next lint` | **passed with warnings** | 0 errors, 2 warnings (`no-img-element`, `exhaustive-deps`) |
| Production build | `npx next build` | **passed** | 59 pages generated, middleware 26.9 kB |
| Prisma schema validation | `npx prisma validate` | **passed** | — |

## 2. Unit and integration tests

| Suite | Command | Result | Tests |
|---|---|---|---|
| Application unit tests | `npx vitest run` | **passed** | 223 passed, 6 skipped |
| Passport visibility (new) | `npx vitest run tests/passport-visibility.test.ts` | **passed** | 6 |
| Tenant isolation through Prisma | `npx vitest run tests/integration` | **passed** | 13 |
| Tenant isolation at SQL level | `node scripts/db/tenant-isolation.mjs` | **passed** | 27 checks |
| First-administrator bootstrap | `node scripts/verify-bootstrap.mjs` | **passed** | 21 checks — no default password, bcrypt cost 12, OWNER membership, audit row, refused second run, cleans up |
| Redis queue integration | `tests/queue.integration.test.ts` | **skipped** | no Redis in this environment |
| Browser/end-to-end (Playwright) | — | **not run** | Playwright is not installed here |

## 3. Database

| Check | Result |
|---|---|
| `prisma migrate deploy` | **passed** — 13 migrations, including the two bootstrap-policy migrations |
| RLS enabled + forced | **passed** — 32 tables |
| Runtime role privileges | **passed** — no superuser, no BYPASSRLS, no CREATE |
| Two-tenant read/update/delete/insert isolation | **passed** — 40 checks across SQL and Prisma |
| Pooled connection context leak | **passed** — setting empty after commit, 0 rows on reuse |
| Credential verification surface | **passed** — active only, no personal identifiers |
| Backup / restore test | **not run** — no managed database to back up |

## 4. Live application smoke test

`node scripts/smoke.mjs http://127.0.0.1:3000` against the production build → **13 checks passed**:

- `/`, `/signin`, `/api/v1/health/live` return 200
- `/api/v1/health/ready` reports the database reachable, and leaks no connection detail
- `/api/v1/user/me` and `/api/v1/organizations` return **401** without a session
- `/api/v1/files/…` returns **401** without a session (was public before this pass)
- `/api/v1/passport/<unknown>` returns 404
- the served page carries the DINORT ONE identity and no customer identity

## 5. The offline gate

`node run-tests.mjs` → **26 suites, 608 checks** (see `DINORT_GATE.json` for the live totals). It
includes the brand guard, the SQL isolation suite and the Prisma integration suite. A suite that
cannot run reports exit code 77 and is recorded as **BLOCKED**; the gate then says
`GATE PASSED WITH BLOCKERS` rather than `PASSED`.

## 6. What is still unverified

- No browser end-to-end journey (sign-up → enrol → evidence → decision) has been run against the
  running application: it needs a Playwright install and a seeded test user.
- No authenticated cross-tenant HTTP test: the isolation proof is at the database and Prisma layer.
- No load, soak or concurrency test.
- No restore drill, because there is no managed database yet.
