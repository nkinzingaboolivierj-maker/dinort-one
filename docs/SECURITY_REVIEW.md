# Security review

Scope: the application in this repository, reviewed by reading the code and testing the running
build against a real database. No penetration test, no dependency audit against a live advisory
feed, and no legal review was performed — those are named as not run.

## Findings

| # | Finding | Severity | Status |
|---|---|---|---|
| 1 | `/api/v1/files/[...key]` served **any** stored object to **any** caller, authenticated or not | **Critical** | **Fixed** — 401 without a session; 404 for an object owned by someone else; `Cache-Control: private, max-age=0` |
| 2 | `/api/v1/passport/[userId]` returned evidence, credentials, projects and the account email to anonymous readers | **High** | **Fixed** — visibility policy in `src/lib/passport.ts`: verified evidence only, active credentials only, PUBLIC/EMPLOYERS_ONLY rules, no email/wallet/subscription, no private file links. 6 tests |
| 3 | No database-level tenant isolation: 20 tenant-owned tables had no tenant column | **Critical** | **Fixed** — RLS enabled and FORCEd on 32 tables, non-privileged runtime roles, two-tenant tests (40 checks) |
| 4 | The runtime could connect as the schema owner, which bypasses RLS | **High** | **Fixed locally** — `scripts/db/local-setup.mjs` creates a login role with no BYPASSRLS; production must do the same |
| 5 | Tenant identity is not yet resolved in 49 of 51 data routes | **High** | **Open** — RLS refuses those queries (zero rows) but the context must be wired per route. Tracked in `IMPLEMENTATION_STATUS.md` |
| 6 | Audit rows are written outside the tenant policy (nullable `organizationId`) | **Medium** | **Accepted for this release** — a failed writer loses its audit row instead of failing loudly; to be addressed with a `NOT NULL` contract phase |
| 7 | Content-Security-Policy — **checked, not a finding** | — | **Verified enforced** — `src/middleware.ts` sends `default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, plus HSTS `max-age=63072000` and `X-Frame-Options: DENY`; confirmed on the live server. `script-src` allows `'unsafe-inline'` because Next 14 injects inline bootstrap scripts (documented in `SECURITY.md`, not hidden) |
| 11 | PostgreSQL applies the SELECT policy to `INSERT … RETURNING`, and Prisma always issues `RETURNING` — a write whose new row the caller cannot read fails with `42501` | **Medium (medium risk, discovered by testing)** | **Understood and handled** — the bootstrap carries read policies alongside write policies; the behaviour is documented in `DATABASE_AND_RLS.md` so a future migration does not rediscover it in production |
| 12 | `User` is a global identity table with RLS off, because sign-in must find an account before a tenant exists | **Medium** | **By design, accepted** — its consequence is that every route returning user fields must scope by session. Checked for `/user/me`, passport, files, search and skills; `search` and `skills` return no email or name fields |
| 13 | No first-administrator mechanism existed; the alternative would have been a default account | **High** | **Fixed** — `scripts/create-admin.mjs`, 21 verification checks, no default password anywhere |
| 8 | Password hashing, MFA and session code exist but the auth flows were not exercised end to end | **Medium** | **Not verified** — no browser run |
| 9 | Rate limiting on unauthenticated endpoints | **Medium** | **Not verified** — no load test |
| 10 | Local storage directory is a development stand-in; no malware scanning | **Low (dev)** | **Accepted** — production must use private object storage with signed URLs |

## Verified controls

- Server-side authorisation: `/api/v1/user/me`, `/api/v1/organizations`, `/api/v1/files/…` all return
  401 without a session (smoke test).
- Tenant isolation at the database: 27 SQL checks + 13 Prisma checks, all passing.
- Readiness endpoint reveals only coarse status: no host, no connection string, no driver error.
- No secret is required in a `NEXT_PUBLIC_*` variable; `AI_PROVIDER=mock` needs no key.
- `.env.local` is git-ignored; the repository contains only `.env.example` with placeholders.

## Blockers to a production launch

1. Finding 5 (tenant context in every data route).
2. Backup and restore drill on the real host.
3. A browser-level authentication and authorisation test.
4. Dependency vulnerability scan with a live advisory feed.

## Not performed

Penetration testing, formal threat modelling workshop, cryptographic review of the credential
signing path, GDPR/DPIA assessment, and a review of children's-data handling with a child-protection
specialist. Each is required before a real institution onboards minors or clinical data.
