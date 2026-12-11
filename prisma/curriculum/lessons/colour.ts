import type { Module } from "./types";

/** Colour grading — scopes, contrast, skin, and the discipline of matching. */
export const colour: Module[] = [
  {
    title: "Scopes & Contrast",
    lessons: [
      {
        title: "Reading scopes instead of guessing",
        type: "READING",
        readingMinutes: 13,
        summary:
          "A monitor lies and a room changes. Scopes do not. This lesson covers what the waveform, vectorscope and histogram each answer, and the three readings that catch a bad grade before a client does.",
        objectives: [
          "Read a waveform to place black and white points deliberately",
          "Use a vectorscope to check skin tone consistency",
          "Distinguish a crushed shadow from a stretched one",
        ],
        keyTerms: [
          { term: "Waveform", definition: "Luma (or RGB) levels of every pixel plotted by horizontal position." },
          { term: "Vectorscope", definition: "Chroma of every pixel plotted by hue and saturation." },
          { term: "Histogram", definition: "Distribution of levels across the frame, without positional information." },
          { term: "Clipping", definition: "Detail lost because a channel hit its maximum or minimum." },
        ],
        body: `## Three scopes, three questions

- **Waveform** — *where* in the frame is each brightness. Positional. Use it to place black and white points and to see if a sky is clipping on one side.
- **Vectorscope** — *what hue and saturation* each pixel has. Use it for skin tone consistency across shots.
- **Histogram** — *how much* of the frame sits at each level. Use it to spot a contrast curve that has been pushed too far.

A grade is not finished until all three agree with your intention.

## Black and white points

In Rec.709, legal range is roughly 0–100 IRE for luma (16–235 for 8-bit code values in video range). A common mistake is setting the black point at absolute zero, which clips shadow detail into a flat black shape — and on a phone screen, the difference between 0 and 4 is invisible.

Practical approach:

1. Look at the waveform. Find the darkest significant area — not the true black of a lens cap, but the shadow of the subject.
2. Raise or lower the black point so that shadow sits around 2–5 IRE, keeping texture.
3. Find the brightest significant area. Place it near 95–100 IRE, only clipping specular highlights.
4. Check the histogram: a wall of pixels at either end means detail is gone, not that contrast is high.

## Skin tones on the vectorscope

The skin line runs from roughly the 10 o'clock to 11 o'clock direction on a standard vectorscope. The goal is not a fixed point — different skin has different natural chroma — but **consistency** across shots in the same scene.

If shot A's skin sits on the line and shot B's sits rotated toward green, no amount of matching brightness will make the pair read as the same scene. Rotate B back toward the line first.

## Contrast without crushing

"Flat" and "crushed" are opposite failures and often appear in the same grade:

- **Flat** — the whole image sits in the middle of the waveform. Fix by moving black and white points apart.
- **Crushed** — detail destroyed at the low end. Fix by lifting the *toe* of the curve, not the whole image.
- **Blown** — detail destroyed at the high end. Fix by pulling the shoulder, not the gain.

Understanding *where* on the curve the damage is happening is what separates grading from dragging sliders.

### A useful habit

Grade on a calibrated monitor if you have one. If you do not, keep the scopes open and trust them over your eyes — and check the final frame on a phone at 50% brightness, which is how most of the audience will see it.`,
        workedExample: {
          title: "Finding a bad grade in three readings",
          steps: [
            "Open the waveform. Note the darkest significant shadow and brightest significant highlight.",
            "If the shadow is at 0 IRE with no texture, lift the toe by 3–5 IRE.",
            "Open the vectorscope. Check skin tone against the skin line for each person in the frame.",
            "If one person's skin sits off the line while another is on it, you have a white-balance problem, not a grade problem.",
            "Open the histogram. A vertical wall at either end means clipping; pull the curve back.",
          ],
          result: "Three specific faults identified and corrected, rather than a global 'looks better' adjustment.",
        },
        commonMistakes: [
          {
            mistake: "Grading to zero black",
            why: "It clips shadow detail into flat shapes and looks wrong on OLED phones.",
            fix: "Place significant shadows at 2–5 IRE with texture intact.",
          },
          {
            mistake: "Using saturation to fix a contrast problem",
            why: "Saturation does not add separation in luma; it only makes what is there louder.",
            fix: "Fix the curve first, then decide on saturation.",
          },
          {
            mistake: "Trusting the monitor in a bright room",
            why: "Ambient light changes perceived contrast by a large margin.",
            fix: "Trust the scopes; verify on a phone at typical brightness.",
          },
        ],
        resources: [
          {
            title: "Alexis Van Hurkman — Color Correction Handbook",
            kind: "BOOK",
            citation: "Van Hurkman, A. (2013). The Color Correction Handbook, 2nd ed. Peachpit.",
            note: "The scopes chapter is the standard reference.",
          },
          {
            title: "DaVinci Resolve manual — video scopes",
            kind: "TOOL",
            citation: "Blackmagic Design, DaVinci Resolve Reference Manual, 'Using Scopes'.",
            note: "Free PDF with exact scope behaviours for each mode.",
          },
        ],
        quiz: {
          title: "Scopes",
          passMark: 70,
          questions: [
            {
              prompt: "Which scope tells you where in the frame a highlight is clipping?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "Histogram", why: "It gives distribution, not position." },
                { key: "b", label: "Waveform", correct: true, why: "It plots levels by horizontal position." },
                { key: "c", label: "Vectorscope", why: "It plots hue and saturation." },
                { key: "d", label: "Parade only", why: "Parade is a waveform variant; the waveform answer is the general one." },
              ],
              explanation: "The waveform is positional; a bright band on the right is a clipping sky on the right.",
            },
            {
              prompt: "Select every true statement about the vectorscope.",
              kind: "MULTI",
              options: [
                { key: "a", label: "It plots hue and saturation", correct: true, why: "That is its definition." },
                { key: "b", label: "Skin tones should sit near the skin line", correct: true, why: "The line gives a reference direction, though natural chroma varies." },
                { key: "c", label: "Consistency across shots matters more than an exact point", correct: true, why: "Matching within a scene is the goal." },
                { key: "d", label: "It shows shadow detail", why: "That is the waveform's job." },
              ],
              explanation: "Vectorscope = chroma. Consistency beats an absolute target.",
            },
            {
              prompt: "where should significant shadows sit in IRE so texture survives?",
              kind: "SHORT",
              answerKey: ["2-5", "2 to 5", "3", "4", "above 0"],
              explanation: "Roughly 2–5 IRE: dark, but with detail preserved.",
            },
          ],
        },
        task: {
          title: "Diagnose three grades",
          brief:
            "Take three shots with different problems — one flat, one crushed, one with a skin-tone mismatch. Diagnose each using scopes only, write down the fault, then fix it.",
          deliverable: "Three before/after stills with scope screenshots and one sentence per shot naming the fault.",
          effortMins: 50,
          rubric: [
            { criterion: "Diagnosis cites the scope evidence", weight: 45, levels: ["specific readings", "general", "guessed"] },
            { criterion: "Fixes address the actual fault", weight: 35, levels: ["targeted", "partly", "global sliders"] },
            { criterion: "Skin consistency addressed in the vectorscope", weight: 20, levels: ["addressed", "mentioned", "ignored"] },
          ],
        },
      },
    ],
  },
  {
    title: "Looks & Matching",
    lessons: [
      {
        title: "Matching shots is harder than making a look",
        type: "READING",
        readingMinutes: 12,
        summary:
          "A look applied to a mismatched scene looks like a filter. This lesson covers the four mismatches that break a sequence, and the order in which to fix them so the look actually holds.",
        objectives: [
          "Identify white balance, exposure, contrast and saturation mismatches separately",
          "Fix mismatches in the order that avoids redoing work",
          "Apply a look only after matching",
        ],
        keyTerms: [
          { term: "White balance", definition: "The assumed colour of light; determines what neutral looks like." },
          { term: "Shot matching", definition: "Making consecutive shots read as the same light, time and place." },
          { term: "Look", definition: "A deliberate style applied after matching, e.g. a warm print emulation." },
          { term: "Node order", definition: "The sequence of operations; wrong order locks in errors." },
        ],
        body: `## Four mismatches, one order

Fix in this order, because each step depends on the previous one:

1. **White balance.** Get neutral grey to be neutral. Everything downstream assumes this is true.
2. **Exposure.** Match the subject's brightness, not the frame's average.
3. **Contrast.** Match the curve shape — black point, white point, toe and shoulder.
4. **Saturation.** Match chroma intensity last, because saturation interacts with all of the above.

Applying a look before matching is the most common professional mistake: you build a grade you like on shot A, apply it to shot B, and shot B fails — and now you cannot tell whether the failure was the look or the shot.

## What "matched" actually means

Two shots are matched when a cut between them does not announce itself. That is not the same as identical scopes. A wide shot and a close-up will never have identical waveforms, because they contain different proportions of sky and face. Match the *subject*:

- The subject's skin should be the same hue and roughly the same luma in both.
- Ambient colour should be consistent in direction, even if intensity differs.
- The black point should sit at the same level, so shadows feel continuous.

## Node order that saves hours

\`\`\`
1. Balance (white balance + exposure)
2. Match (contrast + saturation to neighbouring shots)
3. Look (creative grade)
4. Output (colour space transform, legal range)
\`\`\`

Doing the look in its own node means you can disable it in one click to see the matched image underneath — and that is the only reliable way to check whether the look is doing too much.

## The look itself

A look is a decision about light quality and colour bias, applied consistently:

- **Print emulation** — warm highlights, softer toe, slight halation.
- **Cool modern** — teal shadows, neutral highlights, higher contrast.
- **Filmic low contrast** — lifted toe, rolled-off shoulder, desaturated greens.

Whatever you choose, apply it once, globally, and check every scene against the same reference frame. A look that only works on one scene is a gradient, not a grade.`,
        workedExample: {
          title: "Matching two shots before adding a look",
          steps: [
            "Disable all creative nodes so you are looking at the balanced image.",
            "White balance shot B to match shot A using a grey reference in each.",
            "Match the subject's luma by eye and confirm on the waveform.",
            "Match black point and curve shape, then saturation last.",
            "Cut between them five times. If the cut announces itself, find which of the four mismatches remains.",
          ],
          result: "Two shots that cut invisibly, with the look applied afterwards and independently checked against a reference frame.",
        },
        commonMistakes: [
          {
            mistake: "Applying a look before matching",
            why: "You can no longer tell whether a failure is the look or the shot.",
            fix: "Balance, match, then look — in separate nodes.",
          },
          {
            mistake: "Matching frame averages instead of subjects",
            why: "Different framing means different proportions of sky and face.",
            fix: "Match the subject's skin luma and hue.",
          },
          {
            mistake: "Matching with saturation first",
            why: "Saturation interacts with contrast and exposure, so it changes when they change.",
            fix: "Match saturation last.",
          },
        ],
        resources: [
          {
            title: "Cullen Kelly — colour management and grading technique",
            kind: "VIDEO",
            citation: "Cullen Kelly, grading tutorials (YouTube channel).",
            note: "Explanations of node structures and colour-managed workflows.",
          },
          {
            title: "Steve Hullfish — The Art and Technique of Digital Color Correction",
            kind: "BOOK",
            citation: "Hullfish, S. (2012). The Art and Technique of Digital Color Correction, 2nd ed. Focal Press.",
            note: "Interviews with working colourists; strong on shot matching.",
          },
        ],
        quiz: {
          title: "Shot matching",
          passMark: 70,
          questions: [
            {
              prompt: "In what order should mismatch fixes be applied?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "Saturation, contrast, exposure, white balance", why: "Reversed; each step depends on the previous." },
                { key: "b", label: "White balance, exposure, contrast, saturation", correct: true, why: "Neutral first, then brightness, then curve, then chroma." },
                { key: "c", label: "Look first, then match", why: "You lose the ability to diagnose what failed." },
                { key: "d", label: "Whatever the scopes show first", why: "Order matters for reasons beyond observation." },
              ],
              explanation: "Balance → exposure → contrast → saturation, with the look in its own node.",
            },
            {
              prompt: "Select every reason matching frame averages fails.",
              kind: "MULTI",
              options: [
                { key: "a", label: "Wide and close shots contain different proportions of sky", correct: true, why: "Identical averages imply different subjects." },
                { key: "b", label: "The subject is what the eye tracks", correct: true, why: "Match the face, not the frame." },
                { key: "c", label: "Averages hide where the deviation is", correct: true, why: "An average is positional-blind." },
                { key: "d", label: "Averages cannot be measured", why: "They can be; they are just the wrong target." },
              ],
              explanation: "Match the subject; the frame average will follow.",
            },
          ],
        },
        task: {
          title: "Match before you style",
          brief:
            "Take two shots from different times of day. Match them with no creative look applied, then add a look in a separate node and check both against a reference frame.",
          deliverable: "Before/after stills of the match alone, then with the look, plus a note on which mismatch was hardest.",
          effortMins: 50,
          rubric: [
            { criterion: "Match achieved with look disabled", weight: 40, levels: ["cuts invisibly", "close", "still mismatched"] },
            { criterion: "Look applied in its own node", weight: 30, levels: ["separate", "mixed in", "absent"] },
            { criterion: "Continuity checked across more than one scene", weight: 30, levels: ["checked", "one scene", "unchecked"] },
          ],
        },
      },
    ],
  },
];
