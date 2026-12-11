/**
 * Animation.
 *
 * Two ideas carry the craft — timing and spacing — and both can be demonstrated
 * with a bouncing ball before anyone opens Blender. The course stays on paper
 * and in software that is free, because the first bottleneck is not the tool.
 */

import type { Course } from "../index";

export const ANIMATION: Course = {
  slug: "world-animation",
  title: "Animation: Timing, Spacing and Weight",
  description:
    "Why an animation looks wrong before it looks pretty: spacing charts, arcs, anticipation and weight — practised on a bouncing ball, a walk cycle and a take, then carried into any software.",
  skill: "Animation",
  level: "BEGINNER",
  hours: 7,
  modules: [
    {
      title: "The grammar of movement",
      lessons: [
        {
          title: "Timing and spacing: the two dials you actually turn",
          type: "READING",
          readingMinutes: 13,
          summary:
            "Timing is how long a movement takes; spacing is where the drawing sits within that time. Get spacing wrong and a ball looks like it is floating regardless of how well it is drawn.",
          objectives: [
            "Explain the difference between timing and spacing with an example",
            "Read and draw a spacing chart (ease in, ease out, linear)",
            "Predict how a change in spacing changes perceived weight",
          ],
          keyTerms: [
            { term: "Timing", definition: "Number of frames a movement occupies." },
            { term: "Spacing", definition: "Distance between successive drawings within that time." },
            { term: "Ease in / ease out", definition: "Closely spaced drawings near the start or end of a move." },
            { term: "Slow in, slow out", definition: "Convention that makes a movement accelerate and decelerate rather than snap." },
          ],
          workedExample: {
            title: "One ball, three weights",
            steps: [
              "Ball A: positions spaced evenly, 8 frames to cross the screen — reads as weightless.",
              "Ball B: close spacing at the start, wide in the middle, close at the end — reads as a heavy ball pushed hard and slowing.",
              "Both are 8 frames. Only the spacing changed.",
              "Ball C: same as B but 12 frames — the same ball, now heavier and slower.",
            ],
            result: "Timing sets the duration; spacing sets the weight. They are independent dials.",
          },
          commonMistakes: [
            {
              mistake: "Making everything linear 'because it looks smoother'",
              why: "Nothing in the physical world moves at constant speed under friction or gravity, so linear reads as mechanical.",
              fix: "Add ease in and ease out, and keep linear only for constant-velocity mechanical motion — a conveyor, a scrolling line.",
            },
            {
              mistake: "Adding more drawings to fix a floaty movement",
              why: "The problem is the distribution, not the number of frames.",
              fix: "Redraw the spacing chart first; add or remove frames second.",
            },
          ],
          body: `## Two dials, not one

Beginners treat animation as "drawings in order". Professionals treat it as **duration** (timing) and **distribution** (spacing). The two are separate, and each produces a different effect.

- **Change timing only** → the same movement, faster or slower. A ball still falling like a ball, just heavier or lighter in time.
- **Change spacing only** → a different physical story in the same number of frames: thrown, dropped, pushed, or floating.

### Reading a spacing chart

A spacing chart is a line with tick marks for each drawing. The gap between ticks is the distance travelled between frames.

\`\`\`
linear          |—|—|—|—|—|—|—|        constant speed
ease out (start)|—|—|——|———|—|             fast, then settling
ease in (end)   |—|———|——|—|—|—|           starting slow, accelerating
both            |—|—|——|———|——|—|—|       a natural move
\`\`\`

If you can draw the spacing chart, you can animate the shot. If you cannot, no software will save it.

### The physical reasons

Under gravity, distance travelled per frame **increases** quadratically — 1, 3, 5, 7 units — which is why a falling object's spacing widens. Under friction, distance per frame **decreases**, so spacing tightens to a stop. Anything with mass needs **anticipation** before it moves and **settle** after it stops.

That is why a floaty animation feels weightless: the spacing has no acceleration anywhere, so there is no evidence of mass.

### Where to spend effort first

1. **Silhouette.** If the action is unreadable as a black shape, it is unreadable in colour.
2. **Key poses.** Blocks the story. Two excellent keys beat twelve mediocre inbetweens.
3. **Spacing.** Decides whether the movement reads as physical.
4. **Detail, texture, effects.** Last, and worth the least if the first three are wrong.

> Test for any shot: scrub it frame by frame and ask where the character *wants* to be. If the answer is "evenly spaced", the animation has no physics in it.
`,
          resources: [
            { title: "Williams — The Animator's Survival Kit", kind: "BOOK", citation: "Williams R., The Animator's Survival Kit, 2nd ed., Faber & Faber, 2009.", free: false },
            { title: "Blender — fundamentals of animation", kind: "VIDEO", href: "https://www.blender.org/support/tutorials/", citation: "Blender Foundation, official animation tutorials.", free: true },
          ],
          quiz: {
            title: "Timing and spacing",
            passMark: 75,
            questions: [
              {
                prompt: "A ball crosses the screen in 8 frames with even spacing. What does it read as?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Heavy and fast", why: "Heaviness needs acceleration or deceleration in the spacing." },
                  { key: "b", label: "Weightless or mechanical — constant speed, no physics", correct: true, why: "Nothing accelerates, so there is no evidence of mass." },
                  { key: "c", label: "Thrown upward", why: "An upward throw decelerates." },
                  { key: "d", label: "Correctly animated", why: "Even spacing is a deliberate special case, not the default." },
                ],
                explanation: "Linear spacing = no forces acting = floaty.",
              },
              {
                prompt: "Falling under gravity, how does spacing between frames change?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Stays constant", why: "That is constant velocity, not gravity." },
                  { key: "b", label: "Increases each frame (roughly 1, 3, 5, 7)", correct: true, why: "Acceleration increases distance per frame quadratically." },
                  { key: "c", label: "Decreases each frame", why: "That is friction or deceleration." },
                  { key: "d", label: "Increases then decreases symmetrically", why: "That describes an arc such as a bounce, not a fall." },
                ],
                explanation: "Gravity widens spacing as the object speeds up.",
              },
              {
                prompt: "To make the same movement read heavier without changing its path, you should:",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Add colour", why: "Colour does not change perceived weight." },
                  { key: "b", label: "Tighten spacing at the start and add settle at the end", correct: true, why: "Slow-out and settle communicate mass." },
                  { key: "c", label: "Add more detail to the drawing", why: "Detail does not change physics." },
                  { key: "d", label: "Render at higher resolution", why: "Resolution is unrelated to weight." },
                ],
                explanation: "Mass is communicated by acceleration and settle, not by rendering.",
              },
            ],
          },
          task: {
            title: "Bounce a ball three ways on paper",
            brief:
              "Draw a bouncing ball across 12 frames, three times on the same page: (1) even spacing; (2) correct gravity spacing with squash on impact; (3) a heavy ball — same 12 frames, tighter start, longer contact. Number every frame and write the spacing chart under each strip.",
            deliverable: "Three numbered strips of 12 frames with a spacing chart beneath each.",
            effortMins: 50,
            rubric: [
              { criterion: "Spacing differs meaningfully between the three", weight: 40, levels: ["Same spacing", "Minor change", "Clearly different", "Different and physically justified"] },
              { criterion: "Charts match the drawings", weight: 30, levels: ["Absent", "Approximate", "Matching", "Matching and labelled ease in/out"] },
              { criterion: "Squash and contact shown on impact", weight: 30, levels: ["Absent", "Partial", "Present", "Present with timing of squash and recovery"] },
            ],
          },
        },
        {
          title: "Anticipation, arcs and the take: making action readable",
          type: "READING",
          readingMinutes: 12,
          summary:
            "An action is only believable if the audience can predict it a fraction before it happens. Anticipation, arcs and holds do that work — and they are cheap, which is why omitting them is inexcusable.",
          objectives: [
            "Add anticipation and settle to an action and explain what each buys",
            "Explain why almost no movement in nature follows a straight line",
            "Build a 'take' with an anticipation, a hold and a reaction",
          ],
          keyTerms: [
            { term: "Anticipation", definition: "A preparatory move opposite to the main action." },
            { term: "Arc", definition: "A curved path; natural for anything hinged or thrown." },
            { term: "Hold", definition: "Repeated frames that create a pause; a held pose reads longer, not slower." },
            { term: "Take", definition: "A reaction shot: the character registers something before responding." },
          ],
          workedExample: {
            title: "A character picks up a heavy box — with and without anticipation",
            steps: [
              "Without: frame 1 standing, frame 8 holding the box. The audience never sees effort; it reads as a cut, not a lift.",
              "With: frames 1–3 a slight dip and a look down (anticipation), 4–9 lift along an arc, 10–12 a settle and a small overshoot as the weight is caught.",
              "Same 12 frames. The second version has effort in it.",
              "The dip costs three drawings and buys the entire read.",
            ],
            result: "Anticipation is the cheapest believability in animation — a few drawings that make the action inevitable.",
          },
          commonMistakes: [
            {
              mistake: "Moving a limb in a straight line between two poses",
              why: "Hinged joints trace arcs; straight-line interpolation reads as robotic.",
              fix: "Set the breakdown on the arc, then let the software interpolate between three points.",
            },
            {
              mistake: "Rushing the reaction",
              why: "If the character responds before the audience registers the cause, the beat is lost.",
              fix: "Hold the reaction pose; a hold reads as a pause in time, not as slow motion.",
            },
          ],
          body: `## Readability is a design problem

Animation is not movement; it is **legible** movement. The audience needs to know what is about to happen, see it happen, and understand what changed. Three tools do almost all of that work.

### Anticipation

Before a jump, the character crouches. Before a punch, the arm draws back. The preparatory move is opposite in direction to the main action, and it exists because bodies have mass: you cannot change momentum instantly. Anticipation also does the audience's work — it announces the action a beat early, so the eye is in the right place.

### Arcs

Almost nothing in the physical world moves in a straight line. A hand on a shoulder, a head turning, a thrown object under gravity — all trace curves. Straight-line motion reads as machinery. Practical habit: **always place at least one breakdown on the arc** between two keys; the interpolation will follow the curve you made.

### Holds

A hold is several identical frames. Beginners avoid them, believing stillness looks cheap. In fact a held pose is one of the most powerful tools available: it creates a pause, punctuates a joke, and gives the eye time to read a face. **A hold reads as time stopping briefly — a slow move reads as time stretching.** Different effects; use both.

### The take, in four beats

1. **Anticipation:** the character is doing something ordinary.
2. **Recognition:** a small move — head turn, eyes widening.
3. **The reaction:** the big pose, exaggerated.
4. **Settle:** return to a new normal.

The third beat is where the acting lives; the fourth is where belief lives. Skip the settle and every reaction feels like a pose rather than a response.

### Exaggeration is not excess

You exaggerate to make the underlying truth visible at a distance, not to make it bigger for its own sake. A tired person slumps *more* than anybody actually slumps, because the audience must read tiredness in a quarter second. The measure is not realism — it is **whether the idea lands**.

> The three-question check on any shot: can I tell what the character wants before it moves (anticipation), does the path look like it obeys physics (arcs), and does the moment land before the next beat (holds)?
`,
          resources: [
            { title: "Thomas & Johnston — The Illusion of Life", kind: "BOOK", citation: "Thomas F., Johnston O., The Illusion of Life: Disney Animation, Hyperion, 1981.", free: false },
            { title: "12 principles of animation — illustrated", kind: "READING", citation: "Vince L., 'Applying the 12 Principles of Animation', illustrated series.", free: true },
          ],
          quiz: {
            title: "Readable action",
            passMark: 75,
            questions: [
              {
                prompt: "A character is about to leap. What comes immediately before the leap?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "A settle", why: "A settle follows an action, not precedes it." },
                  { key: "b", label: "Anticipation — a crouch opposite in direction to the jump", correct: true, why: "It shows mass and announces the action to the audience." },
                  { key: "c", label: "A hold on the jump pose", why: "Hold comes after the action lands." },
                  { key: "d", label: "A straight-line interpolation to the peak", why: "That would read as mechanical." },
                ],
                explanation: "Opposite-direction preparation sells both mass and intention.",
              },
              {
                prompt: "Why place a breakdown on the arc between two keys?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "It reduces render time", why: "It does not." },
                  { key: "b", label: "It forces the interpolation along the curved path a hinged body actually takes", correct: true, why: "With three points on the arc, inbetweens follow it instead of cutting a chord." },
                  { key: "c", label: "It adds anticipation", why: "Anticipation is a separate, earlier move." },
                  { key: "d", label: "It removes the need for a hold", why: "Holds serve a different purpose." },
                ],
                explanation: "Arcs need a guide point, or the software draws a straight line.",
              },
              {
                prompt: "What does a hold communicate?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Slow motion", why: "A slow move communicates stretched time; a hold communicates a pause." },
                  { key: "b", label: "A pause or punctuation, giving the eye time to read", correct: true, why: "Repeated frames stop time briefly and let a pose land." },
                  { key: "c", label: "Low frame rate", why: "It is a deliberate choice, not a defect." },
                  { key: "d", label: "That the animator ran out of drawings", why: "It is one of the most intentional tools in the craft." },
                ],
                explanation: "Holds are punctuation, not laziness.",
              },
            ],
          },
          task: {
            title: "Animate a take in twelve drawings",
            brief:
              "Draw a character hearing bad news, in three beats (anticipation, recognition, reaction) plus a settle, over twelve numbered drawings. Mark your holds explicitly. Underneath, write which drawings are keys, which are breakdowns, and where the arcs are.",
            deliverable: "Twelve numbered drawings with keys/breakdowns/holds marked and a one-paragraph read-back.",
            effortMins: 55,
            rubric: [
              { criterion: "Four beats present and distinct", weight: 40, levels: ["Two", "Three", "Four", "Four with clear exaggeration in the reaction"] },
              { criterion: "Holds marked and used deliberately", weight: 25, levels: ["None", "Unmarked", "Marked", "Marked with the reason for each"] },
              { criterion: "Arcs present in at least two movements", weight: 35, levels: ["None", "One", "Two", "Two with the arc drawn on the page"] },
            ],
          },
        },
      ],
    },
  ],
};
