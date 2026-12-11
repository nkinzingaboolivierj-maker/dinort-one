/**
 * DINORT Library — original study books.
 *
 * These are written for this platform, so they can be read offline and quoted
 * for free. Where a book summarises or references published work, the reference
 * is cited in `sources` — the summary is ours, the ideas are not.
 *
 * Structure mirrors the lesson content so a learner can move between reading,
 * practising and proving without a change of vocabulary.
 */

export type BookSection = { heading: string; body: string };
export type Book = {
  slug: string;
  title: string;
  subtitle: string;
  skill: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  readingMinutes: number;
  chapters: { title: string; sections: BookSection[] }[];
  exercises: { title: string; brief: string; minutes: number }[];
  sources: string[];
  /** Course slug this volume is the reading companion for, when there is one. */
  relatedCourse?: string;
};

export const BOOKS: Book[] = [
  {
    slug: "the-editors-notebook",
    title: "The Editor's Notebook",
    subtitle: "Forty decisions that separate a cut from a sequence",
    skill: "Video Editing",
    level: "INTERMEDIATE",
    readingMinutes: 68,
    chapters: [
      {
        title: "Before you cut",
        sections: [
          {
            heading: "Watch the footage three times",
            body: `First pass: sound off, notebook open, at 1× speed. You are watching for behaviour — who looks away, who touches their face, where someone relaxes. These are your cut points, and they are invisible in the transcript.

Second pass: sound on, eyes closed. You are listening for the story's actual shape. Speakers rarely deliver their argument in the order they wrote it; the second-best sentence is often the truest one, and it usually arrives after a pause.

Third pass: at 2× to find repetition. Almost everyone says the same thing twice, once as a rehearsal and once as a conclusion. You want the conclusion.

Anyone who skips these passes spends their time instead in the timeline, cutting by intuition, and produces an edit that is technically competent and emotionally flat.`,
          },
          {
            heading: "The 60-second rule",
            body: `Before building any sequence, write down what a viewer should know, feel and ask after sixty seconds.

Know: the situation in one sentence.
Feel: one emotion you are willing to earn.
Ask: the question that makes them keep watching.

If you cannot fill all three, you are not ready to cut — you are still deciding what the film is. Every edit decision afterwards should serve one of those three items, and when two cuts compete, the one serving "ask" usually wins because it earns the next minute.`,
          },
        ],
      },
      {
        title: "Rhythm and silence",
        sections: [
          {
            heading: "Silence is a cut you cannot see",
            body: `The most under-used edit tool is not a transition. It is the removal of sound.

Dropping music for four seconds under a key line creates a hole the audience falls into. Their attention, which had been drifting on the bed, snaps back to the voice. Used once in a film, it is devastating. Used four times, it becomes a tic.

The practical move: find your most important sentence. Cut the music two frames before it begins and bring it back one beat after it ends. Do not fade — fade reads as a mistake in progress. Cut hard.

If the sentence cannot survive that silence, it was not the most important sentence. That is useful information.`,
          },
          {
            heading: "The offbeat cut",
            body: `Cutting exactly on the beat produces a sequence that feels like a slideshow with music attached. The eye predicts the cut and stops paying attention.

Cut a sixteenth note late and the rhythm breathes. Cut a full beat early and you get urgency.

Build this deliberately: pick four consecutive cuts and place them at 3, 3, 3 and 2 beats. The shortening interval at the end creates acceleration without changing the music. Increasing intervals create settling. Same footage, different film.`,
          },
          {
            heading: "When to break the rule",
            body: `Every rule in this notebook exists to be broken once, deliberately, at the moment it will hurt most — and every break should be an event the audience can feel rather than a habit.

A jump cut on a person mid-sentence says "time passed here and I am telling you the truth about that". Three jump cuts in a row says "I could not solve the continuity". The distance between those two readings is intent.`,
          },
        ],
      },
      {
        title: "Revision",
        sections: [
          {
            heading: "Taking notes without losing the film",
            body: `When a director gives thirty notes, the wrong response is to implement them in order. The right response is to sort them:

• **Story notes** — a scene does not work. Implement first, because they change everything downstream.
• **Rhythm notes** — something drags. Implement second, often solved by the story notes anyway.
• **Taste notes** — a preference about a specific shot. Implement last, and only if they do not fight the story notes.

Thirty notes usually contain four real problems. Find them before touching the timeline.`,
          },
          {
            heading: "The version naming you will thank yourself for",
            body: `Save as \`project_v014_notes-DR-storyfix\`. Never \`final\`, never \`final2\`, never \`FINAL_v3_real\`.

The number increments on every save; the suffix names the notes it addresses. Six months later, when a client asks "where did the river shot go?", the answer is in the filename rather than in your memory.

Keep every version. Storage is cheap; re-cutting from memory is not.`,
          },
        ],
      },
    ],
    exercises: [
      { title: "Three-pass watch", brief: "Watch 10 minutes of unused footage three times as described and write one page of notes from each pass.", minutes: 45 },
      { title: "The silence test", brief: "Take an existing cut and remove music under its most important line. Compare.", minutes: 20 },
      { title: "Offbeat study", brief: "Cut the same 30 seconds three times: on the beat, sixteenth late, and accelerating. Watch all three blind.", minutes: 60 },
    ],
    sources: [
      "Murch, W. (2001). In the Blink of an Eye, 2nd ed. Silman-James Press.",
      "Bernard, S. C. (2016). Documentary Storytelling, 4th ed. Routledge.",
      "Avid Technology. Media Composer User Guide — trimming and versioning.",
    ],
    relatedCourse: "video-editing-fundamentals",
  },

  {
    slug: "light-and-the-frame",
    title: "Light and the Frame",
    subtitle: "A working handbook of exposure, colour temperature and composition",
    skill: "Cinematography",
    level: "BEGINNER",
    readingMinutes: 54,
    chapters: [
      {
        title: "Understanding light",
        sections: [
          {
            heading: "Three properties, one decision",
            body: `Every light you will ever place has a **quantity** (how much), a **quality** (hard or soft) and a **direction** (where it comes from relative to the subject and the camera).

Beginners adjust quantity because it is the only one a light meter shows. Professionals adjust quality and direction, because those are what the audience reads.

A hard light from the side creates a strong shadow line — drama, tension, secrecy. A soft light from the front reduces shadow — clarity, honesty, openness. Same subject, same exposure, opposite meanings.`,
          },
          {
            heading: "Size is softness",
            body: `The softness of a light is determined by its **apparent size relative to the subject**. A small light far away is hard; the same light with a diffusion panel close in is soft.

This is why a cloudy day looks soft: the entire sky is the light source. It is also why bringing a 1×1 m diffusion panel from three metres to one metre softens the shadow dramatically without changing the lamp.

Practical ladder, cheapest first: bounce off a white wall → shower curtain or tracing paper → proper diffusion → softbox or book light.`,
          },
        ],
      },
      {
        title: "Colour temperature",
        sections: [
          {
            heading: "Kelvin, practically",
            body: `Lower Kelvin numbers are warmer (more orange); higher are cooler (more blue).

| Source | Approx. Kelvin |
|---|---|
| Candle | 1,800 K |
| Tungsten bulb | 3,200 K |
| Neutral white LED | 5,600 K |
| Daylight (midday) | 5,600 K |
| Open shade | 7,000–8,000 K |

Mixing sources is the most common reason amateur footage looks wrong. A tungsten lamp at 3,200 K beside a window at 5,600 K produces a frame that cannot be neutralised globally — one side will always be wrong.

Two legitimate responses: **gel** the lamp to daylight (or the window to tungsten), or **embrace** the split and grade for contrast. What you cannot do is split the difference in camera and hope.`,
          },
          {
            heading: "The green problem",
            body: `Fluorescent tubes and cheap LEDs have a green spike that no white-balance preset fixes. The waveform will not show it; the parade will.

Fix in three places: a minus-green gel on the lamp, a camera tint adjustment, or — cleanest — replace the source. In a location you cannot change, a small 1/8 minus-green gel on the offending light is usually enough to bring skin back to the vectorscope's skin-tone line.`,
          },
        ],
      },
      {
        title: "Composition",
        sections: [
          {
            heading: "Rules are shortcuts for a reason",
            body: `The rule of thirds exists because placing a subject on a third line creates tension between subject and negative space, and tension is what makes a frame feel alive. A centred subject says "this is stable, look at it directly" — which is why Wes Anderson uses it for comedy and portrait photographers use it for confrontation.

Learn the rule, then decide per frame whether stability or tension serves the scene. A documentary interview cut with a centred subject and no headroom feels institutional; the same subject on a third with space to look into feels human.

**Look room**: give a person more space in front of their nose than behind their head. Reversing it makes the frame feel like a trap.`,
          },
          {
            heading: "The 30-degree rule",
            body: `Between two shots of the same subject in a sequence, change the camera angle by at least 30 degrees — or change the shot size substantially. Otherwise the cut reads as a jump, because the two frames are similar enough that the eye notices everything that differs.

This is the single most common continuity error in student work, and it is invisible to the person who shot it because they remember moving the camera. Watch it with fresh eyes and the jump is obvious in two seconds.`,
          },
        ],
      },
    ],
    exercises: [
      { title: "Same subject, three meanings", brief: "Light one subject three ways — hard side, soft front, backlit — and write one sentence on what each says about the person.", minutes: 60 },
      { title: "Kelvin hunt", brief: "Shoot the same room at four times of day and record the Kelvin of the dominant source in each.", minutes: 45 },
      { title: "30-degree drill", brief: "Cover a two-person conversation with cuts that always respect the 30-degree rule. Then deliberately break it and note the difference.", minutes: 50 },
    ],
    sources: [
      "American Society of Cinematographers. American Cinematographer Manual, 10th ed.",
      "Brown, B. (2011). Cinematography: Theory and Practice, 2nd ed. Focal Press.",
      "ITU-R BT.709 — parameter values for HDTV.",
    ],
    relatedCourse: "cinematography-basics",
  },

  {
    slug: "python-that-survives",
    title: "Python That Survives",
    subtitle: "Writing code that is still readable when it breaks at 2am",
    skill: "Python",
    level: "INTERMEDIATE",
    readingMinutes: 62,
    chapters: [
      {
        title: "Design for the second reader",
        sections: [
          {
            heading: "The 2am test",
            body: `Every function you write will eventually be read by someone who did not write it, does not have your context, and is under time pressure. Often that person is you, two years later, having forgotten everything.

Three habits survive that test:

1. **Name things after what they mean, not what they are.** \`retry_budget\` beats \`num\`. \`pending_invoices\` beats \`list2\`.
2. **Keep functions short enough to read without scrolling.** If you cannot see the whole function on one screen, its purpose is doing too much.
3. **Make the failure mode obvious.** A function that can raise should say so in its docstring; a function that returns None should say when.

None of these are about style. They are about reducing the time between "something is wrong" and "here is the line".`,
          },
          {
            heading: "Errors are values; exceptions are control flow",
            body: `Python's exception system is not a wart — it is the reason happy paths stay linear.

\`\`\`python
def load_config(path):
    with open(path) as f:          # may raise FileNotFoundError
        return json.load(f)         # may raise JSONDecodeError
\`\`\`

The caller either handles those or lets them propagate to a boundary that does. What the caller must never do is *guess* whether a failure happened:

\`\`\`python
# Bad: the caller cannot tell "missing" from "empty"
data = load_config(path) or {}
\`\`\`

Catch narrowly, at the boundary, and translate to something the layer above understands:

\`\`\`python
try:
    config = load_config(path)
except FileNotFoundError:
    raise ConfigMissing(f"no config at {path}") from None
\`\`\`

\`raise ... from None\` suppresses the chained traceback when the inner exception adds nothing for the reader. Use it sparingly — most of the time the chain *is* the useful information.`,
          },
        ],
      },
      {
        title: "Data structures first",
        sections: [
          {
            heading: "Choose the structure before the algorithm",
            body: `Most performance problems in Python are not algorithmic. They are a list where a set should have been.

| Need | Structure | Cost of the wrong choice |
|---|---|---|
| Membership test in a loop | \`set\` | O(n) per test instead of O(1) |
| Preserve order + uniqueness | \`dict\` | Manual dedupe code, usually buggy |
| Counting | \`collections.Counter\` | Reinvented, usually slower |
| FIFO queue | \`collections.deque\` | \`list.pop(0)\` is O(n) |

A single \`set\` conversion frequently turns a 40-second script into a 0.4-second one. Before optimising anything, count the loops and ask what each one searches.`,
          },
          {
            heading: "Comprehensions are not faster, they are quieter",
            body: `The speed difference between a comprehension and an equivalent loop is small and usually irrelevant. What a comprehension buys you is *reading speed*: one line that says "build this list from that list".

The discipline is to keep them at one clause of filtering and one transformation. Two filters and a conditional expression means it is time for a loop with a name.

\`\`\`python
# still readable
active = [u for u in users if u.active]

# time for a function
billable = [
    invoice_total(o)
    for o in orders
    if o.status == "shipped" and o.country in EU and not o.refunded
]
\`\`\`\``,
          },
        ],
      },
      {
        title: "Tests as documentation",
        sections: [
          {
            heading: "A test names a behaviour",
            body: `\`test_average_returns_zero_for_empty_list\` tells you what the code promises. \`test_average_2\` tells you nothing.

The pattern that scales:

\`\`\`python
def test_average_of_three_scores():
    assert average([70, 80, 90]) == 80

def test_average_raises_on_empty():
    with pytest.raises(ValueError):
        average([])
\`\`\`

The second test is the valuable one, because it documents a decision someone had to make: empty means error, not zero. Six months later, that decision is preserved.`,
          },
          {
            heading: "Prove the bug before you fix it",
            body: `When a bug is reported, the first commit is a failing test — not a fix.

This does three things: it proves the bug exists as described, it prevents the fix from silently changing behaviour elsewhere, and it leaves behind a permanent record of the failure mode.

The temptation to fix first and test later comes from time pressure, and it costs more time than it saves, because a fix without a reproduction is a guess that will be re-guessed in three months.`,
          },
        ],
      },
    ],
    exercises: [
      { title: "Rename one function", brief: "Take a poorly named function and rename it, its variables and its file. Note what became obvious.", minutes: 20 },
      { title: "Set conversion", brief: "Find a loop doing membership tests on a list. Convert to a set and measure.", minutes: 25 },
      { title: "Bug first", brief: "Take any known bug in your code and write the failing test before touching the fix.", minutes: 30 },
    ],
    sources: [
      "Python Software Foundation. The Python Tutorial (docs.python.org/3/tutorial).",
      "PEP 8 — Style Guide for Python Code.",
      "PEP 20 — The Zen of Python.",
    ],
    relatedCourse: "python-for-beginners",
  },

  {
    slug: "spacing-hierarchy-and-depth",
    title: "Spacing, Hierarchy and Depth",
    subtitle: "The mechanics behind interfaces that feel expensive",
    skill: "UI Design",
    level: "INTERMEDIATE",
    readingMinutes: 48,
    chapters: [
      {
        title: "Hierarchy",
        sections: [
          {
            heading: "One thing is loudest",
            body: `Every screen has a first, second and third thing. If you cannot name them in five seconds, the screen is not designed — it is assembled.

The tools of hierarchy, in order of usefulness:

1. **Size** — reliable and cheap. A 2× difference reads as importance.
2. **Weight** — subtler; works when size would break layout.
3. **Colour/contrast** — expensive; consumes the one accent you have.
4. **Position** — top and left get read first in left-to-right languages.
5. **Isolation** — an element surrounded by space is read before its neighbours.

Use two of these per level, not five. A screen where everything is bold, large and coloured has no hierarchy at all — it has noise with a typeface.`,
          },
          {
            heading: "The grey-scale test",
            body: `Screenshot your interface and convert it to greyscale. If the hierarchy survives, it is built on structure. If it collapses, it was built on colour — which means it fails for the roughly one in twelve men with a colour vision deficiency, and fails in sunlight, and fails when printed.

The test takes four seconds and is the highest-value check in this book.`,
          },
        ],
      },
      {
        title: "Depth",
        sections: [
          {
            heading: "Elevation should mean something",
            body: `Shadows and borders are not decoration; they encode *how far above the page* a thing sits.

A useful three-level model:

• **Flat (0)** — content that belongs to the page: text, tables, lists.
• **Raised (1)** — interactive containers: cards, panels.
• **Overlay (2)** — things that interrupt: modals, menus, popovers.

When a flat element gets an overlay shadow, the user's model of the interface breaks even if they cannot say why. They click a card expecting it to be interactive; it is not.

Keep shadows low-contrast and layered (a tight 1px shadow plus a wide soft one). A single heavy shadow reads as a 2010 web page.`,
          },
          {
            heading: "Borders are a last resort",
            body: `Before adding a border, try: more space, a background tint at 3–4% opacity, or a hairline that only exists on one edge.

A table with a border on every cell reads as a spreadsheet. The same table with horizontal rules only, and generous row height, reads as a report. Same data, different authority.`,
          },
        ],
      },
      {
        title: "Type",
        sections: [
          {
            heading: "Two sizes are enough to start",
            body: `A workable starting system: one body size, one heading size, and weight to differentiate. Most interfaces that feel busy are using seven sizes to solve a problem weight would have solved.

The measurements that matter:

- **Body**: 15–17px, line-height 1.5–1.65. Under 14px is a legibility risk on any phone made since 2018.
- **Measure**: 60–75 characters per line. Wider and the eye loses the return sweep; narrower and it stutters.
- **Contrast**: body text at 4.5:1 minimum against its background. Muted text at 12px is where most designs quietly fail accessibility.

Numbers deserve tabular figures (\`font-variant-numeric: tabular-nums\`) so columns of data line up. It is a one-line change that makes a table look engineered.`,
          },
        ],
      },
    ],
    exercises: [
      { title: "Grey-scale audit", brief: "Convert three screens you admire to greyscale. Note which still work and what they use instead of colour.", minutes: 25 },
      { title: "Border removal", brief: "Remove every border from one screen, replacing grouping with space. Add back only those that survive.", minutes: 40 },
      { title: "Size reduction", brief: "Reduce one screen from seven type sizes to three. Note what became clearer.", minutes: 30 },
    ],
    sources: [
      "Wathan, A. & Schoger, S. (2018). Refactoring UI.",
      "W3C. Web Content Accessibility Guidelines (WCAG) 2.2.",
      "Butterick, M. Practical Typography.",
    ],
    relatedCourse: "ui-design-principles",
  },

  {
    slug: "reading-scopes",
    title: "Reading Scopes",
    subtitle: "Waveform, parade and vectorscope in practice",
    skill: "Color Grading",
    level: "INTERMEDIATE",
    readingMinutes: 41,
    chapters: [
      {
        title: "The three graphs",
        sections: [
          {
            heading: "What each answers",
            body: `• **Waveform** — "where is the light in this frame, and is any of it lost?" Width = horizontal position, height = luminance.
• **RGB parade** — "is anything neutral actually neutral?" Three waveforms side by side.
• **Vectorscope** — "what colour is this, and how saturated?" Angle = hue, distance = saturation.

A grading session that never opens these three is not grading; it is adjusting until it looks nice on one screen at one brightness.`,
          },
          {
            heading: "The neutral test",
            body: `Find something in frame that should be colourless: a white shirt, a grey wall, a sheet of paper. In the parade, its three channels should sit at the same height.

If red sits at 62 IRE and blue at 44, the whole image is orange, even if it looks fine to you — because your eye adapted to the frame within thirty seconds of looking at it.

This is the entire reason scopes exist. Your perception cannot be trusted; a graph can.`,
          },
        ],
      },
      {
        title: "Matching shots",
        sections: [
          {
            heading: "Match the middle, not the edges",
            body: `Beginners match black points and white points, then wonder why two shots still do not sit together. The middle of the tonal range — skin, walls, fabric — carries the impression of the image.

Method:

1. Put both shots side by side and open one waveform for each.
2. Match the **midtone** level first (where most of the trace's mass sits).
3. Then match the black point.
4. Then the highlight.
5. Finally check the parade for any residual cast on a shared neutral.

Reversing the order produces shots that clip identically and feel different.`,
          },
          {
            heading: "Skin as ground truth",
            body: `The vectorscope's skin tone line is the most useful reference in colour work, because it holds across every skin tone on earth: hue stays constant, saturation varies.

If faces sit above the line they drift magenta; below, green. A single node on a hue-vs-hue curve is usually enough to bring them back.

Two caveats: the line assumes healthy, lit skin. A person who is ill, cold, or under strong coloured light will legitimately sit elsewhere. Do not "correct" a person's actual skin tone into a chart — correct the light.`,
          },
        ],
      },
    ],
    exercises: [
      { title: "Neutral hunt", brief: "Shoot five different white objects under five different lights. Neutralise each using only the parade.", minutes: 50 },
      { title: "Midtone matching", brief: "Match three shots by midtones only, then check how much black/white matching was needed afterwards.", minutes: 40 },
    ],
    sources: [
      "Blackmagic Design. DaVinci Resolve Reference Manual — Color page.",
      "Hullfish, S. (2017). The Art and Technique of Digital Color Correction, 3rd ed. Focal Press.",
      "ITU-R BT.709.",
    ],
    relatedCourse: "colour-grading",
  },

  {
    slug: "the-first-fifty-million",
    title: "The First Fifty Million",
    subtitle: "An honest introduction to money, ledgers and why double-entry exists",
    skill: "Accounting",
    level: "BEGINNER",
    readingMinutes: 46,
    chapters: [
      {
        title: "Why ledgers",
        sections: [
          {
            heading: "Accounting is memory with rules",
            body: `A business that does not keep a ledger is relying on human memory and human honesty. Both fail predictably.

Double-entry bookkeeping was not invented for bureaucracy. It was invented because a single-entry list can be wrong in ways nobody can detect: a payment recorded once, a debt forgotten, a drawer short by an amount that could be a mistake or theft and there is no way to tell which.

Double entry solves this with a constraint: **every transaction is recorded twice, once as a debit and once as a credit, and the two sides must always balance.** Any error that breaks the balance is caught immediately, by arithmetic rather than by vigilance.`,
          },
          {
            heading: "The five accounts",
            body: `Every transaction touches at least two of these:

| Account | Increases with | Normal balance |
|---|---|---|
| **Assets** (cash, stock, equipment) | Debit | Debit |
| **Liabilities** (loans, owed) | Credit | Credit |
| **Equity** (owner's stake) | Credit | Credit |
| **Income** (sales) | Credit | Credit |
| **Expenses** (rent, wages) | Debit | Debit |

The equation that must always hold:

\`\`\`
Assets = Liabilities + Equity
\`\`\`

When you sell for cash: cash (asset) goes up with a debit; sales (income) go up with a credit. Both sides move by the same amount. Nothing is lost, nothing is invented.`,
          },
        ],
      },
      {
        title: "Cash flow is not profit",
        sections: [
          {
            heading: "The distinction that ends businesses",
            body: `**Profit** is what remains after expenses, measured over a period. **Cash flow** is the movement of money in and out.

A business can be profitable and insolvent at the same time. Example: you deliver 10 million in work on 60-day payment terms, and your rent, wages and materials are due in 14 days. The income statement shows profit; the bank account shows zero.

This is why every serious finance function tracks three statements, not one:

- **Income statement** — profit over a period
- **Balance sheet** — what you own and owe at an instant
- **Cash flow statement** — where money actually moved

A learner who understands only the first will eventually be surprised by the third.`,
          },
          {
            heading: "The three-way match, practically",
            body: `Before paying any supplier invoice, a competent bookkeeper checks three documents:

1. the **purchase order** (what was agreed),
2. the **delivery note** (what arrived),
3. the **invoice** (what is being charged).

All three must agree on quantity and price. This single control prevents the majority of overbilling fraud and error, and it costs almost nothing to run.`,
          },
        ],
      },
      {
        title: "Reading a statement",
        sections: [
          {
            heading: "Five questions to ask any balance sheet",
            body: `1. How much cash, and how fast does it move? (Current assets)
2. What must be paid within a year? (Current liabilities) — compare to the previous answer.
3. Is the debt growing faster than equity?
4. Is inventory growing faster than sales? (A classic distress signal.)
5. Are receivables ageing? Money owed for 90+ days is often money lost.

None of these require accounting training to ask. All of them catch problems that a set of accounts can hide.`,
          },
        ],
      },
    ],
    exercises: [
      { title: "Journal five transactions", brief: "Record five everyday business transactions in debit/credit form and prove the equation holds after each.", minutes: 40 },
      { title: "Cash vs profit", brief: "Construct a scenario where a business is profitable and cannot pay its staff. Show both statements.", minutes: 35 },
    ],
    sources: [
      "IFRS Foundation. Conceptual Framework for Financial Reporting.",
      "Wood, F. & Sangster, A. Business Accounting 1, 13th ed. Pearson.",
      "IAS 7 — Statement of Cash Flows.",
    ],
    relatedCourse: "getting-paid-for-creative-work",
  },

  {
    slug: "the-art-of-not-writing-junk",
    title: "The Art of Not Writing Junk",
    subtitle: "Clear thinking on the page, for briefs, reports and reviews",
    skill: "Storytelling",
    level: "BEGINNER",
    readingMinutes: 38,
    chapters: [
      {
        title: "The sentence",
        sections: [
          {
            heading: "One idea per sentence",
            body: `Sixty-word sentences are not sophisticated; they are unresolved thinking. When you cannot end a sentence, it is usually because you have not decided which of two ideas is the point.

Split it. The first sentence states the claim; the second supports or qualifies it. The reader gets two chances to follow you instead of one chance to drown.

Compare: *"Given the delays that resulted from the supply issue which affected several regions including the northern ones, and considering that our margins are already tight, the decision has been made to defer."*

With: *"Supply delays hit the north hardest. Our margins are thin. We are deferring the launch."*`,
          },
          {
            heading: "Delete the throat-clearing",
            body: `Most drafts begin with a warm-up that exists to give the writer courage:

> "It is important to note that, in terms of the overall strategy, there are a number of considerations that must be taken into account…"

The sentence that follows is usually the real first sentence. Delete everything before it. Almost every document improves by 15% from this alone.`,
          },
        ],
      },
      {
        title: "The structure",
        sections: [
          {
            heading: "Answer first, then explain",
            body: `In any professional document, the reader wants the conclusion first. Background, method and caveats follow — for those who need them.

This is not a stylistic preference. It respects the reader's time: they can stop after one paragraph and still know what you found. A document that builds to a conclusion forces everyone to read it fully to find out whether it mattered.

\`\`\`
1. What we found (one paragraph)
2. What it means (one paragraph)
3. What we recommend (a short list)
4. How we know (method, data, caveats)
\`\`\``,
          },
          {
            heading: "Numbers belong in sentences",
            body: `A wall of numbers is not evidence; it is a refusal to interpret. State the number, then state what it means.

> "Completion rose from 41% to 63% between March and June (n=2,140). The gain appears after the second-week check-in was introduced, though we cannot rule out seasonal effects."

One sentence: the number, the sample, the likely cause and the caveat. That is a finding someone can act on. A table alone is not.`,
          },
        ],
      },
    ],
    exercises: [
      { title: "Split ten sentences", brief: "Find ten long sentences in anything you have written and split each so it carries one idea.", minutes: 25 },
      { title: "Answer first", brief: "Rewrite a past report with the conclusion moved to paragraph one. Measure how long the readable part became.", minutes: 30 },
    ],
    sources: [
      "Strunk, W. & White, E. B. The Elements of Style.",
      "Pinker, S. (2014). The Sense of Style. Viking.",
      "Gopen, G. & Swan, J. (1990). 'The Science of Scientific Writing'. American Scientist.",
    ],
    relatedCourse: "storytelling-for-documentary",
  },
];
