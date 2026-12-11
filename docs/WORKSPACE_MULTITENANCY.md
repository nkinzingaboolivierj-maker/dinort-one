# Institutional workspace — one foundation, five configurations

**Status:** engine implemented and tested in-process (`site/workspace.js`, 59 checks); the API and
storage contracts that surround it are tested too (`verify-api.mjs`, `verify-storage.mjs`).
**Not implemented:** the database schema, the API layer and the Next.js screens for the
workspace. Files under `prisma/` describe a proposal; nothing has been migrated or run.

Every number below is reproducible: `node verify-workspace.mjs` (59 checks) and
`node run-tests.mjs` (26 suites, 608 checks).

## 1. What "multi-institution" means here

An institution is **data**, never a branch in the code. `createInstitution({ id, name, type, settings })`
is all the engine needs. Seven institution types are accepted — `TRAINING_ORG`, `UNIVERSITY`,
`TVET`, `HEALTH_EDUCATION`, `GOVERNMENT`, `EMPLOYER`, `NGO` — and five configurations are
provisioned for the demonstrations:

| Workspace | Type | Status | Notes |
|---|---|---|---|
| tenant_a | TRAINING_ORG | synthetic fixture | minors present; AI off |
| tenant_b | UNIVERSITY | synthetic fixture | projects, applied research |
| tenant_c | UNIVERSITY | synthetic fixture | AI on, offline-first |
| tenant_d | HEALTH_EDUCATION | synthetic fixture | clinical sensitivity |
| tenant_e | GOVERNMENT | synthetic fixture | workforce, no automated decisions |

The workspace engine does not know what a customer is. Nothing in the code names an institution:
the demo data is `site/demo-institutions.js`, which contains only `tenant_*` and `test_*` fixtures.

## 2. Isolation is enforced at four layers — and only one of them is tested here

| Layer | Where it exists | Tested? |
|---|---|---|
| Data | `records` in the engine carry `institutionId`; `read`, `update`, `advance` compare it before anything else | **yes**, in-process |
| Permission | `MATRIX` evaluated server-side; an unknown action is denied | **yes**, in-process |
| API | proposed route handlers must re-derive the tenant from the session, never from the request body | **no** — no API exists yet |
| Storage | proposed row-level scoping and per-tenant object prefixes | **no** — no storage exists yet |
| UI | the page re-renders from `list(user)` and therefore cannot show foreign rows | **yes**, jsdom |

The UI test switches from the tenant_a workspace to the tenant_e workspace after creating a cohort and
asserts the row disappears. That is evidence for the UI layer only. **Isolation at the API and
storage layers is a design requirement that has not been executed**, and must not be described as
working until a database exists and an integration test proves it.

## 3. Roles and actions

Eight roles: `PLATFORM_ADMIN`, `INSTITUTION_ADMIN`, `LECTURER`, `STUDENT`, `ASSESSOR`,
`EMPLOYER_REP`, `RESEARCHER`, `AUDITOR`. Nineteen actions. Four properties are worth stating
explicitly because they are the ones institutions ask about:

- **An auditor reads, and decides nothing.** `analytics.view` and `export.data` are granted;
  `assessment.decide` is not.
- **An institution admin cannot reconfigure the platform.** `system.configure` belongs to
  `PLATFORM_ADMIN` only.
- **An employer cannot decide competence.** `employer.view` and `project.post` are granted;
  `assessment.decide` is not, at any level.
- **A learner cannot advance their own evidence into review** (`evidence.review`), let alone
  accept it (`assessment.decide`).

## 4. Safeguards that are code, not policy text

- **T3 — a child under 16**: no `PUBLIC` portfolio, no `employer.view`, and publication requires a
  recorded `guardianConsent`. Lifting the consent flag lifts the publication block; it does not
  open employer access to a child's record.
- **T4 — clinical evidence**: `sensitivity: "CLINICAL"` is visible to the learner, the assessor and
  the institution admin. An employer is denied by the engine, not by a hidden button.
- **T5 — payment**: `assertNoPayment` refuses the keys `payment, paid, plan, subscription, price,
  invoice, tier` on create and on update. Payment sits outside every access, assessment and
  publication path.
- **T6 — audit**: every mutation and every refusal appends a row (actor, tenant, record,
  transition, timestamp). A test run of the full suite produces ~60 rows and ≥6 denials.
- **T7 — offline**: `queuePush` returns `{ duplicate: true }` for a retried `clientId`; `sync`
  reports `SYNCED | QUEUED | CONFLICT | FAILED` per item; a stale `baseVersion` becomes a
  `CONFLICT` instead of an overwrite; a failure is surfaced with its reason.

## 5. Workflows

Four flows, each transition gated by a permission:

```
COHORT    DRAFT → OPEN → RUNNING → COMPLETED
PROJECT   DRAFT → PUBLISHED → APPLIED → TEAM_FORMED → IN_PROGRESS → SUBMITTED → EVALUATED → PORTFOLIO_PUBLISHED
MATERIAL  AI_DRAFT → PENDING_APPROVAL → APPROVED → PUBLISHED
EVIDENCE  DRAFT → SUBMITTED → UNDER_REVIEW → ACCEPTED | REJECTED | MORE_EVIDENCE_REQUIRED
```

`ACCEPTED` and `REJECTED` are refused without `opts.reason`; the decision is stored on the record
with the assessor's id and the timestamp. `MATERIAL` keeps `aiGenerated: true` through approval and
publication, so an AI-originated lesson plan never loses its provenance.

## 6. Journeys exercised

Eight journeys are required by the directive. Three are exercised end to end against the engine
(learner development, AI-assisted teaching, industry project), one partially (offline), and four
only in outline (internship, reporting, clinical, workforce capability). The six scenarios that
are **not** fully exercised are listed as open in the acceptance table; they must not be reported
as delivered.

## 7. What is deliberately absent

- No database, no migration, no seed — `psql` is unavailable in this environment and the repository
  has no `node_modules`.
- No API route, therefore no API-level isolation test.
- No real institution data, no real learner, no real patient, no real employee.
- No AI feature inside the workspace: AI material is *labelled* AI and requires human approval; no
  model is called from the engine.
- No claim that any partner has agreed to anything: tenant_d and tenant_e are labelled demo configurations
  on the page itself, not only in this document.
