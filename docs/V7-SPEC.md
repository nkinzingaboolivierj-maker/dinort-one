# DINORT ONE — v7 specification

**Nine capabilities, specified before they are built.** Every section states what it does, the data it
needs, the API it exposes, the rule it may not break, and whether it exists today.

Status vocabulary, used strictly:

| Mark | Means |
|---|---|
| **SHIPPED** | Code exists in this repository and is exercised by a test. |
| **DATA** | The data or taxonomy exists and is validated; the surface is not built. |
| **SPEC** | Designed here. No code. Do not demo it. |
| **PARTNER** | Cannot be built by software alone — needs an external body. |

---

## 1. The world catalogue — every recognised field of study

**SHIPPED (data).** `prisma/curriculum/world/isced.ts` + `isced.json`, validated by `check-catalogue.mjs`.

The claim is *not* "we authored every course on earth" — nobody can. The claim is: **every field the world
recognises is findable, and its authoring state is honest.**

- Source: UNESCO-UIS **ISCED-F 2013**, adopted November 2013: 11 broad · 29 narrow · **81 detailed** fields.
- Verified: 11 / 29 / 81, codes unique, every child has its parent, `.ts` and `.json` twins agree.
- Mapping: each narrow field points at one of the 12 Atlas domains, so a learner who types *"I want to be a
  radiographer"* lands on `0914 Medical diagnostic and treatment technology`, not on a search results page.
- Rwanda layer: `rwanda-rqf.ts` states the RQF's 10 levels, who may award at each, and the single rule that
  keeps the product honest — `canDinortAward(level)` returns `false`, always.
- Authoring state is computed, never handwritten: a field shows **authored** only if a real course with real
  lessons is behind it (8 today). Everything else shows *"not authored yet"* — never an empty shell with a
  beautiful title.

**What is deliberately impossible:** authoring lesson bodies for 81 detailed fields × ~10 weeks each is
810 teaching weeks of expert writing. The honest plan is a pipeline (below), not a promise.

**Authoring pipeline (SPEC):** licensed OER ingestion → AI draft → subject-expert review → citation check →
publish with `reviewedBy` and `reviewedAt`. Nothing publishes without a human name on it.

---

## 2. The personal library — a book written for one person

**SPEC.** `src/lib/personal-library.ts` does not exist yet.

The learner's analysis (field, level, weak concepts, language, device, minutes per day) picks the shelf.
Three sources, in this order, and the order is the legal one:

1. **Open access** — public-domain and CC-licensed texts, downloaded from the publisher, cached, attributed.
2. **Licensed** — partner publishers (say, a Rwandan textbook house), downloaded under their terms.
3. **Generated** — an original book *written for this learner*, from the authored curriculum, at their reading
   level, in their language, with the sources it used printed at the back.

**The refusal that makes this legal:** DINORT will not serve a copyrighted book it has no right to serve, and
will not generate a "summary" that reproduces one. A request for a pirated PDF is refused in the open, with
the reason, and the open-access alternative where one exists. If no lawful copy exists, the honest answer is
*"not available in your country"* — not a silent download.

Data: `LibraryItem { id, iscedCode, licence, sourceUrl, sha256, lang, level, pages }`,
`GeneratedBook { id, userId, fromConcepts[], lang, readingLevel, reviewedBy, sha256 }`.

---

## 3. The teacher that remembers

**SPEC.** The tutor today answers; it does not model the learner.

A mastery model per concept, per learner:

```
mastery(c) = f(correct, attempts, hintsUsed, timeSinceLastSeen, difficulty)
```

- Item-level: each quiz question carries `conceptId`, `difficulty`, `discrimination`.
- Update: a light Bayesian Knowledge Tracing (BKT) per concept — four parameters, no neural net, auditable.
- Scheduling: spaced repetition (SM-2 variant) decides what to review; the teacher opens with the weakest
  concept that is due, not with chapter one.
- The teacher may say **"you have not mastered this yet"** — it may not say "you are weak at mathematics".

**Refusal:** no mastery number is shown to a third party without the learner's consent; no mastery estimate is
ever presented as a grade.

---

## 4. Examinations — cumulative, scheduled, sampled

**SPEC.** Today: per-lesson quizzes. v7: an exam that covers everything studied up to a date.

- **Blueprint:** the exam is sampled from an item bank by ISCED field × concept × difficulty, so coverage is a
  property of the blueprint, not of luck.
- **Cumulative by construction:** every item in the bank knows which lesson taught it; an exam window samples
  across all lessons completed before the window opens.
- **Forms:** two equivalent forms per window (A/B), no item reused within 90 days per learner.
- **Integrity:** time-boxed, shuffled, server-side grading, explanations withheld until submission (already
  true for quizzes), and an audit row for every state change.
- **Resits:** allowed, capped, and the transcript shows every attempt — a better second attempt never erases
  the first.

**Refusal:** an AI never awards a pass. An exam that feeds a recognised qualification is assessed under the
awarding body's conditions (see §8).

---

## 5. The interview

**SPEC.** `/interview` exists as a route; the assessment rubric does not.

Behavioural interview against a fixed rubric, scored on what was *said and done*, not on personality:

| Dimension | Evidence | Weight (starter) |
|---|---|---|
| Structure (STAR) | situation → task → action → result present | 25% |
| Specificity | numbers, names, dates vs generalities | 20% |
| Ownership | "I did" vs "we did" vs passive | 20% |
| Trade-off reasoning | names the alternative and why it lost | 20% |
| Response to challenge | revises under questioning | 15% |

Every score carries a confidence band and the transcript span that produced it. The candidate sees the same
report the reviewer sees. **Refusal:** an interview score is advisory input to a human decision, never a
hiring decision, and never a "personality fit" score.

---

## 6. Camera, consent and presence

**SPEC + PARTNER (legal).** This is the highest-risk feature in the product and is specified accordingly.

Three tiers, chosen by the learner, never by default:

| Tier | Camera | What is computed | Kept |
|---|---|---|---|
| **Off** | not requested | nothing | nothing |
| **Coach** | on, on-device | presence, head-down time, phone-in-frame | aggregates only, client-side |
| **Proctored** | on, recorded | presence + identity check at start | exam window only, then deleted on a schedule |

Rules that are non-negotiable:

- **Opt-in, per session, revocable.** No dark pattern, no "recommended" default on.
- **Minors:** guardian consent recorded, and proctoring unavailable under 16.
- **On-device first:** presence detection runs in the browser (MediaPipe-class models); frames do not leave
  the device in Coach tier.
- **No emotion inference.** The system does not claim to know how someone feels, and does not score
  "engagement" from a face. Presence is a timing signal, not a psychological one.
- **No covert recording.** The recording indicator cannot be hidden by the app.
- **DPIA before pilot.** Rwanda's Law N° 058/2021 (protection of personal data) requires a data-protection
  impact assessment and a lawful basis; a camera pointed at a minor needs the guardian, in writing.

**Refusal:** DINORT will not ship "cheating detection" that accuses a person from a webcam frame. It reports
*"the camera saw no face for 4 minutes"* and lets a human decide.

---

## 7. Video evidence for practical work

**SPEC (extends SHIPPED media pipeline).** `video-intelligence.ts` and the media worker exist; the practical
rubric surface does not.

For trades where the work *is* physical — tailoring, catering, welding, hairdressing, agriculture:

1. Learner films the artefact and the process. Photos allowed where video is not.
2. **Provenance:** SHA-256, capture time, device, declared location; hash stored in the evidence row.
3. **AI pre-screen:** quality gate (is it visible? is it the declared object?), rubric hints, duplicate/frame
   -match check against other submissions.
4. **Human reviewer** scores against the same rubric the learner saw before filming.
5. Result becomes evidence on the Passport, with the reviewer's name.

**Refusal:** AI pre-screen never becomes the score. A generated image is not evidence; generation provenance
(C2PA-style metadata, where present) is checked and flagged.

---

## 8. The certificate and the regulator

**SPEC + PARTNER.** `rwanda-rqf.ts` is the written rule; the signing and verification surfaces are SPEC.

Two documents only, and they say different things:

| | DINORT Competence Record | DINORT Programme Completion |
|---|---|---|
| Says | this person did this work, met this rubric, this named reviewer accepted it | finished every lesson and assessment of a named programme |
| Does not say | that the holder is qualified at any RQF level | that any external body recognises it |
| Needs | a named human reviewer | completion of the programme |

**What cannot be done by software:** an RQF level. The RQF has 10 levels; **RTB** coordinates TVET 1–5,
**NESA** accredits centres and awards certificates on national examinations, **HEC** regulates higher
education. DINORT is none of these. `canDinortAward(level)` returns `false` in the codebase so that no future
feature can quietly change the answer.

**The path that is real** (`ACCREDITATION_PATH`, 6 steps): align missions to the RTB trade standard → apply to
NESA for accreditation as a centre → external verifier witnesses assessment → NESA awards → DINORT keeps the
evidence and publishes the level *with the awarding body's name on it*.

**Verifiable credential (SPEC):** a signed JSON document (Ed25519, W3C-VC-shaped) containing
`{ holder, competence[], evidenceHashes[], reviewer, awardingBody | "DINORT", issuedAt }`, served at
`/verify/[publicId]` and verifiable offline by an employer with the public key. A QR on a CV resolves to the
same page an employer reads.

---

## 9. The twin and dynamic pages

**SPEC.** Each person gets a different product, composed from their analysis — not a different skin.

Determinants: age band (child 6–11 · teen 12–17 · adult 18–59 · elder 60+), ISCED field, level, language
(rw/en/fr), device class, bandwidth, minutes per day, goals, and consent state.

- **Server-side composition:** the page is built from blocks whose order and presence come from the profile;
  the client never receives a block it should not see (a child never receives adult routes at all).
- **The twin** is the learner's own agent: it knows their mastery map, their deadlines, their evidence, and
  speaks in their language. It is *their* agent — it does not report to the employer.
- **Five twin roles, already in code:** `tutor`, `reviewer`, `career`, `employer`, `guardian`. Each has a
  different information boundary; the guardian twin sees progress, never the child's private reflections.
- **Child mode:** no streaks-as-pressure, no infinite feed, no advertising, no camera, session caps, and a
  guardian-visible summary.

**Refusal:** personalisation may not become manipulation. No variable-reward loops, no countdown pressure on a
child, no "people like you also failed" framing.

---

## 10. What else is worth adding (and why)

1. **Evidence graph** — every claim links to artefacts; the graph is the moat, not the model.
2. **Peer review with rubrics** — scale reviewers without lowering the bar; reviewer reputation is earned.
3. **Employer evidence-first job posts** — "show me a 90-second reel and one reviewed mission", not a CV.
4. **Skills wallet for informal workers** — a tailor with 12 years of work gets a portable record.
5. **Kinyarwanda ASR/TTS** — the missing layer for voice-first users; needs 10–20 h of consented speech.
6. **Low-bandwidth mode** — 2G-safe lesson payloads; the demo already runs offline.
7. **School dashboards** — a head teacher sees cohort evidence, never a child's private reflections.
8. **Anti-fraud** — evidence hashing, near-duplicate detection, reviewer conflict-of-interest checks.
9. **Data rights** — export and delete already exist; add a per-item consent ledger.
10. **Creator marketplace** — micro-courses reviewed to the same citation standard as the core.

---

## Phasing

| Phase | Ships | Blocked by |
|---|---|---|
| **P0 (now)** | catalogue data, RQF rule file, 8 authored courses, demo | — |
| **P1 (30 days)** | mastery model, cumulative exams, personal-library licence gate | DB + AI keys |
| **P2 (90 days)** | interview rubric, video practicals, twin/dynamic pages | reviewers, DPIA |
| **P3 (6–12 months)** | NESA accreditation as a centre, RQF-level certificates | **regulator, not code** |
