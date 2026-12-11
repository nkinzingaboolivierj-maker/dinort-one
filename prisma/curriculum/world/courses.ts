/**
 * World-subject courses.
 *
 * The Atlas names 192 subjects. These are the ones with authored lessons behind
 * them — real bodies, real quizzes, real tasks, real cited sources. A subject in
 * the Atlas without an entry here shows as "not authored yet", never as an empty
 * course with a nice title.
 */

import type { Course } from "../index";

export const WORLD_COURSES: Course[] = [
  // ── Natural sciences ──────────────────────────────────────────────────────
  {
    slug: "world-physics",
    title: "Physics: Measurement, Force and Energy",
    description:
      "The two ideas that make physics usable — that every measurement has an error, and that energy is conserved — taught with examples you can check at home.",
    skill: "Physics",
    level: "BEGINNER",
    hours: 5,
    modules: [
      {
        title: "Measurement and uncertainty",
        lessons: [
          {
            title: "Every measurement is an interval, not a number",
            type: "READING",
            readingMinutes: 12,
            summary:
              "A reading of 4.7 volts is not the voltage. It is a claim that the voltage lies somewhere near 4.7, and physics begins when you say how near.",
            objectives: [
              "Distinguish random error from systematic error",
              "Report a measurement with its uncertainty",
              "Explain why repeating a reading reduces one kind of error and not the other",
            ],
            keyTerms: [
              { term: "Random error", definition: "Scatter around the true value; averaging reduces it." },
              { term: "Systematic error", definition: "A consistent offset; averaging does nothing to it." },
              { term: "Resolution", definition: "The smallest change the instrument can show." },
              { term: "Precision", definition: "How tightly repeated readings agree with each other." },
            ],
            workedExample: {
              title: "Timing a fall with a phone stopwatch",
              steps: [
                "Five students time the same 1.0 m drop: 0.44, 0.47, 0.45, 0.46, 0.48 s.",
                "Mean = 0.46 s. Range = 0.04 s, so the spread is roughly ±0.02 s.",
                "The predicted time from t = √(2h/g) is 0.45 s — inside the spread.",
                "A reaction-time bias (students stop the watch late) shifts every reading the same way: that part is systematic, and averaging cannot remove it.",
              ],
              result: "Report 0.46 ± 0.02 s, and separately name the reaction-time bias.",
            },
            commonMistakes: [
              {
                mistake: "Writing more decimal places than the instrument can justify",
                why: "It signals precision the device does not have and misleads whoever reads it.",
                fix: "Round to the resolution of the instrument, then state the uncertainty.",
              },
              {
                mistake: "Calling everything 'human error'",
                why: "It explains nothing and cannot be corrected.",
                fix: "Name the mechanism: lag, parallax, drift, calibration, temperature.",
              },
            ],
            body: `## A number without an error is a rumour

Physicists do not argue about whether a measurement is right. They argue about how wrong it can be.

Take a ruler marked in millimetres. Reading it to "47 mm" is honest. Reading it to "47.23 mm" is theatre — the ruler cannot see the third decimal.

### Two kinds of wrong

**Random error** scatters. Repeat the reading and the scatter shrinks the average. A noisy scale, a shaking hand, a flickering display: all random.

**Systematic error** leans. Repeat the reading and it leans the same way every time. An uncalibrated scale reads 0.3 kg heavy on every weighing: averaging 20 readings gives you a very confident wrong answer.

> Precision is not accuracy. A stopped clock is precisely wrong twice a day.

### Reporting it

Write the value, then the uncertainty, then the unit:

\`\`\`
mass = 0.482 ± 0.003 kg
\`\`\`

Meaning: the true value is very unlikely to be outside that interval. If you cannot estimate the uncertainty, you have not finished measuring.

### Why this matters outside a lab

A clinic reporting "average waiting time 34 minutes" with no spread hides whether some patients waited three hours. A farm reporting "yield doubled" with no baseline hides whether the measurement method changed. **The interval is the honesty.**
`,
            resources: [
              { title: "BIPM — SI Brochure: measurement uncertainty", kind: "REFERENCE", citation: "Bureau International des Poids et Mesures, The International System of Units (SI), 9th edition, 2019.", free: true },
              { title: "NIST — Uncertainty of measurement results", kind: "READING", citation: "National Institute of Standards and Technology, uncertainty documentation.", free: true },
            ],
            quiz: {
              title: "Uncertainty",
              passMark: 70,
              questions: [
                {
                  prompt: "You weigh the same bag 10 times and get nearly identical readings, but the true mass is known to be 5 g lower. What is happening?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Large random error, small systematic error", why: "Identical readings mean small scatter." },
                    { key: "b", label: "Small random error, large systematic error", correct: true, why: "Tight scatter with a consistent offset is the signature of a calibration bias." },
                    { key: "c", label: "No error at all", why: "A consistent offset is still an error." },
                    { key: "d", label: "The bag changed mass", why: "Nothing in the data suggests that." },
                  ],
                  explanation: "Repeating removes scatter, not offset.",
                },
                {
                  prompt: "Which action reduces systematic error?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Taking more readings", why: "That reduces random error only." },
                    { key: "b", label: "Calibrating the instrument against a known standard", correct: true, why: "You must compare against something known to find a bias." },
                    { key: "c", label: "Rounding less", why: "Changes presentation, not bias." },
                    { key: "d", label: "Averaging with the median", why: "Still the same biased centre." },
                  ],
                  explanation: "Bias is found by comparison, not repetition.",
                },
                {
                  prompt: "A stopwatch reads to 0.01 s. Which report is honest?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "12.3456 s", why: "Impossible resolution." },
                    { key: "b", label: "12.35 s", correct: true, why: "Matches the instrument's resolution." },
                    { key: "c", label: "12 s", why: "Throws away real information." },
                    { key: "d", label: "About 12 and a bit", why: "Not a measurement." },
                  ],
                  explanation: "Report to the resolution, then state uncertainty.",
                },
              ],
            },
            task: {
              title: "Measure five times and report an interval",
              brief:
                "Measure one quantity five times with the instrument you have (mass, length, time, voltage, rainfall). Report the mean, the range, and one named systematic error. Do not round beyond what the instrument supports.",
              deliverable: "The five raw readings, the mean ± spread, and the named systematic error.",
              effortMins: 35,
              rubric: [
                { criterion: "Five raw readings shown", weight: 35, levels: ["five", "three", "only summary"] },
                { criterion: "Spread reported as a number", weight: 35, levels: ["range or sd", "vague", "absent"] },
                { criterion: "A specific systematic error named", weight: 30, levels: ["specific", "human error", "absent"] },
              ],
            },
          },
          {
            title: "Force, energy and why the two accounts agree",
            type: "READING",
            readingMinutes: 13,
            summary:
              "Newton tells you what happens next; energy tells you what is possible. Both are true, and using the right one turns an impossible calculation into a one-line answer.",
            objectives: [
              "State the difference between a force account and an energy account",
              "Compute kinetic and potential energy in a real example",
              "Explain why energy conservation cannot tell you how long something takes",
            ],
            keyTerms: [
              { term: "Newton", definition: "The force that accelerates 1 kg at 1 m/s²." },
              { term: "Joule", definition: "The energy transferred by 1 N acting over 1 m." },
              { term: "Potential energy", definition: "Energy stored by position in a field." },
              { term: "Work", definition: "Force times displacement in the direction of the force." },
            ],
            workedExample: {
              title: "A 40 kg sack lifted onto a 1.2 m truck bed",
              steps: [
                "Energy needed: E = mgh = 40 × 9.81 × 1.2 ≈ 471 J.",
                "Time is irrelevant to the energy; lifting it in 1 s or 10 s costs the same 471 J.",
                "Power is where time enters: 471 J in 2 s = 236 W.",
                "The force account asks a different question — how hard you must pull, given the ramp angle.",
              ],
              result: "Energy tells you the cost; power tells you the rate; force tells you the effort.",
            },
            body: `## Two bookkeeping systems for the same world

**Newton's account** tracks forces and accelerations. It answers *what happens next*, moment by moment. It is exact and it is work.

**The energy account** tracks a scalar that only moves between forms. It answers *what is possible*, without caring about the path or the time.

A ball rolling down a curved ramp is miserable in Newton's account and trivial in the energy account:

\`\`\`
mgh = ½mv²   →   v = √(2gh)
\`\`\`

Mass cancels. Shape of the ramp cancels. Only the height drop survives.

### What energy cannot tell you

Energy conservation will not tell you **how long** the descent took, or in **which direction** the ball goes at the bottom. It is a one-way statement: what goes in must come out.

That is precisely why it is powerful as a check. If your Newtonian calculation ends with more energy than it started with, you have made an arithmetic or sign error — no need to hunt further.

### Power, the rate that gets forgotten

\`\`\`
P = E / t
\`\`\`

Two people carry the same 20 kg up the same stairs. Same energy. The one who arrives first delivered more power. In the physical world, **power is what costs money** — a bigger pump, a thicker cable, a stronger motor.
`,
            resources: [
              { title: "Feynman Lectures, Vol. I — Work and Potential Energy", kind: "READING", citation: "R. P. Feynman, The Feynman Lectures on Physics, Volume I, ch. 4.", href: "https://www.feynmanlectures.caltech.edu/I_04.html", free: true },
              { title: "OpenStax College Physics", kind: "BOOK", citation: "OpenStax, College Physics 2e, Rice University.", href: "https://openstax.org/details/books/college-physics-2e", free: true },
            ],
            quiz: {
              title: "Force and energy",
              passMark: 70,
              questions: [
                {
                  prompt: "Two identical sacks are lifted to the same height, one in 2 s and one in 8 s. Compare energy and power.",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Same energy, different power", correct: true, why: "Energy depends on height, power on time." },
                    { key: "b", label: "Different energy, same power", why: "Backwards." },
                    { key: "c", label: "Both different", why: "Energy is identical." },
                    { key: "d", label: "Both the same", why: "Power differs by a factor of four." },
                  ],
                  explanation: "E = mgh is time-independent; P = E/t is not.",
                },
                {
                  prompt: "Which quantity can energy conservation NOT determine?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "The speed at the bottom of a frictionless ramp", why: "It can." },
                    { key: "b", label: "The time taken to descend", correct: true, why: "Energy has no time in it." },
                    { key: "c", label: "The height a ball reaches", why: "It can." },
                    { key: "d", label: "Whether a machine is impossible", why: "It can rule out perpetual motion." },
                  ],
                  explanation: "Energy says what is allowed, not how long it takes.",
                },
                {
                  prompt: "You lift a 10 kg box by 2 m. Take g = 9.8. Energy gained, in joules?",
                  kind: "SHORT",
                  answerKey: ["196", "196 j", "196j"],
                  explanation: "E = mgh = 10 × 9.8 × 2 = 196 J.",
                },
              ],
            },
            task: {
              title: "Compute the energy and power of one real task",
              brief:
                "Pick a physical task you do this week: carrying water, lifting a sack, climbing stairs. Estimate the mass and the height. Compute the energy in joules and the power in watts. Then state which of your numbers is an estimate and which is measured.",
              deliverable: "The two computations with units, and one sentence stating the uncertainty on each input.",
              effortMins: 30,
              rubric: [
                { criterion: "Correct E = mgh with units", weight: 35, levels: ["correct", "arithmetic slip", "wrong formula"] },
                { criterion: "Power computed with a stated time", weight: 35, levels: ["correct", "no time", "absent"] },
                { criterion: "Estimates labelled as estimates", weight: 30, levels: ["labelled", "implied", "presented as measured"] },
              ],
            },
          },
        ],
      },
    ],
  },

  // ── Formal sciences ───────────────────────────────────────────────────────
  {
    slug: "world-statistics",
    title: "Statistics: Sampling, Bias and Causation",
    description:
      "The three questions that separate a real finding from a confident mistake: who was measured, what is the spread, and did one thing cause the other?",
    skill: "Statistics",
    level: "BEGINNER",
    hours: 4,
    modules: [
      {
        title: "Getting a sample that deserves belief",
        lessons: [
          {
            title: "A sample is an argument about who is missing",
            type: "READING",
            readingMinutes: 11,
            summary:
              "Every sample is biased. The professional question is not 'is it biased' but 'in which direction, and does that direction change the decision'.",
            objectives: [
              "Name the three common sampling biases and their direction",
              "Explain why a large biased sample is still biased",
              "Design one adjustment that reduces the bias you found",
            ],
            keyTerms: [
              { term: "Selection bias", definition: "Some members of the population are less likely to be included." },
              { term: "Non-response bias", definition: "People who answer differ systematically from those who do not." },
              { term: "Convenience sample", definition: "Whoever was easiest to reach — the default, and the problem." },
              { term: "Confounder", definition: "A third variable that moves both the cause and the effect." },
            ],
            workedExample: {
              title: "A phone survey of job satisfaction",
              steps: [
                "You call 2,000 numbers and 340 people answer.",
                "People with stable daytime jobs answer more often than shift workers.",
                "So satisfaction reads higher than reality — the bias has a direction.",
                "Fix: call at varied hours, add a callback window, and weight the shift-worker subgroup.",
              ],
              result: "Report the direction of the bias, not just the point estimate.",
            },
            body: `## Size does not fix bias

A million responses from people who all have smartphones is still a sample of smartphone owners. **Random error shrinks with size. Bias does not.**

### The directions

| Bias | What happens | Which way it leans |
|---|---|---|
| Selection | Who could realistically be reached | Towards the easier-to-reach |
| Non-response | Who chose to answer | Towards the more engaged, often the more positive |
| Survivorship | Only successes remain observable | Towards optimism |

### The one question to ask

> Who is not in this sample, and would they answer differently?

If the answer is "nobody important", say why. If the answer is "shift workers", then your result is a statement about day-shift workers and should be written that way.

### Adjusting without lying

You can reweight a sample to match known population proportions. That does not make it random — it makes the remaining bias smaller and *stated*.

\`\`\`
weight = population share / sample share
\`\`\`
`,
            resources: [
              { title: "Groves et al. — Survey Methodology", kind: "BOOK", citation: "R. M. Groves et al., Survey Methodology, 2nd ed., Wiley, 2009." },
              { title: "Pew Research — Methods 101", kind: "READING", citation: "Pew Research Center, Methods 101 explainer series.", free: true },
            ],
            quiz: {
              title: "Sampling",
              passMark: 70,
              questions: [
                {
                  prompt: "A survey of 50,000 app users finds 92% satisfaction. What is the main limitation?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "The sample is too small", why: "50,000 is not small." },
                    { key: "b", label: "It only measures people who chose to use the app", correct: true, why: "Selection and survivorship bias are built in." },
                    { key: "c", label: "Satisfaction is not measurable", why: "It is, with care." },
                    { key: "d", label: "Percentages need more decimals", why: "Not a validity issue." },
                  ],
                  explanation: "Big samples do not remove a biased frame.",
                },
                {
                  prompt: "Which bias does raising the sample size NOT reduce?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Random sampling error", why: "That is exactly what it reduces." },
                    { key: "b", label: "Non-response bias", correct: true, why: "The missing group stays missing." },
                    { key: "c", label: "Neither", why: "One is reduced." },
                    { key: "d", label: "Both", why: "Random error does shrink." },
                  ],
                  explanation: "Bias is about who, not how many.",
                },
                {
                  prompt: "Name the term for a third variable that changes both the treatment and the outcome.",
                  kind: "SHORT",
                  answerKey: ["confounder", "confounding variable", "confounding"],
                  explanation: "A confounder explains a spurious association.",
                },
              ],
            },
            task: {
              title: "Find the missing group in a survey you have seen",
              brief:
                "Take one survey, poll or dataset you have encountered (news, a report, your school, your workplace). Write down who was included, who could not realistically be included, and the direction the result would move if they were.",
              deliverable: "The population, the excluded group, the direction of the bias, and a one-line rewrite of the original claim.",
              effortMins: 35,
              rubric: [
                { criterion: "An excluded group named specifically", weight: 40, levels: ["named", "gestured at", "none"] },
                { criterion: "Direction of bias reasoned, not asserted", weight: 35, levels: ["reasoned", "asserted", "absent"] },
                { criterion: "Claim rewritten at the right strength", weight: 25, levels: ["calibrated", "vague", "unchanged"] },
              ],
            },
          },
          {
            title: "Correlation, causation and the design that earns the claim",
            type: "READING",
            readingMinutes: 12,
            summary:
              "Randomised assignment is not a ritual. It is the only design where the comparison group is guaranteed to be similar on everything you did not measure.",
            objectives: [
              "Explain what randomisation buys you",
              "Identify the three rival explanations for an association",
              "State a causal claim at the strength the design supports",
            ],
            keyTerms: [
              { term: "Randomisation", definition: "Assignment to groups by chance, balancing unmeasured factors." },
              { term: "Reverse causation", definition: "The effect precedes the supposed cause." },
              { term: "Natural experiment", definition: "A real-world change that mimics random assignment." },
              { term: "Effect size", definition: "How big the difference is, in real units." },
            ],
            workedExample: {
              title: "Literacy programmes and income",
              steps: [
                "Observation: people who attend literacy programmes earn more.",
                "Rival 1: richer households can afford the time to attend.",
                "Rival 2: employers may prefer literate workers, so literacy is a selection signal.",
                "Design: a lottery allocating limited places breaks the link between wealth and attendance.",
              ],
              result: "Only the lottery version supports 'the programme caused higher earnings'.",
            },
            body: `## Three rivals to every association

1. **Reverse causation** — the outcome caused the exposure.
2. **Confounding** — a third thing caused both.
3. **Chance** — with enough comparisons, something always looks correlated.

A correlation coefficient tells you nothing about which of the three you are looking at.

### What randomisation actually does

It does not make groups identical. It makes them **exchangeable in expectation**: on every variable you measured and every one you did not. That is the entire magic trick, and it only works at scale.

### Natural experiments

When you cannot randomise, look for an arbitrary rule: an age cutoff, a district boundary, a date a policy changed. Those create comparison groups that are similar for reasons unrelated to the outcome.

### Publishing the claim at the right strength

- Randomised trial → "caused"
- Strong natural experiment → "plausibly caused"
- Adjusted observational → "associated, after adjusting for X"
- Unadjusted observational → "associated"

Never write a stronger verb than your design earned.
`,
            resources: [
              { title: "Angrist & Pischke — Mostly Harmless Econometrics", kind: "BOOK", citation: "J. D. Angrist & J.-S. Pischke, Mostly Harmless Econometrics, Princeton, 2009." },
              { title: "Cochrane Handbook — randomised trials", kind: "REFERENCE", citation: "Cochrane Handbook for Systematic Reviews of Interventions, ch. 8.", free: true },
            ],
            quiz: {
              title: "Causation",
              passMark: 70,
              questions: [
                {
                  prompt: "What does random assignment guarantee?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "The groups are identical on every variable", why: "Too strong; it is an expectation, not a guarantee." },
                    { key: "b", label: "Group differences are unrelated to any variable, measured or not, in expectation", correct: true, why: "That is what exchangeability means." },
                    { key: "c", label: "The result generalises to everyone", why: "External validity is separate." },
                    { key: "d", label: "No measurement error", why: "Unrelated." },
                  ],
                  explanation: "Randomisation addresses confounding in expectation, not measurement.",
                },
                {
                  prompt: "Ice-cream sales and drowning deaths rise together. Most likely explanation?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Ice cream causes drowning", why: "Absurd mechanism." },
                    { key: "b", label: "A confounder — hot weather", correct: true, why: "Heat drives both." },
                    { key: "c", label: "Reverse causation", why: "Drowning does not cause ice-cream sales." },
                    { key: "d", label: "Random chance only", why: "The association is real, the cause is not." },
                  ],
                  explanation: "Temperature confounds both series.",
                },
                {
                  prompt: "A district boundary separates two similar areas, one with a new policy. This design is called a…",
                  kind: "SHORT",
                  answerKey: ["natural experiment", "quasi experiment", "natural experiment design"],
                  explanation: "A natural (or quasi-) experiment uses an arbitrary boundary or cutoff.",
                },
              ],
            },
            task: {
              title: "Audit one statistic you were told this week",
              brief:
                "Find one number quoted in news, a report, or a pitch. Identify who was measured, how they were selected, and what the quoted number cannot support. Then rewrite the sentence at the strength the evidence allows.",
              deliverable: "The original sentence, your three-part audit, and your rewritten sentence.",
              effortMins: 40,
              rubric: [
                { criterion: "Population and selection identified", weight: 35, levels: ["named", "implied", "missing"] },
                { criterion: "A specific rival explanation named", weight: 35, levels: ["specific", "generic", "absent"] },
                { criterion: "Rewrite is weaker but still useful", weight: 30, levels: ["calibrated", "vague", "unchanged"] },
              ],
            },
          },
        ],
      },
    ],
  },

  // ── Agriculture ───────────────────────────────────────────────────────────
  {
    slug: "world-agronomy",
    title: "Agronomy: Soil, Water and Yield",
    description:
      "Why adding fertiliser can lower yield, how to read a soil test, and the three interventions that close most of the yield gap — measured, not guessed.",
    skill: "Agronomy",
    level: "BEGINNER",
    hours: 4,
    modules: [
      {
        title: "Soil as a system",
        lessons: [
          {
            title: "Reading a soil test without wasting money",
            type: "READING",
            readingMinutes: 12,
            summary:
              "A soil test is a shopping list only if you understand which nutrients limit your crop now and which will limit it after you fix the first one.",
            objectives: [
              "Explain Liebig's law of the minimum in a farming decision",
              "Interpret pH and why it changes nutrient availability",
              "Decide the first intervention from a soil test",
            ],
            keyTerms: [
              { term: "Limiting nutrient", definition: "The one in shortest supply; it caps the yield." },
              { term: "CEC", definition: "Cation exchange capacity — the soil's ability to hold nutrients." },
              { term: "pH", definition: "Acidity; it controls which nutrients stay available." },
              { term: "Organic matter", definition: "Decomposing plant and animal material; drives structure and water holding." },
            ],
            workedExample: {
              title: "Maize on an acidic, low-phosphorus soil",
              steps: [
                "Soil test: pH 4.9, P very low, K adequate, N low.",
                "Adding urea alone gives a modest response, then stalls.",
                "At pH 4.9, phosphorus binds to aluminium and iron — it is there, but unavailable.",
                "Lime first (raise pH toward 5.5–6.0), then apply P, then top-dress N.",
              ],
              result: "Fix the constraint that blocks the others before buying what the soil already holds.",
            },
            body: `## The law of the minimum

A barrel is limited by its shortest stave, no matter how tall the others are. A crop is limited by the scarcest nutrient — and adding anything else is money spent for no yield.

### pH is the switchboard

| pH range | What becomes unavailable |
|---|---|
| Below 5.5 | Phosphorus locks onto Al and Fe; molybdenum scarce |
| 6.0–7.0 | Most nutrients available |
| Above 7.5 | Iron, zinc, manganese become insoluble |

So a soil can be "rich in phosphorus" and still starve the plant. **The test measures total, the plant gets available.**

### The three interventions that close most of the gap

1. **Correct the pH** — lime or gypsum, based on a measured test.
2. **Correct the limiting nutrient** — usually N or P on smallholder plots.
3. **Add organic matter** — compost or manure. It raises CEC, holds water, and feeds the biology that makes nutrients available.

### What the test cannot tell you

A soil test does not know your rainfall, your variety, or your planting date. Those three often explain more of the yield difference than the soil does. Test the soil, but also record the season.
`,
            resources: [
              { title: "FAO — Soil testing and plant analysis", kind: "REFERENCE", citation: "FAO Soils Bulletin, soil testing methodology.", free: true },
              { title: "AGRA — Soil health in Africa", kind: "READING", citation: "Alliance for a Green Revolution in Africa, soil health programme publications.", free: true },
            ],
            quiz: {
              title: "Soil",
              passMark: 70,
              questions: [
                {
                  prompt: "At pH 4.9, adding phosphorus may fail because:",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Phosphorus evaporates", why: "Not a process." },
                    { key: "b", label: "It binds to aluminium and iron and becomes unavailable", correct: true, why: "Acidic soils fix phosphorus." },
                    { key: "c", label: "Plants do not need phosphorus in acid soil", why: "They always do." },
                    { key: "d", label: "Lime removes it", why: "Lime raises pH and releases P." },
                  ],
                  explanation: "Fix pH before buying P on strongly acidic soil.",
                },
                {
                  prompt: "Liebig's law of the minimum says yield is limited by:",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "The total of all nutrients", why: "Not a sum." },
                    { key: "b", label: "The scarcest essential factor", correct: true, why: "That is the barrel's shortest stave." },
                    { key: "c", label: "Organic matter only", why: "One factor among many." },
                    { key: "d", label: "Rainfall only", why: "Often limiting, not universally." },
                  ],
                  explanation: "The scarcest stave caps the barrel.",
                },
                {
                  prompt: "Which soil property most directly controls water holding and nutrient retention?",
                  kind: "SHORT",
                  answerKey: ["organic matter", "om", "soil organic matter"],
                  explanation: "Organic matter drives CEC and structure.",
                },
              ],
            },
            task: {
              title: "Turn one soil test into an ordered action list",
              brief:
                "Using a soil test result (yours, a neighbour's, or a published example), list every constraint the test names with its value. Put the actions in the order that avoids wasting money — the one that unblocks the others first, and say why.",
              deliverable: "The constraint list with values, the ordered actions, and one sentence per action explaining the ordering.",
              effortMins: 40,
              rubric: [
                { criterion: "All constraints transcribed with values", weight: 35, levels: ["all", "most", "summary only"] },
                { criterion: "Ordering rationale (pH before nutrients, etc.)", weight: 40, levels: ["reasoned", "plausible", "arbitrary"] },
                { criterion: "No intervention without a named constraint", weight: 25, levels: ["none extra", "one", "several"] },
              ],
            },
          },
          {
            title: "Yield gaps: measuring before intervening",
            type: "READING",
            readingMinutes: 11,
            summary:
              "The yield gap is the difference between what your field produces and what the best comparable farmers produce. You cannot close a gap you have not measured.",
            objectives: [
              "Define yield gap in a way you can compute",
              "Identify the top three causes on a typical smallholder plot",
              "Design a one-season trial that proves an intervention worked",
            ],
            keyTerms: [
              { term: "Yield gap", definition: "Attainable yield minus actual yield, in the same environment." },
              { term: "Attainable yield", definition: "What the best local practice achieves, not the world record." },
              { term: "Trial plot", definition: "A small area where one variable changes and the rest are held constant." },
              { term: "Control", definition: "The plot that gets standard practice so the comparison means something." },
            ],
            workedExample: {
              title: "A 0.3 ha maize trial",
              steps: [
                "Current: 1.8 t/ha. Best nearby farmers: 3.4 t/ha. Gap = 1.6 t/ha.",
                "Split the field: half standard practice, half with lime + correct variety + timely planting.",
                "Yield: control 1.9 t/ha, trial 3.1 t/ha. Difference is measured, not remembered.",
                "Scale only the interventions that paid for themselves in that season.",
              ],
              result: "A one-season side-by-side trial costs little and replaces opinion with a number.",
            },
            body: `## Three numbers, in order

1. **Your actual yield** — measured by weighing, not estimated by eye.
2. **Attainable yield** — what the best comparable farm gets in the same rainfall and soil.
3. **The gap** — the difference. That is the size of the opportunity.

### The usual causes, ranked

| Cause | How often it dominates | Cheap test |
|---|---|---|
| Late planting | Very often | Compare planting dates against neighbours |
| Wrong variety for the zone | Often | A strip of a recommended variety |
| Nutrient limitation | Often | Soil test + a fertiliser strip |
| Weed competition | Underrated | One clean-weeded strip |
| Water stress at flowering | Regionally decisive | Mulch or a small supplementary watering |

### The trial that fits a small farm

Two strips, one season, same seed, same date, one change. Weigh both. **If the treatment does not beat the control by more than your measurement error, it did not work.**

That single discipline — a control strip — is the difference between farming as tradition and farming as evidence.
`,
            resources: [
              { title: "FAO — Yield gap analysis", kind: "READING", citation: "FAO crop production and yield gap analysis resources.", free: true },
              { title: "CGIAR — Sustainable intensification", kind: "READING", citation: "CGIAR research programme publications on sustainable intensification.", free: true },
            ],
            quiz: {
              title: "Yield",
              passMark: 70,
              questions: [
                {
                  prompt: "Attainable yield means:",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "The world record for the crop", why: "Unreachable in local conditions." },
                    { key: "b", label: "What the best comparable farmers achieve locally", correct: true, why: "Same climate and soil." },
                    { key: "c", label: "The average national yield", why: "That includes the gap." },
                    { key: "d", label: "What the seed catalogue claims", why: "Marketing, not measurement." },
                  ],
                  explanation: "Comparable environment is the point.",
                },
                {
                  prompt: "Why is a control strip essential?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "To make the field look organised", why: "Not the reason." },
                    { key: "b", label: "So the difference can be attributed to the change", correct: true, why: "Without a control, season effects masquerade as treatment effects." },
                    { key: "c", label: "To use more seed", why: "Backwards." },
                    { key: "d", label: "Because donors require it", why: "Not the scientific reason." },
                  ],
                  explanation: "The control is what makes a comparison a comparison.",
                },
                {
                  prompt: "You measure 1.8 t/ha on 0.3 ha. Total harvest, in tonnes?",
                  kind: "SHORT",
                  answerKey: ["0.54", "0.54 t", "540 kg"],
                  explanation: "1.8 × 0.3 = 0.54 t.",
                },
              ],
            },
            task: {
              title: "Design a one-season trial for your own field",
              brief:
                "Pick one intervention you can afford this season. Write the plot layout, the control, the timing, what you will weigh, and the threshold below which you will admit it did not work.",
              deliverable: "A trial plan with layout sketch, dates, measurement method, and a stated decision threshold.",
              effortMins: 40,
              rubric: [
                { criterion: "A genuine control plot", weight: 35, levels: ["yes", "partial", "none"] },
                { criterion: "Measurement method specified (weighing, not eyeballing)", weight: 35, levels: ["weighed", "estimated", "none"] },
                { criterion: "A pre-declared threshold for failure", weight: 30, levels: ["numeric", "vague", "absent"] },
              ],
            },
          },
        ],
      },
    ],
  },

  // ── Social sciences ───────────────────────────────────────────────────────
  {
    slug: "world-economics",
    title: "Economics: Scarcity, Prices and Money",
    description:
      "Opportunity cost, how prices carry information, and what inflation and exchange rates do to a salary — with Rwandan and Burundian examples.",
    skill: "Economics",
    level: "BEGINNER",
    hours: 4,
    modules: [
      {
        title: "Choices and prices",
        lessons: [
          {
            title: "Every choice has a cost you did not pay in cash",
            type: "READING",
            readingMinutes: 11,
            summary:
              "Opportunity cost is the value of the best alternative you gave up. Once you can name it, most 'free' decisions stop looking free.",
            objectives: [
              "State the opportunity cost of a decision correctly",
              "Distinguish sunk cost from opportunity cost",
              "Apply opportunity cost to time, capital and land",
            ],
            keyTerms: [
              { term: "Opportunity cost", definition: "The value of the best forgone alternative." },
              { term: "Sunk cost", definition: "Money already spent that no decision can recover." },
              { term: "Marginal", definition: "The next unit — the only thing a decision should compare." },
              { term: "Trade-off", definition: "Gaining more of one thing by accepting less of another." },
            ],
            workedExample: {
              title: "Renting out a room versus using it as a shop",
              steps: [
                "The room is yours; using it feels free.",
                "A tenant would pay RWF 60,000 per month.",
                "The shop would net RWF 45,000 per month after costs.",
                "The shop's true cost is 60,000 — the rent forgone — not zero.",
              ],
              result: "The shop destroys 15,000 of value a month, even though no cash leaves.",
            },
            body: `## The cost that never appears on a receipt

Ask of any decision: **what is the best thing I cannot do because I am doing this?**

- A salaried worker spending evenings on a side project: the opportunity cost is rest, or paid overtime.
- A farmer planting maize on a plot: the cost is the beans not planted there.
- Government spending on one road: the clinics not built.

### Sunk costs are not costs

Money already spent cannot be recovered by any decision. "We have already invested so much" is the most expensive sentence in business. The only question is: **from here, which choice is better?**

### Marginal thinking

Do not compare totals. Compare the next unit.

Hiring a fourth employee is not judged against the cost of all four. It is judged against the extra revenue the fourth produces. That is why a firm can be profitable and still refuse to grow.

### Why this matters for a family budget

The habit of pricing the alternative turns "I cannot afford it" into a precise question: *what would I have to give up, and is that worth it?* That question is the whole of economics applied to one life.
`,
            resources: [
              { title: "Mankiw — Principles of Economics", kind: "BOOK", citation: "N. G. Mankiw, Principles of Economics, Cengage." },
              { title: "World Bank Open Data", kind: "DATASET", citation: "World Bank Open Data, country indicators.", href: "https://data.worldbank.org", free: true },
            ],
            quiz: {
              title: "Opportunity cost",
              passMark: 70,
              questions: [
                {
                  prompt: "You own the building, so your shop pays no rent. What is the rent cost?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Zero", why: "The building could earn rent elsewhere." },
                    { key: "b", label: "The rent you could have received", correct: true, why: "That is the opportunity cost." },
                    { key: "c", label: "The purchase price", why: "That is sunk." },
                    { key: "d", label: "Whatever you feel it is worth", why: "Not measurable." },
                  ],
                  explanation: "Ownership does not remove opportunity cost.",
                },
                {
                  prompt: "A sunk cost should influence a decision:",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Always", why: "It cannot be recovered." },
                    { key: "b", label: "Never", correct: true, why: "Only future costs and benefits matter." },
                    { key: "c", label: "Only when large", why: "Size does not change recoverability." },
                    { key: "d", label: "Only for tax purposes", why: "Not a decision rule." },
                  ],
                  explanation: "Sunk costs are history, not decision inputs.",
                },
                {
                  prompt: "Marginal analysis compares the next unit against…",
                  kind: "SHORT",
                  answerKey: ["its own cost", "the marginal cost", "extra cost"],
                  explanation: "Marginal benefit versus marginal cost.",
                },
              ],
            },
            task: {
              title: "Price the alternative in three of your own decisions",
              brief:
                "Take three decisions from the past month (a purchase, a job, a course, a plot of land). For each, write the cash cost and the opportunity cost — the best thing you gave up. Then say which decision you would reverse knowing the number.",
              deliverable: "A three-row table with both costs, and one paragraph on the reversal.",
              effortMins: 35,
              rubric: [
                { criterion: "Opportunity cost is a real alternative, not a feeling", weight: 40, levels: ["three real", "two", "generic"] },
                { criterion: "Numbers, not adjectives", weight: 35, levels: ["numbered", "estimated", "none"] },
                { criterion: "At least one decision genuinely reconsidered", weight: 25, levels: ["changed", "considered", "none"] },
              ],
            },
          },
          {
            title: "Inflation and exchange rates, at kitchen-table scale",
            type: "READING",
            readingMinutes: 12,
            summary:
              "If your salary is unchanged and prices rise 12%, you took a 12% pay cut. This lesson makes that arithmetic explicit and shows what a currency depreciation actually changes.",
            objectives: [
              "Compute real versus nominal income change",
              "Explain what depreciation helps and what it hurts",
              "Separate a price rise from a value rise",
            ],
            keyTerms: [
              { term: "Inflation", definition: "A sustained rise in the general price level." },
              { term: "Real income", definition: "Income adjusted for price changes." },
              { term: "Depreciation", definition: "A fall in a currency's value against another." },
              { term: "Purchasing power", definition: "How much a unit of money actually buys." },
            ],
            workedExample: {
              title: "A 100,000 RWF salary over two years",
              steps: [
                "Year 1: salary 100,000, prices index 100. Real = 100,000.",
                "Year 2: salary 108,000, prices index 112. Real = 108,000 / 1.12 = 96,429.",
                "A nominal raise of 8% is a real cut of about 3.6%.",
                "The basket bought last year now costs more than the raise covers.",
              ],
              result: "Nominal +8%, real −3.6%. Always divide.",
            },
            body: `## The division that everyone skips

\`\`\`
real value = nominal value ÷ price index
\`\`\`

If prices rise faster than your income, you are poorer, whatever the payslip says. This is not opinion, it is arithmetic, and it is why "I got a raise" and "I can afford less" can both be true.

### Depreciation: who wins and who loses

When the franc weakens:

| Winner | Loser |
|---|---|
| Exporters — their goods look cheaper abroad | Importers — fuel, medicine, machinery cost more |
| Tourism — visits become cheaper | Households buying imported food |
| Remittance senders abroad | Students paying foreign fees |

No currency move is good or bad in the abstract. **Name the group before you name the outcome.**

### Price rise versus value rise

A plot of land doubling in price while the currency halves is not a doubling of wealth. Express it in something stable — gold, dollars, or a basket of goods — before calling it a gain.

### What to do with this

Three habits: divide by the index, name the group, and quote the unit. Those three habits kill most bad economic arguments before they reach a meeting.
`,
            resources: [
              { title: "National Institute of Statistics of Rwanda — CPI", kind: "DATASET", citation: "NISR, Consumer Price Index releases.", href: "https://www.statistics.gov.rw", free: true },
              { title: "IMF — Inflation explained", kind: "READING", citation: "International Monetary Fund, Finance & Development explainers.", free: true },
            ],
            quiz: {
              title: "Inflation",
              passMark: 70,
              questions: [
                {
                  prompt: "Salary up 10%, prices up 15%. Real income:",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Up 5%", why: "Subtraction is wrong; you must divide." },
                    { key: "b", label: "Down about 4.3%", correct: true, why: "1.10/1.15 − 1 ≈ −4.3%." },
                    { key: "c", label: "Unchanged", why: "Prices outran the raise." },
                    { key: "d", label: "Up 25%", why: "Adds instead of divides." },
                  ],
                  explanation: "Real change = (1 + nominal) / (1 + inflation) − 1.",
                },
                {
                  prompt: "A currency depreciation most directly helps:",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Importers of fuel", why: "They pay more." },
                    { key: "b", label: "Exporters", correct: true, why: "Their goods become cheaper abroad." },
                    { key: "c", label: "Students paying foreign fees", why: "They pay more." },
                    { key: "d", label: "Everyone equally", why: "Distribution is uneven." },
                  ],
                  explanation: "Depreciation favours those earning foreign currency.",
                },
                {
                  prompt: "If the price index goes from 100 to 125, what happened to purchasing power of an unchanged salary?",
                  kind: "SHORT",
                  answerKey: ["fell 20%", "down 20%", "20%", "minus 20"],
                  explanation: "100/125 = 0.8, a 20% fall.",
                },
              ],
            },
            task: {
              title: "Recompute your own last two years in real terms",
              brief:
                "Take your income (or a family budget) for two years and one published price index. Compute the real change. Then name one group that gained and one that lost from the currency movement in that period.",
              deliverable: "The arithmetic with the index source cited, the real percentage change, and the two named groups.",
              effortMins: 40,
              rubric: [
                { criterion: "Correct division by the index", weight: 40, levels: ["correct", "approximate", "subtracted"] },
                { criterion: "Source cited for the index", weight: 30, levels: ["named + dated", "named", "none"] },
                { criterion: "Named winners and losers", weight: 30, levels: ["two named", "one", "none"] },
              ],
            },
          },
        ],
      },
    ],
  },

  // ── Trades ────────────────────────────────────────────────────────────────
  {
    slug: "world-electrical-installation",
    title: "Electrical Installation: Circuits, Protection and Testing",
    description:
      "How a domestic circuit is supposed to work, why the earth is not optional, and the tests that must pass before a switch is ever closed.",
    skill: "Electrical Installation",
    level: "BEGINNER",
    hours: 5,
    modules: [
      {
        title: "Safe installation",
        lessons: [
          {
            title: "Circuits, current paths and the three faults",
            type: "READING",
            readingMinutes: 12,
            summary:
              "An installation is designed around what happens when something goes wrong. Overload, short circuit and earth fault produce different risks and need different protection.",
            objectives: [
              "Trace the intended current path in a domestic circuit",
              "Distinguish overload, short circuit and earth fault",
              "Match each fault to the device that should clear it",
            ],
            keyTerms: [
              { term: "Live (L)", definition: "The conductor at dangerous potential." },
              { term: "Neutral (N)", definition: "The return path, normally near earth potential." },
              { term: "Earth (PE)", definition: "A protective conductor that must carry no current in normal use." },
              { term: "Earth fault", definition: "Live current reaching a metal part a person can touch." },
            ],
            workedExample: {
              title: "A metal-cased water heater",
              steps: [
                "Intended path: L → heating element → N.",
                "Fault: insulation fails and L touches the metal case.",
                "Without an earth: the case sits at 230 V and waits for a hand.",
                "With an earth: current flows to earth, the RCD sees imbalance and disconnects in milliseconds.",
              ],
              result: "The earth does not prevent the fault; it makes the fault survivable.",
            },
            body: `## Protection is the design

Three faults, three mechanisms:

| Fault | What happens | Device that clears it |
|---|---|---|
| Overload | Too much current in a healthy circuit | MCB (thermal/magnetic trip) |
| Short circuit | L touches N directly; current spikes | MCB magnetic trip, fast |
| Earth fault | Current escapes to a touchable metal part | RCD / RCBO at 30 mA |

### The earth arithmetic, in one line

Fault current = voltage ÷ earth loop impedance. If the loop resistance is too high, not enough current flows to trip a breaker quickly — so the metal stays live long enough to kill. **Loop impedance testing is not paperwork; it is the calculation of whether the protection will act.**

### The 30 mA number

A residual current device trips at 30 milliamps in domestic circuits because that is below the level that stops a heart, and above the level of normal leakage. It does not protect the installation. It protects the person.

### Never rely on the neutral

Switching the neutral leaves the fitting live even when "off". Switch the live. Label what you switch.
`,
            resources: [
              { title: "IEC 60364 — Low-voltage electrical installations", kind: "REFERENCE", citation: "IEC 60364 series, low-voltage electrical installations." },
              { title: "RSB — Rwanda Standards Board electrical codes", kind: "REFERENCE", citation: "Rwanda Standards Board, electrical installation standards.", free: true },
            ],
            quiz: {
              title: "Protection",
              passMark: 70,
              questions: [
                {
                  prompt: "An RCD protects against:",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Overload only", why: "That is the MCB's job." },
                    { key: "b", label: "Earth leakage current", correct: true, why: "It compares live and neutral current." },
                    { key: "c", label: "Lightning", why: "Requires surge protection." },
                    { key: "d", label: "Voltage spikes", why: "Different device." },
                  ],
                  explanation: "An RCD detects imbalance, not excess demand.",
                },
                {
                  prompt: "Why is earth loop impedance tested?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "To measure cable length", why: "A side effect, not the purpose." },
                    { key: "b", label: "To confirm enough fault current flows to trip the protective device quickly", correct: true, why: "That is the disconnection calculation." },
                    { key: "c", label: "To check the meter", why: "Unrelated." },
                    { key: "d", label: "To verify the neutral colour", why: "Not related." },
                  ],
                  explanation: "Low loop impedance is what makes a fuse or MCB act fast.",
                },
                {
                  prompt: "A 30 mA RCD is chosen because that current is:",
                  kind: "SHORT",
                  answerKey: ["below the lethal threshold", "below the level that stops the heart", "non lethal", "survivable"],
                  explanation: "It is set to disconnect before the current becomes lethal.",
                },
              ],
            },
            task: {
              title: "Trace three faults on one real circuit",
              brief:
                "Draw one circuit you can actually see (a socket, a light, a water heater). Then mark: the overload path, the short-circuit path, and the earth-fault path. Next to each, name the device that should clear it and the current at which it acts.",
              deliverable: "A labelled drawing plus a three-row table of fault, device and tripping current.",
              effortMins: 45,
              rubric: [
                { criterion: "All three fault paths drawn correctly", weight: 40, levels: ["three", "two", "one"] },
                { criterion: "Correct device matched to each fault", weight: 35, levels: ["three", "some", "none"] },
                { criterion: "Numeric trip values stated", weight: 25, levels: ["numeric", "vague", "absent"] },
              ],
            },
          },
          {
            title: "Testing before energising",
            type: "READING",
            readingMinutes: 11,
            summary:
              "The order of tests is the safety system: continuity and insulation before power, polarity and RCD after. Doing them out of order can kill the person doing them.",
            objectives: [
              "Sequence dead tests before live tests",
              "State minimum insulation resistance for a domestic circuit",
              "Record results in a way an inspector can verify",
            ],
            keyTerms: [
              { term: "Dead test", definition: "A test performed with the circuit isolated and proved dead." },
              { term: "Insulation resistance", definition: "Resistance between live conductors and earth; measures leakage." },
              { term: "Polarity", definition: "Correct L and N at every accessory." },
              { term: "Prove dead", definition: "Test the tester, test the circuit, test the tester again." },
            ],
            workedExample: {
              title: "Commissioning a domestic ring",
              steps: [
                "Prove dead: tester on a known live source, on the circuit, back on the source.",
                "Continuity of protective conductors; record each reading.",
                "Insulation resistance at 500 V, L-N, L-E, N-E; expect ≥ 1 MΩ.",
                "Energise, then polarity at every socket, then RCD trip time at 1× and 5×.",
              ],
              result: "A signed schedule of results, each with a value — not a tick.",
            },
            body: `## Never energise to find out

The sequence exists because each test makes the next one safe.

**1. Prove dead.** Test the tester on a known source. Test the circuit. Test the tester again. A tester with a flat battery reads dead on everything.

**2. Continuity.** Protective conductors, ring continuity, main bonding. Record ohms per conductor.

**3. Insulation resistance.** At 500 V DC, expect at least 1 MΩ on a healthy domestic circuit. A low reading means damage or moisture — find it now, not after the plaster dries.

**4. Polarity.** After energising: L on the right of a socket, switches in the live conductor, no reversed connections at the board.

**5. RCD operation.** Trip time at rated current and at five times rated current, on both halves of the cycle.

### The record is the deliverable

A schedule of results with values, dates, instrument serial numbers, and your signature. "Tested OK" is not a record; it is a claim. The next person's safety depends on the number you wrote down.
`,
            resources: [
              { title: "IET — Guidance Note 3: Inspection & Testing", kind: "BOOK", citation: "Institution of Engineering and Technology, Guidance Note 3, Inspection and Testing." },
              { title: "IEC 61557 — Electrical safety testing instruments", kind: "REFERENCE", citation: "IEC 61557 series, measuring and monitoring equipment." },
            ],
            quiz: {
              title: "Testing",
              passMark: 70,
              questions: [
                {
                  prompt: "Why test the tester before and after proving dead?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Convention", why: "It is a safety mechanism." },
                    { key: "b", label: "A failed tester reads dead on a live circuit", correct: true, why: "False negatives kill." },
                    { key: "c", label: "To extend the battery", why: "Unrelated." },
                    { key: "d", label: "To satisfy the client", why: "Not the reason." },
                  ],
                  explanation: "The test must be able to show 'live' as a positive control.",
                },
                {
                  prompt: "Minimum insulation resistance for a healthy domestic circuit is about:",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "1 Ω", why: "Far too low." },
                    { key: "b", label: "1 kΩ", why: "Far too low." },
                    { key: "c", label: "1 MΩ", correct: true, why: "The standard minimum." },
                    { key: "d", label: "1 GΩ", why: "Not required." },
                  ],
                  explanation: "≥ 1 MΩ at the specified test voltage.",
                },
                {
                  prompt: "Which test must be done after energising?",
                  kind: "SHORT",
                  answerKey: ["polarity", "rcd", "rdc trip test", "polarity and rcd"],
                  explanation: "Polarity and RCD operation require the circuit live.",
                },
              ],
            },
            task: {
              title: "Produce a test schedule for one circuit",
              brief:
                "Choose one circuit you have access to (with supervision and isolation). Produce the full test schedule: continuity, insulation, polarity, RCD — with the value you measured, the instrument used, and the date. If you cannot perform a test, state why rather than skipping the row.",
              deliverable: "A completed test schedule with real values or an explicit reason a value is absent.",
              effortMins: 50,
              rubric: [
                { criterion: "Dead tests before live tests", weight: 35, levels: ["ordered", "partly", "not ordered"] },
                { criterion: "Values recorded, not ticks", weight: 35, levels: ["numeric", "some", "none"] },
                { criterion: "Explicit reason for any missing measurement", weight: 30, levels: ["stated", "vague", "silent"] },
              ],
            },
          },
        ],
      },
    ],
  },

  // ── Education & language ──────────────────────────────────────────────────
  {
    slug: "world-kinyarwanda",
    title: "Ikinyarwanda: Imyandikire, Ijwi n’Ubwanditsi",
    description:
      "Uko inyuguti zikoreshwa, uruhare rw’ijwi mu ngano z’amagambo, n’itandukaniro riri hagati y’inyandiko itunganye n’inyandiko yumvikana. Amasomo yose yanditswe mu Kinyarwanda.",
    skill: "Kinyarwanda",
    level: "BEGINNER",
    hours: 3,
    modules: [
      {
        title: "Urugero rw’inyandiko",
        lessons: [
          {
            title: "Inyuguti n’amagambo: uko Ikinyarwanda cyandikwa",
            type: "READING",
            readingMinutes: 10,
            summary:
              "Ikinyarwanda gifite inyuguti 23 z’ibanze n’amakuru abiri akomeye: ururimi rw’umunwa (tone) n’ubwoko bw’amagambo. Uzi aya mabiri, wandika neza.",
            objectives: [
              "Tandukanya inyuguti zikoreshwa mu Kinyarwanda n’izitakoreshwa",
              "Sobanura uruhare rw’ijwi (tone) mu magambo",
              "Andika interuro igufi nta makosa y’imyandikire",
            ],
            keyTerms: [
              { term: "Inyuguti", definition: "Ikimenyetso cy’ururimi rwanditse; Ikinyarwanda gifite 23." },
              { term: "Ijwi (tone)", definition: "Uko ijwi rirangira cyangwa rikagwa ku ngano; gihindura ibisobanuro." },
              { term: "Urugero", definition: "Uburyo amagambo ahinduka bitewe n’umubare cyangwa ubwoko." },
              { term: "Umusomyi", definition: "Uwo uhandikira; inyandiko nziza yandikiwe umusomyi, ntabe iyawe gusa." },
            ],
            workedExample: {
              title: "Kwandika interuro yoroshye",
              steps: [
                "Amagambo: umwana / yiga / mu ishuri.",
                "Huza: Umwana yiga mu ishuri.",
                "Ongeraho igihe: Umwana yiga mu ishuri buri munsi.",
                "Raba ijwi: 'yiga' (present) ntihwanye na 'yize' (past).",
              ],
              result: "Interuro yumvikana ubwo usomye ijwi ku murongo: Umwana yiga mu ishuri buri munsi.",
            },
            body: `## Inyuguti 23

Ikinyarwanda gikoresha: **a, b, c, d, e, f, g, h, i, j, k, l, m, n, o, p, r, s, t, u, v, w, y, z.**

Ntigikoresha **q, x**. Iyo ubonye "q" mu nyandiko y’Ikinyarwanda, hari ikosa cyangwa izina ry’ikindi gihugu.

### Ijwi ni ubwoko bw’amakuru

Mu Kinyarwanda, ijwi si umwambaro — ni amakuru:

- **igiti** (ijwi rikakaye ku ngano ya mbere) = umubiri w’igiti
- **igiti** (ijwi rikagwa) = ibiti byinshi

Iyo utitaye ku ijwi, umusomyi ashobora gusoma ibintu bitandukanye n’ibyo wifuzaga. Ni yo mpamvu kwandika neza ari ukwita ku ijwi.

### Ingero z’amakosa akunze kuboneka

| Ikosa | Ikibazo | Igisubizo |
|---|---|---|
| "nkundawe" aho "nkunda we" | Amagambo abiri yahujwe nabi | Tandukanya mbere yo guhuza |
| "ijoro" mu mwanya wa "ijoro/ijoro" | Ururimi rw’umunwa rutarindwa | Soma mu ijwi ryawe mbere yo kohereza |

### Urugero rwiza

Andika nk’uko uvuga, hanyuma usome mu ijwi rirangira. Niba utumva neza, ntubyandika.
`,
            resources: [
              { title: "Ikinyarwanda — inyandiko z’ururimi", kind: "REFERENCE", citation: "Rwanda Academy of Language and Culture (RALC), Ikinyarwanda orthography references.", free: true },
              { title: "Kinyarwanda–English dictionary resources", kind: "REFERENCE", citation: "Published Kinyarwanda lexicographic sources.", free: true },
            ],
            quiz: {
              title: "Inyandiko",
              passMark: 70,
              questions: [
                {
                  prompt: "Ni iyihe nyuguti itakoreshwa mu Kinyarwanda?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "w", why: "Irakoreshwa (wewe, wa)." },
                    { key: "b", label: "q", correct: true, why: "Ntiyinjira mu nyuguti 23 z’Ikinyarwanda." },
                    { key: "c", label: "z", why: "Irakoreshwa (zuba, izi)." },
                    { key: "d", label: "h", why: "Irakoreshwa cyane (hano, aha)." },
                  ],
                  explanation: "Ikinyarwanda gikoresha inyuguti 23; q na x ntizikoreshwa.",
                },
                {
                  prompt: "Ijwi (tone) mu Kinyarwanda:",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Nta ruhare rufite", why: "Rihindura ibisobanuro." },
                    { key: "b", label: "Rihindura ibisobanuro by’ijambo", correct: true, why: "Ni amakuru y’ibanze." },
                    { key: "c", label: "Rikoreshwa gusa mu ndirimbo", why: "Muri byose." },
                    { key: "d", label: "Rihindura inyuguti", why: "Ntirihindura inyuguti." },
                  ],
                  explanation: "Ijwi rihindura ibisobanuro by’ijambo: igiti (umubiri) na ibiti (byinshi).",
                },
                {
                  prompt: "Ni iyihe ngingo igenda mbere mu Kinyarwanda: ijwi cyangwa inyuguti?",
                  kind: "SHORT",
                  answerKey: ["ijwi", "tone", "umunwa"],
                  explanation: "Ijwi ni ryo gituma ijambo risobanuka; inyuguti ni ikimenyetso cyaryo gusa.",
                },
              ],
            },
            task: {
              title: "Andika interuro eshatu, ugenzure ijwi",
              brief:
                "Andika interuro eshatu zikoresha amagambo afite ijwi ritandukanye (urugero: igiti / ibiti). Kuri buri nteruro, andika ijwi wifuza n'impamvu utoranye iryo jwi.",
              deliverable: "Interuro eshatu, ijwi rya buri jambo, n'impamvu mu nteruro imwe kuri buri jwi.",
              effortMins: 25,
              rubric: [
                { criterion: "Interuro eshatu zuzuye kandi zisomeka", weight: 40, levels: ["eshatu", "ebyiri", "imwe"] },
                { criterion: "Imyandikire n'ijwi bikurikijwe", weight: 40, levels: ["byose", "bimwe", "bike"] },
                { criterion: "Impamvu y'ijwi itanzwe kuri buri nteruro", weight: 20, levels: ["yose", "zimwe", "nta yo"] },
              ],
            },
          },
          {
            title: "Andika ku musomyi, ntabwo ku wiyandikira",
            type: "READING",
            readingMinutes: 11,
            summary:
              "Inyandiko nziza itangira ku musomyi: iki azakura muri iyi nyandiko? Iki nigute azagikoresha? Aya ni yo ibibazo bibiri bikemura umwandiko mubi mbere y’uko wandikwa.",
            objectives: [
              "Tandukanya ururimi rw’ibanze n’ururimi rw’umwuga",
              "Andika paragirafi imwe yumvikana nta gusubiramo",
              "Genzura inyandiko yawe ukoresheje ibibazo bitatu",
            ],
            keyTerms: [
              { term: "Urugero rw’ururimi", definition: "Urwego rw’ururimi rwiza ku mwanya (mu iduka, mu butegetsi, mu ishuri)." },
              { term: "Agace k’inyandiko", definition: "Igice kimwe gifite intego imwe." },
              { term: "Gupima", definition: "Gusoma inyandiko yawe nk’umusomyi mushya." },
            ],
            workedExample: {
              title: "Guhindura inyandiko y’ubuyobozi",
              steps: [
                "Mbere: 'Bitegetswe ko abanyeshuri bose bazitabira inama yo kuwa mbere.'",
                "Banza ubaze: ni nde usoma? Ni iki akwiye gukora?",
                "Nyuma: 'Nimuze mu nama yo kuwa mbere saa tatu, mu cyumba cya 2.'",
                "Genzura: ni byoroshye? Ni ngufi? Ni iby’ukuri?",
              ],
              result: "Inyandiko igufi, yumvikana, kandi ifite itariki n’icyo umusomyi akora.",
            },
            body: `## Amabwiriza atatu y’inyandiko nziza

1. **Baza mbere yo kwandika:** ni nde usoma? Ni iki akwiye gukora nyuma yo gusoma?
2. **Koresha interuro ngufi.** Interuro ndende y’amagambo 40 iba ari ikibazo, ntabwo ari interuro.
3. **Tangira n’icyo umusomyi ashaka.** Ntabwo utangira n’amateka y’ikibazo; utangira n’umuti.

### Urugero

**Bibi:** *Hashingiwe ku byemezo byafashwe mu nama y’ubuyobozi yo kuwa 12 Gicurasi, kandi twitaye ku bibazo byagaragaye mu gihe gishize, twemeje ko...*

**Byiza:** *Kuva kuwa 1 Kamena, amasomo atangira saa mbiri. Abanyeshuri bose bazaba bari mu cyumba cyabo mbere ya saa imwe n’igice.*

### Ijwi ry’umwanditsi

Andika nk’umuntu uri mu cyumba kimwe n’umusomyi. Ushaka ko asoma ibiri muri paji, utabwira amateka y’uko ubigezeho.

### Genzura

Soma inyandiko yawe ujye ijwi hejuru. Aho uhagarara n’ukeka ko hari ikintu kitumvikana — ni ho hari ikibazo.
`,
            resources: [
              { title: "RALC — Ikinyarwanda in practice", kind: "READING", citation: "Rwanda Academy of Language and Culture publications.", free: true },
              { title: "BBC Gahuza — inyandiko z’Ikinyarwanda", kind: "READING", citation: "BBC Gahuza Kinyarwanda service, contemporary usage examples.", href: "https://www.bbc.com/gahuza", free: true },
            ],
            quiz: {
              title: "Kwanda neza",
              passMark: 70,
              questions: [
                {
                  prompt: "Ni iki cya mbere ugomba kubaza mbere yo kwandika inyandiko?",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Ni nde usoma kandi ni iki akwiye gukora", correct: true, why: "Umwandiko wose ukomoka ku musomyi." },
                    { key: "b", label: "Ni iyihe nyuguti nzashyira mbere", why: "Nyuma." },
                    { key: "c", label: "Ni bangahe amagambo", why: "Ntiby’ibanze." },
                    { key: "d", label: "Ni iyihe font", why: "Ntiby’ibanze." },
                  ],
                  explanation: "Umwandiko utangira ku musomyi n’igikorwa ashaka gukora.",
                },
                {
                  prompt: "Interuro ndende cyane:",
                  kind: "SINGLE",
                  options: [
                    { key: "a", label: "Yerekana ubwenge", why: "Yerekana gusa ikibazo." },
                    { key: "b", label: "Ihinduka ikibazo ku musomyi", correct: true, why: "Umurego urabura." },
                    { key: "c", label: "Ni ngufi", why: "Ntabwo." },
                    { key: "d", label: "Nta kibazo", why: "Irafite ikibazo." },
                  ],
                  explanation: "Interuro ndende ireka umusomyi atakurikije inyito y’ikibazo.",
                },
                {
                  prompt: "Ijwi hejuru ry’ukunyandiko rigufasha:",
                  kind: "SHORT",
                  answerKey: ["kumenya aho bidumvikana", "gukurikirana ijwi", "no hearing the sentence"],
                  explanation: "Gusoma ujye ijwi hejuru bigaragaza aho interuro itakomeje.",
                },
              ],
            },
            task: {
              title: "Andika itangazo rimwe rizogera ku musomyi",
              brief:
                "Andika itangazo ry’amanota 120 agera kuri 150 mu Kinyarwanda. Ritegure amasomo, itariki, umwanya n’icyo umusomyi akora. Nyuma yayo, andika muri 20 amagambo uko wagiye uhitemo ijwi n’amagambo.",
              deliverable: "Itangazo ryanditswe, hamwe n’ibisobanuro by’amahitamo y’ururimi.",
              effortMins: 35,
              rubric: [
                { criterion: "Umusomyi amenya icyo akora", weight: 35, levels: ["mu buryo bwumvikana", "bishoboka", "ntabwo"] },
                { criterion: "Ijwi n’imyandikire bikurikijwe", weight: 35, levels: ["byose", "bimwe", "bike"] },
                { criterion: "Interuro ngufi kandi zisobanutse", weight: 30, levels: ["byose", "bimwe", "ndende"] },
              ],
            },
          },
        ],
      },
    ],
  },
];
