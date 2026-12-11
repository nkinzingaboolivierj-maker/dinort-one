# Production deployment

**Status: prepared, not executed.** No hosting account, domain, TLS certificate or object-storage
bucket is reachable from the environment where this release was assembled. Everything below is the
procedure; nothing below has been performed, and the release is therefore not deployed.

## 1. Target architecture

| Component | Choice | Why |
|---|---|---|
| Application | Vercel (Next.js 14 App Router) | matches the framework, gives preview deployments per pull request |
| Database | Managed PostgreSQL 16+ (Railway or equivalent) with connection pooling | RLS requires a real server; pooling must be transaction mode |
| Object storage | Private S3-compatible bucket | files must not live on the application disk |
| Queue | Optional Redis | without it the media worker runs inline |
| Domain | `app.dinort.one` (or the approved subdomain) | must exist before DNS changes |

## 2. Environments

| Environment | Database | Secrets | Purpose |
|---|---|---|---|
| Local | PostgreSQL on `localhost:55432` | `.env.local` (git-ignored) | development and the tests in `TEST_REPORT.md` |
| Preview | separate database, separate credentials | hosting-provided | per-branch review; **never** the production database |
| Production | its own database | hosting-provided, rotated | real institutions |

## 3. Environment variables

Required: `DATABASE_URL` (runtime role, no BYPASSRLS), `DIRECT_DATABASE_URL` (migrations only),
`NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL`.
Optional and explicitly degradable: `REDIS_URL`, `S3_*`, `AI_PROVIDER` + provider key, email.
Never: a secret in a `NEXT_PUBLIC_*` variable.

## 4. Procedure

1. Create the production database; record the version and the region.
2. Create two roles: `dinort_owner` (migrations) and `dinort_app` (runtime, NOSUPERUSER NOBYPASSRLS).
   `scripts/db/local-setup.mjs` is the local analogue; the SQL is in
   `prisma/migrations/20261201233000_tenant_isolation_rls`.
3. `DATABASE_URL=<runtime> DIRECT_DATABASE_URL=<owner> npx prisma migrate deploy` — Prisma uses
   `directUrl` for migrations, which is why the schema declares it. The runtime role must never own
   the tables.
4. Create the first administrator with
   `DATABASE_URL=<runtime> node scripts/create-admin.mjs --email … --name … --org … --slug …`.
   The password is generated and printed once; there is no default account. Verify with
   `node scripts/verify-bootstrap.mjs` if a rehearsal database is available.
5. Create a **staging** database the same way and restore a production backup into it before every
   release with a schema change.
6. Deploy the commit to Vercel with the staging database attached; run `scripts/smoke.mjs https://…`.
7. Run the isolation suite against staging: `DATABASE_URL=… node scripts/db/tenant-isolation.mjs`.
8. Only then promote the same build to production and re-run the smoke test.
9. Configure the domain, verify HTTPS and canonical redirects.
10. Enable database backups, then perform and record a restore drill.

## 5. What must be true before step 5

- Finding 5 of `SECURITY_REVIEW.md` closed (tenant context in every data route).
- A seeded administrator created through the documented bootstrap, not a default password.
- `docs/BACKUP_AND_RECOVERY.md` restore drill performed on staging.

## 6. Rollback

Application: redeploy the previous build (Vercel keeps immutable deployments).
Database: migrations in this release are additive only, so an application rollback is safe without a
database rollback. If a destructive migration is ever added, it must ship with a tested down-migration
and a verified backup first.
