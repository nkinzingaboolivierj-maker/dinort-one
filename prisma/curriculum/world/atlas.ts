/**
 * The World Subject Atlas.
 *
 * A complete map of the fields human beings teach, organised by domain, so a
 * learner in Kigali can see that "what I want to study" exists even when the
 * authored course for it is not written yet.
 *
 * Honesty rule for this file: a subject is listed because the field exists and
 * is taught somewhere in the world — not because we have content for it. Each
 * entry carries `authored` = true only when a real DINORT course exists for it
 * (and then `course` names its slug). Everything else is named, not faked.
 */

export type AtlasSubject = {
  /** Stable slug used for links and for future courses. */
  slug: string;
  name: string;
  /** One sentence: what the field actually studies or does. */
  scope: string;
  /** true only when a published, authored course exists. */
  authored?: boolean;
  /** authored course slug, when authored === true */
  course?: string;
  /** the course that is *meant* to cover this subject; verified against COURSES at runtime */
  courseSlug?: string;
};

export type AtlasDomain = {
  key: string;
  name: string;
  blurb: string;
  subjects: AtlasSubject[];
};

/**
 * Subjects are declared plainly. Whether one is *authored* is computed from the
 * real course list in ./index.ts — never written here by hand, because a hand-set
 * flag drifts from the truth the first time a course is renamed or deleted.
 */
const s = (slug: string, name: string, scope: string, courseSlug?: string): AtlasSubject =>
  courseSlug ? { slug, name, scope, courseSlug } : { slug, name, scope };

export const ATLAS: AtlasDomain[] = [
  {
    key: "natural-sciences",
    name: "Natural sciences",
    blurb: "How matter, life, space and the planet behave — studied by measurement and experiment.",
    subjects: [
      s("physics", "Physics", "Matter, motion, energy, fields and the laws that bind them."),
      s("chemistry", "Chemistry", "Composition, structure and reactions of matter."),
      s("biology", "Biology", "Life: cells, inheritance, evolution and ecosystems."),
      s("astronomy", "Astronomy", "Stars, planets, galaxies and the structure of the universe."),
      s("earth-science", "Earth science", "Rocks, plate tectonics, oceans, atmosphere and deep time."),
      s("ecology", "Ecology", "How organisms interact with each other and their environment."),
      s("genetics", "Genetics", "Heredity, genes, genomes and how traits pass and mutate."),
      s("microbiology", "Microbiology", "Bacteria, viruses, fungi and the microbial world."),
      s("neuroscience", "Neuroscience", "The nervous system, from neurons to behaviour and cognition."),
      s("biochemistry", "Biochemistry", "The chemistry of living systems: proteins, enzymes, metabolism."),
      s("geology", "Geology", "Earth's materials, structures, and the history recorded in rock."),
      s("meteorology", "Meteorology", "Weather, atmosphere and the physics of forecasting."),
      s("oceanography", "Oceanography", "Currents, chemistry, and life of the oceans."),
      s("botany", "Botany", "Plants: anatomy, physiology, classification and ecology."),
      s("zoology", "Zoology", "Animals: form, behaviour, classification and evolution."),
      s("materials-science", "Materials science", "How the structure of materials produces their properties."),
    ],
  },
  {
    key: "formal-sciences",
    name: "Mathematics & formal sciences",
    blurb: "Truth derived from definitions — the language every other science borrows.",
    subjects: [
      s("mathematics", "Mathematics", "Number, structure, space and change, proved rather than asserted."),
      s("statistics", "Statistics", "Drawing defensible conclusions from incomplete data."),
      s("logic", "Logic", "Valid inference; what follows from what."),
      s("computer-science", "Computer science", "Computation, algorithms, data structures and complexity."),
      s("discrete-mathematics", "Discrete mathematics", "Sets, graphs, counting and proofs over discrete structures."),
      s("algebra", "Algebra", "Structure and symbols: groups, rings, fields, linear systems."),
      s("geometry", "Geometry", "Shape, space and the axioms that define them."),
      s("calculus", "Calculus", "Limits, derivatives, integrals and continuous change."),
      s("probability", "Probability", "Uncertainty formalised into a calculable object."),
      s("number-theory", "Number theory", "Properties of integers, primes and divisibility."),
      s("topology", "Topology", "Properties preserved under continuous deformation."),
      s("cryptography", "Cryptography", "Secrecy and integrity built on mathematical hardness."),
      s("data-science", "Data science", "Turning raw data into decisions without lying to yourself."),
      s("machine-learning", "Machine learning", "Systems that improve from data rather than explicit rules."),
      s("optimisation", "Optimisation", "Finding the best choice in a space of possible choices."),
      s("game-theory", "Game theory", "Strategy when outcomes depend on other people's choices."),
    ],
  },
  {
    key: "engineering",
    name: "Engineering & technology",
    blurb: "Designing things that must work, under constraints of physics, money and time.",
    subjects: [
      s("civil-engineering", "Civil engineering", "Structures, roads, water and the built environment."),
      s("mechanical-engineering", "Mechanical engineering", "Machines, mechanisms, heat and materials in motion."),
      s("electrical-engineering", "Electrical engineering", "Circuits, power, signals and electromagnetism applied."),
      s("software-engineering", "Software engineering", "Building software that other people can safely change."),
      s("computer-literacy", "Computer literacy", "Files, accounts, spreadsheets and staying safe online."),
      s("chemical-engineering", "Chemical engineering", "Scaling reactions from a beaker to a plant."),
      s("aerospace-engineering", "Aerospace engineering", "Flight, propulsion, structures and orbital mechanics."),
      s("robotics", "Robotics", "Machines that sense, decide and act in the physical world."),
      s("renewable-energy", "Renewable energy", "Solar, wind, hydro and storage as an engineering system."),
      s("environmental-engineering", "Environmental engineering", "Water treatment, pollution control and waste systems."),
      s("industrial-engineering", "Industrial engineering", "Work, flow and queues optimised for throughput."),
      s("biomedical-engineering", "Biomedical engineering", "Devices and prosthetics that work inside a human life."),
      s("telecommunications", "Telecommunications", "Moving information reliably across distance."),
      s("construction-management", "Construction management", "Cost, programme, quality and safety on a real site."),
      s("manufacturing", "Manufacturing", "Turning drawings into identical, repeatable parts."),
      s("cybersecurity", "Cybersecurity", "Defending systems against people who want in."),
      s("urban-planning", "Urban planning", "How towns are laid out, and why that decides daily life."),
    ],
  },
  {
    key: "health",
    name: "Medicine & health",
    blurb: "The body as an engineering problem where the stakes are a person.",
    subjects: [
      s("anatomy", "Anatomy", "The structure of the human body, region by region."),
      s("physiology", "Physiology", "How living systems function and keep themselves stable."),
      s("public-health", "Public health", "Health of populations, and the interventions that move it."),
      s("nursing", "Nursing", "Clinical care, observation and patient advocacy at the bedside."),
      s("pharmacology", "Pharmacology", "How drugs act on the body and the body on drugs."),
      s("epidemiology", "Epidemiology", "How disease spreads, and how to measure that honestly."),
      s("nutrition", "Nutrition", "Food, energy, nutrients and their effect on health."),
      s("midwifery", "Midwifery", "Pregnancy, birth and the immediate postnatal period."),
      s("emergency-medicine", "Emergency medicine", "Triage and stabilisation when there is no time to be wrong twice."),
      s("mental-health", "Mental health", "Assessment and care of psychological distress and disorder."),
      s("dentistry", "Dentistry", "Teeth, gums and oral health as part of general health."),
      s("physiotherapy", "Physiotherapy", "Movement, rehabilitation and recovery after injury."),
      s("medical-laboratory", "Medical laboratory science", "Tests that turn a sample into a decision."),
      s("health-informatics", "Health informatics", "Records, data and systems inside clinical care."),
      s("global-health", "Global health", "Health across borders, inequality and health systems."),
      s("veterinary-medicine", "Veterinary medicine", "Animal health, and the human-animal boundary."),
    ],
  },
  {
    key: "agriculture",
    name: "Agriculture & environment",
    blurb: "Feeding people from land and water without destroying either.",
    subjects: [
      s("agronomy", "Agronomy", "Field crops: soil, seed, water and yield."),
      s("animal-husbandry", "Animal husbandry", "Breeding, feeding and health of farm animals."),
      s("horticulture", "Horticulture", "Fruit, vegetables and ornamentals grown with intent."),
      s("soil-science", "Soil science", "Soil as a living system, not a medium."),
      s("agribusiness", "Agribusiness", "Farming as a business: costs, margins and markets."),
      s("food-science", "Food science", "Storage, safety, preservation and processing."),
      s("forestry", "Forestry", "Managing trees as a crop and as an ecosystem."),
      s("fisheries", "Fisheries & aquaculture", "Catching and farming fish sustainably."),
      s("irrigation", "Irrigation & water management", "Getting water to the root zone efficiently."),
      s("agroecology", "Agroecology", "Farming designed around ecological processes."),
      s("climate-adaptation", "Climate adaptation", "Farming and living through a changing climate."),
      s("conservation", "Conservation", "Protecting species and habitats with limited money."),
      s("plant-pathology", "Plant pathology", "Diagnosing and managing plant disease."),
      s("extension", "Agricultural extension", "Moving research into farmers' hands."),
      s("land-surveying", "Land surveying", "Measuring and recording land boundaries precisely."),
      s("hydrology", "Hydrology", "Where water is, where it goes, and how much."),
    ],
  },
  {
    key: "social-sciences",
    name: "Social sciences",
    blurb: "How people behave together, and how to study that without pretending it is physics.",
    subjects: [
      s("economics", "Economics", "How scarce resources get allocated, and who wins."),
      s("psychology", "Psychology", "Behaviour and mind, studied empirically."),
      s("sociology", "Sociology", "Groups, institutions and social structure."),
      s("political-science", "Political science", "Power, institutions, elections and the state."),
      s("anthropology", "Anthropology", "Human cultures, compared and observed closely."),
      s("geography", "Geography", "Space, place, environment and human distribution."),
      s("demography", "Demography", "Births, deaths and migration as measurable structure."),
      s("criminology", "Criminology", "Crime, its causes, and the systems that respond."),
      s("international-relations", "International relations", "States, diplomacy and the rules between them."),
      s("development-studies", "Development studies", "Why poverty persists, and what actually changes it."),
      s("education-studies", "Education studies", "How learning happens, and how schooling helps or fails."),
      s("social-work", "Social work", "Supporting people through systems that punish them."),
      s("gender-studies", "Gender studies", "Gender as a social structure and its consequences."),
      s("public-policy", "Public policy", "Designing interventions and measuring whether they worked."),
      s("urban-sociology", "Urban sociology", "City life, housing and inequality in space."),
      s("behavioural-economics", "Behavioural economics", "What people do, versus what theory says they should."),
    ],
  },
  {
    key: "humanities",
    name: "Humanities & arts",
    blurb: "Meaning, memory and form — the record of what humans made and why.",
    subjects: [
      s("history", "History", "What happened, how we know, and who wrote it down."),
      s("philosophy", "Philosophy", "Argument about what is real, knowable and right."),
      s("literature", "Literature", "Reading texts closely and arguing about them."),
      s("linguistics", "Linguistics", "How languages are structured and how they change."),
      s("african-studies", "African studies", "The continent's histories, thought and institutions on their own terms."),
      s("religious-studies", "Religious studies", "Belief systems studied comparatively, not devotionally."),
      s("art-history", "Art history", "Objects, patronage and the history of seeing."),
      s("music-theory", "Music theory", "How harmony, rhythm and form are built."),
      s("creative-writing", "Creative writing", "Craft of fiction, poetry and narrative."),
      s("theatre", "Theatre & performance", "Story told through bodies in a shared space."),
      s("film-studies", "Film studies", "How moving images mean."),
      s("visual-arts", "Visual arts", "Drawing, painting, sculpture and material practice."),
      s("design", "Design", "Solving problems through form, function and constraints.", "ui-design-principles"),
      s("architecture", "Architecture", "Buildings as structure, climate and culture."),
      s("archaeology", "Archaeology", "Reconstructing the past from what people left behind."),
      s("ethics", "Ethics", "Reasoning about right action under real constraints."),
    ],
  },
  {
    key: "law-governance",
    name: "Law & governance",
    blurb: "The rules a society binds itself with, and the machinery that enforces them.",
    subjects: [
      s("constitutional-law", "Constitutional law", "The rules about who may make rules."),
      s("contract-law", "Contract law", "Enforceable promises: formation, breach, remedy."),
      s("criminal-law", "Criminal law", "Offences, defences and the burden of proof."),
      s("human-rights", "Human rights law", "Claims people hold against the state."),
      s("international-law", "International law", "Treaties, custom and courts between states."),
      s("business-law", "Business law", "Entities, liability and commercial transactions."),
      s("land-law", "Land law", "Ownership, tenure and registration of land."),
      s("public-administration", "Public administration", "Making government actually deliver."),
      s("local-governance", "Local governance", "Decentralisation, budgets and services close to home."),
      s("procurement", "Public procurement", "Buying well and cleanly with public money."),
      s("anti-corruption", "Anti-corruption", "Detecting and preventing abuse of entrusted power."),
      s("mediation", "Alternative dispute resolution", "Settling conflicts outside the courtroom."),
      s("taxation", "Taxation", "How states raise money, and the effects of how they do it."),
      s("elections", "Elections & electoral systems", "How votes turn into seats, and what that changes."),
      s("data-protection", "Data protection law", "Rights over personal data and the duties that follow."),
      s("labour-law", "Labour law", "Employment relationship, rights and dismissal."),
    ],
  },
  {
    key: "business",
    name: "Business & management",
    blurb: "Making an organisation work: money, people, operations and customers.",
    subjects: [
      s("entrepreneurship", "Entrepreneurship", "Turning a problem into a real, paying business."),
      s("accounting", "Accounting", "Recording, and honestly reporting, what money did."),
      s("finance", "Finance", "Timing, risk and the cost of capital."),
      s("marketing", "Marketing", "Finding people with a problem and earning their attention."),
      s("operations", "Operations management", "Designing processes that hold up under real demand."),
      s("project-management", "Project management", "Delivering scope on time without lying to the client."),
      s("human-resources", "Human resources", "Hiring, developing and treating people fairly."),
      s("strategy", "Strategy", "Choosing where to compete and what not to do."),
      s("sales", "Sales", "Consultative selling that survives the second conversation."),
      s("supply-chain", "Supply chain", "Getting materials in and goods out, reliably."),
      s("business-analytics", "Business analytics", "Decisions from data inside a company."),
      s("risk-management", "Risk management", "Naming what could go wrong and pricing it."),
      s("e-commerce", "E-commerce", "Selling online: payments, logistics, returns."),
      s("branding", "Branding", "What a name promises, and keeping that promise."),
      s("customer-support", "Customer support", "Resolving problems without breaking trust.", "customer-support-excellence"),
      s("cooperatives", "Cooperative management", "Business owned by its members, governed collectively."),
    ],
  },
  {
    key: "trades",
    name: "Trades & applied skills",
    blurb: "Skills you can be hired for tomorrow, judged by whether the thing works.",
    subjects: [
      s("electrical-installation", "Electrical installation", "Safe wiring, protection and testing to code."),
      s("plumbing", "Plumbing", "Water, drainage and pressure done correctly."),
      s("welding", "Welding & fabrication", "Joining metal so the joint holds."),
      s("carpentry", "Carpentry & joinery", "Working timber to dimension and strength."),
      s("masonry", "Masonry & construction", "Block, concrete and the strength of a wall."),
      s("automotive", "Automotive mechanics", "Diagnosing and repairing vehicles."),
      s("refrigeration", "Refrigeration & HVAC", "Moving heat on purpose."),
      s("solar-installation", "Solar installation", "Sizing, mounting and commissioning PV systems."),
      s("tailoring", "Tailoring & garment construction", "Making clothes that fit real bodies."),
      s("catering", "Catering & food service", "Cooking at volume, safely and consistently."),
      s("hairdressing", "Hairdressing & barbering", "Craft and hygiene in personal services."),
      s("motorcycle-repair", "Motorcycle repair", "Two-wheeled transport kept roadworthy."),
      s("bricklaying", "Bricklaying", "Level, plumb and bond — the discipline of a straight line."),
      s("drafting", "Technical drafting", "Drawing exactly what must be built."),
      s("logistics-driving", "Commercial driving & logistics", "Moving goods legally, safely and on time."),
      s("beauty-therapy", "Beauty therapy", "Skin, nails and the standards of a service business."),
    ],
  },
  {
    key: "media",
    name: "Media, communication & creative industries",
    blurb: "Making things people watch, read and pay for — and getting paid for it.",
    subjects: [
      s("journalism", "Journalism", "Finding facts and publishing them responsibly."),
      s("communication", "Communication", "Speaking, writing and listening so the message survives the trip."),
      s("video-editing", "Video editing", "Timeline craft, pacing and delivery.", "video-editing-fundamentals"),
      s("cinematography", "Cinematography", "Light, lens and camera as story tools.", "cinematography-basics"),
      s("photography", "Photography", "Exposure, composition and a point of view."),
      s("sound-design", "Sound design", "Building a world with audio."),
      s("colour-grading", "Colour grading", "Making footage look like it was shot well.", "colour-grading"),
      s("storytelling", "Storytelling", "Structure that holds attention to the end.", "storytelling-for-documentary"),
      s("public-relations", "Public relations", "Reputation, earned and lost."),
      s("copywriting", "Copywriting", "Writing that makes someone act."),
      s("animation", "Animation", "Movement built frame by frame."),
      s("graphic-design", "Graphic design", "Type, grid and image in service of a message."),
      s("podcasting", "Podcasting", "Audio shows produced to be finished."),
      s("social-media", "Social media management", "Publishing consistently without losing the plot."),
      s("advertising", "Advertising", "Persuasion at industrial scale, and its ethics."),
      s("publishing", "Publishing", "Editing, design and distribution of the written word."),
      s("localisation", "Translation & localisation", "Carrying meaning across languages intact."),
    ],
  },
  {
    key: "education",
    name: "Education & language",
    blurb: "Teaching as a craft with evidence, and the languages people actually speak.",
    subjects: [
      s("pedagogy", "Pedagogy", "How teaching produces learning, and how to check."),
      s("curriculum-design", "Curriculum design", "Sequencing knowledge so it can be learned."),
      s("assessment-design", "Assessment design", "Tasks that measure what you claim to measure."),
      s("kinyarwanda", "Kinyarwanda", "Structure, orthography and register of Ikinyarwanda.", "world-kinyarwanda"),
      s("kirundi", "Kirundi", "Structure and use of Ikirundi."),
      s("swahili", "Kiswahili", "East Africa's lingua franca, its grammar and use."),
      s("english", "English language", "Grammar, register and writing that reads clearly."),
      s("french", "French language", "Structure and idiom of French."),
      s("early-childhood", "Early childhood education", "The years that set the trajectory."),
      s("special-education", "Special & inclusive education", "Teaching that assumes difference, not uniformity."),
      s("adult-literacy", "Adult literacy", "Teaching people who were failed the first time."),
      s("instructional-design", "Instructional design", "Designing courses that actually get finished."),
      s("education-technology", "Education technology", "Tools that help learning instead of decorating it."),
      s("school-leadership", "School leadership", "Running a school where teaching can happen."),
      s("vocational-training", "TVET & vocational training", "Skills training with employers in the room."),
      s("study-skills", "Study skills", "Retrieval, spacing and how to sit with difficulty."),
    ],
  },
];

export const ATLAS_SUBJECTS = ATLAS.flatMap((d) =>
  d.subjects.map((x) => ({ ...x, domain: d.name, domainKey: d.key })),
);

/**
 * Mark which subjects have a real authored course behind them.
 *
 * `courses` is passed in rather than imported so this module stays a pure data
 * description and cannot create an import cycle with the curriculum index.
 */
export function markAuthored(courses: { slug: string; atlasSkill?: string }[]): void {
  const bySlug = new Map(courses.map((c) => [c.slug, c]));
  for (const d of ATLAS) {
    for (const sub of d.subjects) {
      const hit =
        (sub.courseSlug ? bySlug.get(sub.courseSlug) : undefined) ||
        bySlug.get(`world-${sub.slug}`) ||
        bySlug.get(sub.slug);
      // Additive: a later call with a smaller course list must not erase what an
      // earlier call proved. Only a real course can set `authored`.
      if (hit) {
        sub.authored = true;
        sub.course = hit.slug;
      }
    }
  }
  for (const s2 of ATLAS_SUBJECTS) {
    const d = ATLAS.find((x) => x.key === s2.domainKey)!;
    const real = d.subjects.find((x) => x.slug === s2.slug)!;
    s2.authored = real.authored;
    s2.course = real.course;
  }
}

export function atlasCounts() {
  const all = ATLAS.flatMap((d) => d.subjects);
  return {
    domains: ATLAS.length,
    subjects: all.length,
    authored: all.filter((x) => x.authored).length,
    gaps: all.filter((x) => !x.authored).length,
  };
}

export function findAtlasSubject(slug: string) {
  return ATLAS_SUBJECTS.find((x) => x.slug === slug || x.course === slug);
}
