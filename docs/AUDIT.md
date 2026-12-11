# Audit — what is in this repository, counted, on the day it was written

Written 2026-11-23 against the current working tree. Every number is produced by a command in this
repository; `verify-docs.mjs` fails the gate when a document disagrees with the filesystem or with
`DINORT_GATE.json`.

## 1. Filesystem

| Thing | Count | How |
|---|---|---|
| Application pages | 48 | `find src/app -name page.tsx \| wc -l` |
| API routes | 53 | `find src/app/api -name route.ts \| wc -l` |
| Prisma models | 60 | `grep -c "^model " prisma/schema.prisma` |
| Migrations | 14 | `ls prisma/migrations` |
| Roles in the Prisma enum | 7 | `enum Role` |
| Languages | 3 | `rw`, `en`, `fr` |
| Dependencies declared | 39 | `package.json` |

## 2. Curriculum

21 authored courses, 66 lessons, 243 programme blueprints (81 fields × 3 stages, all
`authored: false`), field coverage 16 / 81 (19.8%). Enforced by `check-curriculum.mjs` and
`check-blueprints.mjs`, both inside the gate.

## 3. What runs here, and what does not

**Runs here (executed, not assumed):**

- `npm ci` — 835 packages installed from the committed `package-lock.json`; Prisma client generated.
- `npx tsc --noEmit` — clean.
- `npx next lint` — 0 errors, 2 warnings.
- `npx vitest run` — 217 passed, 4 skipped (Redis-dependent queue tests).
- `npx next build` — the production build completes; 48 pages and 51 API routes are compiled.
- PostgreSQL 19 (embedded, local) with **11 migrations applied**, row-level security on 32 tables,
  and two-tenant isolation tests that pass as a non-privileged role.
- `npx vitest run tests/integration` — 13 Prisma-level isolation tests, green.

**Does not run here:**

- Production hosting: no Vercel, Railway or S3 account is connected from this environment.
- Object storage: the storage contract is tested in memory; no bucket exists.
- Redis: absent, so the queue tests skip by design (they are reported as skipped, never as passed).
- External AI providers: `AI_PROVIDER=mock`; no key is configured and none is invented.
- Email delivery: not configured.
- A custom domain, HTTPS certificate and DNS: not part of this environment.

Anything in this repository that depends on those services is described as **not deployed** or
**not configured**. It is never described as tested, deployed, integrated or certified.

## 4. The offline gate

`node run-tests.mjs` runs 26 suites and 608 checks, and exits 0 only if all of them pass. The
result is written to `DINORT_GATE.json`, which is the single source for every number quoted in a
document or a page. A suite that cannot run reports exit code 77 and is recorded as **BLOCKED**, not
as passed — the verdict then becomes `GATE PASSED WITH BLOCKERS`.

<!-- gate-table:start -->
| Suite | Checks | Covers |
|---|---|---|
| engine | 40 | digital-human engine, refusal rules |
| ui | 16 | single-person page (SVG surface) |
| humans | 28 | three personas |
| voice | 29 | real voice, mouth sync |
| character | 40 | persona constraints |
| a11y | 32 | accessibility |
| served | 8 | pages served over HTTP |
| server | 33 | server contract |
| deck | 41 | five-section deck |
| catalogue | 15 | ISCED-F 121 fields |
| curriculum | 7 | 21 courses, 66 lessons |
| blueprints | 13 | 243 blueprints |
| credential | 22 | offline credential, tamper detection |
| competency | 51 | standards, lifecycle, RPL |
| workspace | 59 | multi-tenant workspace, safeguards, offline sync |
| api | 25 | API contract, session-derived tenant |
| storage | 25 | tenant-scoped storage |
| asteacher | 32 | citations, offline honesty, human grades |
| platform | 31 | the three-meeting demo page |
| pathways | 29 | internships, workforce aggregates, research IP |
| docs | 22 | documents cannot drift or overclaim |
| brand | 9 |  |
| db | 0 |  |
| smoke | 0 |  |
| bootstrap | 0 |  |
| dbint | 1 |  |
<!-- gate-table:end -->

## 5. Corrections made in this pass

- A competency page claimed **670 checks** while the suite printed **51**: the label was wrong, not
  the suite. Every quotation now reads 51.
- `DINORT_GATE.json` was silently never written (an async import did not keep the process alive).
  Fixed; it is now the only place a total is computed.
- Earlier audits said "no PostgreSQL, no `psql`, cannot build". That was true of the environment at
  the time. In this pass the workspace had network access, so dependencies were installed and an
  embedded PostgreSQL 19 was run: the database and the build are now **real and executed**, and the
  documents were corrected rather than left flattering.

## 6. Gaps that still block a production launch

1. No hosting account, domain or TLS termination — blocked on credentials this environment does not
   have.
2. API route handlers are not yet wired to `withTenant()`; the isolation proof is at the database and
   contract level, not yet through every route.
3. Redis-dependent queue behaviour is skipped, not verified.
4. External AI providers, email and object storage are unconfigured.
5. Expert validation of the competency standard (still `DINORT_DRAFT`) and RTB/NESA/HEC recognition —
   outside the software's power to grant.

## Metrics registry

- 52 metrics declared: 38 current, 2 not measured, 12 zero.
- A value that was never measured is recorded as `not_measured` and is never rendered as zero.
