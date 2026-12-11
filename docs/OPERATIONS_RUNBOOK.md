# Operations runbook

## Start and stop (local)

```
cd dinort-one
npm ci
node scripts/db/local-setup.mjs                 # creates the unprivileged login role, writes .env.local
DIRECT_DATABASE_URL=postgresql://… npx prisma migrate deploy
npm run build && npm run start                  # production build on :3000
node scripts/smoke.mjs http://127.0.0.1:3000
```

## Health

| Endpoint | Meaning |
|---|---|
| `GET /api/v1/health/live` | process is up; touches nothing external |
| `GET /api/v1/health/ready` | 200 when the database answers within 2.5 s, 503 otherwise; never leaks connection detail |

Point the platform health check at `/api/v1/health/ready` and the restart policy at
`/api/v1/health/live`.

## The gate

```
node run-tests.mjs                 # 26 suites; exit 0 only if every suite passes
DATABASE_URL=… node run-tests.mjs  # includes the real-PostgreSQL isolation suite
cat DINORT_GATE.json               # the only place a total is computed
```

A suite that cannot run exits 77 and is recorded as BLOCKED; the verdict becomes
`GATE PASSED WITH BLOCKERS`.

## Common tasks

| Task | Command |
|---|---|
| Apply migrations | `DIRECT_DATABASE_URL=… npx prisma migrate deploy` |
| Check migration state | `npx prisma migrate status` |
| Isolation drill | `DATABASE_URL=… node scripts/db/tenant-isolation.mjs` |
| Integration tests | `npx vitest run tests/integration` |
| Unit tests | `npx vitest run` |
| Typecheck / lint / build | `npx tsc --noEmit` · `npx next lint` · `npx next build` |
| Rebuild demo pages and docs | `node build/docs-sync.mjs` (the gate also does this) |

## Logs and audit

Application logs go to stdout. Business audit rows are written to `AuditLog` and are visible only to
the institution they belong to (RLS). A row written without a tenant context is invisible to every
tenant — by design, but it means a broken writer fails quietly; watch for missing audit rows after
deploying a new route.

## If a tenant reports seeing another tenant's data

1. Treat it as a confidentiality incident: stop the route (`FEATURE_FLAG`), keep the logs.
2. Reproduce with `scripts/db/tenant-isolation.mjs` — if that passes, the fault is in the route, not
   the database.
3. Check whether the route resolves a tenant at all: `grep -L withTenant src/app/api/**/route.ts`.
4. Fix, add the case to the gate, then re-enable.

## Escalation

Platform owner (DINORT Group Ltd) → database owner → hosting provider. Contact details are kept in
the private operations register, not in this repository.
