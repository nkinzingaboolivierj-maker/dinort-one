# Acceptance — eight journeys, and what is actually proven

A journey is **Done** only when the code that carries it exists, a test exercises it, and the test
is in the gate. "Outline" means the rule is written and nothing executes it. This table is the
honest version; a deck that disagrees with it is wrong.

| # | Journey | State | Evidence | Missing |
|---|---|---|---|---|
| 1 | Learner: cohort → training → evidence → human-reviewed competency → pathway | **Done in-process** | `verify-workspace.mjs` §6, `verify-platform.mjs` §3 | no database, no UI beyond the demo page |
| 2 | AI-assisted teaching (lecturer workspace, student assistant, lecturer final grade) | **Done in-process** | `verify-asteacher.mjs`, `verify-platform.mjs` §6 | retrieval, not a model; no Next.js screen |
| 3 | Industry project: challenge → team → submission → evaluation → portfolio | **Done in-process** | `verify-workspace.mjs` §8, `verify-platform.mjs` §5 | no IP agreement workflow, only a flag |
| 4 | Internship / placement | **Partial** | `verify-pathways.mjs` §1: hours logged by learner and supervisor, host-only sign-off, required hours enforced | no host portal, no placement matching, no UI |
| 5 | Offline working and synchronisation | **Partial** | `verify-workspace.mjs` §9, `verify-platform.mjs` §6: queue, retry, duplicate, conflict, failure | no service worker, no real device, no storage quota in a browser |
| 6 | Institutional reporting and audit export | **Partial** | audit rows tested; `export.data` permission tested; workforce aggregates tested with small-group suppression (`verify-pathways.mjs` §2–3) | no export file, no chart, no scheduled report |
| 7 | Clinical sign-off (OSCE, logbook, preceptor) | **Partial** | `sensitivity: CLINICAL` tested end to end in the engine; employer access closed by test | no station model, no remediation path, no de-identification pipeline, no FHIR work |
| 8 | Workforce capability (job families, role profiles, gap analysis) | **Partial** | `verify-pathways.mjs` §2–3: per-tenant skill inventory, k=5 suppression, gap percentages, no ranking of individuals | no job-family model, no role-profile library, no promotion workflow — and none should exist |

## What is never claimed

- That any institution has signed, deployed or accepted anything.
- That the platform is production ready: the application cannot be built here.
- That AI decides a grade, a competency or a certificate.
- That any DINORT standard is RTB-approved. It is not: the pilot is `DINORT_DRAFT`,
  `requiresExpertValidation: true`, `qualificationStatus: NOT_A_QUALIFICATION`.


## Database-level evidence (added in the production pass)

| Claim | Evidence |
|---|---|
| PostgreSQL is real and migrated | 11 migrations applied; `prisma migrate status` clean |
| Row-level security is on and forced | 32 tables; `pg_class.relforcerowsecurity` true |
| The runtime role cannot bypass it | `rolsuper=false`, `rolbypassrls=false`, no `CREATE` on `public` |
| Two tenants cannot see each other | 27 SQL checks + 13 Prisma checks |
| No context means no rows | verified at SQL level and through Prisma |
| Pooled connections do not leak context | setting empty after `COMMIT`; 0 rows on reuse |
| A verifier sees only active credentials | view `credential_verification`; no access to `User` |
| The build runs and serves | `next build` + 13 live smoke checks |
