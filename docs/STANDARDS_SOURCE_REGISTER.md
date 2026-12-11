# Standards source register

Every standard in DINORT ONE points at a source. This is the register: what was read, when, under what
licence, and exactly what was imported from it.

**Rule:** metadata and attribution only. No copyrighted text is stored or republished.

| Id | Title | Issuer | Version / date | Pages | Verified | Licence | What DINORT imported |
|---|---|---|---|---|---|---|---|
| `rtb-rpl-2024` | Recognition of Prior Learning (RPL) Operational Manual | Rwanda TVET Board (RTB) | Original published version, **January 2024**; digitally signed 2024-02-05 | 25 | 2026-12-01 — HTTP 200, PDF read, `Last-Modified: 2024-02-23` | © RTB. Copying permitted for RTB staff and stakeholders for workplace use; **resale not permitted** | Eligibility rules, the five evidence qualities, the eight CEDEFOP methods, the three-person panel, appeals window, certification responsibility — **summarised, not copied** |
| `rtb-curricula-portal` | RTB TVET Curricula Portal | RTB | live portal, no version stated | — | 2026-12-01 — HTTP 200 | © RTB — curricula copyrighted | **Unit titles only** for ARCTAL1001. No unit content, no learning outcomes, no assessment criteria |
| `rtb-publications` | RTB Publications index | RTB | live index | — | 2026-12-01 — HTTP 200 | mixed, per document | Nothing yet — registered as a discovery source |
| `mineduc-rqf-order-2021` | Ministerial Order N° 003/MINEDUC/2021 determining the RQF | MINEDUC | Official Gazette n° Special, 20/10/2021 | — | **secondary citation** — quoted from the RTB manual §1.3, not fetched directly | Government publication | The fact that the RQF has 10 levels and that RPL is defined in this order. **Marked unverified until fetched directly.** |

## What this means for honesty

1. **The RQF level on the Tailoring profile is a reference, not a claim.** DINORT records `levelReference: 1`
   and `claim: "REFERENCE_ONLY"`. `canDinortAward()` returns `false`; `assess()` returns
   `qualificationStatus: "NOT_A_QUALIFICATION"`.
2. **The 37 performance criteria are DINORT's, not RTB's.** Every one carries
   `provenance: "DINORT_DRAFT"` and `requiresExpertValidation: true`. If any document ever shows them without
   that label, that document is wrong.
3. **The RPL rules are configuration, not law.** They live in `RPL_PROFILES["RW-RPL-2024"]` with `sourceId`,
   `effectiveFrom` and `verifiedAt`. When RTB publishes a new manual, a new profile id is added and the old one
   is kept — a candidate assessed under the 2024 rules is never silently re-judged under different ones.
4. **Re-verification is required before any public use.** The register records the date it was last checked.
   Anything older than the review date (`2027-01-31` on the Tailoring profile) must be re-checked with RTB.
