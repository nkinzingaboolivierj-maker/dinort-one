/**
 * Tailoring & garment construction.
 *
 * The rule for this course: a lesson must change what someone does at the
 * machine tomorrow. Measurements, grain, seam allowance, tension, finishing —
 * the parts that decide whether a garment fits or merely closes.
 */

import type { Course } from "../index";

export const TAILORING: Course = {
  slug: "world-tailoring",
  title: "Tailoring: Measure, Draft, Sew, Fit",
  description:
    "Garment construction from the tape measure to the final press — why cloth has a grain, how a pattern is drafted from real measurements, and how to fix a garment that pulls, gapes or hangs wrong.",
  skill: "Tailoring",
  level: "BEGINNER",
  hours: 8,
  modules: [
    {
      title: "Cloth before stitches",
      lessons: [
        {
          title: "Grain, stretch and why a garment twists",
          type: "READING",
          readingMinutes: 11,
          summary:
            "Woven cloth behaves differently along its two directions, and every fitting problem you have blamed on your own body starts here. Cut on the wrong grain and the garment will twist, drop and never hang straight — no amount of unpicking will save it.",
          objectives: [
            "Identify warp (lengthwise grain), weft (crosswise) and true bias on a piece of fabric",
            "Explain why patterns are cut on the lengthwise grain",
            "Predict how a bias-cut panel will behave when hung",
          ],
          keyTerms: [
            { term: "Warp / lengthwise grain", definition: "The threads running parallel to the selvedge; the stable direction." },
            { term: "Weft / crosswise grain", definition: "Threads woven across the warp; gives slightly more stretch." },
            { term: "Bias", definition: "45° to the grain; the direction of maximum stretch." },
            { term: "Selvedge", definition: "The finished edge where the weft turns back; never cut it into a seam." },
          ],
          workedExample: {
            title: "The skirt that hangs crooked",
            steps: [
              "A student cuts a skirt front on the crosswise grain because the pattern piece fits the fabric better that way.",
              "Crosswise grain has more give, so the panel stretches side-to-side under its own weight.",
              "After a day's wear the hem drops unevenly at one side and the side seams swing forward.",
              "Re-cutting the same panel on the lengthwise grain fixes it. The fabric was never at fault.",
            ],
            result: "Grain decides how a garment falls. Fit problems that appear only after wearing are usually grain problems.",
          },
          commonMistakes: [
            {
              mistake: "Cutting 'around' a stain or a print without checking grain lines",
              why: "The garment will hang wrong and cannot be corrected afterwards.",
              fix: "Lay the pattern piece with its grain arrow parallel to the selvedge first, then work around the flaw.",
            },
            {
              mistake: "Using the selvedge as a seam allowance because it will not fray",
              why: "The selvedge is denser and less elastic than the body of the cloth, so the seam puckers and pulls.",
              fix: "Trim the selvedge off before cutting; finish the raw edge properly instead.",
            },
          ],
          body: `## Cloth is not a sheet of paper

Woven fabric is a grid of threads. Lengthwise threads (**warp**) are held under tension on the loom, so they are strong and stable. Crosswise threads (**weft**) interlace over and under, so they have a little more give. Everything else about how cloth behaves follows from that asymmetry.

### Finding the grain without a pattern

1. **Selvedge** tells you the warp direction immediately — warp runs parallel to it.
2. **Tear test:** snip the fabric and tear across. It tears along a weft thread, giving you a true crosswise edge. Torn edges are honest; cut edges are not.
3. **Bias stretch test:** pull gently in three directions. The direction that gives most is the 45° bias.

### Why patterns are cut on the lengthwise grain

Gravity pulls downward. A garment hangs along its warp, where the cloth is strongest and least stretchy, so it keeps its length and its vertical lines. Cut crosswise, the same fabric creeps sideways and the garment *grows* where you did not want it to.

Bias-cut panels are the deliberate exception: a bias-cut skirt stretches into a fluid drape that follows the body. That is a design choice with a cost — bias garments must be hung for at least 24 hours before the hem is levelled, because they keep dropping. **Hem a bias garment on the day you cut it and you will re-hem it in a month.**

### A note on *kudoda* as a trade

In a tailoring workshop the fabric is the expensive input and the time is the margin. Good grain discipline is not fussiness; it is the difference between a garment that needs one fitting and one that comes back three times. Professionals mark the grain on every pattern piece and refuse to cut when the cloth is not on grain — even when the customer is waiting.

> If the cloth is skewed, straighten it before cutting: grip opposite corners and pull along the bias until the two selvedges align.
`,
          resources: [
            { title: "Aldrich — Metric Pattern Cutting for Women's Wear", kind: "BOOK", citation: "Aldrich W., Metric Pattern Cutting for Women's Wear, 6th ed., Wiley-Blackwell, 2015.", free: false },
            { title: "Threads Magazine — understanding fabric grain", kind: "READING", citation: "Threads (Taunton Press), fabric grain and layout guides.", free: false },
          ],
          quiz: {
            title: "Grain and drape",
            passMark: 70,
            questions: [
              {
                prompt: "Which direction has the most stretch in a woven fabric?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Lengthwise (warp)", why: "Warp is held under tension on the loom and is the most stable." },
                  { key: "b", label: "Crosswise (weft)", why: "It has some give but not the most." },
                  { key: "c", label: "True bias, 45°", correct: true, why: "The diagonal lets both thread systems rotate, maximising stretch." },
                  { key: "d", label: "All directions equally", why: "That describes a knit, not a woven." },
                ],
                explanation: "Bias is the stretch direction; that is why bias binding curves so well.",
              },
              {
                prompt: "Why must a bias-cut skirt hang before hemming?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "To let the fabric dry", why: "Moisture is not the issue unless you are shrinking it deliberately." },
                  { key: "b", label: "Bias panels elongate under their own weight, so the hem line keeps moving", correct: true, why: "The diagonal structure allows gradual stretch until it settles." },
                  { key: "c", label: "To let the seam allowance shrink", why: "Seam allowances do not shrink on their own." },
                  { key: "d", label: "It is tradition with no practical reason", why: "There is a concrete mechanical reason." },
                ],
                explanation: "Bias stretch is progressive; the garment must find its final length first.",
              },
              {
                prompt: "A seam sewn with the selvedge included puckers. Why?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "The selvedge is denser and less elastic than the body cloth", correct: true, why: "The two layers feed differently, so the seam draws up." },
                  { key: "b", label: "The thread is the wrong colour", why: "Colour has no mechanical effect." },
                  { key: "c", label: "The needle is blunt", why: "That causes skipped stitches or holes, not this specific puckering." },
                  { key: "d", label: "The fabric is too old", why: "Age is not the mechanism." },
                ],
                explanation: "Trim selvedges off; never sew them into a seam.",
              },
            ],
          },
          task: {
            title: "Prove grain on three fabrics",
            brief:
              "Take three fabrics you have (a woven cotton, a knit, a print). On each: mark and label warp, weft and bias; tear one crosswise edge to show a true grainline; pull-test and record which direction gave most. Then write one sentence per fabric on how you would lay a pattern piece.",
            deliverable: "Three labelled fabric swatches plus a three-row layout note.",
            effortMins: 35,
            rubric: [
              { criterion: "Warp/weft/bias correctly labelled on all three", weight: 45, levels: ["One fabric", "Two", "Three", "Three plus tear test shown"] },
              { criterion: "Stretch observations recorded, not guessed", weight: 30, levels: ["Absent", "Vague", "Recorded", "Recorded with a comparison"] },
              { criterion: "Layout sentence is actionable", weight: 25, levels: ["Generic", "Partly specific", "Specific", "Specific and names the risk avoided"] },
            ],
          },
        },
        {
          title: "Measure once, correctly, and never guess again",
          type: "READING",
          readingMinutes: 12,
          summary:
            "Nine measurements, taken properly, will draft a bodice that fits on the first try. Taken carelessly they will produce a garment that is unwearable in a way no alteration can fix — because the error is in the relationship between numbers, not in one number.",
          objectives: [
            "Take the twelve core body measurements with the tape level and snug but not tight",
            "Explain why circumference measurements must be taken over the fullest point",
            "Distinguish body measurement, ease, and finished garment measurement",
          ],
          keyTerms: [
            { term: "Ease", definition: "The difference between body and garment; wearing ease allows movement, design ease creates shape." },
            { term: "Apex", definition: "The bust point; drafts fail when the apex is misjudged vertically." },
            { term: "Nape", definition: "The bone at the base of the neck; the anchor for back length." },
            { term: "Natural waist", definition: "The narrowest point, found by bending sideways, not by guessing." },
          ],
          workedExample: {
            title: "The jacket that gaped at the bust",
            steps: [
              "Bust measured 96 cm over a thin shirt; the pattern was drafted with 4 cm wearing ease → 100 cm finished.",
              "The wearer's actual over-garment measurement with the jacket's intended shirt was 101 cm.",
              "The jacket closed but pulled; the button stance gaped and the armholes bit.",
              "Correct fix: re-measure over the intended underlayer (101 cm), or add 5 cm ease, not by letting out the side seams — which would have thrown the armhole off.",
            ],
            result: "Measure over the clothes the garment will be worn with. Ease is a decision, not an accident.",
          },
          commonMistakes: [
            {
              mistake: "Measuring the waist at the top of the hip because the client 'wears it there'",
              why: "Drafting formulas assume the natural waist; using another point skews the whole bodice length.",
              fix: "Find the natural waist with a tie or by bending sideways, then draft, then adjust the wearing position.",
            },
            {
              mistake: "Pulling the tape tight to get a 'slimmer' number",
              why: "It compresses soft tissue, so the garment is drafted too small and cannot be worn comfortably.",
              fix: "Snug enough to stay level, loose enough to slide one finger under.",
            },
          ],
          body: `## Numbers are the pattern

A pattern is a set of relationships between measurements. Change one number and the shape changes; take one wrong and the shape is wrong in a place you did not measure. This is why careful measuring is not admin — it is most of the work.

### The core set

**Girths:** bust/chest (over the fullest point), natural waist, hip (20 cm below the waist, over the fullest point), neck base.
**Lengths:** nape to waist, shoulder to waist (front, over the apex), waist to knee, waist to floor (for skirts), sleeve length (shoulder point to wrist, arm slightly bent).
**Widths:** shoulder tip to tip, back width (armhole to armhole across the shoulder blades), upper arm circumference.

### Three habits that make the numbers trustworthy

1. **Tape level.** A tape that dips at the back is the most common error and adds 2–4 cm to the bust reading while losing it at the hip. Use a mirror or a second pair of hands.
2. **Measure the intended underlayer.** A coat measured over a vest will not close over a jumper.
3. **Record which side and note asymmetry.** Most bodies differ by a centimetre or two; draft to the larger side and note the adjustment.

### Body, ease, finished

Three different numbers, constantly confused:

| Term | Meaning | Example |
|---|---|---|
| Body measurement | The person | Bust 96 cm |
| Wearing ease | Room to breathe and move | +4 cm |
| Design ease | The style | +2 cm for a fitted jacket |
| **Finished measurement** | What the pattern paper adds up to | **102 cm** |

A pattern's printed finished measurement is the honest number. Check it against the body plus intended ease before cutting. If a pattern does not print it, measure the pattern pieces across the bust line, subtract seam allowances, double it — and you have the truth.

> Industry habit worth copying: write the client's name, the date, and the underlayer on the measurement sheet. A measurement without context is a guess with decimal places.
`,
          resources: [
            { title: "Aldrich — measurement charts", kind: "REFERENCE", citation: "Aldrich W., Metric Pattern Cutting, appendix: standard body measurement charts.", free: false },
            { title: "ISO 8559 — Size designation of clothes", kind: "REFERENCE", citation: "ISO 8559-1:2017, Size designation of clothes — Part 1: Anthropometric definitions for body measurement.", free: false },
          ],
          quiz: {
            title: "Measuring and ease",
            passMark: 70,
            questions: [
              {
                prompt: "A bust measures 96 cm and the pattern adds 4 cm wearing and 2 cm design ease. What is the finished bust?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "96 cm", why: "That is the body measurement, with no ease at all." },
                  { key: "b", label: "100 cm", why: "That includes wearing ease only." },
                  { key: "c", label: "102 cm", correct: true, why: "96 + 6 cm total ease = 102 cm." },
                  { key: "d", label: "108 cm", why: "That double-counts the ease." },
                ],
                explanation: "Finished = body + wearing ease + design ease.",
              },
              {
                prompt: "How should the natural waist be located?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "At the top of the hip bones", why: "That is the high hip, below the natural waist." },
                  { key: "b", label: "By bending sideways — the crease is the natural waist", correct: true, why: "Movement reveals the narrowest point reliably." },
                  { key: "c", label: "Where the client normally wears their trousers", why: "Wearing position is a design decision, not the drafting point." },
                  { key: "d", label: "Halfway between bust and knee", why: "A rough guess that fails on most bodies." },
                ],
                explanation: "Bend sideways: the crease marks it.",
              },
              {
                prompt: "Why does measuring over a thin shirt understate a jacket's needed size?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "The shirt changes the body's shape permanently", why: "It does not." },
                  { key: "b", label: "The garment must close over the underlayers it will actually be worn with", correct: true, why: "Ease must be measured over the real clothing stack." },
                  { key: "c", label: "Jackets are always cut large", why: "They are cut to measurements plus intended ease." },
                  { key: "d", label: "The tape stretches", why: "Not the reason here." },
                ],
                explanation: "Measure the body as it will be dressed.",
              },
            ],
          },
          task: {
            title: "Build a measurement sheet someone else could draft from",
            brief:
              "Take the core measurements on one person, plus the underlayer worn. Then compute the finished bust/waist/hip for a fitted garment with 6 cm bust ease, 3 cm waist ease and 5 cm hip ease. Mark any asymmetry you found and how you would handle it.",
            deliverable: "A dated sheet with the twelve measurements, the underlayer noted, the three finished measurements computed, and one asymmetry adjustment.",
            effortMins: 40,
            rubric: [
              { criterion: "Measurements taken level and recorded with units", weight: 40, levels: ["Missing units/level notes", "Most recorded", "All recorded", "All recorded plus underlayer and date"] },
              { criterion: "Ease arithmetic correct", weight: 35, levels: ["Wrong", "One right", "Two right", "All three right and shown as sums"] },
              { criterion: "Asymmetry handled explicitly", weight: 25, levels: ["Ignored", "Noticed only", "Noticed and noted", "Noticed, noted and drafted to the larger side"] },
            ],
          },
        },
      ],
    },
    {
      title: "Drafting, sewing and fitting",
      lessons: [
        {
          title: "From measurements to a block: the bodice in five steps",
          type: "READING",
          readingMinutes: 15,
          summary:
            "A bodice block is a rectangle with three darts and a curve. Draft it once, correctly, and every top you make afterwards is an adjustment of it rather than a fresh guess.",
          objectives: [
            "Draft a basic bodice block from body measurements",
            "Place bust, waist and shoulder darts where the body needs them",
            "Explain what a block is and why you keep it unchanged",
          ],
          keyTerms: [
            { term: "Block / sloper", definition: "A fitted, dart-corrected master pattern from which designs are derived." },
            { term: "Dart", definition: "A fold that removes excess fabric to shape the cloth to a curve." },
            { term: "Armscye", definition: "The armhole curve on the bodice." },
            { term: "Seam allowance", definition: "Extra cloth beyond the seam line; 1.5 cm standard, 1 cm on curves." },
          ],
          workedExample: {
            title: "Drafting the back bodice, numerically",
            steps: [
              "Back width = bust/4 + 1 cm ease. With bust 96 and 4 cm ease: 100/4 = 25 cm.",
              "Nape-to-waist = 41 cm sets the vertical length; mark the waist line at that distance.",
              "Shoulder slope: drop 4.5 cm over 13 cm of shoulder length — a slope, not a flat line.",
              "Waist dart intake = (bust/4 − waist/4) = 25 − 19.5 = 5.5 cm, split into a 3 cm dart and 2.5 cm at the side seam.",
            ],
            result: "Every curve is derived from a measurement. Nothing on a block is decoration.",
          },
          commonMistakes: [
            {
              mistake: "Altering the block itself for one design",
              why: "You lose the fitted reference and every later garment inherits the change.",
              fix: "Trace a copy from the block for each design; keep the block untouched.",
            },
            {
              mistake: "Putting the bust dart at the bust point",
              why: "A dart ending exactly at the apex produces a cone.",
              fix: "End the dart 2–3 cm short of the apex; the cloth needs room to curve.",
            },
          ],
          body: `## A block is a measuring instrument

A **block** (or sloper) is the closest-fitting pattern to the body with no design ease and no style — just darts where the body curves. You keep it exactly as drafted, trace from it every time, and never cut into it. Garments are then made by *manipulating* the block: moving darts, adding flare, changing necklines.

### The five drafting moves

1. **Set the rectangle.** Quarter-bust plus ease across; nape-to-waist down. Everything else is placed inside it.
2. **Mark the landmarks.** Bust line, waist line, shoulder point (half shoulder width from the neck, dropped by the shoulder slope), armscye depth.
3. **Draw the armscye.** A curve, not an arc: deeper at the back than the front, because the shoulder blade needs room.
4. **Place the darts.** Bust dart from the side seam toward the apex (stopping 2–3 cm short). Shoulder or neck dart at the back for the shoulder blade. Waist darts front and back totalling the difference between bust/4 and waist/4.
5. **Add seam allowance only at the end,** and only on the copy you will cut. Keep the block itself without allowances so future maths stays clean.

### Why darts exist at all

Cloth is flat; bodies are curved. A dart takes a wedge out of the flat cloth and folds it, turning a flat plane into a cone that can wrap a curve. The size of the dart is not a style choice — it is the **difference between two measurements** (bust girth and waist girth, for instance). If your dart intake is 8 cm and the body difference is 3 cm, the garment will pinch.

| Shape to fit | The dart that does it | Ends |
|---|---|---|
| Bust | Side or shoulder dart | 2–3 cm short of apex |
| Shoulder blade | Shoulder or neck dart at the back | Toward the blade |
| Waist | Front and back waist darts | At or just above waist |
| Hip curve | No dart — a curved side seam | Through the hip line |

### Fitting order, which nobody teaches first

Fix in this order, because each fixes the ones below it: **shoulder → bust → waist → hip → length**. Adjusting a hem before the shoulder line is right means re-doing the hem. Most beginners do it in exactly the wrong order and conclude they are bad at fitting.
`,
          resources: [
            { title: "Armstrong — Patternmaking for Fashion Design", kind: "BOOK", citation: "Armstrong H.J., Patternmaking for Fashion Design, 5th ed., Pearson, 2009, ch. 2–4.", free: false },
            { title: "Sure-Fit Designs — block drafting walkthrough", kind: "VIDEO", citation: "Sure-Fit Designs, bodice block drafting demonstrations.", free: false },
          ],
          quiz: {
            title: "Blocks and darts",
            passMark: 70,
            questions: [
              {
                prompt: "Bust 96 cm, waist 76 cm, 4 cm ease at the bust and 2 cm at the waist. What total dart intake at the waist does one quarter of the body need?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "5 cm", why: "That is the body difference alone, ignoring ease." },
                  { key: "b", label: "5.5 cm", correct: true, why: "(100/4) − (78/4) = 25 − 19.5 = 5.5 cm, then distributed between the dart and the side seam." },
                  { key: "c", label: "10 cm", why: "That would over-pinch." },
                  { key: "d", label: "3 cm", why: "Too little to shape the waist." },
                ],
                explanation: "Compute quarter-girths including ease: 25 − 19.5 = 5.5 cm, then distribute between dart and side seam.",
              },
              {
                prompt: "Why should a bust dart stop short of the apex?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "To save fabric", why: "It changes nothing about fabric use." },
                  { key: "b", label: "A dart ending at the apex forms a sharp cone instead of a smooth curve", correct: true, why: "Cloth needs room to curve over the point." },
                  { key: "c", label: "Because it is easier to sew", why: "Sewing is not the reason." },
                  { key: "d", label: "To keep the dart invisible", why: "Darts remain visible either way." },
                ],
                explanation: "Stop 2–3 cm short of the apex for a rounded shape.",
              },
              {
                prompt: "In what order should fitting adjustments be made?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Hem, then waist, then shoulders", why: "That is the common beginner order and forces rework." },
                  { key: "b", label: "Shoulder, bust, waist, hip, length", correct: true, why: "Each adjustment changes the ones below it, so fix from the top down." },
                  { key: "c", label: "Whatever is most visible first", why: "Visibility is not dependency." },
                  { key: "d", label: "Alphabetically by pattern piece", why: "Not a method." },
                ],
                explanation: "Top-down, because each fix shifts everything below.",
              },
            ],
          },
          task: {
            title: "Draft and test a bodice block",
            brief:
              "Draft a front and back bodice block from your measurement sheet, with darts and 1.5 cm seam allowance on the cutting copy only. Sew it in scrap cloth, put it on, and photograph or describe three fit faults. Adjust in the correct order and note what each change did.",
            deliverable: "The block (front and back), a scrap-cloth toile, and a fault list with the adjustment made for each.",
            effortMins: 120,
            rubric: [
              { criterion: "Block derived from stated measurements", weight: 35, levels: ["Guessed", "Partly derived", "Derived", "Derived and arithmetic shown"] },
              { criterion: "Darts placed and sized to fit the body", weight: 35, levels: ["Wrong place", "Approximate", "Correct", "Correct with intake justified by measurement"] },
              { criterion: "Faults identified and corrected in order", weight: 30, levels: ["Not listed", "Listed only", "Listed with fixes", "Listed, fixed top-down, effect noted"] },
            ],
          },
        },
        {
          title: "Tension, stitch length and the four faults you can hear",
          type: "READING",
          readingMinutes: 12,
          summary:
            "Most machine problems announce themselves as a sound or a stitch shape before they ruin a seam. Learning to read the stitch — and to test on scrap every time you change thread or fabric — is what separates a tailor from someone operating a machine.",
          objectives: [
            "Diagnose a seam from the stitch appearance (loops, knots, skipped stitches, puckering)",
            "Set tension, stitch length and needle size for a given fabric",
            "Explain the relationship between needle size, thread weight and fabric weight",
          ],
          keyTerms: [
            { term: "Bobbin tension", definition: "The lower thread tension, set by the bobbin case spring; adjusted rarely." },
            { term: "Stitch length", definition: "Millimetres per stitch; 2.5 mm is a general-purpose default." },
            { term: "Birdnesting", definition: "A tangle of thread under the fabric, usually a threading or bobbin fault." },
            { term: "Seam puckering", definition: "Draw-up along the seam, from tension, needle or feed faults." },
          ],
          workedExample: {
            title: "Reading a bad seam",
            steps: [
              "Loops on the underside: the top thread is not being pulled up properly — re-thread with the presser foot up so the tension discs close on the thread.",
              "Knots and loops on top: bobbin inserted the wrong way round or wound unevenly.",
              "Skipped stitches on a knit: a sharp needle is cutting the loop instead of passing between it — change to a ballpoint.",
              "Puckered fine fabric: needle too large, stitch too long, or tension too high. Test 10 cm on scrap and adjust one variable at a time.",
            ],
            result: "Change one variable, sew a 10 cm test, look at both sides. Guessing across three variables wastes more time than testing.",
          },
          commonMistakes: [
            {
              mistake: "Adjusting the bobbin screw first",
              why: "Upper threading and needle faults cause most problems; the bobbin is factory-set and easy to get wrong permanently.",
              fix: "Re-thread the top, check the needle, then test. Touch the bobbin case last.",
            },
            {
              mistake: "Sewing over pins",
              why: "It can break the needle, damage the timing, and mark the fabric.",
              fix: "Remove pins as you approach them, or use clips on delicate fabric.",
            },
          ],
          body: `## The machine is a negotiation between two threads

A lockstitch is formed when the upper thread is pulled down around the bobbin, and the two threads interlock **inside** the fabric. Tension is simply how evenly each side pulls. When one side pulls harder, the knot appears on the other side's surface — that is the diagnostic, and it is visible without taking anything apart.

### Read the stitch, then act

| What you see | Usual cause | First fix |
|---|---|---|
| Loops underneath | Top not seated in tension discs | Re-thread with the foot **up** |
| Loops on top | Bobbin wrong way, unevenly wound | Remove, rewind, reinsert |
| Knots mid-fabric (birdnest) | Thread not in the take-up lever | Re-thread completely |
| Skipped stitches | Wrong or blunt needle | Ballpoint for knits, sharp for wovens |
| Puckered seam | Tension high, stitch long, needle large | Reduce tension, shorten stitch, smaller needle |
| Wavy seam on knits | Stretched while sewing | Use a walking foot or stabilise with tape |

### Needle, thread and cloth must match

A needle must be large enough for the thread to pass through its eye and small enough not to leave a hole in the cloth. Lightweight cotton: 70/10 or 80/12 needle with 60s thread. Medium cotton: 80/12–90/14. Denim or canvas: 100/16–110/18. Knits: ballpoint or stretch needle, because a sharp point cuts the loop and causes ladders.

**Stitch length** is a design decision as much as a technical one: 2.5 mm general, 3–4 mm for topstitching and heavy fabric, 1.5–2 mm for fine fabric and curves, longest for basting (which you will remove anyway).

### Habits that save hours

1. **Always test on scrap of the actual fabric,** with the actual needle and thread, before the first real seam. Ten centimetres of test beats an hour of unpicking.
2. **Sew a seam sample and keep it** in the project notes with the settings written on it. When you return after a week, the settings are the thing you forgot.
3. **Press as you sew, not after.** A seam pressed open before the next one is crossed makes a flat garment; a pile of unpressed seams produces bulk that no final iron can remove.
4. **Listen.** A healthy machine is a steady rhythm. A thud, a tick or a change in pitch is a needle, a thread or a bobbin telling you something before the seam fails.
`,
          resources: [
            { title: "Schmetz — needle and fabric guide", kind: "REFERENCE", citation: "Schmetz needle systems, needle size and fabric type chart.", free: true },
            { title: "Bernina — tension basics", kind: "VIDEO", citation: "Bernina International, machine tension tutorials.", free: true },
          ],
          quiz: {
            title: "Machine diagnosis",
            passMark: 70,
            questions: [
              {
                prompt: "Loops appear on the underside of the seam. What is the most likely cause?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "The top thread is not seated in the tension discs", correct: true, why: "With no upper tension the bobbin thread pulls loops to the underside." },
                  { key: "b", label: "The stitch length is too long", why: "That changes stitch size, not where the knot sits." },
                  { key: "c", label: "The needle is too fine", why: "That causes skipped stitches or holes." },
                  { key: "d", label: "The presser foot pressure is too high", why: "It affects feeding, not this loop pattern." },
                ],
                explanation: "Re-thread with the presser foot raised so the discs grip the thread.",
              },
              {
                prompt: "Which needle for a cotton jersey?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Sharp 100/16", why: "Too large and it will cut the knit loops." },
                  { key: "b", label: "Ballpoint 80/12", correct: true, why: "A rounded point passes between loops instead of cutting them." },
                  { key: "c", label: "Leather needle", why: "Designed for leather, wrong for knits." },
                  { key: "d", label: "Any needle — the fabric is forgiving", why: "Knits ladder when the loop is cut." },
                ],
                explanation: "Ballpoint for knits; sharp for wovens.",
              },
              {
                prompt: "Fine fabric puckers with correct threading. Which change is the sensible first move?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Increase tension", why: "That will make puckering worse." },
                  { key: "b", label: "Reduce tension, shorten the stitch and fit a finer needle", correct: true, why: "All three reduce draw-up and hole size on fine cloth." },
                  { key: "c", label: "Sew faster", why: "Speed does not remove puckering." },
                  { key: "d", label: "Use heavier thread", why: "Heavier thread makes it worse." },
                ],
                explanation: "Lighter needle, lighter tension, shorter stitch — one change at a time on scrap.",
              },
            ],
          },
          task: {
            title: "Build a settings card from your own machine",
            brief:
              "Sew five 10 cm test seams on five different fabrics (light cotton, medium cotton, denim, jersey, a slippery synthetic). For each record needle size, thread, stitch length, tension setting, and a photograph or sketch of the stitch front and back. Note any fault and how you fixed it.",
            deliverable: "A five-row settings card with samples attached and one fixed fault documented.",
            effortMins: 50,
            rubric: [
              { criterion: "All five fabrics tested with settings recorded", weight: 40, levels: ["Two or fewer", "Three", "Four", "Five"] },
              { criterion: "Samples show both sides", weight: 30, levels: ["One side", "Sketch only", "Both sides", "Both sides plus notes written on the sample"] },
              { criterion: "Fault and fix documented with the variable changed", weight: 30, levels: ["No fault noted", "Fault noted", "Fault and fix", "Fault, fix and reason"] },
            ],
          },
        },
      ],
    },
  ],
};
