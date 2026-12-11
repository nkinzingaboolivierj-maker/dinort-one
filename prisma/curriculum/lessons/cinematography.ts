import type { Module } from "./types";

/** Cinematography — light, lens and coverage, taught as decisions with consequences. */
export const cinematography: Module[] = [
  {
    title: "Light",
    lessons: [
      {
        title: "One light, placed with intent",
        type: "READING",
        readingMinutes: 12,
        summary:
          "A single source, correctly placed, teaches more than five badly controlled ones. This lesson covers the three decisions behind any key light — height, angle, ratio — and how each one changes the meaning of a face.",
        objectives: [
          "Place a key light using height, angle and ratio deliberately",
          "Predict how angle changes the reading of a face",
          "Control the shadow side with a deliberate ratio",
        ],
        keyTerms: [
          { term: "Key light", definition: "The primary source that establishes direction and intensity." },
          { term: "Ratio", definition: "Brightness difference between the lit and shadow side of the subject." },
          { term: "Falloff", definition: "How quickly light intensity drops with distance." },
          { term: "Catchlight", definition: "The reflection of the source in the subject's eye; the eye's anchor point." },
        ],
        body: `## Three decisions

Every key light, from a window to a five-figure panel, is defined by three numbers you can reason about:

1. **Height** — above, level with, or below eye line.
2. **Angle** — frontal, 45°, or side-on.
3. **Ratio** — how much darker the shadow side is than the lit side.

## Height changes authority

- **Above the eye line** (30–45°) — the classic; reads as natural, slightly flattering, suggests height.
- **Level with the eyes** — neutral, confrontational; useful for direct address.
- **Below eye line** — inverts the shadow pattern; reads as threat or unease. Use sparingly, because an audience notices it immediately.

## Angle changes the subject

- **Frontal** — flattens; removes shadow; reads as open, occasionally flat or clinical.
- **45°** — the portrait standard; gives shape without losing the eyes.
- **Side (90°)** — splits the face; reads as division, secrecy or inner conflict. A beautiful light, but it is a *statement*, not a default.

## Ratio is the emotional dial

A low ratio (2:1 or 3:1) — soft, comedic, safe.
A medium ratio (4:1 to 8:1) — dramatic, serious.
A high ratio (16:1+) — threatening, or a noir statement.

Practically: the ratio is set by the *fill*, not the key. Adding fill lightens the shadow; removing it darkens. If you are chasing the ratio with the key, you are probably changing the exposure too — which is why so many first attempts look blown out on one side and dead on the other.

## Falloff is distance

Near the source, light drops fast; far away, it drops slowly. If you want the background to fall into darkness, move the key closer to the subject. If you want the whole room evenly lit, move it back. That single move does more than most diffusion choices.

## The catchlight is a compass

A small bright point in the eye tells the audience where the light is, and, more importantly, tells them the eyes are alive. A face with no catchlight reads as dead, no matter how well exposed.

### A first setup

One source at 45° and 30° above eye line, just outside the frame. A white bounce card opposite it, at arm's length, as fill. A black flag behind the subject to stop spill on the background. That is a complete portrait light.`,
        workedExample: {
          title: "Changing the meaning of a portrait with two moves",
          steps: [
            "Set the key at 45° horizontal, 30° above eye line, no fill. Note the ratio on the shadow side.",
            "Add a bounce at arm's length opposite the key; observe the ratio dropping to roughly 3:1.",
            "Move the key to 90° and remove the bounce; observe a split, high-ratio face.",
            "Check the catchlight position in both setups.",
            "Choose the ratio that serves the scene, not the one that looks most dramatic.",
          ],
          result: "Two portraits of the same person with the same lens, reading as entirely different characters.",
        },
        commonMistakes: [
          {
            mistake: "Adding fill by turning up the key",
            why: "It raises the lit side and blows highlights instead of lifting shadows.",
            fix: "Add a bounce or a separate fill; keep the key unchanged.",
          },
          {
            mistake: "Placing the key too high",
            why: "The eyes go into shadow and the subject reads as ill.",
            fix: "Keep the source at or slightly above eye line unless the situation demands otherwise.",
          },
          {
            mistake: "Using a side light as a default",
            why: "A split face is a statement and becomes repetitive.",
            fix: "Reserve hard side light for the moment it means something.",
          },
        ],
        resources: [
          {
            title: "Ross Lowell — Matters of Light & Depth",
            kind: "BOOK",
            citation: "Lowell, R. (1992). Matters of Light & Depth. Lowel-Light.",
            note: "Practical, equipment-agnostic lighting reasoning.",
          },
          {
            title: "American Cinematographer — lighting diagrams",
            kind: "REFERENCE",
            citation: "American Cinematographer, published lighting diagrams and interviews.",
            note: "Real setups from released films, with diagrams.",
          },
        ],
        quiz: {
          title: "Key light placement",
          passMark: 70,
          questions: [
            {
              prompt: "What sets the lighting ratio on a face?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "The key light's intensity", why: "Raising it blows the lit side rather than lifting shadows." },
                { key: "b", label: "The amount of fill on the shadow side", correct: true, why: "The ratio is the relationship between key and fill." },
                { key: "c", label: "The lens aperture", why: "It changes exposure, not the ratio." },
                { key: "d", label: "The background distance", why: "It affects falloff, not facial ratio." },
              ],
              explanation: "Fill controls the shadow side; the key establishes direction.",
            },
            {
              prompt: "Select every effect of placing the key at 90° to the subject.",
              kind: "MULTI",
              options: [
                { key: "a", label: "The face is split by shadow", correct: true, why: "One side lit, one side dark." },
                { key: "b", label: "It reads as a deliberate statement", correct: true, why: "The pattern is strong and noticeable." },
                { key: "c", label: "It removes the catchlight", why: "The catchlight still appears, just from the side." },
                { key: "d", label: "It can suggest division or secrecy", correct: true, why: "That is the conventional reading." },
              ],
              explanation: "Split lighting is meaning, not a default.",
            },
          ],
        },
        task: {
          title: "One light, five ratios",
          brief:
            "Photograph or film the same person with one key light at 45°, no fill, then add fill in four steps. Keep the key, lens and distance identical.",
          deliverable: "Five stills in order with the ratio you estimate for each, plus a sentence on which one you would choose for a confession scene.",
          effortMins: 40,
          rubric: [
            { criterion: "Key unchanged across all five", weight: 35, levels: ["identical", "minor drift", "changed"] },
            { criterion: "Ratio progression is visible and ordered", weight: 40, levels: ["clear steps", "some steps", "no change"] },
            { criterion: "Choice justified by scene meaning", weight: 25, levels: ["justified", "stated", "absent"] },
          ],
        },
      },
    ],
  },
  {
    title: "Lens & Coverage",
    lessons: [
      {
        title: "Focal length is a decision about distance",
        type: "READING",
        readingMinutes: 11,
        summary:
          "Focal length does not just zoom; it changes the relationship between subject and background, and it changes how comfortable the subject is. This lesson covers choosing a lens by the space you have and the distance you want to hold.",
        objectives: [
          "Choose focal length from subject distance and background compression goals",
          "Predict perspective distortion at close range",
          "Cover a scene without changing the emotional contract",
        ],
        keyTerms: [
          { term: "Focal length", definition: "The optical property that determines field of view for a given sensor." },
          { term: "Perspective distortion", definition: "Apparent size change from distance, not from focal length itself." },
          { term: "Compression", definition: "Background appearing larger relative to subject, from increased distance." },
          { term: "Coverage", definition: "The set of shots that will let an editor build the scene." },
        ],
        body: `## The thing most tutorials get wrong

Focal length does not cause perspective distortion. **Distance does.** If you stand in the same place and change lenses, cropping is all that changes. The wide-lens-big-nose effect comes from standing close, not from the wide lens.

Which means: choose your distance first, then pick the focal length that frames what you want from there. Actors feel distance; a camera 40 cm from a face produces a different performance than one 3 m away.

## What each range does

- **24–28mm** — space feels large; the subject must be managed or distorted. Use for establishing geography and interior chaos.
- **35mm** — a natural "observer" lens; wide enough to include context without distortion.
- **50mm** — approximates human attention; the classic conversational lens.
- **85mm** — flatters; compresses the background; comfortable working distance for faces.
- **135mm+** — isolates; enormous compression; requires distance, which can be hard on interiors.

## Compression is a storytelling tool

A long lens makes the background appear closer to the subject, which visually flattens space and makes a person feel embedded in a location. A wide lens separates them from the background. Ask what the scene means: is this person part of this place, or passing through it?

## Coverage with a contract

A scene needs a master, an over-shoulder pair, and a close. But the discipline is that **the lens contract must not change mid-scene** unless the change means something.

If the conversation is shot on a 50mm and the insert is a 24mm, that insert says "the world just got bigger" — which is fine if that is the intent, and confusing if it is just because the space was tight.

### Coverage checklist

- Master that establishes geography without cutting.
- One shot per participant at the same distance and lens, so the edit is fair.
- A close on whoever has the turn.
- Two inserts of hands or objects for the editor to breathe with.
- Match the lens contract; break it deliberately or not at all.`,
        workedExample: {
          title: "Choosing a lens for a two-person scene in a small room",
          steps: [
            "Measure the room: note the maximum distance you can get from either face.",
            "If the max distance is under 1 m, accept a 35mm and plan for background separation via lighting.",
            "If 2 m is available, a 50mm gives a fair, comfortable frame for both.",
            "Shoot one over-shoulder each at the same distance and lens so neither character is favoured.",
            "Add one wide at 24mm only if geography is genuinely unclear to the audience.",
          ],
          result: "A scene that cuts fairly, keeps the lens contract, and still explains the room.",
        },
        commonMistakes: [
          {
            mistake: "Blaming a wide lens for a distorted face",
            why: "The distortion comes from standing too close.",
            fix: "Move back and use a longer lens.",
          },
          {
            mistake: "Shooting over-shoulders at different distances",
            why: "The nearer subject appears larger and the edit is emotionally unfair.",
            fix: "Match distance and lens for each side of the coverage.",
          },
          {
            mistake: "Changing lens sizes mid-scene for variety",
            why: "Each change reads as a statement the scene may not intend.",
            fix: "Keep the contract; break it only for meaning.",
          },
        ],
        resources: [
          {
            title: "American Cinematographer Manual",
            kind: "BOOK",
            citation: "American Society of Cinematographers, American Cinematographer Manual (10th ed.).",
            note: "Technical depth on optics and format relationships.",
          },
          {
            title: "Cooke Optics — lens / perspective explainers",
            kind: "REFERENCE",
            citation: "Cooke Optics technical articles on perspective and depth of field.",
            note: "Manufacturer material, but accurate on the physics.",
          },
        ],
        quiz: {
          title: "Lenses",
          passMark: 70,
          questions: [
            {
              prompt: "What actually causes the exaggerated nose on a close-up face?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "A wide focal length", why: "A wide lens merely crops more of a distant scene." },
                { key: "b", label: "Standing close to the subject", correct: true, why: "Perspective is a function of distance." },
                { key: "c", label: "A large aperture", why: "Aperture affects depth of field, not perspective." },
                { key: "d", label: "A cheap lens", why: "Optical defects differ from perspective distortion." },
              ],
              explanation: "Distance determines perspective; focal length only crops.",
            },
            {
              prompt: "Select every reason to keep the same lens for both sides of a conversation.",
              kind: "MULTI",
              options: [
                { key: "a", label: "So neither character appears favoured", correct: true, why: "Size and distance read as power." },
                { key: "b", label: "So the edit does not signal a change the scene does not intend", correct: true, why: "Lens changes are statements." },
                { key: "c", label: "So compression is consistent", correct: true, why: "Background relationship stays stable." },
                { key: "d", label: "Because different lenses look wrong", why: "They do not; they are just meaningful." },
              ],
              explanation: "Consistency is fairness in coverage.",
            },
          ],
        },
        task: {
          title: "One subject, three distances",
          brief:
            "Photograph the same person from the same framing at 0.5 m, 1.5 m and 3 m, changing focal length to keep the head the same size in frame. Then compare the backgrounds.",
          deliverable: "Three stills with the distances labelled, plus a note on what distance did that the lens did not.",
          effortMins: 35,
          rubric: [
            { criterion: "Head size is consistent across the three", weight: 40, levels: ["consistent", "close", "inconsistent"] },
            { criterion: "Distance and focal length both recorded", weight: 30, levels: ["both", "one", "neither"] },
            { criterion: "Note distinguishes perspective from cropping", weight: 30, levels: ["correct", "partly", "wrong"] },
          ],
        },
      },
    ],
  },
];
