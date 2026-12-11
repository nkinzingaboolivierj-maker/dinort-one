# Documentation index

Every document states what exists, what is a proposal, and what cannot be executed in this
environment. Numbers come from `DINORT_GATE.json` (written by `node run-tests.mjs`) and
`DINORT_METRICS.json` (written by `node metrics.mjs`); `verify-docs.mjs` fails the gate when a
document disagrees with them.

## Start here

| Document | What it answers |
|---|---|
| `AUDIT.md` | what is actually in the repository, counted, and what cannot run here |
| `ACCEPTANCE.md` | the eight journeys and what is proven for each |
| `NON_NEGOTIABLES.md` | the twenty rules, each mapped to the code and the test that enforces it |
| `DEMO_GUIDE.md` | what to click in each of the three meetings, and what not to claim |
| `DIAGRAMS.md` | the ten diagrams and what each one refuses to imply |
| `IMPLEMENTATION_STATUS.md` | route-by-route and workflow-by-workflow status |
| `TEST_REPORT.md` | every check that was run, with its actual result |
| `JOURNEYS.md` | the eight journeys A–H with test, command, actual result and status |
| `FINAL_REPORT.md` | the completion report, sections A–F, ending in the release verdict |

## Platform

| Document | What it answers |
|---|---|
| `ARCHITECTURE.md` | how the pieces fit |
| `API_CONTRACT.md` | the routes, the six rules, and the test for each |
| `WORKSPACE_MULTITENANCY.md` | one foundation, five configurations; isolation layers |
| `OFFLINE_SYNC.md` | what offline means here, and what it does not |
| `AI_POLICY.md` | citations, refusals, and why AI never records a grade |
| `SECTOR_EXTENSIONS.md` | education, TVET, health, public sector on the same core |
| `SECURITY.md` | threat model and the safeguards that are code |

## Standards and competency

| Document | What it answers |
|---|---|
| `COMPETENCY_STANDARDS_ENGINE.md` | units, criteria, lifecycle, versions |
| `TAILORING_PILOT.md` | the tailoring pilot and its honest status |
| `STANDARDS_SOURCE_REGISTER.md` | which source drove which decision |
| `V7-SPEC.md` | the product specification |

## Operations

| Document | What it answers |
|---|---|
| `DATABASE_AND_RLS.md` | the schema, the tenant column, row-level security and its tests |
| `PRODUCTION_DEPLOYMENT.md` | the deployment procedure (prepared, not executed) |
| `BACKUP_AND_RECOVERY.md` | backups, the restore drill, incident response |
| `GO_LIVE_CHECKLIST.md` | the release gate, item by item |
| `OPERATIONS_RUNBOOK.md` | start, stop, health, migrations, incident steps |
| `SECURITY_REVIEW.md` | findings by severity, fixed and open |
| `DEPLOYMENT.md` | what a real deployment needs |
| `ENV-GUIDE.md` | environment variables |
| `API.md` | route inventory |
| `DESIGN-SYSTEM.md` | navy and white, typography, spacing |
| `LOCAL-AI.md` | the local-AI position |
| `ACADEMY.md`, `INNOVATION.md`, `MEDIA-INTELLIGENCE.md` | sector notes |
| `AREA-STATUS.md`, `FINISH-CHECKLIST.md` | status of each area and what remains |
