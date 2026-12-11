# The eight journeys, and exactly what has been run

Every row names the test, the environment it ran in, the command, the result that was actually
observed, and a status chosen from **passed**, **partial**, **blocked**, **not run**. A journey is
`passed` only when it ran end to end at the layer named in the row.

Environment for every database row below: PostgreSQL 19.0 on `127.0.0.1:55432`, database
`dinort_dev`, runtime role `dinort_app_local` (no superuser, no BYPASSRLS), owner role `dinort`.
No row below was run in a browser: Playwright is not installed in this environment.

| # | Journey | Test | Command | Actual result | Status |
|---|---|---|---|---|---|
| **A** | First administrator and institution onboarding | `scripts/verify-bootstrap.mjs` | `node scripts/verify-bootstrap.mjs` | 21/21 — refuses without an address, generates a CSPRNG password, stores a bcrypt cost-12 hash, marks the address verified, makes the admin OWNER, writes an audit row, hides the institution from the runtime role, refuses a second run, cleans up after itself | **passed at the database layer**; the onboarding **screen** was never driven | 
| **B** | Learner: enrol → evidence → human decision → credential → verification → passport | `verify-workspace.mjs` §1–6, `verify-platform.mjs` §2, `tests/passport-visibility.test.ts` | `node verify-workspace.mjs` · `npx vitest run tests/passport-visibility.test.ts` | workspace 59/59, platform 31/31, passport 6/6 — verified evidence only, active credentials only, no email or wallet in a public passport | **partial** — domain and visibility rules proven, no HTTP session run |
| **C** | Assessor: submission → rubric → moderation → human decision | `verify-competency.mjs` (51 checks), `check-curriculum.mjs` (7 checks over 21 amasomo and 66 lessons), `check-blueprints.mjs` (13 checks over 243 blueprints) | `node verify-competency.mjs` · `node check-curriculum.mjs` · `node check-blueprints.mjs` | all pass; an unmeasured competency is reported as `not_measured` and never coerced to zero | **partial** — scoring rules proven, the reviewer UI was not exercised |
| **D** | Industry project → milestones → deliverables → IP terms | `verify-platform.mjs` §5 | `node verify-platform.mjs` | 31/31 | **partial** — page and domain logic tested, no authenticated run |
| **E** | Internship: placement → hours → host sign-off | `verify-pathways.mjs` §1 | `node verify-pathways.mjs` | 29/29 | **partial** — no host portal exists |
| **F** | Offline: queue → retry → conflict → sync | `verify-workspace.mjs` §9, `verify-platform.mjs` §6 | `node verify-workspace.mjs` | queue, retry, duplicate suppression and conflict handling pass | **partial** — no service worker, no device, no storage-quota behaviour |
| **G** | Institutional reporting and workforce gaps | `verify-pathways.mjs` §2–3 | `node verify-pathways.mjs` | aggregates computed, small groups suppressed | **partial** — no export, no scheduled report |
| **H** | Two institutions cannot see or change each other's data | `scripts/db/tenant-isolation.mjs` (27) · `tests/integration/tenant-rls.test.ts` (13) · `scripts/verify-bootstrap.mjs` (21) | `DATABASE_URL=… node scripts/db/tenant-isolation.mjs` · `npx vitest run tests/integration` | 61 checks pass: cross-tenant read, update, delete and insert all refused; no tenant means no rows; a pooled connection carries no context after `COMMIT`; a verifier sees active credentials and nothing else | **passed at the database layer**; not exercised over HTTP with two real sessions |

## What "partial" means here, precisely

The rules, calculations and refusals are executed by real code against a real database and are
checked. What is missing is the outermost layer: an HTTP request carrying a signed session cookie,
driven by a browser or a scripted client, through the route to the database and back. That layer is
where a missing `requireSession`, a wrong tenant resolution or a broken form would show up. Until it
is run, no journey may be called passed in full — which is why the release decision is not GO.

## The one journey added by this pass

H (isolation) had no database proof before this work: 20 tenant-owned tables had no tenant column,
and the runtime could connect as the owner. It now has three independent suites with 61 checks, all
green, including the finding that PostgreSQL applies the SELECT policy to `INSERT … RETURNING`, which
is why the bootstrap needed read policies as well as write policies.
