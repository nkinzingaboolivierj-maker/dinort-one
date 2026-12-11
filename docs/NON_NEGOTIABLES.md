# Twenty non-negotiable rules, and where each one is enforced

A rule with no test is a wish. Each line names the code that enforces it and the suite that proves it.

| # | Rule | Enforced in | Proven by |
|---|---|---|---|
| 1 | One foundation, five configurations — institutions are data, never branches | `site/workspace.js` `createInstitution` | `verify-workspace.mjs` §1 |
| 2 | A tenant never reads another tenant's record, at any layer | workspace, `api-contract`, `storage` | §2, `verify-api.mjs` §3, `verify-storage.mjs` §2 |
| 3 | The tenant comes from the session, never from the request body | `site/api-contract.js` A2 | `verify-api.mjs` §2 |
| 4 | An employer never decides competence | `MATRIX` — `assessment.decide` is ASSESSOR-only | `verify-workspace.mjs` §3 |
| 5 | A child under 16 has no public portfolio and no employer access without recorded consent | `can()` T3 | `verify-workspace.mjs` §4 |
| 6 | Clinical evidence is invisible to an employer | `sensitivity: CLINICAL` | `verify-workspace.mjs` §4 |
| 7 | Payment never buys access, an assessment, a decision or a publication | `assertNoPayment`, A5 | `verify-workspace.mjs` §5, `verify-api.mjs` §5 |
| 8 | Every mutation and every refusal is audited | `rec()` in workspace | `verify-workspace.mjs` §10, `verify-api.mjs` §7 |
| 9 | A decision carries a reason and the name of the person who made it | `advance()` | §6, `verify-api.mjs` §6 |
| 10 | An offline retry cannot create a second record | `queuePush` T7 | `verify-workspace.mjs` §9 |
| 11 | A stale edit becomes a conflict, never a silent overwrite | `sync()` | §9 |
| 12 | AI answers cite a source for every claim, or do not answer | `hasUncitedClaims` | `verify-asteacher.mjs` §1–2 |
| 13 | AI never records a grade, a competency or a certificate | `recordFinalGrade` | `verify-asteacher.mjs` §4–5 |
| 14 | Offline AI is never claimed; offline content is | `ask({offline:true})` | `verify-asteacher.mjs` §3, `verify-platform.mjs` §6 |
| 15 | AI-drafted material needs human approval and keeps its origin | `AI_DRAFT → … → PUBLISHED` | `verify-workspace.mjs` §7 |
| 16 | A learner cannot sign off their own internship | `signOff` P1 | `verify-pathways.mjs` §1 |
| 17 | Workforce analysis is aggregated, suppresses small groups, and ranks nobody | `inventory`, `recommend` P2/P3 | `verify-pathways.mjs` §2–3 |
| 18 | Research output is not published without a recorded release, and joint IP needs both parties | `release`, `publish` P4 | `verify-pathways.mjs` §4 |
| 19 | A DINORT standard is a draft until an external body validates it | `DINORT_DRAFT`, `requiresExpertValidation` | `verify-competency.mjs` |
| 20 | A number in a document equals a number in the repository, or the gate fails | `verify-docs.mjs` | `verify-docs.mjs` §2–6 |

## The three that cannot be delegated to software

Recognition by RTB, NESA or HEC; a decision about a person's competence; and the judgement that a
deployment is safe to use. The platform can record who did these and when. It cannot do them.
