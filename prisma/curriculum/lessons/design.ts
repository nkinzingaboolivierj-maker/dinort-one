import type { Module } from "./types";

/** UI design — the decisions that carry meaning: type, space, colour, states. */
export const design: Module[] = [
  {
    title: "Type & Space",
    lessons: [
      {
        title: "Type scales that survive real content",
        type: "READING",
        readingMinutes: 12,
        summary:
          "A type scale is not a list of font sizes; it is a ratio and a set of roles. This lesson builds one that holds up when the headline is 90 characters long and the body text is in German.",
        objectives: [
          "Choose a scale ratio and justify it against content density",
          "Assign sizes to roles rather than to elements",
          "Set line-height as a function of measure, not habit",
        ],
        keyTerms: [
          { term: "Modular scale", definition: "A set of sizes derived by repeatedly multiplying a base by a fixed ratio." },
          { term: "Measure", definition: "The line length of body text, ideally 45–75 characters." },
          { term: "Leading", definition: "Line-height; must increase as measure increases." },
          { term: "Optical size", definition: "Typography tuned for a display size, with tighter spacing at large sizes." },
        ],
        body: `## Ratio is a decision

Start from one base size — 16px or 17px for body. Then pick a ratio and hold it:

| Ratio | Character | Good for |
| --- | --- | --- |
| 1.125 | Tight, dense | Dashboards, tables |
| 1.200 | Balanced | Most product UI |
| 1.250 | Editorial | Marketing, documentation |
| 1.333 | Dramatic | Display headlines only |

\`\`\`
base 16
16 × 1.2 = 19.2
19.2 × 1.2 = 23.04
23.04 × 1.2 = 27.65
\`\`\`

Round to a consistent grid — 16 / 19 / 23 / 28 — and stop. Five sizes cover almost every product. If you find yourself adding a sixth, you probably need a weight, not a size.

## Roles, not elements

Name sizes by job: *body*, *label*, *heading*, *display*, *caption*. Then a \`<h2>\` is not automatically "heading size" — a section title inside a card might be *label*, while the page title is *display*. Sizing by element is how pages end up with a 32px heading above 14px text in a 900px column.

## Leading follows measure

Line-height is not a taste. Short lines need less leading; long lines need more, because the eye has further to travel back.

- Display (24px+): 1.05–1.15
- Heading (20–24px): 1.2–1.3
- Body, 45–75 characters: 1.5–1.65
- Body, 75+ characters: 1.65–1.8
- Caption/label: 1.3–1.4

A 60-character measure at 1.2 leading is unreadable at length. That is not an opinion; it is where line-tracking errors start.

## Test with hostile content

The type scale that breaks is the one tested with "Lorem ipsum" and shipped with German compound nouns and 90-character Chinese-less translations. Before you commit:

1. Put the longest realistic string in every label.
2. Set one paragraph in the longest language you support.
3. Zoom the browser to 200% and confirm nothing clips.
4. Check a number-heavy table with tabular figures enabled.

If the scale only works with placeholder text, it is not a scale — it is a vignette.`,
        workedExample: {
          title: "Building a five-step scale for a reading app",
          steps: [
            "Set body at 17px because the primary use is long reading.",
            "Choose ratio 1.25 for editorial character; compute 17 / 21.25 / 26.5 / 33.2 / 41.5.",
            "Round to 17 / 21 / 26 / 33 / 41 and pair with two weights (400, 500).",
            "Set body line-height to 1.65 and measure to 66ch; set display line-height to 1.1.",
            "Test with a 90-character heading, a German paragraph, and 200% zoom.",
          ],
          result: "Five sizes, two weights, leading derived from measure — and no clipping under hostile content.",
        },
        commonMistakes: [
          {
            mistake: "Adding a size to solve a hierarchy problem",
            why: "Hierarchy is contrast; a sixth size usually means the weights are too similar.",
            fix: "Increase the weight or colour contrast before adding a step.",
          },
          {
            mistake: "Using one line-height everywhere",
            why: "A 1.5 leading on 40px display text looks broken, and 1.1 on 17px body is illegible.",
            fix: "Derive leading per size band.",
          },
          {
            mistake: "Testing only with short placeholder text",
            why: "Real labels wrap and real translations get 30% longer.",
            fix: "Test with the longest real strings you have.",
          },
        ],
        resources: [
          {
            title: "Robert Bringhurst — The Elements of Typographic Style",
            kind: "BOOK",
            citation: "Bringhurst, R. (2012). The Elements of Typographic Style, 4th ed. Hartley & Marks.",
            note: "The sections on measure and leading are the source of most modern advice.",
          },
          {
            title: "Butterick's Practical Typography",
            kind: "BOOK",
            href: "https://practicaltypography.com/",
            note: "Free and short; the summary of key rules is immediately usable.",
          },
        ],
        quiz: {
          title: "Type scales",
          passMark: 70,
          questions: [
            {
              prompt: "A page needs more visual hierarchy. What is the first thing to try?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "Add a sixth type size", why: "More sizes usually add noise, not hierarchy." },
                { key: "b", label: "Increase weight or colour contrast", correct: true, why: "Hierarchy is contrast; weight is the cheapest lever." },
                { key: "c", label: "Increase all sizes by 20%", why: "Scales everything equally, adding no contrast." },
                { key: "d", label: "Change the font family", why: "A large change for a small problem." },
              ],
              explanation: "Contrast creates hierarchy; extra sizes usually just dilute it.",
            },
            {
              prompt: "Select every statement about leading that is correct.",
              kind: "MULTI",
              options: [
                { key: "a", label: "Longer measures need more leading", correct: true, why: "The eye travels further back to the next line." },
                { key: "b", label: "Display sizes need tighter leading", correct: true, why: "Large text has less line-tracking error." },
                { key: "c", label: "One line-height for all sizes is fine", why: "It breaks at both extremes." },
                { key: "d", label: "Body at 75+ characters wants 1.65–1.8", correct: true, why: "Wider measures need more space between lines." },
              ],
              explanation: "Leading is a function of size and measure, not a single global value.",
            },
          ],
        },
        task: {
          title: "Build and stress-test a scale",
          brief:
            "Create a five-step type scale for a product you know. Assign each step to a role, then stress-test it with a 90-character heading, a long translated paragraph, and 200% zoom.",
          deliverable: "A screenshot of the stressed layout plus the scale table with ratios and leading values.",
          effortMins: 40,
          rubric: [
            { criterion: "Scale has a stated ratio and only five steps", weight: 35, levels: ["stated", "implied", "arbitrary"] },
            { criterion: "Sizes assigned to roles, not elements", weight: 30, levels: ["roles", "mixed", "elements"] },
            { criterion: "Leading derived from measure", weight: 20, levels: ["derived", "guessed", "uniform"] },
            { criterion: "Survives hostile content", weight: 15, levels: ["no clipping", "minor clipping", "breaks"] },
          ],
        },
      },
      {
        title: "Spacing that reads as structure",
        type: "READING",
        readingMinutes: 11,
        summary:
          "Spacing communicates grouping before any border or label does. This lesson gives a spacing scale, the proximity rules that make it work, and the reason most cards look cramped.",
        objectives: [
          "Apply a spacing scale that compounds rather than a set of ad-hoc values",
          "Use proximity to express grouping without adding lines",
          "Diagnose cramped layouts without shrinking type",
        ],
        keyTerms: [
          { term: "Proximity", definition: "Elements closer together are read as related; space is the primary grouping signal." },
          { term: "Spacing scale", definition: "A fixed set of increments, e.g. 4/8/12/16/24/32/48/64." },
          { term: "Optical spacing", definition: "Small adjustments where geometry and perception disagree." },
          { term: "Rhythm", definition: "A repeating vertical cadence that makes a long page feel organised." },
        ],
        body: `## The scale

Use a base of 4 or 8 and hold it:

\`\`\`
4   6   8   12   16   24   32   48   64   96
\`\`\`

Nine values cover nearly every layout. If a spacing value is not on the scale, it is usually a composition problem — a missing wrapper, or two things that should be one.

## Proximity does the work

The relationships in a card are conveyed by relative distance:

\`\`\`
label      ← 4px
value      ← 12px  (label belongs to value)
secondary  ← 4px   (belongs to value)
--------   ← 24px  (new group)
action
\`\`\`

Two rules follow:

1. **Inside a group, spacing is smaller than between groups.** Always. If they are equal, the group dissolves.
2. **Never rely on a border to separate things that spacing can separate.** A line is a last resort; space is the first.

## Why cards look cramped

Almost always: the outer padding is too small relative to the inner spacing. If content inside a card is spaced at 16px and the card's padding is also 16px, the content has no room to be *inside* anything — it reads as flush to the edge.

The fix is a ratio: card padding ≈ 1.5–2× the largest internal gap. A card with 16px internal gaps wants 24–32px padding.

## Rhythm over a long page

A page feels considered when section spacing repeats. Pick two: *section gap* (48–64px) and *block gap* (24–32px), and never introduce a third. Headings create rhythm by having more space above than below — the heading belongs to the text beneath it, not the text above.

## Optical corrections are not fudges

Circles look smaller than squares of equal size. Icons with a full-bleed glyph look larger than icons with internal padding. Text has side bearings, so vertical and horizontal padding on text are never truly equal. Nudge by 1–2px where perception demands it; document nothing, because the eye is the specification.`,
        workedExample: {
          title: "Fixing a cramped card without changing type",
          steps: [
            "Measure internal gaps: label→value 8, value→body 8, body→action 8.",
            "Set label→value to 4 so they group.",
            "Set body→action to 24 to separate the groups.",
            "Raise card padding from 16 to 24 to restore the outside/inside ratio.",
            "Check that nothing else shifted; only three numbers changed.",
          ],
          result: "The same content, the same type sizes, now reading as two groups inside a roomy card.",
        },
        commonMistakes: [
          {
            mistake: "Equal spacing between all elements",
            why: "No grouping signal survives; everything reads as a list.",
            fix: "Make intra-group spacing smaller than inter-group spacing.",
          },
          {
            mistake: "Shrinking type to fit a cramped card",
            why: "The card is too tight; shrinking type damages the content.",
            fix: "Increase padding and reduce internal gaps.",
          },
          {
            mistake: "Using borders to separate every row",
            why: "Lines add visual noise that competes with the content.",
            fix: "Separate with space; use a line only for long tables.",
          },
        ],
        resources: [
          {
            title: "Nathan Curtis — Space in design systems",
            kind: "READING",
            citation: "Curtis, N. (2018). 'Space in Design Systems', EightShapes.",
            note: "The clearest writing on spacing scales and how they are chosen.",
          },
          {
            title: "Josef Müller-Brockmann — Grid Systems in Graphic Design",
            kind: "BOOK",
            citation: "Müller-Brockmann, J. (1981). Grid Systems in Graphic Design. Niggli.",
            note: "Where the idea of a rhythm made from a single unit comes from.",
          },
        ],
        quiz: {
          title: "Spacing",
          passMark: 70,
          questions: [
            {
              prompt: "A card looks cramped. What is the most likely cause?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "Type is too large", why: "Shrinking type treats a layout symptom." },
                { key: "b", label: "Padding is not large enough relative to internal gaps", correct: true, why: "Content needs room to sit inside the card." },
                { key: "c", label: "The card needs a stronger border", why: "Adds noise without fixing space." },
                { key: "d", label: "The colour is too dark", why: "Unrelated to perceived density." },
              ],
              explanation: "Card padding should run 1.5–2× the largest internal gap.",
            },
            {
              prompt: "Select every rule that holds for a spacing scale.",
              kind: "MULTI",
              options: [
                { key: "a", label: "Values come from a fixed set of increments", correct: true, why: "That is what makes it a scale." },
                { key: "b", label: "Intra-group spacing is smaller than inter-group", correct: true, why: "Proximity is the grouping signal." },
                { key: "c", label: "Section spacing stays consistent across a page", correct: true, why: "Rhythm comes from repetition." },
                { key: "d", label: "Every possible pixel value should be available", why: "That defeats the purpose of a scale." },
              ],
              explanation: "A scale is a constraint, and constraints are what produce rhythm.",
            },
            {
              prompt: "what should card padding be relative to its largest internal gap?",
              kind: "SHORT",
              answerKey: ["1.5", "2", "twice", "1.5-2", "double"],
              explanation: "Roughly 1.5–2×, so content has room to sit inside the card.",
            },
          ],
        },
        task: {
          title: "Rebuild a cramped layout",
          brief:
            "Take a screen that feels dense — your own or one you use daily. Rebuild it using only a 4px spacing scale, with intra-group spacing smaller than inter-group, and no new borders.",
          deliverable: "Before and after screenshots plus a table of the spacing values you used.",
          effortMins: 45,
          rubric: [
            { criterion: "All spacing values come from the scale", weight: 35, levels: ["all", "mostly", "arbitrary"] },
            { criterion: "Grouping is legible without added borders", weight: 40, levels: ["clear", "partly", "unreadable"] },
            { criterion: "Type sizes unchanged", weight: 25, levels: ["unchanged", "one changed", "shrunk to fit"] },
          ],
        },
      },
      {
        title: "Colour with a job: semantic tokens over palettes",
        type: "READING",
        readingMinutes: 12,
        summary:
          "A palette is a set of colours; a system is a set of meanings. This lesson separates the two, and covers contrast, dark mode and the failure mode where every status is the same shade of blue.",
        objectives: [
          "Define semantic tokens that survive a theme change",
          "Meet WCAG contrast in both themes without changing hue families",
          "Reserve colour for meaning rather than decoration",
        ],
        keyTerms: [
          { term: "Semantic token", definition: "A name for a role (`danger-surface`) rather than a value (`red-500`)." },
          { term: "Contrast ratio", definition: "Luminance ratio between two colours; 4.5:1 is the WCAG AA body-text minimum." },
          { term: "Tone", definition: "Lightness of a hue, used to build a ramp from surface to text." },
          { term: "Accent", definition: "The single colour that means 'action' in a given product." },
        ],
        body: `## Two layers, never one

**Layer 1 — the ramp.** For each hue, define a tone ramp: 50, 100, 200 … 900. These are values, with no meaning.

**Layer 2 — the tokens.** Name roles: \`surface\`, \`surface-raised\`, \`border\`, \`text\`, \`text-muted\`, \`accent\`, \`danger\`, \`success\`, \`warning\`.

Components only ever use layer 2. This is what makes dark mode a mapping exercise rather than a redesign: the tokens stay, the ramp values behind them change.

\`\`\`css
:root {
  --surface: var(--ink-0);
  --text: var(--ink-900);
  --danger: var(--crimson-600);
}
[data-theme="dark"] {
  --surface: var(--ink-950);
  --text: var(--ink-50);
  --danger: var(--crimson-400);   /* lighter, to hold contrast on dark */
}
\`\`\`

## Contrast is not a checkbox

4.5:1 for body text, 3:1 for large text and UI boundaries. In dark mode the common failure is reusing the light-mode accent, which was tuned against white and now vibrates against near-black. Lighten it two steps on the ramp and re-check.

Do not "solve" contrast by making everything black and white. A system where the only distinction is lightness has no room to signal state.

## Colour only where it means something

Colour is the most expensive signal you have, because it is the one colour-blind users lose first and the one that degrades in bright sunlight.

- **Accent** — one per product. If everything is accented, nothing is.
- **Status** — success, warning, danger, plus a neutral. Never more, and never rely on hue alone: pair with an icon or a word.
- **Everything else** — neutral. A dashboard where every metric has its own hue is a dashboard nobody can read.

## The failure mode to avoid

Three statuses, three shades of the same blue. It passes a contrast check and fails its only job. If a colour cannot be named in one word by a new user, it is decoration.

### Test

Screenshot the UI, convert to greyscale, and look again. If state is still legible, colour is doing a job. If it is not, colour was carrying meaning alone — which no colour-blind user will ever see.`,
        workedExample: {
          title: "Making dark mode without a redesign",
          steps: [
            "Inventory every hard-coded colour in components.",
            "Replace each with a semantic token, keeping the light-mode appearance identical.",
            "Define the token values for the dark theme using the same ramps, lightened where needed.",
            "Check contrast for body text, muted text and UI borders in both themes.",
            "Convert both themes to greyscale and verify status is still distinguishable.",
          ],
          result: "A theme switch that changes one attribute on the root element, with contrast verified rather than assumed.",
        },
        commonMistakes: [
          {
            mistake: "Using palette values directly in components",
            why: "Every theme change becomes a search-and-replace across the codebase.",
            fix: "Route every colour through a semantic token.",
          },
          {
            mistake: "Keeping the light-mode accent in dark mode",
            why: "It was tuned against white and fails contrast on near-black.",
            fix: "Lighten two steps on the ramp and re-check.",
          },
          {
            mistake: "Encoding status only in hue",
            why: "Colour-blind users and greyscale screenshots lose the meaning entirely.",
            fix: "Pair colour with an icon or a label.",
          },
        ],
        resources: [
          {
            title: "WCAG 2.2 — Contrast (Minimum)",
            kind: "REFERENCE",
            href: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html",
            note: "The normative text, including the large-text exception.",
          },
          {
            title: "Radix Colors — understanding the scale",
            kind: "REFERENCE",
            href: "https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale",
            note: "A worked explanation of tone ramps and semantic mapping.",
          },
        ],
        quiz: {
          title: "Semantic colour",
          passMark: 70,
          questions: [
            {
              prompt: "Why do components reference semantic tokens rather than palette values?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "They are shorter to type", why: "Not the reason." },
                { key: "b", label: "A theme change becomes a mapping, not a rewrite", correct: true, why: "The role stays; the value behind it changes." },
                { key: "c", label: "They are required by WCAG", why: "WCAG sets contrast, not naming." },
                { key: "d", label: "They render faster", why: "No measurable difference." },
              ],
              explanation: "Tokens separate meaning from value, which is what makes theming possible.",
            },
            {
              prompt: "Select every way to keep status legible for colour-blind users.",
              kind: "MULTI",
              options: [
                { key: "a", label: "Pair colour with an icon", correct: true, why: "A second channel carries the meaning." },
                { key: "b", label: "Pair colour with a text label", correct: true, why: "Words survive greyscale and hue confusion." },
                { key: "c", label: "Keep status to a small, fixed set", correct: true, why: "Fewer hues are easier to distinguish and remember." },
                { key: "d", label: "Use more saturated colours", why: "Saturation does not add a second channel." },
              ],
              explanation: "Never encode meaning in hue alone.",
            },
          ],
        },
        task: {
          title: "Tokenise one screen",
          brief:
            "Take a screen with hard-coded colours and replace every one with a semantic token. Define both themes, verify contrast in both, then view it in greyscale.",
          deliverable: "The token table, both theme screenshots, and a greyscale screenshot with a note on what survived.",
          effortMins: 40,
          rubric: [
            { criterion: "No hard-coded colours remain in components", weight: 35, levels: ["none", "a few", "many"] },
            { criterion: "Contrast verified in both themes", weight: 35, levels: ["measured", "eyeballed", "not checked"] },
            { criterion: "Status legible in greyscale", weight: 30, levels: ["fully", "partly", "lost"] },
          ],
        },
      },
    ],
  },
  {
    title: "States & Motion",
    lessons: [
      {
        title: "States nobody designs, and users always find",
        type: "READING",
        readingMinutes: 13,
        summary:
          "Empty, loading, error, partial, offline, and too-much-data. This lesson designs each one explicitly, because the states you skip are the ones users screenshot when something goes wrong.",
        objectives: [
          "Design all seven states for any data view",
          "Write an empty state that tells the user what to do next",
          "Make errors recoverable without losing the user's work",
        ],
        keyTerms: [
          { term: "Empty state", definition: "What the screen shows when there is no data yet — the first impression of the product." },
          { term: "Skeleton", definition: "A placeholder shaped like the content that is loading." },
          { term: "Optimistic update", definition: "Showing the expected result before confirmation, with rollback on failure." },
          { term: "Partial failure", definition: "Some data loaded and some did not; the most common real-world state." },
        ],
        body: `## Seven states, for every view

1. **Happy** — data present, everything working. The one everyone designs.
2. **Empty (first run)** — no data because the user has not started. This is a marketing surface: explain the value and give one action.
3. **Empty (filtered)** — no data because the query excluded everything. Different copy, and a way to clear filters.
4. **Loading** — skeleton in the shape of the content, not a spinner over whitespace.
5. **Error** — recoverable: a retry, and the user's input preserved.
6. **Partial** — some rows loaded; show what arrived, mark what did not, do not fail the whole view.
7. **Offline** — cached data plus a clear statement of its age.

Most teams design state 1 and ship states 2–7 as whatever the framework happens to render. That is why users distrust systems.

## Empty states earn their space

A first-run empty state is the only screen where the user has no context. It needs three things, in this order:

- **What this is** — one sentence.
- **Why it matters** — one sentence.
- **One action** — a button, not a menu.

Do not illustrate. A friendly mascot where a primary action should be is a screen that failed. If the empty state is longer than the content it replaces, cut it.

Filtered empty states are different: they need *"No results for 'invoice'. [Clear filter]"* — naming the query, and offering the exit.

## Errors are a conversation

\`Something went wrong\` is not an error message; it is an admission that you did not handle it. A useful error says three things:

1. **What happened**, in the user's terms.
2. **What it means for them** — did their work save?
3. **What to do now** — retry, contact, or continue without it.

The critical detail is data preservation. If a submit fails, the form must still contain what they typed. Losing input on error teaches users to distrust every form.

## Partial failure is the normal case

A dashboard with six widgets, where two fail, should render four and mark two. Failing the whole page because one endpoint timed out is a choice — and a bad one. Mark the failed regions, offer a retry per region, and keep the rest usable.`,
        workedExample: {
          title: "Designing the empty state for an invoices list",
          steps: [
            "Write the first sentence: what this list is.",
            "Write the second: what changes once an invoice exists.",
            "Choose one primary action, named as a verb.",
            "Add a secondary line only if there is a real alternative path.",
            "Check it at 320px width: the action must remain above the fold.",
          ],
          result: "An empty state that fits in two sentences and one button, and which is shorter on a phone than the content it will eventually hold.",
        },
        commonMistakes: [
          {
            mistake: "Shipping a spinner in the middle of empty space",
            why: "Layout jumps when data arrives and the page feels broken while loading.",
            fix: "Use skeletons matching the final layout.",
          },
          {
            mistake: "One empty state for both first-run and filtered",
            why: "The user who filtered needs to clear the filter, not create their first record.",
            fix: "Separate the two, and name the query that returned nothing.",
          },
          {
            mistake: "Clearing the form on a failed submit",
            why: "It destroys the user's work and teaches them not to trust the product.",
            fix: "Preserve input and show the error beside the field.",
          },
        ],
        resources: [
          {
            title: "Nielsen Norman Group — empty states",
            kind: "READING",
            citation: "Nielsen Norman Group, articles on empty states and error message guidelines.",
            note: "Decades of usability evidence; the empty-state research is directly actionable.",
          },
          {
            title: "WCAG 2.2 — Error identification",
            kind: "REFERENCE",
            href: "https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html",
            note: "Requirement 3.3.1: errors must be described in text.",
          },
        ],
        quiz: {
          title: "States",
          passMark: 70,
          questions: [
            {
              prompt: "What distinguishes a filtered empty state from a first-run empty state?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "Filtered states should be illustrated", why: "Illustration is rarely the answer." },
                { key: "b", label: "A filtered state should name the query and offer to clear it", correct: true, why: "The user needs the exit, not onboarding." },
                { key: "c", label: "They are the same state", why: "They have opposite remedies." },
                { key: "d", label: "Filtered states should hide the filter bar", why: "That removes the fix." },
              ],
              explanation: "Filtered emptiness is a dead end the user must be able to leave.",
            },
            {
              prompt: "Select every thing a useful error message must say.",
              kind: "MULTI",
              options: [
                { key: "a", label: "What happened, in user terms", correct: true, why: "Without it the user cannot act." },
                { key: "b", label: "Whether their work was saved", correct: true, why: "This is the first question anyone asks." },
                { key: "c", label: "What to do next", correct: true, why: "An error without a next step is a dead end." },
                { key: "d", label: "The stack trace", why: "Useful in logs, harmful in UI." },
              ],
              explanation: "Cause, consequence, next action — and no internals.",
            },
            {
              prompt: "what should happen to a form's contents when submission fails?",
              kind: "SHORT",
              answerKey: ["preserve", "preserved", "keep", "remain", "stay"],
              explanation: "Input must be preserved so the user's work is not lost.",
            },
          ],
        },
        task: {
          title: "Design all seven states",
          brief:
            "Pick a data view you have built. Produce a mock for all seven states: happy, first-run empty, filtered empty, loading, error, partial and offline.",
          deliverable: "Seven frames plus one sentence per frame on how a user recovers from that state.",
          effortMins: 55,
          rubric: [
            { criterion: "All seven states present", weight: 30, levels: ["seven", "five or six", "fewer"] },
            { criterion: "Empty states give one clear action", weight: 25, levels: ["clear", "ambiguous", "none"] },
            { criterion: "Errors preserve user input", weight: 25, levels: ["preserved", "unclear", "cleared"] },
            { criterion: "Partial and offline handled distinctly", weight: 20, levels: ["distinct", "merged", "missing"] },
          ],
        },
      },
      {
        title: "Motion that means something",
        type: "READING",
        readingMinutes: 10,
        summary:
          "Animation either explains a change in state or decorates one. This lesson covers the four legitimate uses of motion, the durations that feel right, and the accessibility setting you must respect.",
        objectives: [
          "Choose durations from a scale rather than by feel",
          "Use movement to explain a spatial or state change",
          "Respect prefers-reduced-motion without removing information",
        ],
        keyTerms: [
          { term: "Easing", definition: "The acceleration curve of a transition; determines whether it feels mechanical or natural." },
          { term: "Continuity", definition: "Motion that shows where an element came from or went to." },
          { term: "Reduced motion", definition: "A user preference to minimise non-essential animation." },
          { term: "Perceived performance", definition: "How fast something feels, which motion can improve or damage." },
        ],
        body: `## Four jobs motion can do

1. **Explain a state change** — a panel sliding from the edge shows where it came from and where it will return.
2. **Preserve context** — a card expanding into a detail view keeps the user oriented during navigation.
3. **Direct attention** — a single subtle move to a new element after an action, used once.
4. **Signal a completed action** — a checkmark that draws quickly, confirming the click registered.

If your animation is not doing one of those four, it is doing the fifth thing: making the interface slower.

## Durations that feel right

- **Micro-feedback** (button press, toggle): 100–150 ms
- **Small transitions** (tooltip, dropdown): 150–200 ms
- **Panel / sheet**: 250–320 ms
- **Page-level or full-screen**: 300–400 ms
- **Anything over 500 ms** — there had better be a reason, and the reason is rarely good.

Easing: use a single standard curve for most transitions — something like \`cubic-bezier(0.22, 0.61, 0.36, 1)\` — and a slight overshoot only for playful moments. Linear motion reads as mechanical; the universal complaint "it feels cheap" usually traces back to linear easing.

## Animate transform and opacity

Animating \`width\`, \`top\` or \`margin\` triggers layout on every frame and drops frames on mid-range phones. Animate \`transform\` and \`opacity\`, which the compositor can handle. If you must animate size, use \`scale\` where the distortion is acceptable, or reserve layout animation for a single element.

## Reduced motion is a requirement

\`\`\`css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
\`\`\`

This is not a nicety. For users with vestibular disorders, parallax and large sliding transitions cause real nausea. But reduced motion must not remove *information*: if a spinner is the only loading indicator, keep a static one. Replace movement with a cross-fade or an instant state change, never with nothing.`,
        workedExample: {
          title: "Fixing an interface that feels slow",
          steps: [
            "Record the interaction and step through the frames.",
            "Measure durations: if anything exceeds 400 ms, list it.",
            "Reassign durations from the scale above.",
            "Replace animated layout properties with transform and opacity.",
            "Add a reduced-motion media query and check the flow still makes sense.",
          ],
          result: "The same interaction, now under 300 ms and smooth on mid-range hardware, with motion preference respected.",
        },
        commonMistakes: [
          {
            mistake: "Animating margin or width for layout shifts",
            why: "It forces layout recalculation on every frame and janks on real devices.",
            fix: "Animate transform and opacity.",
          },
          {
            mistake: "Using linear easing for UI",
            why: "It reads as mechanical and makes short transitions feel abrupt.",
            fix: "Use one standard ease-out curve across the product.",
          },
          {
            mistake: "Removing all feedback for reduced-motion users",
            why: "They lose the confirmation that an action worked.",
            fix: "Replace movement with instant state changes or cross-fades.",
          },
        ],
        resources: [
          {
            title: "MDN — prefers-reduced-motion",
            kind: "REFERENCE",
            href: "https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion",
            note: "Includes the recommended universal override.",
          },
          {
            title: "Material Design — motion duration and easing",
            kind: "REFERENCE",
            href: "https://m2.material.io/design/motion/speed.html",
            note: "Useful baseline durations, though the durations here are shorter.",
          },
        ],
        quiz: {
          title: "Motion",
          passMark: 70,
          questions: [
            {
              prompt: "Which properties should you animate for smooth transitions?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "width and height", why: "They trigger layout on every frame." },
                { key: "b", label: "transform and opacity", correct: true, why: "The compositor handles them without layout work." },
                { key: "c", label: "margin and padding", why: "Layout properties; expensive." },
                { key: "d", label: "top and left", why: "Layout properties; expensive." },
              ],
              explanation: "Transform and opacity avoid layout and repaint.",
            },
            {
              prompt: "Select every legitimate job for interface motion.",
              kind: "MULTI",
              options: [
                { key: "a", label: "Explaining a state change", correct: true, why: "Continuity is the primary use." },
                { key: "b", label: "Preserving context during navigation", correct: true, why: "The user stays oriented." },
                { key: "c", label: "Confirming an action registered", correct: true, why: "Micro-feedback reduces uncertainty." },
                { key: "d", label: "Making a page feel premium", why: "That is decoration, not a job." },
              ],
              explanation: "Explain, orient, direct, confirm — everything else is cost.",
            },
          ],
        },
        task: {
          title: "Audit and re-time an interaction",
          brief:
            "Record a flow in your product — opening a modal, expanding a row, completing a form. Measure every animation, reassign durations from the scale, and add a reduced-motion path.",
          deliverable: "Before and after recordings, a table of old and new durations, and evidence the reduced-motion path still communicates state.",
          effortMins: 35,
          rubric: [
            { criterion: "Durations reassigned from a scale", weight: 35, levels: ["all", "most", "none"] },
            { criterion: "Layout properties replaced with transform/opacity", weight: 35, levels: ["all", "some", "none"] },
            { criterion: "Reduced-motion path tested", weight: 30, levels: ["tested", "added only", "missing"] },
          ],
        },
      },
    ],
  },
];
