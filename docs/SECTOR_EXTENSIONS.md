# Sector extensions — same foundation, different configuration

An institution is a record with a `type` and a `settings` object. Five configurations exist for
demonstration; seven types are accepted (`TRAINING_ORG`, `UNIVERSITY`, `TVET`, `HEALTH_EDUCATION`,
`GOVERNMENT`, `EMPLOYER`, `NGO`). Nothing in the engine names a partner.

| Sector | What changes | What does not |
|---|---|---|
| School / training organisation | minors present, guardian consent, cohorts | permissions, audit, isolation |
| University | projects, applied research, AI-assisted teaching | permissions, audit, isolation |
| TVET | competency units, workshop evidence, RPL | permissions, audit, isolation |
| Health education | `sensitivity: CLINICAL`, preceptor sign-off | employer access stays closed |
| Public sector workforce | role profiles, skills inventory | no automated disciplinary or promotion decision |
| Employer | challenge posting, portfolio viewing | never a competency decision |
| NGO | cohorts, safeguarding, donor reporting | permissions, audit, isolation |

## Health education, explicitly

Synthetic or de-identified data only. No EHR/HIS connection exists and none is claimed. FHIR is
mentioned only as the shape a *real, authorised* integration would take; nothing in this repository
speaks FHIR.

## Public sector workforce, explicitly

Gap analysis may inform a human decision. It may not rank people opaquely, and it may not produce a
disciplinary or promotion outcome. `assessment.decide` is not granted to a manager in the matrix, and
a test asserts it.
