# Competency Standards Engine

**Status: engine implemented and tested offline (51 checks). Database models and API routes are proposed,
not migrated — see §7.**

The engine is data-driven: an occupation arrives as a standard object. Adding welding, catering or
electrical installation must not require editing engine code.

---

## 1. Why it exists

Without a standard, "verified" means "a reviewer liked it". With one, a claim becomes checkable: this
criterion, this evidence, this assessor, this date, this version of the criteria.

## 2. The five rules the code enforces

| Rule | Where | What it prevents |
|---|---|---|
| **R1** A decision needs a named, authorised, human assessor | `assess()` | AI quietly becoming the examiner |
| **R2** A learner cannot assess their own work | `assess()` | self-certification by submission |
| **R3** Payment never participates in a decision | `assertNoPayment()` | buying a pass, the way a bribe would be spent |
| **R4** A DINORT standard may reference an RQF level, never claim one | `rqfLevelClaim = null`, `qualificationStatus: "NOT_A_QUALIFICATION"` | impersonating a national authority |
| **R5** A version used in an assessment is frozen | `frozen`, `editStandard()` | rewriting the rules after judging someone |

## 3. Data model (implemented shape)

```
Standard { id, occupation, frameworkId, qualification{code,title,levelReference,claim},
           version, status, validationStatus, requiresExpertValidation,
           assessors[], sources[], units[], reviewDate, frozen, usedInAssessment }
Unit     { code, title, provenance, importedDetail, sourceId, sourceStatus, purpose,
           elements[], evidenceRequirements, note }
Element  { title, performanceCriteria[] }
Criterion{ id, statement, provenance, requiresExpertValidation,
           requires{types[],minItems,maxAgeDays,requiresSupervisor,forbidsEdited},
           insufficient[] }                    // what would NOT be acceptable
```

Every criterion carries two lists: what counts as evidence, and what would be refused. The second is the
one that makes an assessment defensible.

## 4. Lifecycle

```
DRAFT → INTERNAL_REVIEW → TECHNICAL_REVIEW → EXTERNAL_VALIDATION → APPROVED_FOR_DINORT_USE → PUBLISHED
                                                                                    ↘ SUPERSEDED → RETIRED
```

Two guards worth naming:
- **Internal approval cannot satisfy external validation.** `transition(..., "EXTERNAL_VALIDATION", {actorRole:"ADMIN"})`
  throws unless an `externalBody` is named.
- **Published standards cannot be edited.** `cloneVersion()` creates v+1 as DRAFT and marks the old version
  SUPERSEDED. The old record stays intact and readable.

## 5. Evidence quality

Based on the five qualities the RTB manual requires of evidence — relevant, **valid, authentic, current,
sufficient**:

| Quality | How the engine checks it |
|---|---|
| Relevance | the artefact type must be in the criterion's `types` |
| Validity | the artefact must be of the declared object (checked by the human, flagged by AI) |
| Authenticity | `sha256` of at least 32 chars is mandatory; no hash, no evidence |
| Currency | `capturedAt` compared against `maxAgeDays` |
| Sufficiency | `minItems` acceptable items, not raw submissions |

Supervised criteria (`requiresSupervisor: true`) are refused without an attestation: the candidate's own word
is never sufficient for workplace competence.

## 6. Decisions

`COMPETENT · NOT_YET_COMPETENT · MORE_EVIDENCE_REQUIRED · ASSESSMENT_PENDING · REASSESSMENT_REQUIRED · REFERRED_FOR_REVIEW`

`COMPETENT` throws if **any** criterion is unmet. A partial submission returns every unmet criterion, which is
the thing a learner actually needs. Every decision writes an audit row: standard id, version, learner,
assessor, outcome, unmet count, AI assistance if any.

## 7. Proposed database and API (NOT migrated)

This environment has no PostgreSQL and no `node_modules`, so nothing below was run.

`prisma/schema-proposal/competency.prisma` proposes: `CompetencyFramework`, `Qualification`,
`Occupation`, `CompetencyStandard` (with `version`, `status`, `frozen`), `CompetencyUnit`,
`CompetencyElement`, `PerformanceCriterion`, `EvidenceRequirement`, `AssessorAuthorisation`,
`AssessmentDecision`, `AssessmentCriterionResult`, `RplProfile`, `StandardRevision`.

**Design rules applied to the proposal:** no duplicate of the existing `Skill` / `Evidence` / `Credential`
models — evidence rows are referenced by id; the existing `Evidence.provenance` JSON is reused for hashes and
capture times; `Assessment` gains a nullable `standardVersion` so a decision can always be traced to the
criteria it used.

## 8. Integration points (as required)

| Module | Integration |
|---|---|
| Academy | course → unit mapping via `unit.code`; a lesson's task references a criterion id |
| Teacher | class progress computed from criterion states, not lesson counts |
| Evidence | existing `Evidence` rows supply `type`, `sha256`, `capturedAt` |
| AI | `assist()` returns gaps only; `mayDecide: false` |
| Passport | a verified criterion set becomes one competence record |
| Certificate | one credential per competence (`site/credential.js`), reviewer named |
| Roles | `ASSESSOR` / `VERIFIER` may decide; `ADMIN` configures and never decides |
| Money | `assertNoPayment()` runs before any decision is computed |

## 9. Test results

`node verify-competency.mjs` → **51 checks, all passing** — structure and provenance (9), lifecycle (7),
evidence quality (7), decision guards (8), a complete decision (2), AI assistance (1), RPL (6), and the demo
page itself under jsdom (8).
