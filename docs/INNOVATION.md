# What is genuinely new here

Every feature below was built, run, and measured in this repo. The point of this document is not to list features — it is to name the ideas that a learner would actually feel, and to be explicit about which parts are real today.

---

## 1. Proof-of-work portfolio instead of a profile

**The problem every skills platform has:** a profile is a claim. "Video editing — advanced" means nothing; anybody can type it.

**What DINORT does:** every claim is traced to an artifact — a submission, an assessment score, a rubric criterion, evidence row, and now a transcript with timestamps. The passport shows status `SELF_REPORTED → DEMONSTRATED → VERIFIED`, and only the last two are earned by work that was actually evaluated.

The video pipeline makes this concrete: a 11-second clip yields 4 shots, 4 keyframes, a proxy, a WAV, a scene report, a transcript with two timed segments, and delivery metrics — *the evidence exists before the claim does*.

---

## 2. Reel Director — a showreel cut from your own verified work

**Idea:** every creator needs a showreel; making one takes a weekend. DINORT already has your footage, your shot lists, your scores and your transcripts — so it can cut one.

**How it decides (all visible to the user):**

| Signal | Weight | Why |
|---|---|---|
| Shot energy (cuts per 10 s) | 0.28 | something happens on screen |
| Speech presence (transcript words) | 0.22 | narrated work reads as finished |
| Assessment score | 0.26 | real evaluator output, not self-report |
| Audio health | 0.12 | a broken track should not lead the reel |
| Verified by a human | 0.12 | reviewed work outranks an unreviewed upload |

Each pick returns a plain-language reason — *"cut every 2.8 s · 22 words of narration · assessed 78%"* — plus the raw signals, and the entry point inside the clip is varied so three clips do not all start at `0:00`.

**Measured:** 3 clips → 11.26 s reel, **1080p30 H.264 with fades, 344 KB, rendered in 4.0 s** by a dedicated BullMQ worker. The file is downloadable through the same authenticated file route as any other asset.

**Why it is different:** it is not a template — it is an argument made from your own evidence, and you can audit every choice.

---

## 3. Opportunity Radar — the roles you are *almost* ready for

**Idea:** job boards rank by recency and sponsorship. A learner needs to know which two skills stand between them and a job — and what to do about it this week.

**Readiness = 60% skill coverage + 40% evidence similarity**, both components shown next to the number so the maths is checkable. Missing skills are listed with the exact course or mission that closes each one, resolved by querying the skill graph.

**Measured on the demo account:** `Video Editor — Remote → 80 readiness (fit 0.51, coverage 1.0)`, `Documentary Editor — Contract → 79`, `Colorist — Hybrid → 73 (near)`.

**Why it is different:** no other component of the score is hidden, and the recommendation is a *next action*, not a listing.

---

## 4. Learning DNA — six axes that cannot be faked

**Idea:** "learning style" quizzes are astrology. A learner deserves a signature built from things that happened.

| Axis | Measured from | Refuses to score when… |
|---|---|---|
| Craft | average AI assessment score | nothing is assessed |
| Depth | verified + demonstrated skills and evidence | no skills recorded |
| Consistency | **distinct ISO weeks** with activity | fewer than two activity points |
| Range | distinct submission formats + course skill breadth | no work and no courses |
| Momentum | last 21 days vs your own history | fewer than three activities |
| Collaboration | shared projects, community posts, mentoring | no shared work |

Ten pieces of work in one week is **one week** of consistency — the test suite asserts exactly that (`Active in 1 week of 1`), and a gappy learner gets `Active in 3 weeks of 6`. Axes with no data render as *"no signal yet"* instead of a pretty lie. Confidence is stated as `insufficient / emerging / solid` with sample sizes attached.

**Measured on the demo account:** Craft 72, Depth 100, Consistency 100, Range 78, Momentum 100, Collaboration 60 — headline: *"Strong across Craft, Depth, Consistency, Range, Momentum. Push into a harder tier."*

**Why it is different:** it is the only "profile strength" score I know of that gets *smaller* when you pad it with activity in a single week.

---

## 5. Media intelligence that refuses to hallucinate

Whisper returned `"(phone ringing)"` for a pure tone. Rather than ship a transcript that an assessor might score, the pipeline gates the model behind a voice-activity detector (energy envelope + zero-crossing rate) and discards known non-speech captions. A tone now yields `available:false` with the measured reason (`−45 dBFS` floor, flat envelope, low crossing rate) — see `docs/LOCAL-AI.md`.

The same philosophy runs through the product: missing data produces an explicit "not configured / no signal" state, never a plausible-looking fake.

---

## 6. Everything runs without a vendor

Speech-to-text, embeddings and media analysis all execute locally (`ffmpeg` + `onnxruntime`, ~65 MB of models fetched once). No key is needed to demonstrate the full loop: upload → analyse → transcribe → assess → radar → DNA → reel.

Hosted models are one env var away for teams that prefer them, and the index records which model produced each vector so you can compare rather than guess.

---

## Engineering that makes the above credible

| Concern | What was done |
|---|---|
| Real queues | BullMQ against real Redis; two queues (`dinort-media`, `dinort-reel`); retries with backoff; a worker process separate from the web tier |
| Distributed limits | `rateLimitAsync` uses atomic Redis counters when `REDIS_URL` is set, in-process buckets otherwise — and `rateLimitDriver()` reports which so nobody has to guess |
| Security headers | enforced CSP (`frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`), HSTS, COOP/CORP, `X-Frame-Options: DENY`; `CSP_MODE=report-only` for a first deploy |
| Honest fallbacks | transcription → local → off; embeddings → local → hashed; queue → BullMQ → inline; each reported in the API response and the admin console |
| Tests | **101 tests** including real ffmpeg analysis, real Redis queues, real transformer inference (VAD decisions), SM-2 scheduling, and the DNA anti-padding property |

## What is still not done (stated plainly)

- Semantic retrieval scans vectors in-process; at ~10⁵ entities, move to `pgvector` with an ANN index (the call site is already isolated in `semanticSearch`).
- Reels are cut from a single slice per clip; multi-slice storyboarding (intro → work → result) is a natural next step and would need beat detection.
- Whisper `tiny.en` is English-only and modest; `base` is one env var away, and `models:fetch -- base` is the documented upgrade.
- Collaboration axis counts shares/posts/sessions but does not yet measure *depth* of collaboration.
