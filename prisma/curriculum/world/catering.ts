/**
 * Cooking — catering & food service.
 *
 * Two things kill a food business: an outbreak and a food cost nobody counted.
 * This course teaches both as arithmetic you can do in a real kitchen, and it
 * refuses to give a recipe without the reason behind each step.
 */

import type { Course } from "../index";

export const CATERING: Course = {
  slug: "world-catering",
  title: "Cooking That Scales: Safety, Heat and Food Cost",
  description:
    "How heat actually cooks, how to keep a kitchen out of the danger zone, and how to cost a plate before you sell it — the three skills that decide whether a kitchen survives its first year.",
  skill: "Catering",
  level: "BEGINNER",
  hours: 7,
  modules: [
    {
      title: "Heat, water and the physics of a good plate",
      lessons: [
        {
          title: "Cooking is heat transfer with a water budget",
          type: "READING",
          readingMinutes: 13,
          summary:
            "Every cooking method is one of three heat paths — conduction, convection, radiation — and every result is decided by how much water stays in the food. Once you see cooking that way, recipes become adjustable instead of memorised.",
          objectives: [
            "Identify conduction, convection and radiation in five common cooking methods",
            "Explain why searing does not 'seal in' juices",
            "Predict whether a method will add or remove water from a food",
          ],
          keyTerms: [
            { term: "Maillard reaction", definition: "Browning between amino acids and sugars above roughly 140 °C; flavour, not sealing." },
            { term: "Conduction", definition: "Heat through direct contact — pan to food." },
            { term: "Convection", definition: "Heat carried by a moving fluid — air in an oven, water in a pot." },
            { term: "Carryover cooking", definition: "Continued rise in internal temperature after the food leaves the heat." },
          ],
          workedExample: {
            title: "Why a boiled potato and a roasted potato are different foods",
            steps: [
              "Boiling: water at 100 °C, convection, food surrounded by liquid. Surface cannot exceed 100 °C, so no browning; starch absorbs water and the potato softens.",
              "Roasting: air at 200 °C plus radiation from the oven walls. Surface water evaporates, then the surface passes 140 °C and browns.",
              "The boiled potato is waterlogged; the roasted one is dry on the surface and fluffy inside because its own steam pushed outward.",
              "Same potato, same heat energy roughly, entirely different result — because the water budget and the surface temperature differ.",
            ],
            result: "Method is not a preference; it sets the surface temperature and the water content, and those decide texture.",
          },
          commonMistakes: [
            {
              mistake: "Searing meat 'to seal in the juices'",
              why: "Searing browns the surface and adds flavour, but it does not create a waterproof seal; a seared steak loses moisture like any other.",
              fix: "Sear for flavour and crust, and control moisture by resting and by final internal temperature.",
            },
            {
              mistake: "Adding salt to boiling water 'to raise the boiling point'",
              why: "You would need roughly 300 g of salt per litre to shift the boiling point by a few degrees — the pasta water would be inedible.",
              fix: "Salt pasta water for seasoning only, and say so honestly.",
            },
          ],
          body: `## Three ways heat arrives

**Conduction** is contact: a pan, a hot stone, a grill bar. **Convection** is a moving fluid: boiling water, oil in a fryer, air in a convection oven. **Radiation** is direct infrared: a grill element, coals, a hot oven wall. Most real methods use two at once, and knowing which one is doing the work tells you what to adjust when it goes wrong.

- Pan too hot on the outside, raw in the middle? Conduction is too fast; lower the heat and give time for conduction **inside** the food to catch up.
- Oven uneven, one tray burnt? Radiation from the element, not convection — move the tray or use the fan.
- Fried food greasy? The oil dropped below the right temperature when the cold food went in, so steam stopped pushing oil out at the surface.

### The water budget

Food is mostly water. Cooking is largely a negotiation about whether that water stays.

| Method | Water movement | Result |
|---|---|---|
| Boil | In (starch/protein absorb) | Soft, waterlogged |
| Steam | Stays, gentle | Tender, intact |
| Roast | Out (evaporates) | Dry surface, concentrated flavour |
| Fry | Out fast, oil in at surface | Crisp crust |
| Braise | Out then back in | Tender, sauce-forming |

### Browning is flavour, not protection

The **Maillard reaction** — amino acids plus reducing sugars above about 140 °C — produces the roasted, meaty, bread-crust flavours people pay for. It requires a **dry** surface, because water cannot exceed 100 °C and pins the surface below browning temperature. That is the actual reason you pat meat dry before searing, and the reason a crowded pan steams instead of browning: the released water has nowhere to go.

### Carryover: the 5 °C you did not plan for

A large roast continues to rise 3–8 °C after leaving the oven as heat moves from the outside in. Pull a chicken at 70 °C and it will coast to a safe 74 °C; pull it at 74 °C and it will overshoot to dry. **Remove from heat slightly before target and let it rest, covered loosely.**

> Resting is not mystical. It lets the muscle fibres relax so the juices that were pushed to the centre redistribute instead of running onto the board.
`,
          resources: [
            { title: "McGee — On Food and Cooking", kind: "BOOK", citation: "McGee H., On Food and Cooking: The Science and Lore of the Kitchen, rev. ed., Scribner, 2004.", free: false },
            { title: "USDA — safe minimum internal temperatures", kind: "REFERENCE", href: "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart", citation: "USDA Food Safety and Inspection Service, safe temperature chart.", free: true },
          ],
          quiz: {
            title: "Heat and water",
            passMark: 70,
            questions: [
              {
                prompt: "Why does a crowded pan steam food instead of browning it?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "The food is too cold", why: "Crowding matters even with room-temperature food." },
                  { key: "b", label: "Released water cannot escape, so the surface stays at about 100 °C — below browning", correct: true, why: "Browning needs a dry surface above roughly 140 °C." },
                  { key: "c", label: "There is not enough oil", why: "Oil helps transfer heat but is not the limiting factor here." },
                  { key: "d", label: "The pan is the wrong metal", why: "Material affects evenness, not this effect." },
                ],
                explanation: "Water pins the surface temperature; crowding traps the water.",
              },
              {
                prompt: "A roast is pulled from the oven at 70 °C. What happens next?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "It cools immediately at the surface and centre equally", why: "The centre keeps rising briefly." },
                  { key: "b", label: "Carryover heat raises the centre several degrees while it rests", correct: true, why: "Heat flows from the hotter exterior into the centre." },
                  { key: "c", label: "It stops cooking entirely", why: "It does not; that is why timing matters." },
                  { key: "d", label: "It loses all its moisture", why: "Resting reduces moisture loss rather than causing it." },
                ],
                explanation: "Pull slightly early; carryover finishes the job.",
              },
              {
                prompt: "Which statement about searing is true?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "It seals the meat so no juices escape", why: "No seal is formed." },
                  { key: "b", label: "It adds flavour through browning but does not prevent moisture loss", correct: true, why: "The Maillard reaction creates flavour compounds; moisture loss is governed by temperature and resting." },
                  { key: "c", label: "It raises the internal temperature faster than boiling", why: "Boiling transfers heat far faster than air or a pan surface." },
                  { key: "d", label: "It works best on a wet surface", why: "A wet surface cannot exceed 100 °C and will steam." },
                ],
                explanation: "Sear for flavour; manage moisture with temperature and rest.",
              },
            ],
          },
          task: {
            title: "Cook the same ingredient three ways and explain the difference",
            brief:
              "Take one ingredient (potato, chicken thigh, or cabbage). Cook it by boiling, roasting and frying. Record time, surface appearance, internal or centre texture, and how much water was released or absorbed. Then write three sentences naming the heat path and the water movement in each method.",
            deliverable: "A three-row comparison table plus the three-sentence explanation.",
            effortMins: 45,
            rubric: [
              { criterion: "Three methods actually compared", weight: 35, levels: ["One", "Two", "Three", "Three with measurements"] },
              { criterion: "Heat path correctly named per method", weight: 35, levels: ["Wrong", "Partly right", "Right", "Right with the dominant path identified"] },
              { criterion: "Water movement explained, not just observed", weight: 30, levels: ["Observation only", "Guess", "Explanation", "Explanation linked to surface temperature"] },
            ],
          },
        },
        {
          title: "The danger zone: the only food-safety rule you must not bend",
          type: "READING",
          readingMinutes: 12,
          summary:
            "Bacteria do not need to be introduced to make someone ill — they need time and warmth. The 5–60 °C band, the two-hour rule, and the four cross-contamination routes account for most outbreaks in small kitchens.",
          objectives: [
            "State the danger zone and the two-hour cumulative rule",
            "Name the four cross-contamination routes in a working kitchen",
            "Explain why cooling quickly matters more than reheating thoroughly",
          ],
          keyTerms: [
            { term: "Danger zone", definition: "5–60 °C, where bacteria multiply fastest; doubling can occur in about 20 minutes." },
            { term: "Cross-contamination", definition: "Pathogens moved from raw to ready-to-eat food by hands, tools, surfaces or drips." },
            { term: "Spore", definition: "A heat-resistant resting form; survives boiling and germinates later." },
            { term: "Two-stage cooling", definition: "60 °C to 21 °C within 2 hours, then to 5 °C within a further 4 hours." },
          ],
          workedExample: {
            title: "The pot of beans that cooled on the stove overnight",
            steps: [
              "Beans cooked at 95 °C are effectively sterile. The danger begins when the pot is taken off the heat.",
              "A large pot in a warm kitchen sits between 40 and 55 °C for hours — ideal growth conditions, roughly one doubling every 20–30 minutes.",
              "Bacillus cereus spores survive the boil and germinate as the pot cools.",
              "Reheating the next day kills the bacteria but not the toxins already formed, which are heat-stable. People still get ill.",
            ],
            result: "Cool fast in shallow containers, then refrigerate. Toxins are made before you reheat.",
          },
          commonMistakes: [
            {
              mistake: "Judging safety by smell or taste",
              why: "Pathogens such as Salmonella and E. coli do not change smell or taste at infectious doses.",
              fix: "Use time and temperature, not senses. Log them.",
            },
            {
              mistake: "Thawing meat on the counter",
              why: "The outside enters the danger zone while the centre is still frozen, giving hours of growth.",
              fix: "Thaw in the fridge, in cold running water in a sealed bag, or in the microwave if cooking immediately.",
            },
          ],
          body: `## Time and temperature, not intuition

Bacteria need warmth, moisture, and food. Two of those you cannot remove, so the only control you own is **time at temperature**.

**Danger zone: 5 °C to 60 °C.** In that band, common food pathogens can double in roughly 20–30 minutes. The practical rule is a **cumulative two hours** — not two hours in one go. A tray that sat out 40 minutes at prep, 50 minutes on a delivery counter and 35 minutes during service is at 2 hours and must go.

### The four routes of cross-contamination

1. **Hands** — the most common, and the cheapest to fix.
2. **Tools and boards** — raw meat board then salad board without a wash.
3. **Surfaces and cloths** — one wipe used across the whole bench.
4. **Drips and storage order** — raw juices falling onto ready-to-eat food in the fridge.

The fix for all four is the same discipline: separate, then clean, then dry. Colour-coded boards are only useful if the rule is actually enforced when the kitchen is busy — which is when it matters.

### Cooling is where small kitchens fail

A hot pot put straight into a fridge warms everything around it and cools far too slowly in the middle. The professional standard:

- **60 °C → 21 °C within 2 hours** (ice bath, shallow trays, stirring, blast chiller).
- **21 °C → 5 °C within a further 4 hours.**

Shallow trays matter because cooling is limited by distance: a 15 cm depth cools dramatically slower at its centre than a 5 cm depth.

### What cooking does and does not fix

Heat at 75 °C+ kills most vegetative bacteria quickly, which is why thorough cooking is the strongest single control. But two things survive it: **spores** (Clostridium, Bacillus) and **pre-formed toxins** (Staphylococcus aureus toxin, Bacillus cereus cereulide). Reheating does not undo them. This is why the rule is not "cook it well and you are safe" but **"keep it out of the danger zone in the first place"**.

> Write it where the kitchen can see it: cook to 75 °C, cool in 2 + 4 hours, reheat to 75 °C once only, and never reheat twice.
`,
          resources: [
            { title: "WHO — Five keys to safer food", kind: "REFERENCE", href: "https://www.who.int/publications/i/item/9789241594639", citation: "World Health Organization, Five keys to safer food manual, 2006.", free: true },
            { title: "Codex Alimentarius — general principles of food hygiene", kind: "REFERENCE", citation: "Codex Alimentarius CXC 1-1969, General Principles of Food Hygiene (rev. 2020).", free: true },
          ],
          quiz: {
            title: "Food safety",
            passMark: 80,
            questions: [
              {
                prompt: "What is the danger zone?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "0–4 °C", why: "That is refrigeration, where growth slows sharply." },
                  { key: "b", label: "5–60 °C", correct: true, why: "The range where pathogens multiply fastest." },
                  { key: "c", label: "75–100 °C", why: "That range kills most vegetative cells." },
                  { key: "d", label: "−18 °C and below", why: "Freezing stops growth rather than encouraging it." },
                ],
                explanation: "5–60 °C, with a cumulative limit of two hours.",
              },
              {
                prompt: "Cooked rice sits out for 90 minutes at lunch, is refrigerated, then sits out 40 minutes at dinner. Is it acceptable?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Yes — each period is under two hours", why: "The rule is cumulative, not per sitting." },
                  { key: "b", label: "No — cumulative time in the danger zone exceeds two hours", correct: true, why: "130 minutes total is over the limit." },
                  { key: "c", label: "Yes, if reheated to 75 °C", why: "Reheating does not remove heat-stable toxins." },
                  { key: "d", label: "Only if it smelled fine", why: "Smell is not a safety test." },
                ],
                explanation: "Add the minutes up; 130 > 120.",
              },
              {
                prompt: "Why is rapid cooling of a large pot more important than thorough reheating?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Reheating takes too long", why: "Time is not the reason." },
                  { key: "b", label: "Bacteria produce heat-stable toxins while the pot cools slowly", correct: true, why: "Toxins survive reheating; prevention is the only control." },
                  { key: "c", label: "Cooling improves flavour", why: "Flavour is not the safety argument." },
                  { key: "d", label: "Cold food freezes faster", why: "Irrelevant to the mechanism." },
                ],
                explanation: "Toxins are formed on the way down and do not boil off.",
              },
            ],
          },
          task: {
            title: "Write a cooling and holding plan for one dish",
            brief:
              "Choose a dish you actually cook in volume (beans, rice, stew, chicken). Write the holding plan: cook temperature, cooling method with container depth, the two cooling time limits, fridge temperature, and the maximum time it may be held before discard. Add the four cross-contamination routes as they appear in your kitchen, each with the specific fix.",
            deliverable: "A one-page plan with temperatures, time limits, and four named routes with fixes.",
            effortMins: 35,
            rubric: [
              { criterion: "Numbers specific and correct (75 °C, 2 h, 4 h, ≤5 °C)", weight: 40, levels: ["Vague", "Some numbers", "All present", "All present and applied to the dish"] },
              { criterion: "Cooling method realistic for the volume", weight: 30, levels: ["'Put it in the fridge'", "Mentions shallow trays", "Realistic method", "Realistic with depth and time"] },
              { criterion: "Four routes with specific, local fixes", weight: 30, levels: ["Generic list", "Two specific", "Three specific", "Four specific to this kitchen"] },
            ],
          },
        },
      ],
    },
    {
      title: "Cost, portion and consistency",
      lessons: [
        {
          title: "Costing a plate before you sell it",
          type: "READING",
          readingMinutes: 14,
          summary:
            "Food cost is arithmetic, and most small kitchens fail it. This lesson builds a plate cost from yield, trim and portion, then sets a price from a target food-cost percentage — with the numbers shown, so you can defend the price to a customer and to yourself.",
          objectives: [
            "Compute an edible portion cost from purchase cost and yield",
            "Calculate plate cost and food-cost percentage",
            "Set a selling price from a target food-cost percentage",
          ],
          keyTerms: [
            { term: "Yield", definition: "Usable edible weight as a percentage of as-purchased weight." },
            { term: "Edible portion cost", definition: "Cost per usable kilogram after trim and cooking loss." },
            { term: "Food cost %", definition: "Food cost divided by selling price, as a percentage." },
            { term: "Contribution margin", definition: "Selling price minus food cost; what pays rent, labour and profit." },
          ],
          workedExample: {
            title: "A chicken plate, costed honestly",
            steps: [
              "Whole chicken: 12,000 RWF for 1.8 kg. Yield after bone, skin and trim: 55% → 990 g edible.",
              "Edible portion cost = 12,000 ÷ 0.99 kg ≈ 12,121 RWF/kg.",
              "Portion: 200 g → 2,424 RWF of chicken.",
              "Add sides and oil: rice 180 RWF, vegetables 250 RWF, oil/spices 120 RWF → plate food cost ≈ 2,974 RWF.",
              "At a 32% target food cost: price = 2,974 ÷ 0.32 ≈ 9,294 RWF → menu at 9,500 RWF.",
            ],
            result: "Cost the edible portion, not the purchase weight, or every plate is under-priced by a third.",
          },
          commonMistakes: [
            {
              mistake: "Costing by purchase price and ignoring trim",
              why: "Bone, peel and fat are paid for and not served; ignoring them hides a 30–45% cost.",
              fix: "Weigh trim once for each ingredient and use the yield figure from then on.",
            },
            {
              mistake: "Setting price by looking at the competitor next door",
              why: "Their rent, portions and yield are not yours; copying a price copies their mistake.",
              fix: "Cost the plate, then compare to the market and decide deliberately whether to accept a lower margin.",
            },
          ],
          body: `## The first number is yield

You buy a whole chicken, a sack of potatoes, a bunch of greens. What reaches the plate is a fraction of that weight. **Yield** is that fraction, and until you know it, every cost you compute is fiction.

Edible portion cost:

\`\`\`
EP cost per kg = as-purchased price ÷ (as-purchased kg × yield)
\`\`\`

Example: 12,000 RWF for 1.8 kg chicken at 55% yield → 12,000 ÷ 0.99 kg ≈ 12,121 RWF per edible kg. Compare that to the 6,667 RWF/kg the invoice suggests. **The invoice is not the cost of the food you serve.**

### Plate cost, then price

\`\`\`
plate food cost = Σ (portion weight × EP cost per kg)
price = plate food cost ÷ target food-cost %
food cost % = plate food cost ÷ price × 100
\`\`\`

Typical targets: 28–35% for a full-service restaurant; lower for volume operations, higher for premium. The percentage is a **decision about your business model**, not a law — but it must be a decision, not an accident discovered at month end.

### What food cost percentage does not include

It excludes labour, rent, gas, packaging, waste, and card fees. A 30% food cost sounds healthy and can still lose money if labour is 40% and rent is 20%. The number that pays the bills is **contribution margin** (price − food cost) per plate, multiplied by plates sold.

### Waste and over-portioning are the quiet killers

- **Over-portioning:** 20 g extra on a 200 g portion is 10%. At a 30% food cost that alone can push you to 33% — the whole profit of the plate.
- **Waste:** every spoiled kilo costs the full purchase price, with no revenue. Track it for one week; it is almost always larger than the owner believes.
- **Menu breadth:** 30 dishes with low sales each mean prep waste and slow stock turn. A shorter menu with high turn is cheaper to run than a long one.

> The discipline: weigh portions for a week. Not forever — a week is enough to see whether your hand is honest.
`,
          resources: [
            { title: "Dopson & Hayes — Food and Beverage Cost Control", kind: "BOOK", citation: "Dopson L.R., Hayes D.K., Food and Beverage Cost Control, 7th ed., Wiley, 2019.", free: false },
            { title: "USDA FoodData Central — yields and composition", kind: "DATASET", href: "https://fdc.nal.usda.gov/", citation: "USDA Agricultural Research Service, FoodData Central.", free: true },
          ],
          quiz: {
            title: "Plate costing",
            passMark: 75,
            questions: [
              {
                prompt: "You buy 2 kg of beef for 16,000 RWF and the yield is 70%. What is the edible portion cost per kg?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "8,000 RWF/kg", why: "That is the as-purchased price, ignoring trim." },
                  { key: "b", label: "11,429 RWF/kg", correct: true, why: "Edible weight is 1.4 kg; 16,000 ÷ 1.4 ≈ 11,429." },
                  { key: "c", label: "5,600 RWF/kg", why: "That multiplies by yield instead of dividing." },
                  { key: "d", label: "16,000 RWF/kg", why: "That treats the whole purchase as edible." },
                ],
                explanation: "Divide cost by edible weight, not purchase weight.",
              },
              {
                prompt: "Plate food cost is 3,000 RWF and you want a 30% food cost. What price?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "3,900 RWF", why: "That adds 30% to cost rather than dividing by it." },
                  { key: "b", label: "9,000 RWF", why: "That is a 33% food cost." },
                  { key: "c", label: "10,000 RWF", correct: true, why: "3,000 ÷ 0.30 = 10,000." },
                  { key: "d", label: "4,286 RWF", why: "That is 70% food cost — the complement, not the target." },
                ],
                explanation: "Price = food cost ÷ target percentage.",
              },
              {
                prompt: "Which of these does food cost percentage exclude?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "The cost of the chicken", why: "That is exactly what it includes." },
                  { key: "b", label: "Labour, rent and packaging", correct: true, why: "Those belong to the wider P&L, not the plate cost." },
                  { key: "c", label: "Trim loss", why: "Trim is captured through yield." },
                  { key: "d", label: "Portion weight", why: "Portion weight is part of the calculation." },
                ],
                explanation: "Food cost % is food only — the rest is the P&L.",
              },
            ],
          },
          task: {
            title: "Cost three plates with real receipts",
            brief:
              "Using a real supplier receipt, cost three dishes: record as-purchased weight and price, your measured yield for each main ingredient, EP cost per kg, portion weights, total plate food cost, a chosen target food-cost percentage, and the resulting menu price rounded to a sensible figure. State your contribution margin per plate.",
            deliverable: "A three-plate costing sheet with yields measured (not estimated) and a menu price per plate.",
            effortMins: 60,
            rubric: [
              { criterion: "Yield measured and used", weight: 40, levels: ["Estimated", "Partly measured", "Measured", "Measured and documented per ingredient"] },
              { criterion: "Arithmetic correct and transparent", weight: 35, levels: ["Errors", "One error", "Correct", "Correct with all steps shown"] },
              { criterion: "Price and margin defended", weight: 25, levels: ["Price only", "Price with %", "Price, % and margin", "Price, %, margin and a reason for the target"] },
            ],
          },
        },
      ],
    },
  ],
};
