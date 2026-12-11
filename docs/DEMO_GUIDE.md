# Demo guide

Everything runs from `site/` with no network: open the page, pick a tab, press the buttons. All data
is synthetic, the pages say so on screen, and the tenants are `tenant_a` … `tenant_e` with
`test_*` style fixtures. No customer, partner, employee or learner identity appears anywhere in this
repository.

## Tenant A — training organisation

`site/platform.html` → **Tenant A**.

1. *Open the cohort* — the administrator opens a cohort.
2. *Submit evidence* — a learner submits evidence against a criterion.
3. *Assess* — the assessor must type a reason; the record stores who decided and why.
4. *Publish the portfolio* — **refused**: the fixture learner is 15 and has no recorded guardian consent.
5. *View as employer* — **refused**: an employer cannot see a child's record.

What to say: the refusal is produced by the engine, not by a hidden button, and it is written to the
audit log.

## Tenant B — university, industry projects

`site/platform.html` → **Tenant B**.

1. *Apply* before anything is published → **refused**, there is no challenge yet.
2. *Post a challenge* — the employer publishes it.
3. Student applies, supervisor forms the team, project is submitted, evaluated.
4. Tick **IP / confidential**, then publish → **refused**: publication needs a release.
5. Untick, publish → the **student** publishes, not the employer and not the supervisor.

## Tenant C — university, AI-assisted teaching

`site/platform.html` → **Tenant C**.

1. Ask "how does offline first sync handle conflicts" → grounded answer, every claim carries a source
   id, and the page shows `every claim cited`.
2. Tick **airplane mode**, ask again → `OFFLINE_CONTENT_ONLY`, `AI unavailable`. Content is offline;
   the model is not.
3. *Suggest (AI)* → a suggestion labelled **not final**, with the rubric version it was assessed against.
4. Enter a score and a reason, *Record the grade* → the grade is recorded against the lecturer, and the
   page states whether the human agreed with the AI.

## Tenants D and E

Health education and public-sector workforce are supported by the same engine (`sensitivity:
CLINICAL`, aggregate-only workforce analysis with small-group suppression). They are exercised by
`verify-workspace.mjs` and `verify-pathways.mjs`; there is no separate screen for them yet.

## Pages

| Page | What it is |
|---|---|
| `site/platform.html` | three tenant journeys, interactive |
| `site/workspace.html` | tenants, permissions, audit, offline queue |
| `site/competency.html` | standards engine and tailoring pilot |
| `site/credential.html` | offline credential verification |
| `site/metrics.html` | the metrics registry (52 metrics, each with method and command) |
| `site/diagrams.html` | the ten diagrams |
