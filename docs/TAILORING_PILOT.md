# Tailoring pilot — ARCTAL1001

The first occupation in the engine. Everything here is reproducible: `node verify-competency.mjs`.

## 1. Qualification profile

| Field | Value |
|---|---|
| Code | **ARCTAL1001** |
| Title | Tailoring — Rwanda TVET Level 1 |
| Framework | RW-RQF (10 levels) |
| Level reference | 1 — **`claim: "REFERENCE_ONLY"`** |
| Awarded by | RTB / NESA — **never DINORT** |
| Source of titles | `rtb-curricula-portal` (unit titles only) |
| Validation | `UNVERIFIED_DINORT_DRAFT` · requires expert validation |

## 2. Units — what is imported and what is authored

| Code | Unit | Type | Provenance |
|---|---|---|---|
| TAL-01 | Perform ironing and pressing | Core | Title from RTB outline · criteria DINORT draft |
| TAL-02 | Perform basic machine operations | Core | same |
| TAL-03 | Perform hand stitching | Core | same |
| TAL-04 | Perform crocheting and hand knitting | Core | same |
| TAL-05 | Make children and adult clothes | Core | same |
| TAL-06 | Make blouse fashion (libaya) | Core | same |
| TAL-07 | Industrial attachment | Core | same |
| TAL-C1 | Workplace safety and health | Complementary | same |
| TAL-C2 | Business creation and costing | Complementary | same |
| TAL-C3 | Understand the occupation and the learning process | Complementary | same |

**10 units · 19 elements · 37 performance criteria. All 37 are DINORT-authored drafts.** Not one is
attributed to RTB. Every one carries `requiresExpertValidation: true`.

## 3. Evidence design

| Example criterion | Accepts | Refuses |
|---|---|---|
| TAL-01.1 temperature per fibre | VIDEO, PHOTO | iron setting not shown; fibre not named |
| TAL-02.1 threading the machine | VIDEO | footage cut; assistance visible |
| TAL-03.1 even running stitch with measured length | PHOTO ≥2 | no scale in the photo; visible variation |
| TAL-05.5 fitting on the wearer | VIDEO, DOCUMENT | garment not worn; corrections not listed |
| TAL-07.1 attachment logbook | LOG, SUPERVISOR_REPORT | unsigned; period longer than the attachment |

The "refuses" column is part of the standard, not advice. An assessor who accepts a refused artefact is
overruled by the record.

## 4. Demonstration scenario (runs on the page)

1. **Learner** opens the standard, sees 37 criteria and what each requires.
2. **AI assist** lists all 37 gaps and states `mayDecide: false`.
3. **Learner submits** a complete evidence set → 37/37 met.
4. **Assessor** (Uwase N., role ASSESSOR, authorised on this standard) records **COMPETENT**. The record says
   `qualificationStatus: NOT_A_QUALIFICATION`, `rqfLevelClaimed: null`, and the standard version that judged it.
5. **Refused on the page:** COMPETENT with no evidence · AI recording a decision · a learner assessing
   themselves · a PRO plan changing the outcome · an admin passing internal approval off as external
   validation.
6. **RPL panel:** an eligible candidate (Rwandan, working in the field, 34, 6 years, documents) passes;
   a 16-year-old with one year is rejected with reasons.

## 5. Acceptance tests from the brief

| # | Requirement | State |
|---|---|---|
| 1 | One properly sourced qualification profile | **Done** — sources registered with dates and licences |
| 2 | Units and their source references | **Done** — 10 units, each citing a registered source |
| 3 | Performance criteria where authoritative content exists | **Partial, and labelled** — no authoritative PC text was lawfully available, so all 37 are DINORT drafts marked for expert validation |
| 4 | Evidence requirements | **Done** — accept/refuse lists on every criterion |
| 5 | Assessment workflow | **Done (engine + page)**; API/DB proposed |
| 6 | Assessor authorisation workflow | **Done (engine)**; admin UI proposed |
| 7 | RPL profile configuration | **Done** — versioned, sourced, dated |
| 8 | Learner competency progress view | **Done (page)** |
| 9 | Administrative standards management | **Partial** — lifecycle + versioning in engine; UI proposed |
| 10 | Integration with Evidence and Passport | **Proposed** — mapping documented, not wired to the database |
| 11 | DINORT record vs external qualification | **Done and enforced in code** |
| 12 | Automated tests for permissions, versioning, decisions, evidence, provenance | **Done** — 51 checks |

## 6. What a reviewer would still have to do before this is real

1. RTB validates or replaces the 37 criteria, and confirms that ARCTAL1001 is the current code.
2. Three assessors are recruited to the RTB panel standard (2 industry + 1 academia, A2/level 5, 5 years).
3. The evidence set is trialled with five real garments, filmed by five real learners.
4. A DPIA and an evidence-retention schedule are written.
5. Only then does the standard move from `UNVERIFIED_DINORT_DRAFT` to `EXTERNAL_VALIDATION`.
