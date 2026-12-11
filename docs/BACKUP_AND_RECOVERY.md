# Backup and recovery

**Status: procedure written, drill NOT performed.** No managed database exists in this environment,
so there is nothing to back up. A backup that has never been restored is a hope, not a backup — this
document says so rather than claiming otherwise.

## 1. What will be backed up

| Asset | Method | Retention | Restore target |
|---|---|---|---|
| PostgreSQL | managed automated daily snapshot + point-in-time recovery | 7 daily, 4 weekly, 12 monthly | staging first, production only after verification |
| Object storage | bucket versioning + cross-region replica | 30 days of versions | same bucket, new prefix |
| Application | immutable deployment in the hosting provider | every deployment | instant rollback |
| Secrets | hosting secret store | versioned | rotate on restore |

## 2. Restore drill (required before launch, not yet run)

1. Provision a clean staging database.
2. Restore the most recent production snapshot.
3. Run `npx prisma migrate status` — must report no pending migrations.
4. Run `node scripts/db/tenant-isolation.mjs` against the restored database — must pass 27 checks.
5. Run `node scripts/smoke.mjs <staging-url>` with at least one seeded account.
6. Compare row counts of `User`, `Evidence`, `Credential`, `AuditLog` with the pre-restore figures.
7. Record the outcome, the duration and any data loss window in this file.

## 3. Incident response

| Step | Action |
|---|---|
| 1. Identify | alert fires (uptime, 5xx rate, readiness), or a user reports it |
| 2. Assess | availability, data integrity, confidentiality — in that order of urgency |
| 3. Stop the harm | disable the affected route or feature flag; roll back the deployment if it introduced the fault |
| 4. Restore | database restore only after step 3; never restore over a database that is still accepting writes |
| 5. Notify | the institution administrator, and the data-protection contact where personal data may be affected |
| 6. Review | logs, audit rows, the exact commit range |
| 7. Correct | fix, test, and add the regression to the gate |
| 8. Record | incident note: detection, duration, cause, data affected, actions |

## 4. What an application rollback does not fix

A schema change is not undone by redeploying an older build. This release is additive, so an
application rollback is safe. Any future migration that drops or narrows a column must ship with a
down-migration and a verified backup, and must be rehearsed on staging.
