/**
 * Biology — authored, not outlined.
 *
 * Written for someone preparing for a national exam or a clinic job, so every
 * lesson ends in a task that can be marked: a prediction, a counting exercise, a
 * written explanation with a rubric. Where a number is quoted it is one a
 * student can look up, not a decorative statistic.
 */

import type { Course } from "../index";

export const BIOLOGY: Course = {
  slug: "world-biology",
  title: "Biology: Cells, Inheritance and Immunity",
  description:
    "The three ideas that carry most of biology — cells as systems with limits, inheritance as probability rather than fate, and immunity as a memory — each taught with an experiment or a count you can do.",
  skill: "Biology",
  level: "INTERMEDIATE",
  hours: 7,
  modules: [
    {
      title: "The cell as a system with limits",
      lessons: [
        {
          title: "A cell is a factory that must import everything",
          type: "READING",
          readingMinutes: 13,
          summary:
            "A membrane is not a wall, it is a filter with rules. Once you can predict which way water moves, a great many everyday observations — preserved food, wilted vegetables, a patient's drip — stop being separate facts and become one principle.",
          objectives: [
            "Explain diffusion and osmosis as movement down a concentration gradient",
            "Predict the direction of water movement across a membrane from two solute concentrations",
            "Distinguish a hypertonic, isotonic and hypotonic solution by their effect on a cell",
          ],
          keyTerms: [
            { term: "Diffusion", definition: "Net movement of particles from high to low concentration, no energy required." },
            { term: "Osmosis", definition: "Diffusion of water across a selectively permeable membrane." },
            { term: "Hypertonic", definition: "More solute outside the cell than inside, so water leaves." },
            { term: "Active transport", definition: "Movement against the gradient, paid for with ATP." },
          ],
          workedExample: {
            title: "Why salt preserves meat, and why it dehydrates a person",
            steps: [
              "Salt draws water out of cells until the outside solute concentration matches the inside.",
              "Bacteria in heavily salted meat lose water and cannot divide: the food is preserved because the cells are being killed by osmosis, not by salt being poisonous.",
              "Irrigating a wound with pure water is the reverse case: water floods into the cells and they swell and burst.",
              "A drip for a patient is therefore 0.9% saline — isotonic, so red cells neither shrink nor swell.",
            ],
            result: "Water always moves toward the higher solute concentration. Everything above follows.",
          },
          commonMistakes: [
            {
              mistake: "Saying 'salt kills bacteria by poisoning them'",
              why: "It hides the mechanism and predicts the wrong outcomes — salt does not work in a dry environment the same way.",
              fix: "State it as water leaving the cell down the osmotic gradient.",
            },
            {
              mistake: "Calling a plant wilted from over-watering the same as one wilted from drought",
              why: "Both look limp, but the causes are opposite: one has too little water, the other has roots drowned and unable to take up water.",
              fix: "Always ask where the water gradient is, not just whether water is present.",
            },
          ],
          body: `## The membrane decides, not the cell

A cell is a bag of reactions wrapped in a membrane about 5 nanometres thick, and almost every question worth asking about a cell reduces to: **what gets in, what gets out, and who pays for it.**

### Diffusion: free, and always downhill

Drop ink in water and it spreads without anyone pushing. Particles move randomly, but the net effect of randomness is boringly predictable: high concentration to low. No energy is spent because the universe is being made more disordered, and that is free.

### Osmosis: the same thing, filtered

Osmosis is diffusion where the membrane blocks the solute and lets the solvent through. Water is the solvent here. So water moves toward wherever the solute is more concentrated — which is the opposite of what most students write in an exam.

Say this out loud until it is automatic: **water moves toward the salt.**

### Three words worth exact

| Solution | Solute outside | Water moves | Animal cell |
|---|---|---|---|
| Hypotonic | lower | in | swells, may burst |
| Isotonic | equal | both ways, no net change | normal |
| Hypertonic | higher | out | shrinks (crenation) |

Plant cells fight back with a cell wall, which is why a lettuce leaf in salt water goes limp but does not disintegrate. The wall gives the cell a limit on swelling, and that limit is why plants can stand up at all: **turgor pressure is structural.**

### When diffusion is too slow or going the wrong way

Two situations need energy. First, when the gradient is the wrong way round: your cells keep potassium high and sodium low inside, which is uphill work paid for by the sodium-potassium pump. Second, when the distance is too long for diffusion to keep up — which is exactly why large animals have lungs, blood and intestines instead of being one big cell. **Transport systems are what a body builds when diffusion stops being fast enough.**
`,
          resources: [
            { title: "Khan Academy — Membrane transport", kind: "READING", citation: "Khan Academy, Biology library: membrane transport section.", free: true },
            { title: "Alberts et al. — Molecular Biology of the Cell", kind: "BOOK", citation: "Alberts B. et al., Molecular Biology of the Cell, 6th ed., Garland Science, 2014, ch. 11.", free: false },
          ],
          quiz: {
            title: "Membranes and gradients",
            passMark: 70,
            questions: [
              {
                prompt: "A red blood cell is placed in distilled water. What happens, and why?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "It shrinks — water leaves the cell", why: "Water would leave only if the outside had more solute, which distilled water does not." },
                  { key: "b", label: "It swells and may burst — water enters down the gradient", correct: true, why: "Distilled water is hypotonic: no solute outside, so water flows in." },
                  { key: "c", label: "Nothing — the membrane is impermeable to water", why: "Membranes are highly permeable to water; that is the whole problem." },
                  { key: "d", label: "It swells using ATP", why: "Osmosis is passive; no ATP is spent moving water down its gradient." },
                ],
                explanation: "Water moves toward the solute. Distilled water has none, so water moves in.",
              },
              {
                prompt: "Which process requires ATP?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Oxygen entering an alveolus into blood", why: "Down the gradient, passive." },
                  { key: "b", label: "Water entering a root hair cell", why: "Osmosis, passive." },
                  { key: "c", label: "Keeping potassium high inside a neuron while sodium is high outside", correct: true, why: "Both ions are held against their gradients by the sodium-potassium pump." },
                  { key: "d", label: "Glucose diffusing into a bacterium", why: "Passive while the gradient runs inward." },
                ],
                explanation: "Movement against a gradient is the one case that must be paid for.",
              },
              {
                prompt: "A single-celled organism can rely on diffusion for oxygen. A human cannot. Why?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Human cells need more oxygen per cell", why: "Per cell the demand is comparable; the problem is distance." },
                  { key: "b", label: "Diffusion is too slow over millimetres-to-metres of tissue, so transport systems are needed", correct: true, why: "Diffusion time scales with distance squared, so doubling the distance quadruples the time." },
                  { key: "c", label: "Human cells have no membranes", why: "They have membranes." },
                  { key: "d", label: "Oxygen cannot diffuse through water", why: "It can, just slowly over long distances." },
                ],
                explanation: "Distance squared is the killer — hence lungs, blood and gills.",
              },
            ],
          },
          task: {
            title: "Predict five everyday cases from one rule",
            brief:
              "Take five everyday situations involving water and cells (salted fish, a wilted salad, a slug with salt on it, a patient's drip, a plant watered with fertiliser that is too strong). For each, state where the water moves, whether the outside is hyper-, iso- or hypotonic, and what you would see. One sentence each, no hedging.",
            deliverable: "A five-row table with the gradient, the direction of water movement, and the visible outcome.",
            effortMins: 30,
            rubric: [
              { criterion: "Gradient named correctly in all five", weight: 50, levels: ["Two or fewer", "Three", "Four", "All five"] },
              { criterion: "Direction of water movement follows from the gradient", weight: 30, levels: ["Contradicts itself", "Mostly consistent", "Consistent", "Consistent and stated as a rule once"] },
              { criterion: "Predicted observation is specific", weight: 20, levels: ["Vague", "Partly", "Specific", "Specific and falsifiable"] },
            ],
          },
        },
        {
          title: "Enzymes: why life has a speed limit",
          type: "READING",
          readingMinutes: 12,
          summary:
            "Almost every reaction inside a cell would take years unaided. Enzymes bring that to milliseconds, and because they are proteins with a precise shape, they fail in predictable ways when heated, acidified or blocked.",
          objectives: [
            "Explain enzyme action in terms of an active site and a substrate",
            "Predict the effect of temperature and pH on reaction rate, including the shape of the curve",
            "Distinguish competitive from non-competitive inhibition",
          ],
          keyTerms: [
            { term: "Active site", definition: "The pocket where the substrate binds; its shape is the whole mechanism." },
            { term: "Denaturation", definition: "Loss of the folded shape, usually irreversible above a temperature." },
            { term: "Optimum", definition: "The temperature or pH at which rate is highest for that enzyme." },
            { term: "Catalase", definition: "Enzyme that breaks hydrogen peroxide into water and oxygen." },
          ],
          workedExample: {
            title: "Reading a catalase rate curve",
            steps: [
              "Potato discs in hydrogen peroxide release oxygen; count bubbles per minute at 10, 20, 30, 40, 50, 60 °C.",
              "Rate roughly doubles from 10 to 20 °C and from 20 to 30 °C: collisions are more frequent and more energetic.",
              "It peaks near 37–40 °C. Past that, rate collapses rather than falling gently.",
              "At 60 °C the shape is gone: the active site no longer fits the substrate and no amount of extra substrate restores it.",
            ],
            result: "A rate curve that rises, peaks, and then falls steeply is the signature of a protein, not a machine.",
          },
          commonMistakes: [
            {
              mistake: "Saying enzymes are 'killed' by heat",
              why: "Only living things die; enzymes are molecules and are denatured.",
              fix: "Say denatured: the tertiary structure is lost and the active site no longer fits.",
            },
            {
              mistake: "Thinking more enzyme always means a higher rate",
              why: "Rate also depends on substrate concentration; once every active site is occupied, adding enzyme helps but adding substrate does not.",
              fix: "Name the limiting factor before making a prediction.",
            },
          ],
          body: `## Catalysis is a shape problem

Enzymes are proteins, and a protein's job is done by its shape. An enzyme has a small region — the **active site** — whose geometry and charge match one substrate closely enough that the two bind. Binding lowers the activation energy, so a reaction that would take years happens thousands of times per second.

Two consequences follow, and examiners love both.

**Specificity.** Because the fit is geometric, one enzyme usually handles one substrate or a small family. This is why a person missing one enzyme can be ill in one specific way rather than generally broken: phenylketonuria is a single missing conversion, not a general metabolic collapse.

**Fragility.** A shape held together by hydrogen bonds and hydrophobic packing is easy to disturb. Heat adds vibration until the fold gives way; extreme pH changes the charges that hold it. That is **denaturation**, and for most enzymes it is permanent. A boiled egg does not un-boil.

### The rate curve, and what each part means

- **Rising section:** more kinetic energy and more collisions per second. Roughly doubles per 10 °C within the biological range.
- **Peak:** the optimum — for human enzymes usually near body temperature.
- **Steep fall:** denaturation starts and the population of working enzyme molecules drops fast. This is why a fever of 42 °C is dangerous rather than merely uncomfortable.
- **A plateau at high substrate concentration:** every active site is busy, so the enzyme is saturated and substrate is no longer limiting.

### Two ways to stop an enzyme

**Competitive inhibition** puts a molecule that resembles the substrate into the active site. Add more substrate and the block is overcome — the classic exam giveaway.

**Non-competitive inhibition** binds elsewhere and changes the shape, so extra substrate does not help. Lead and mercury poisoning often work this way: they bind the sulphur groups that hold a protein's fold.

> Practical upshot: if the question says "adding more substrate increased the rate", the inhibitor was competitive. If not, it was not.
`,
          resources: [
            { title: "OpenStax Biology — Enzymes", kind: "READING", href: "https://openstax.org/books/biology-2e/pages/6-5-enzymes", citation: "OpenStax, Biology 2e, section 6.5.", free: true },
            { title: "Nuffield practical: catalase and temperature", kind: "TOOL", citation: "Practical Biology (Nuffield Foundation), enzyme rate experiments.", free: true },
          ],
          quiz: {
            title: "Enzyme kinetics",
            passMark: 70,
            questions: [
              {
                prompt: "An enzyme is heated to 80 °C and cooled back to 37 °C. Activity does not return. Why?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "The substrate was destroyed by heat", why: "This was an enzyme-only treatment in the usual setup." },
                  { key: "b", label: "The tertiary structure was denatured and did not refold", correct: true, why: "Above the denaturation temperature the fold is lost irreversibly for most enzymes." },
                  { key: "c", label: "The enzyme was used up in the reaction", why: "Enzymes are catalysts and are not consumed." },
                  { key: "d", label: "Cooling slowed it down again", why: "Cooling to 37 °C would restore a working enzyme if the shape survived." },
                ],
                explanation: "Denaturation is a loss of shape, and shape is the mechanism.",
              },
              {
                prompt: "Adding more substrate restores the rate in the presence of an inhibitor. Which inhibitor is it?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Competitive", correct: true, why: "More substrate outcompetes the inhibitor for the active site." },
                  { key: "b", label: "Non-competitive", why: "It binds elsewhere and changing substrate concentration does not help." },
                  { key: "c", label: "Irreversible", why: "Then nothing restores the rate." },
                  { key: "d", label: "A pH change", why: "That is not an inhibitor but a denaturing condition." },
                ],
                explanation: "Substrate rescue is the diagnostic for competitive inhibition.",
              },
              {
                prompt: "A graph of rate against substrate concentration flattens. What is limiting at the flat part?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Substrate", why: "By definition it is in excess there." },
                  { key: "b", label: "Enzyme — all active sites are occupied", correct: true, why: "Saturation means the enzyme is the limiting factor." },
                  { key: "c", label: "Temperature", why: "Held constant in this experiment; it is not what creates the plateau." },
                  { key: "d", label: "Nothing is limiting", why: "A limit exists; it has a name." },
                ],
                explanation: "Plateau = saturation = enzyme-limited.",
              },
            ],
          },
          task: {
            title: "Design and justify an enzyme experiment",
            brief:
              "Using potato or liver as a catalase source, write a method to find the optimum temperature. Identify the independent, dependent and two controlled variables, say how you will measure rate objectively, state your safety point (hydrogen peroxide), and predict the shape of your graph with a reason for each section.",
            deliverable: "A numbered method, a variables table, and a labelled sketch of the predicted curve with two sentences of justification.",
            effortMins: 40,
            rubric: [
              { criterion: "Variables correctly identified", weight: 35, levels: ["Missing one", "All named, one weak", "All named", "All named with how each is controlled"] },
              { criterion: "Rate measured objectively (count per unit time)", weight: 30, levels: ["Subjective", "Timed count mentioned", "Clear method", "Clear method and repeats"] },
              { criterion: "Prediction justified at each section of the curve", weight: 35, levels: ["Shape only", "One reason", "Two reasons", "Rise, peak and fall each justified"] },
            ],
          },
        },
      ],
    },
    {
      title: "Inheritance, probability and defence",
      lessons: [
        {
          title: "Why two brown-eyed parents can have a blue-eyed child",
          type: "READING",
          readingMinutes: 14,
          summary:
            "Inheritance is probability, not fate: parents pass on alleles, not traits. Once you can draw a cross and count squares, questions that look like riddles become arithmetic — and the phrasing 'carrier' stops being a mystery.",
          objectives: [
            "Define genotype, phenotype, allele, homozygous and heterozygous precisely",
            "Complete a monohybrid cross and state the expected ratio",
            "Explain how a recessive trait can skip a generation",
          ],
          keyTerms: [
            { term: "Allele", definition: "One version of a gene at a given locus." },
            { term: "Genotype", definition: "The pair of alleles an organism carries." },
            { term: "Carrier", definition: "Heterozygous for a recessive allele, so shows the dominant trait." },
            { term: "Test cross", definition: "Crossing with a homozygous recessive to reveal an unknown genotype." },
          ],
          workedExample: {
            title: "A monohybrid cross, counted",
            steps: [
              "Brown eyes (B) dominant over blue (b). Both parents are Bb.",
              "Gametes: each parent gives B or b with equal probability.",
              "Punnett square gives BB, Bb, Bb, bb — so 3 brown : 1 blue *expected*.",
              "Bb × Bb yields a 25% chance of bb per child. Each child is an independent event: three brown-eyed children do not make the fourth more likely to be blue.",
            ],
            result: "Each child draws from the same 3:1 expectation. Past children are not a memory the genes have.",
          },
          commonMistakes: [
            {
              mistake: "Writing 'the child inherited 75% brown eyes'",
              why: "Probability describes a cross, not a person; a person is one genotype.",
              fix: "Say 'each child has a 75% chance of showing the dominant phenotype'.",
            },
            {
              mistake: "Confusing genotype and phenotype in the answer",
              why: "A Bb parent looks identical to BB, so the phenotype tells you less than the genotype.",
              fix: "Always give both, and use a test cross to resolve the unknown.",
            },
          ],
          body: `## Genes are instructions; traits are outcomes

The single most useful reframe: **you inherit alleles, not features.** A gene is a length of DNA; an allele is one version of it; the trait is what the body builds when the instructions are followed in a particular environment. That gap explains why identical genotypes can produce different phenotypes — nutrition, sunlight, and training all sit between the two.

### The vocabulary, exactly

- **Homozygous:** both alleles the same (BB or bb).
- **Heterozygous:** alleles differ (Bb).
- **Dominant:** the allele whose effect is seen in the heterozygote.
- **Recessive:** the allele whose effect is hidden in the heterozygote, visible only when homozygous.

Dominance is about **observation**, not strength or quality. A recessive allele is not weaker; it is simply the one whose product can be masked by the other allele's product.

### Recessive traits skip generations because carriers look ordinary

Two carrier parents (Bb × Bb) have a 25% chance of a bb child. Most of the time they do not — so a recessive condition can appear in a family with no visible history. This is exactly why "nobody in our family has it" is not evidence of absence for conditions like sickle cell trait or cystic fibrosis.

### Beyond simple dominance — where schoolbooks stop and reality starts

1. **Co-dominance:** both alleles show, as in AB blood type.
2. **Incomplete dominance:** the heterozygote is intermediate, as in pink snapdragons.
3. **Multiple alleles:** three or more versions exist in the population, though any person has two (ABO has A, B, O).
4. **Sex linkage:** the X chromosome carries genes the Y does not, so recessive X-linked conditions appear far more often in males, who have no second X to mask them. Haemophilia is the standard case.

> Exam habit that earns marks: draw the square, label the gametes, then write the ratio as *expected proportions* and finish with the sentence "per child, not per family".
`,
          resources: [
            { title: "OpenStax Biology — Mendel's experiments", kind: "READING", href: "https://openstax.org/books/biology-2e/pages/12-1-mendels-experiments-and-the-law-of-segregation", citation: "OpenStax, Biology 2e, ch. 12.", free: true },
            { title: "OMIM — Online Mendelian Inheritance in Man", kind: "REFERENCE", href: "https://www.omim.org/", citation: "Johns Hopkins University, OMIM database.", free: true },
          ],
          quiz: {
            title: "Monohybrid crosses",
            passMark: 70,
            questions: [
              {
                prompt: "Two heterozygous brown-eyed parents (Bb × Bb) have a child. What is the probability the child shows blue eyes?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "0%", why: "A bb child is possible from two carriers." },
                  { key: "b", label: "25%", correct: true, why: "One square in four is bb." },
                  { key: "c", label: "50%", why: "That would be the chance of a heterozygote." },
                  { key: "d", label: "75%", why: "That is the chance of brown, not blue." },
                ],
                explanation: "bb occupies 1 of 4 equally likely squares.",
              },
              {
                prompt: "A brown-eyed parent of unknown genotype is crossed with a blue-eyed (bb) partner and they have a blue-eyed child. What was the parent's genotype?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "BB", why: "BB with bb can only give Bb children, all brown-eyed." },
                  { key: "b", label: "Bb", correct: true, why: "A bb child needs a b from each parent, so the brown-eyed parent must carry one." },
                  { key: "c", label: "bb", why: "Then the parent would have blue eyes, contradicting the premise." },
                  { key: "d", label: "Cannot be determined", why: "The blue-eyed child settles it: this is what a test cross is for." },
                ],
                explanation: "This is a test cross in the wild — the offspring reveals the unknown genotype.",
              },
              {
                prompt: "Why is a recessive X-linked condition more common in males?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Males inherit two X chromosomes", why: "Males are XY: one X." },
                  { key: "b", label: "Males have one X, so a single recessive allele is expressed", correct: true, why: "There is no second X to carry a dominant, masking allele." },
                  { key: "c", label: "The Y chromosome carries the same gene", why: "The Y does not carry the matching locus for most of these genes." },
                  { key: "d", label: "Males have more mutations", why: "The mutation rate is not the explanation; the masking is." },
                ],
                explanation: "One X means no backup copy — the recessive allele shows.",
              },
            ],
          },
          task: {
            title: "Counselling a family without overclaiming",
            brief:
              "Both parents are carriers of sickle cell trait (HbA HbS). Write the explanation you would give them in under 200 words: the chance per child of disease, of trait, and of neither; what 'carrier' means for their own health; and one sentence making clear that each pregnancy is independent. No percentages that you cannot derive from a square.",
            deliverable: "The Punnett square, the three proportions, and the plain-language explanation.",
            effortMins: 35,
            rubric: [
              { criterion: "Square correct and proportions derived from it", weight: 40, levels: ["Wrong square", "Right square, wrong ratio", "Right both", "Right both and independence stated"] },
              { criterion: "Plain language a non-specialist can follow", weight: 30, levels: ["Jargon-heavy", "Mostly clear", "Clear", "Clear and short"] },
              { criterion: "No overclaiming", weight: 30, levels: ["Promises an outcome", "Hedged vaguely", "Correctly probabilistic", "Probabilistic and explicitly per-pregnancy"] },
            ],
          },
        },
        {
          title: "Immunity: how a body remembers something it has never met",
          type: "READING",
          readingMinutes: 13,
          summary:
            "The immune system is two systems: one fast and unspecific, one slow and precise but with memory. Nearly every question about vaccines, allergies and antibiotics falls out of knowing which of those two is doing the work.",
          objectives: [
            "Contrast innate and adaptive immunity in speed, specificity and memory",
            "Explain how a vaccine produces memory without causing disease",
            "Explain why antibiotics do not treat viral illness",
          ],
          keyTerms: [
            { term: "Antigen", definition: "A molecule the immune system recognises as foreign." },
            { term: "Antibody", definition: "A protein that binds a specific antigen." },
            { term: "Memory cell", definition: "A lymphocyte kept after an infection for a faster second response." },
            { term: "Herd immunity", definition: "Indirect protection of unvaccinated people when transmission chains break." },
          ],
          workedExample: {
            title: "Two exposures, two speeds",
            steps: [
              "First exposure: innate response acts within hours but is generic; the adaptive response needs days to select and clone the right lymphocyte.",
              "Symptoms appear during that delay — the illness is partly the immune system catching up.",
              "Memory B and T cells persist after recovery.",
              "Second exposure: memory cells respond in hours, antibody titre rises faster and higher, and often the person never notices.",
            ],
            result: "A vaccine is a rehearsal that buys the second response before the first infection.",
          },
          commonMistakes: [
            {
              mistake: "Saying a vaccine 'gives you the disease'",
              why: "It presents an antigen — inactivated, a fragment, or an mRNA instruction — not a replicating pathogen.",
              fix: "Say it presents the antigen so memory forms without illness.",
            },
            {
              mistake: "Using antibiotics for a cold 'to be safe'",
              why: "Antibiotics target bacterial structures that viruses do not have, so they do nothing but select for resistance.",
              fix: "State the target: cell wall, ribosome, folate pathway — none present in viruses.",
            },
          ],
          body: `## Two systems, one body

**Innate immunity** is the response you are born with. Physical barriers, phagocytes, inflammation, fever. It is immediate, it treats all invaders roughly alike, and it has **no memory**. A cut that gets infected twice produces the same slog both times.

**Adaptive immunity** is learned. B cells make antibodies; T cells kill infected cells or coordinate. It is slow on first contact, exquisitely specific, and it remembers. That memory is the whole basis of vaccination.

### What a vaccine actually does

A vaccine delivers an antigen in a form that cannot cause the disease: killed pathogen, a purified protein, a toxoid, or an mRNA instruction to make one antigen briefly. The adaptive system goes through the same selection and cloning it would during infection — minus the illness. What remains is memory.

Two things follow that people get wrong.

1. **Protection takes weeks, not seconds.** The response still has to be built. That is why someone can be infected in the days around vaccination.
2. **Efficacy is about probability, not invulnerability.** A 90% efficacious vaccine means roughly 90% of vaccinated people are protected — and that the 10% rely on the rest.

### Herd immunity is arithmetic, not kindness

Measles is so transmissible that roughly 95% coverage is needed to stop sustained spread; polio needs around 80–85%. Below the threshold, chains of transmission keep finding the remaining susceptible people. This is why a small drop in coverage produces a large rise in outbreaks: the effect is non-linear.

### Antibiotics: a different target entirely

Antibiotics attack structures bacteria have and human cells do not — cell walls (penicillin), bacterial ribosomes (tetracycline), folate synthesis (sulfa drugs). Viruses have none of these; they are a protein coat around genetic material that hijacks your own machinery. **An antibiotic given for influenza is not a weak treatment, it is a treatment aimed at nothing** — and it still applies selection pressure on the bacteria present, which is how resistance spreads.
`,
          resources: [
            { title: "WHO — Immunization basics", kind: "REFERENCE", href: "https://www.who.int/health-topics/vaccines-and-immunization", citation: "World Health Organization, vaccines and immunization.", free: true },
            { title: "OpenStax — The adaptive immune response", kind: "READING", href: "https://openstax.org/books/biology-2e/pages/42-2-adaptive-immunity", citation: "OpenStax, Biology 2e, ch. 42.", free: true },
          ],
          quiz: {
            title: "Immunity",
            passMark: 70,
            questions: [
              {
                prompt: "Which feature distinguishes adaptive from innate immunity?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "It is faster", why: "Innate is faster; adaptive takes days the first time." },
                  { key: "b", label: "It has memory and specificity", correct: true, why: "Clonal selection produces antigen-specific cells that persist." },
                  { key: "c", label: "It uses physical barriers", why: "Barriers are innate." },
                  { key: "d", label: "It causes fever", why: "Fever is an innate response." },
                ],
                explanation: "Memory plus specificity is the definition of adaptive.",
              },
              {
                prompt: "A patient with a viral cold asks for antibiotics. The correct explanation is:",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Antibiotics are too expensive for colds", why: "Cost is irrelevant to the mechanism." },
                  { key: "b", label: "Antibiotics target bacterial structures a virus does not have", correct: true, why: "No cell wall, no bacterial ribosome, no bacterial folate pathway." },
                  { key: "c", label: "Antibiotics work but need a higher dose", why: "They do not target the pathogen at all." },
                  { key: "d", label: "Colds are caused by bacteria that resist antibiotics", why: "Colds are viral." },
                ],
                explanation: "No target, no effect — and resistance pressure anyway.",
              },
              {
                prompt: "Why does a vaccine not cause the disease it prevents?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "It contains no antigen", why: "It must contain or encode the antigen to work." },
                  { key: "b", label: "It presents the antigen without a replicating pathogen", correct: true, why: "Killed, subunit, toxoid or mRNA platforms present antigen only." },
                  { key: "c", label: "It contains antibiotics", why: "Vaccines do not contain antibiotics as an active ingredient." },
                  { key: "d", label: "It is given after exposure only", why: "Most are given before exposure." },
                ],
                explanation: "Antigen without replication produces memory without illness.",
              },
            ],
          },
          task: {
            title: "Answer the three questions a clinic actually gets",
            brief:
              "Write short, honest answers (under 120 words each) to: (1) 'Can the vaccine give me the illness?' (2) 'Why do I still need it if everyone else is vaccinated?' (3) 'Why won't you give me antibiotics for this?' Each answer must name the mechanism, not just the conclusion, and must not overstate certainty.",
            deliverable: "Three answers of under 120 words, each with one mechanism sentence.",
            effortMins: 30,
            rubric: [
              { criterion: "Mechanism named in each answer", weight: 45, levels: ["Zero or one", "Two", "Three", "Three and accurate"] },
              { criterion: "Plain, respectful register", weight: 30, levels: ["Condescending", "Neutral", "Clear", "Clear and brief"] },
              { criterion: "No overclaiming", weight: 25, levels: ["Absolute promises", "Mostly careful", "Careful", "Careful and quantified where possible"] },
            ],
          },
        },
      ],
    },
  ],
};
