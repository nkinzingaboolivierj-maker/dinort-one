# DINORT ONE — Release Notes (v6)

**One Platform. Infinite Opportunities.** Learn → Build → Prove → Verify → Connect → Work → Grow.

v3 closes the four honest limitations left in v2 — transcription without a key, semantic-quality embeddings, multi-instance rate limiting, and a real CSP — and adds three capabilities that did not exist before. Every number below was measured in this build on a clean database.


## v6 — The Academy: AI as the teacher

v5 finished every surface. v6 fills the one that was hollow: **Learn** had a catalogue, and behind the catalogue
there was nothing to learn from. Placeholder lessons — "Lesson 3 — coming soon" — were being served as content.

This release replaces that with an authored curriculum, a library, and a tutor that teaches from it.

### What shipped

| Layer | Count | Evidence |
|---|---|---|
| Authored courses | **8** | `prisma/curriculum/index.ts` + `prisma/curriculum/lessons/` |
| Lessons with real bodies | **34** | each with summary, objectives, key terms, worked example, common mistakes |
| Quizzes | **34** | **93 questions**, explanations withheld until submission |
| Practice tasks | **34** | each with a rubric shown *before* submission |
| Cited resources | **70** | `href` only where the URL is certain; otherwise an unlinked citation |
| Library volumes | **7** | 19 chapters / 37 sections, original, each paired with a course |
| Placeholder lessons remaining | **0** | seed purges any course not in the authored set |

Seed line from this build:

```
Purged 4 unauthored courses and 48 placeholder lessons
Curriculum: 8 courses · 34 lessons · 34 quizzes (93 questions) · 34 tasks · 70 resources
Library: 7 books · 19 chapters · 37 sections
```

### The lesson reader

`/learn/[slug]/lessons/[lessonId]` — a reading page, not a course shell:

- eyebrow → title → `11 min read · 4 questions · 1 practice task · 3 sources` meta row
- summary with a brass rule, then **By the end you can** objectives
- the markdown body (h2–h4, tables, code, quotes), rendered by a deliberately small escape-first parser
- worked example as numbered steps ending in a stated result; common mistakes as `mistake → why → fix`
- key terms as a definition table, then sources with `free` / `purchase` badges
- the quiz, then the practice task, then a **reading companion** card linking the matching library volume
- a sticky rail: the AI tutor, the course contents with completion ticks, and the honesty note

### The tutor

`POST /api/v1/learn/tutor` — lesson-scoped or book-scoped.

- Four modes: **Explain, Hint, Quiz me, Plan**.
- The prompt receives the lesson's objectives, body excerpt and key terms, plus the last six messages of the thread.
- Non-negotiable instructions: teach from the supplied material only, say so when it does not cover the question, never invent a fact, citation or tool name, never promise a pass or a job.
- With `AI_PROVIDER=mock` the deterministic fallback is written to answer *from the lesson's own fields*, so the shipped default cannot fabricate either.
- The panel says what it is — "a study aid; tutoring never counts as evidence".

### Quizzes

Graded on the server (`src/lib/quiz-grading.ts`, 18 tests). Options are all-or-nothing; short answers match accepted
phrasings after normalising case, punctuation and diacritics. A pass records a `QuizAttempt` — and can complete the
lesson **only if** the lesson has no practice task, because a quiz proves recall while a task proves work.

### Practice tasks

Submitting requires a real answer (40 characters minimum) and stores `LessonTaskSubmission` with an optional artefact
link. That submission is what marks the lesson complete. The rubric is displayed before the learner starts, not after
they finish.

A mark-complete control exists for lessons with no task, and **refuses** (`422 TASK_REQUIRED`) for lessons that have one.

### The Library

`/library` and `/library/[slug]`, seven original volumes at a book measure, with a contents rail, an exercise list and
cited sources. Each opens the same tutor, book-scoped.

### Design work in this pass

- The catalogue now states what every course carries: `34 lessons with a quiz · 34 with a task · 70 cited sources`.
- Fixed: the library's "opens with" preview printed raw `**markdown**` — now rendered through the inline parser with the
  same escape-first rule.
- Fixed: `BookProse` emitted escaped tags as literal text (`&lt;strong&gt;`) — every inline site now uses the HTML sink
  the parser was designed for, verified by rendering all 71 documents and asserting no escaped markup appears.
- Fixed: the tutor printed `**bold**` literally; replies now render through the inline parser while user text stays literal.
- Fixed: the mobile top bar overflowed the 390 px viewport by 8 px because the avatar was always visible; it now hides
  below `sm` (the mobile nav already carries the account).
- Fixed: `/learn` rendered 8 px past the viewport for the same reason.

### Defects found while building this

1. **A markdown parser loop.** `isTableRow` matched a bare `|`, so a paragraph block followed by one could loop between
   branches. Hardened to require at least two cells; the whole curriculum now parses in under a millisecond per document.
2. **`workerThreads: true` starved the 2 GB build host.** Page-data collection timed out on `/library/*` and were
   retried until the build failed. Pinned `cpus: 1`; the build then completed with identical output.
3. **`TOTAL_LESSONS` was declared above `COURSES`** and threw `Cannot access before initialization` once courses were
   merged from a second module. Moved below the definition.
4. **A route file exported a non-route function** (`recalcEnrolment`), which Next rejects at type-check. Moved to
   `src/lib/enrolment.ts`.

### Verification

| Check | Result |
|---|---|
| `npx tsc --noEmit` | ✅ 0 errors |
| `npm test` | ✅ **119/119 across 17 files** |
| `npm run build` | ✅ Compiled · 54 static pages generated |
| Seed | ✅ 8 courses · 34 lessons · 93 questions · 70 sources · 7 books · 0 placeholders |
| Live lesson flow | ✅ quiz 200 · task 200 · completion persisted after reload |
| Tutor | ✅ answers from lesson and book scope, rendered, no fabrication |
| Mobile 390 px | ✅ no overflow on `/learn`, course, lesson, `/library`, book |

## v5 — Every surface, finished

v4 proved the design language on nine screens. v5 finishes it, and in doing so found three more places where
the interface was telling a truth it had not measured.

### Completed in this pass

| Surface | Before | After |
|---|---|---|
| **Learn** | A card grid of courses | A catalogue as rows: filter tabs with real counts, progress from actual enrolments, skill chips, and a closing note that course completion is not a credential |
| **Opportunities** | Card grid, no scoring | Ranked list where each row shows `coverage · fit` and the arithmetic, verified skills tinted jade, missing ones dashed, plus a saturation notice when the dataset cannot discriminate |
| **Pricing** | Four hard-coded cards | Six plans from the real `PLANS` entitlement table, a full comparison matrix, and a three-column "what we refuse to do" that sells the product by limiting it |
| **Wallet** | Three stat cards + list | Balance band with a brass rule, ledger with signed amounts, and an explicit statement that pending funds are held, not spendable |
| **Community** | Stacked cards | Feed with real authors and relative times, and a rail that names the exact three rows producing the Collaboration axis |
| **Creator Studio** | Bare form | Composer with searchable skill graph, a 5-skill cap that states its reason, draft-only state for free plans, and publishing rules as constraints rather than copy |
| **⌘K** | Seven non-functional strings | 16 grouped commands, arrow-key navigation, live filtering, results count, and a footer that shows the keys instead of hiding them |
| **Media analysis** | v1 layout | Fact grid of file-measured values, shot list, keyframe contact sheet, artefact links, and separate honesty notes for "transcribed locally" vs "no transcript was invented" |

### Three defects found by looking at the rendered pages

1. **Opportunities ranked on a saturated metric.** Every open role required exactly one skill, and the demo passport
   holds all twelve — so every row scored 100 and the ordering was arbitrary. The list now breaks ties by how many held
   skills a role asks for (a two-skill role is stronger evidence than a one-skill role), and when *every* option is fully
   covered it says so instead of printing a wall of 100s.
2. **`Meter` rendered 71 as 100.** It multiplied every value by 100, but the Learning DNA API returns 0–1 ratios while
   some callers passed 0–100. Craft 71 drew a full bar. Now normalises both ranges; the same fix went into `ScoreRing`
   and `RadarChart` (where a 71 axis had plotted its dot at 7,100% of the radius).
3. **Community counted page length, not posts.** "Recent posts" read `posts.length` on a query capped at 24, so a busy
   community would have understated itself silently. Now `post.count()`.

### Also fixed

- Radar labels were sliced to ten characters — "Collaboration" rendered as "Collaborat.", which reads as a typo.
  Replaced with an authored abbreviation table (`Collab`, `Consist.`), the value on a second line, full word in `<title>`.
- Axis tone was hard-coded per key, so Collaboration 60 rendered amber (a warning) when nothing was wrong. Tone follows value.
- `text-brand-fg` on fixed dark surfaces turned near-black in dark mode (`brand-fg` inverts with the theme).
- 45 files still used v1 utilities; migrated to semantic tokens so dark mode is complete rather than partial.
- Horizontal overflow at 390 px, from the mobile tab bar and long monospaced IDs.
- Headlines orphaned their last word (`scale it.`); display headings now use `text-balance`.

### Final verification

| Check | Result |
|---|---|
| `npx tsc --noEmit` | ✅ 0 errors |
| `npm test` | ✅ 101/101 |
| `npm run build` | ✅ Compiled, 42 pages |
| Authenticated page sweep | ✅ **29/29 = 200** |
| Clean room (zip → fresh DB → `npm ci` → migrate → seed → build → start) | ✅ 6/6 migrations, 54 tables, 18/18 pages, fonts 200, CSP, APIs 200 |
| Mobile 390 px | ✅ no horizontal overflow on 9 surfaces |
| Dark mode | ✅ 13 surfaces |
| External requests | ✅ 0 |

## v4 — Design Language 2.0

v3 made the product work. v4 makes it read as a product people trust.

### The problem with v1

Version 1 was a correct Tailwind app: white cards, Inter, grey text, a card grid for everything. Nothing was wrong and nothing was memorable. On a platform whose entire claim is "evidence over assertion", an interface that looks like a template undercuts the argument.

### DDL 2.0 — "Editorial Precision"

**Typography.** Three self-hosted faces, 148 KB total, zero external requests:
Fraunces (a variable serif with an optical-size axis) for display; Inter for text; JetBrains Mono for anything that is a measurement. Display sizes carry negative tracking (−0.035em at 3rem) because Fraunces looks loose at hero scale without it. The scale is fixed — `text-2xs` … `text-8xl` — and arbitrary values are not allowed.

**Colour.** Semantic tokens resolved through CSS variables, so light and dark swap without recompiling. The neutrals are **generated** (tinted 8% toward the brand navy) rather than hand-picked, which is why `canvas` is `250 251 253` and not pure white: pure white makes every hairline work too hard, and flat grey reads as unfinished.

Dark mode is a designed theme, not an inversion: canvas `#080C13`, surface `#0F151F`, text topping out at `#F0F4FA`. The class is set by an inline script **before paint**, so there is no white flash.

**Data, drawn.** A meter, a score ring, a six-axis radar, a spark strip and a stat block — all built so that `null` renders as **dashes or "no signal"**, never as a zero-width bar that could be misread as a measured zero. The radar's first version clipped the word "Collaboration"; it now reserves a 96 px label gutter and shortens only diagonal labels.

**Motion.** One easing curve across the whole product. Buttons settle 1 px and change shadow instead of scaling — scaling type looks cheap at small sizes and fights optical alignment. `prefers-reduced-motion` zeroes everything.

**The mark.** `DinortMark` is a **D** whose counter is a seven-rung ladder (the product loop). The brass rung is the fourth — Verify — the moment a claim becomes evidence. It reads as a letter at 16 px and as a system at 32 px.

### What changed, screen by screen

| Screen | Before | After |
|---|---|---|
| Home | Centred hero, four equal cards | Editorial hero with a hand-drawn accent stroke, a live passport specimen card, three **numbered** pillars (rows, not cards), a metrics strip, an honesty section and an inverted CTA |
| Sign in / Sign up | A small floating card | Two-panel split: the argument on ink, the form on canvas; MFA step styled; live password rules |
| Dashboard | Three stat cards | Masthead with real DNA headline, stage ribbon derived from evidence, stat strip, momentum meters, signal-quality ring, next actions, activity feed, match bars |
| Learning DNA | Horizontal bars | Six-axis radar + per-axis detail with evidence text, focus/strongest cards, 12-week strip |
| Opportunity Radar | Rounded score | Score ring + **both halves of the formula drawn**: `0.6·coverage + 0.4·fit = 0.84` |
| Reel Studio | A button and a list | Cut plan with per-clip reasons and mirrors of the scoring model, plus a render panel |
| Career Passport | Two cards | A document: masthead, credibility ring, stat strip, skills **grouped by how they were earned**, credentials, evidence, projects, signature axes |
| Shell | Flat sidebar | Three grouped nav sections, an active rail, a real ⌘K affordance, mobile sheet, theme toggle |

### Fixes found by looking at it

- `hasSkillCoverage` is a number (0–1) but the Radar UI treated it as a boolean, so every role claimed "coverage complete". Now drawn as a percentage next to `fit`, with the formula spelled out.
- The Radar's `speech` signal is a 0–1 ratio, not a word count; the studio said "speech 0w" for a clip with 22 words of narration.
- `text-brand-fg` on a fixed `ink-800` surface turned near-black in dark mode — `brand-fg` inverts with the theme. Fixed across avatars and the CTA band.
- 45 files still referenced v1 utilities (`dinort-gray`, `bg-white`); all migrated to semantic tokens so dark mode is complete, not partial.
- `AppShell` was made `async` and pulled `session` (→ `node:crypto`) into client bundles; it is synchronous again and the Topbar reads `/api/auth/session` itself.

### Verified

| Check | Result |
|---|---|
| `npm run build` | ✅ Compiled successfully, 42 pages |
| `npx tsc --noEmit` | ✅ 0 errors |
| `npm test` | ✅ 101/101 |
| Pages at runtime | ✅ **29/30 = 200** (`/verify` is a dynamic route with no param) |
| Dark mode | ✅ dashboard, passport, DNA, radar, studio, learn |
| Fonts | ✅ 148 KB self-hosted, no external request |
| Design contract | ✅ `docs/DESIGN-SYSTEM.md` |


## Verified build status (measured, not claimed)

| Check | Command | Result |
|---|---|---|
| Clean install | `npm install` | ✅ 835 packages, `postinstall` generates the Prisma client |
| Migrations | `npx prisma migrate deploy` | ✅ **7/7 on an empty database** → 62 tables |
| Seed | `npx tsx prisma/seed.ts` | ✅ demo **ADMIN** + TOTP secret + 5 assessed submissions + 5 evidence rows + 8 authored courses (34 lessons, 93 questions, 34 tasks, 70 sources) + 7 library books + missions + opportunities; prints `DEMO_TOTP_SECRET` |
| Type check | `npx tsc --noEmit` | ✅ 0 errors |
| Production build | `npm run build` | ✅ Compiled successfully — 54 static pages |
| Tests | `npm test` | ✅ **119/119 across 17 files** |
| Runtime | live HTTP | ✅ every page 200 · login 302 + MFA · CSP on all routes |
| Lesson loop | live browser | ✅ quiz graded server-side · task stored · completion persisted on reload |
| Placeholder lessons in DB | `SELECT count(*) FROM "Lesson"` | ✅ 34 lessons, 34 with a body, **0** placeholders |

## Limitation #1 — transcription now works with no key, and refuses to hallucinate

`src/lib/asr.ts` runs **Whisper (`Xenova/whisper-tiny.en`, ONNX) in-process**. No key, no upload to a third party, audio never leaves the machine.

**Measured:**

| Input | Result |
|---|---|
| 11 s speech (`jfk.wav`) | `"And so my fellow Americans ask not what your country can do for you ask what you can do for your country."` — **22 words, 2 timed segments**, 120 wpm |
| Full pipeline (multipart upload → worker → API) | COMPLETED in **3.1 s**; transcript, `loudness {mean −17 dBFS, peak −1.9 dBFS, verdict healthy-audio}`, `speech {words 22, wpm 120, fillers 0, long pauses 0, verdict "good pace"}` |
| **440 Hz sine tone** | `available:false` — *"steady tone — no speech-like modulation"* |

The last row is the important one. Whisper returned `"(phone ringing)"` for that tone — a confident caption for audio with no speech at all. A transcript that invents words is worse than no transcript, because an assessor may score it. So `detectSpeech()` (20 ms frames → RMS, zero-crossing rate, energy variability) gates the model **before** inference, and known non-speech captions are discarded after it. The job result and the API now carry `text`, `segments`, `words`, `loudness` and `speech` — previously only a `{provider, segments: 2}` summary was stored.

`TRANSCRIPTION_PROVIDER=openai` switches to the hosted model; `=none` restores an honest "not configured" state.

## Limitation #2 — embeddings are real semantic vectors

Default is **`Xenova/all-MiniLM-L6-v2`** (384d, ONNX, local). The previous hashed n-gram vectors matched words; this matches meaning.

| Pair | Similarity |
|---|---|
| "video editing and documentary storytelling" ↔ "film post-production and editing software" | **0.609** |
| "video editing and documentary storytelling" ↔ "accounting ledger cash flow" | 0.096 |
| "I need someone to build me a website" ↔ "web developer wanted for a site" | **0.526** |
| "color grading with scopes" ↔ "ledger reconciliation and budgets" | −0.015 |

Row 3 has no shared keywords — that is the capability that powers the Opportunity Radar. All 42 entities were re-embedded (`POST /api/v1/admin/semantic-index` → `{COURSE 10, OPPORTUNITY 5, SKILL 12, COMMUNITY 6, PROJECT 1, ORGANIZATION 1, MISSION 6, PERSON 1}`), and hybrid search now returns **3D Artist — Freelance** for *"learn blender 3d"* (semantic 0.400, keyword 0.667, total 0.560) even though the title never says "Blender".

Provider precedence: `openai` → `local` → `hashed` (only when model files are missing, and the admin panel says which is live).

## Limitation #3 — rate limiting survives multiple instances

`rateLimitAsync()` uses **atomic Redis counters** (`INCR` + `PEXPIRE`, sliding window) when `REDIS_URL` is set, and an in-process bucket otherwise. `rateLimitDriver()` reports which. Keys are `scope:identity:ip`, so one account cannot exhaust a shared NAT address.

**Measured against real Redis (:6399):**

| Endpoint | Limit | Observed |
|---|---|---|
| `POST /api/v1/billing/checkout` | 10/min | 10×422 → **429 429 429**, `{"code":"RATE_LIMITED"}` |
| `GET /api/v1/opportunities/radar` | 20/min | 20×200 → **429 429** |
| `POST /api/v1/reels` | 6/min | 6×200 → **429 429 429** |
| `POST /api/v1/uploads` | 20/min | wired |

Redis keys after the runs: `rl:checkout:…=13`, `rl:radar:…=22`, `rl:reel:…=9`.

## Limitation #4 — CSP is enforced, and honest about its one compromise

`src/middleware.ts` now emits an enforceable policy on every HTML route:

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob: https:; media-src 'self' blob: data:; font-src 'self' data:;
connect-src 'self' https: wss:; worker-src 'self' blob:; frame-ancestors 'none';
base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests
```

plus `Strict-Transport-Security` (2 y, preload), `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`. `CSP_MODE=enforce|report-only|off`.

**The nonce story, stated plainly:** a nonce-based `script-src` was attempted three ways (plain request header, `x-middleware-request-content-security-policy`, `x-middleware-override-headers`). Next 14 renders five inline bootstrap scripts without a `nonce` attribute in this app, and the nonce never reached the rendered HTML — hydration broke. Rather than ship an unverifiable claim, the policy enforces every directive that inline script *cannot* bypass (`frame-ancestors`, `object-src`, `base-uri`, `form-action`, `default-src`) and documents the `'unsafe-inline'` exception in `docs/SECURITY.md` instead of hiding it. The debug route used to chase this was deleted.

## New in v3 — creativity, not polish

### Reel Director — a showreel cut from your own verified work
`/studio/reel`, `POST /api/v1/reels`, dedicated `dinort-reel` BullMQ queue.

```text
score = 0.28·shot energy + 0.22·narration + 0.26·assessment + 0.12·audio health + 0.12·verified
```

Every pick returns a reason in words and its raw signals; the entry point inside a clip varies so consecutive cuts differ; clips outside 2–6 s are normalised; a submission with no stored file is skipped *and reported*.

**Measured:** plan of 1 analysed clip → `POST` → `QUEUED` → worker → **COMPLETED, 2.75 s, 68 388 B, 904 ms**, downloaded through the authenticated file route (200, `video/mp4`, 1920×1080, 30 fps, H.264). An earlier three-clip run produced **11.26 s / 344 KB / 4 000 ms**.

### Learning DNA — six axes that cannot be padded
`/passport/dna`, `GET /api/v1/learning-dna`.

| Axis | Source | Refuses when |
|---|---|---|
| Craft | mean assessment score | nothing assessed |
| Depth | verified/demonstrated skills + evidence | no skills |
| Consistency | **distinct ISO weeks** | < 2 activity points |
| Range | submission formats + course skills | no work, no courses |
| Momentum | last 21 days vs prior history | < 3 activities |
| Collaboration | shared projects, posts, mentoring | no shared work |

**Measured on the seeded account:** `confidence: emerging`, sample `{submissions 5, assessed 5, enrollments 1, evidence 5, skills 12}` — Craft 0.744 ("5 assessed submissions, average 74%"), Depth 1.00, Consistency 1.00 ("Active in 5 weeks of 5"), Range 1.00, Momentum 1.00, Collaboration 0.60; focus → Collaboration.

Ten pieces of work in one week still reports **"Active in 1 week of 1"** — asserted in the test suite. An empty learner gets `confidence: insufficient` and every axis `null` with *"no signal yet"*, not a flattering guess.

### Opportunity Radar — which two skills stand between you and the job
`/opportunities/radar`, `GET /api/v1/opportunities/radar`.

```text
readiness = 0.6·skill coverage + 0.4·cosine(profile, role)   // both shown
```

**Measured:** 12 skills considered → Video Editor — Remote **0.86 ready** (fit 0.65), Documentary Editor — Contract **0.85 ready**, 3D Artist — Freelance 0.75 near, Scholarship: Software Engineering 0.71 near, Colorist — Hybrid 0.71 near. Each missing skill resolves to the first PUBLISHED course (`/learn/<slug>`) and mission (`/missions/<slug>`) that closes it.

## Everything else that moved

- **Media worker now persists the full analysis** — `text`, timed `segments`, `words`, `processingMs`, `loudness`, `speech` — so the UI and the assessor read real content instead of a segment count. Summarised facts (`audioHealth`, `delivery`) are injected into the assessor prompt for VIDEO submissions.
- **Seed is idempotent and console-ready** — existing demo accounts are promoted to `ADMIN`, MFA is provisioned, TOTP secret printed once, and five assessed submissions with evidence give DNA/Radar/Reel something real to read.
- **Consistency maths fixed** — ISO-week keys (`2026-W48`), inclusive calendar span, denominator never below the number of active weeks ("5 weeks of 5", never "5 of 4").
- **SM-2 corrected** — `dueReviews` compares due date to now; an item reviewed today with a 5-day interval is not overdue.
- **Tests +23** → 101, including `detectSpeech` against a synthetic tone (the exact hallucination case), the DNA anti-padding property, rate-limit isolation, and SM-2 scheduling.
- **Docs** — new `docs/LOCAL-AI.md` and `docs/INNOVATION.md`; `SECURITY.md` and `DEPLOYMENT.md` updated with the real CSP and Redis behaviour; `.env.example` documents `MODELS_DIR`, `TRANSCRIPTION_*`, `EMBEDDING_PROVIDER`, `CSP_MODE`.

## Known limitations (v3)

- Semantic retrieval scans vectors in-process — fine at this scale, `pgvector` + ANN at ~10⁵ entities (call site isolated in `semanticSearch`).
- `whisper-tiny.en` is English-only and modest; `npm run models:fetch -- base` is documented and one env var away.
- Reels cut a single slice per clip; multi-slice storyboarding needs beat detection.
- The Collaboration axis counts shares/posts/sessions but not depth of collaboration.
- `script-src 'unsafe-inline'` remains, for the documented Next 14 reason above.
