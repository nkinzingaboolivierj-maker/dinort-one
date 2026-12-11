# DINORT ONE — Academy (v6)

What this document covers: the teaching layer — courses, lessons, the library, quizzes, practice tasks and the AI tutor — and exactly what is verified in this build.

The rule the whole area is built on: **a lesson is not a heading.** A lesson ships when it has a body you could learn from, a worked example, the mistakes people actually make, cited sources, a scored quiz and a practice task with a rubric. Anything less is a gap and is labelled as one.

---

## What exists

| Layer | Count | Where |
|---|---|---|
| Courses | **8** | `prisma/curriculum/index.ts` + `prisma/curriculum/lessons/` |
| Lessons with full bodies | **34** | same |
| Quizzes | **34** (one per lesson) | seeded into `Quiz` |
| Quiz questions | **93** | `QuizQuestion`, answer keys server-side |
| Practice tasks with rubrics | **34** | `LessonTask` |
| Cited resources | **70** | `LessonResource`, `href` only when the URL is certain |
| Library volumes | **7** (19 chapters · 37 sections) | `prisma/curriculum/books.ts` |

Seed output on the reference database:

```
Curriculum: 8 courses · 34 lessons · 34 quizzes (93 questions) · 34 tasks · 70 resources
Library: 7 books · 19 chapters · 37 sections
```

### Courses

| Course | Lessons | Skill |
|---|---|---|
| Video Editing Fundamentals | 7 | Video Editing |
| Python for Beginners | 7 | Python |
| UI Design Principles | 6 | UI Design |
| Colour Grading | 3 | Colour Grading |
| Cinematography Basics | 3 | Cinematography |
| Storytelling for Documentary | 3 | Documentary |
| Customer Support Excellence | 3 | Customer Support |
| Getting Paid for Creative Work | 2 | Business |

Each lesson carries: summary, objectives, key terms, a markdown body with a worked example, common mistakes, a quiz whose explanations are withheld until submission, a rubric-scored practice task, and cited sources.

### Library

Seven original volumes, each tied to a course as its reading companion:

`the-editors-notebook` · `light-and-the-frame` · `python-that-survives` · `spacing-hierarchy-and-depth` · `reading-scopes` · `the-first-fifty-million` · `the-art-of-not-writing-junk`

They are written for this platform so they can be read offline and quoted, and their sources are cited. `/library` lists them; `/library/[slug]` renders them; each opens a **book-scoped tutor**.

---

## The loop inside a lesson

`/learn/[slug]/lessons/[lessonId]`

1. **Read** — markdown body, worked example, mistakes, key terms, sources.
2. **Ask** — the AI tutor, scoped to that lesson. Four modes: Explain, Hint, Quiz me, Plan. It answers from the lesson's own objectives, body and key terms, and is instructed to say plainly when something is not covered rather than guess.
3. **Check** — the quiz. Scored on the server; answer keys never reach the client until submission; per-question explanations appear afterwards; retake resets state.
4. **Do** — the practice task. The rubric is shown *before* submission. Submitting marks the lesson complete and stores the submission as evidence.
5. **Complete** — for a lesson with no task, an explicit mark-complete control. A lesson *with* a task refuses to be completed by clicking (`422 TASK_REQUIRED`).

Progress is never incremented by hand: `recalcEnrolment()` counts completed lessons and rewrites the enrolment percentage.

### Verification of the loop (this build)

Driven through a real browser session against the running server:

```
200 POST /api/v1/learn/quiz     → per-question correctness + explanation
200 POST /api/v1/learn/task     → submission stored, lesson completed
reload → "1/7 lessons complete", "Marked complete."
tutor   → answer drawn from the lesson's own fields, no fabricated facts
```

---

## The AI tutor

`POST /api/v1/learn/tutor` · `{ lessonId | bookSlug, message, mode, threadId }`

- Threads are per user (`TutorThread`, `TutorMessage`); a follow-up continues the same thread, and the query is scoped to `userId` so one learner can never read another's thread.
- Two system prompts: one for lessons, one for books. Both forbid inventing facts, citations or tool names, forbid promising a pass or a job, and require plain refusal when the material does not cover the question.
- With `AI_PROVIDER=mock` the deterministic fallback answers **from the lesson or book itself** — so even with no model key the tutor cannot fabricate; it can only reflect authored material.
- Replies are rendered through the escape-first markdown renderer, so the model cannot inject markup.
- The panel states what it is: a study aid. Tutoring never counts as evidence.

---

## Honesty rules enforced in code

| Rule | Mechanism |
|---|---|
| No placeholder lessons | Seed deletes any course not in the authored curriculum and logs the count: `Purged 4 unauthored courses and 48 placeholder lessons` |
| No lesson ships empty | Seed warns if any `Lesson.bodyMarkdown` is null or empty; a test fails the build if any lesson body is under 200 characters |
| Every lesson has sources | Test asserts at least one cited resource per lesson |
| Every question is answerable | Test asserts an accepted key for short answers and exactly one correct option for single-choice |
| A dead link is worse than a citation | `LessonResource.href` is only set where the canonical URL is certain; otherwise `citation` renders unlinked |
| Completion is not a credential | Every surface says so; a task submission marks the lesson done but leaves skill verification to assessed missions + human review |

The current database after seeding: **34 lessons, 34 with a body, 0 placeholders.**

---

## Tests

`tests/quiz-grading.test.ts` — 18 tests, all pure:

- single choice correct/wrong/empty
- multi-select all-or-nothing, order-independent
- short answers: substring match, case, punctuation, diacritics, whitespace
- pass mark arithmetic, empty quiz → 0 not `NaN`
- **curriculum invariants**: no thin bodies, every lesson has objectives + quiz + task + sources, valid answer keys, no empty course

Suite total in this build: **17 files, 119 tests passing.**

---

## Build notes

- `/library` and `/library/[slug]` are static (`force-static` / `generateStaticParams`) — the books are code, so there is nothing to fetch at request time.
- `/learn`, `/learn/[slug]` and the lesson reader are dynamic — all three read per-user progress.
- `next.config.mjs` pins `cpus: 1, workerThreads: false` because page-data collection on the 2 GB build host starved itself with multiple workers; static output is identical.
- The markdown parser is deliberately small (`src/lib/markdown.ts`): h2–h4, paragraphs, lists, tables, fenced code, quotes, rules, and inline code/bold/italic/links. No HTML passthrough, so a body cannot inject markup.

---

## Still open, stated plainly

- **Only 34 lessons exist.** That is the whole catalogue. There is no hidden content and no "coming soon" row.
- **Two-choice courses.** Colour Grading, Cinematography and Documentary carry three lessons each; Getting Paid carries two. They are complete arguments but they are short, and the course page says so through the lesson count rather than implying depth.
- **No video lessons.** Every lesson is reading + practice. Video production for 34 lessons is a content operation, not a code path.
- **Assessment is separate.** The academy produces evidence; only a mission submission plus human review can verify a skill. Nothing on these pages changes a passport score.
