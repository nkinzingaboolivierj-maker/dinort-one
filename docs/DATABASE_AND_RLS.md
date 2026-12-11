# Database and row-level security

PostgreSQL 19 (embedded, local) · 15 migrations · RLS on 32 tables · verified with two tenants.

## 1. What was added to the schema

The repository had 60 Prisma models and 8 migrations. Tenant ownership existed only on
`Organization`, `Course`, `Mission`, `Opportunity` and `OrganizationMember`. Twenty tables that hold
learner, assessment, credential, project, placement, research and audit data had **no tenant column
at all**, so no database-level isolation was possible.

Migration `20261201233000_tenant_isolation_rls`:

- adds a nullable `organizationId` to 20 tables, with an index on each (expand phase — existing rows
  stay valid, nothing is dropped or rewritten);
- backfills from `OrganizationMember` where a membership exists;
- creates `app_current_tenant()` / `app_current_user()` reading `current_setting('app.…', true)`;
- creates the runtime roles `dinort_app` and `dinort_verifier` (NOLOGIN, NOSUPERUSER, NOBYPASSRLS);
- enables **and forces** RLS, then creates `USING` + `WITH CHECK` policies for SELECT, INSERT, UPDATE
  and DELETE;
- adds policies to child tables that have no tenant column (`Module`, `Lesson`, `LessonResource`,
  `ProjectTask`, `ProjectMilestone`, `ProjectMember`, `OpportunitySkill`) through an `EXISTS` check
  on their parent;
- exposes `credential_verification`, a view of active credentials with no personal identifiers.

Migration `…_verifier_minimum_privilege` revokes every table grant from `dinort_verifier` and grants
only that view; the runtime role loses `CREATE` on the schema.

Migration `…_membership_self_read` lets a signed-in user read **their own** membership rows before a
tenant has been chosen — otherwise a user could never discover which institution they belong to.

## 2. How the tenant reaches the database

```
session (signed cookie) → userId
  → OrganizationMember WHERE userId = app_current_user()      -- what institutions may I enter?
  → resolveTenant(userId, requested)                          -- requested only selects, never grants
  → BEGIN; set_config('app.tenant_id', …, true); …queries…; COMMIT
```

`set_config(..., true)` is `SET LOCAL`: the value dies with the transaction. A connection that
returns to the pool has no tenant, and therefore sees nothing.

Code: `src/lib/tenant.ts` (`membershipsFor`, `resolveTenant`, `withTenant`, `assertNoTenantInPayload`).

## 3. What the tests prove

`scripts/db/tenant-isolation.mjs` — 27 checks, run as `dinort_app`:

| Check | Result |
|---|---|
| role is not superuser, cannot bypass RLS, cannot create objects | pass |
| RLS + FORCE on 32 tables | pass |
| A reads its own evidence, not B's | pass |
| direct lookup of B's primary key by A | 0 rows |
| no tenant context at all | 0 rows |
| A cannot update or delete B's row | 0 rows affected |
| A cannot insert a row tagged as B, cannot move its own row into B | SQLSTATE 42501 |
| join through the global `User` table | only the tenant's own row |
| pooled connection reused after commit | 0 rows (no context leak) |
| verifier sees active credential, not revoked; cannot read `User` | pass |
| audit row cannot be written into another tenant's log | pass |

`tests/integration/tenant-rls.test.ts` — 13 checks through Prisma as the unprivileged role, including
`updateMany` returning `count: 0`, a create labelled as the other tenant rejected, and the
`findUnique` cross-tenant lookup returning `null`.

## 3a. The first administrator

The tenant policy on `Organization` allows an insert only when the new id equals the current tenant —
and the first institution has no tenant yet. Two small migrations add an explicit, narrow escape
hatch instead of weakening that policy:

- `bootstrap_insert` on `Organization`, `OrganizationMember` and `AuditLog`: permitted only while
  `app.bootstrap = 'on'`;
- `bootstrap_select` on the same three tables, for a reason found by running it: **PostgreSQL applies
  the SELECT policy to the rows returned by `INSERT … RETURNING`, and Prisma always uses
  `RETURNING`**, so a write-only policy fails with `42501` even when the check passes.

The flag is set with `set_config(…, true)` inside one transaction, so it dies at `COMMIT` and grants
nothing to a running application. `scripts/create-admin.mjs` uses it once; `scripts/verify-bootstrap.mjs`
proves the whole path, then deletes what it created.

Migrations run as the owner (`DIRECT_DATABASE_URL`, declared as `directUrl` in the schema); the
application runs as `dinort_app`, which owns nothing. That separation is what gives the policies
meaning.

## 3b. Public surfaces (found by running the demonstration database)

Seeding a demo database and browsing it anonymously returned **404 on every public content page**.
The policies were correct and the product was unusable: a marketplace nobody can browse and a
credential nobody can check are not secure, they are broken. Isolation and invisibility are not the
same requirement.

`20261205120000_public_catalog_and_verification` adds:

- **catalogue reads** — a published `Course`, a published `Mission` and an `OPEN` `Opportunity` are
  readable by anyone. Unpublished rows stay inside their institution, and every write remains
  tenant-bound;
- **the verification view** — granted to the runtime role, extended with the holder's *display name*
  and now reporting `REVOKED` and `EXPIRED` instead of hiding them. A credential page that answers
  "not found" for a revoked credential is worse than useless. The view still carries no email, no
  user id, no wallet address and no evidence link, and the isolation suite asserts exactly that.

## 4. Migration safety

Expand-only, additive, idempotent (`ADD COLUMN IF NOT EXISTS`, `DROP POLICY IF EXISTS`). No column is
dropped, renamed or made `NOT NULL` in this release. Rolling forward is safe; rolling back means
dropping the new columns and policies, which loses no existing data.

Still to do before production:

1. `migrate deploy` against a **staging** database restored from a production backup.
2. Make `organizationId` `NOT NULL` on the tables where every writer now sets it (contract phase),
   after a period of dual-write.
3. Verify `pg_dump`/`restore` on the real host — **not executed here** (see `BACKUP_AND_RECOVERY.md`).

## 5. Known gaps

- 51 route handlers: **2** use the tenant layer (`/api/v1/organizations`, and the new health routes
  use none by design). The remaining data routes call Prisma directly and are protected only by the
  RLS policies, not yet by a resolved tenant context. RLS still refuses them — an unset tenant
  returns zero rows — but the correct context must be wired per route.
- `AuditLog.organizationId` is nullable: a row written outside a tenant context is invisible to every
  tenant. That is safe, but it means a broken writer loses its audit trail rather than failing loudly.
