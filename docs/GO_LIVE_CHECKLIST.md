# Go-live checklist

Legend: **done** · **open** · **blocked** (needs something this environment does not have) · **n/a**.

## Application

| Item | State | Note |
|---|---|---|
| Builds successfully | **done** | `npx next build`, 59 pages |
| No blocking runtime errors | **done** | smoke test 13/13 |
| Real database connected | **done** (local) | PostgreSQL 19, 11 migrations |
| Migrations verified | **done** (local) | `migrate deploy` clean |
| Real API routes connected | **open** | 2 of 53 resolve a tenant context |
| Main workflows tested end to end | **open** | no browser run with a session |
| Authentication verified | **open** | 401 paths verified; sign-in flow not exercised |
| Role permissions verified | **open** | matrix tested in the domain layer only |
| RLS isolation verified | **done** | 40 checks, two tenants |
| File uploads/downloads verified | **open** | owner check added; no upload exercised |
| Offline synchronisation verified | **open** | logic tested, no device |
| Reporting verified | **open** | aggregates tested, no export |
| AI integration verified | **n/a** | `AI_PROVIDER=mock`, no key |
| Customer identities absent | **done** | `verify-brand.mjs` fails the gate otherwise |
| Production seed free of fake users | **done** | no demonstration tenant in `prisma/seed.ts` |

## Security and privacy

| Item | State |
|---|---|
| No critical vulnerabilities | **done** — the two critical findings were fixed and tested |
| Cross-tenant access blocked at the database | **done** |
| Secrets protected | **done** — `.env.local` git-ignored, no secret in the tree |
| Private files protected | **done** — 401/404 verified |
| Data retention and deletion documented | **open** |
| Privacy notices available | **open** |
| AI data handling verified | **n/a** — no provider configured |
| Children's data safeguards evaluated | **open** — code rules exist, no specialist review |
| Clinical data controls evaluated | **open** — same |

## Infrastructure

| Item | State |
|---|---|
| Production hosting configured | **blocked** — no account |
| Production database configured | **blocked** |
| Storage configured | **blocked** — no bucket |
| Environment variables configured | **blocked** |
| HTTPS working | **blocked** |
| Domain verified | **blocked** |
| Health checks working | **done** (locally) |
| Backups configured | **blocked** |
| Restore test completed | **blocked** |
| Monitoring working | **blocked** |
| Rollback procedure documented | **done** |
| Staging and production separated | **blocked** |

## Operational readiness

| Item | State |
|---|---|
| Administrator setup documented and executable | **done** — `scripts/create-admin.mjs`, 21 checks, no default password |
| Institution onboarding documented | **open** |
| User support process documented | **open** |
| Deployment procedure documented | **done** |
| Recovery procedure documented | **done** |
| No fake success metrics | **done** — metrics registry marks unmeasured values |
| Known limitations disclosed | **done** — `IMPLEMENTATION_STATUS.md` |
| Deployment URL verified | **blocked** |

## Decision

`CONDITIONAL GO — LIMITED RELEASE` is **not** justified yet: the core platform is not deployed and two
open items (tenant context in every route, browser-verified authentication) precede any release.

**NO-GO for production today.** See the final report for the exact evidence.
