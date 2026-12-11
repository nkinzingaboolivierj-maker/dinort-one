import { ATLAS_SUBJECTS, findAtlasSubject } from "@content/curriculum/world/atlas";
import { COURSES } from "@content/curriculum/index";

/**
 * Subject routing: turning what a learner *says* into the subject that exists.
 *
 * A person looking for tailoring classes in Kigali does not type "tailoring".
 * They type "kudoda", "sewing", "how do I make clothes", "couture". A skill
 * platform that only matches on the official subject name is a platform that
 * only serves people who already know its taxonomy.
 *
 * So this module carries a vocabulary per subject — English, Kinyarwanda,
 * French and Kiswahili where the term is genuinely used — and scores a free-text
 * query against it. It is deliberately a plain lexical matcher: it runs with no
 * model, no network and no key, so search works on a bad connection and the
 * result is explainable ("matched *kudoda* → tailoring").
 */

export type SubjectMatch = {
  slug: string;
  name: string;
  domain: string;
  scope: string;
  authored: boolean;
  course?: string;
  courseTitle?: string;
  /** Why this subject was returned, in the learner's words. */
  matchedOn: string;
  score: number;
};

/**
 * Vocabulary a real learner uses. Keys are the Atlas subject slugs; values are
 * the words people actually type, including Kinyarwanda trade terms.
 *
 * Rule for adding entries: only words you have heard used for that trade. A
 * thesaurus dump produces confident wrong answers, which is worse than no match.
 */
const VOCAB: Record<string, string[]> = {
  // ── Trades & applied skills ─────────────────────────────────────────────
  tailoring: ["kudoda", "umudozi", "sewing", "sew", "tailor", "tailoring", "garment", "dressmaking", "couture", "clothes making", "make clothes", "uniform", "kitenge", "coudre", "couture", "shona"],
  catering: ["cooking", "cook", "guteka", "umutetsi", "catering", "food service", "chef", "kitchen", "baking", "restaurant", "cuisine", "food business", "hoteli", "hotel"],
  hairdressing: ["hairdressing", "barber", "salon", "gusuka", "hair", "coiffure"],
  "electrical-installation": ["electrical", "electrician", "wiring", "amashanyarazi", "installation", "electricity", "solar wiring", "electricite"],
  plumbing: ["plumbing", "plumber", "amazi", "pipes", "water installation", "plomberie"],
  welding: ["welding", "welder", "gusudira", "fabrication", "metal work", "soudure"],
  carpentry: ["carpentry", "carpenter", "kubaza", "woodwork", "joinery", "furniture", "menuiserie"],
  masonry: ["masonry", "bricklaying", "mason", "kubaka", "construction", "blockwork", "maçonnerie"],
  automotive: ["automotive", "car repair", "mechanic", "imodoka", "vehicle repair", "garage", "mécanique"],
  refrigeration: ["refrigeration", "hvac", "fridge repair", "air conditioning", "froid"],
  "solar-installation": ["solar", "solar panel", "pv", "photovoltaic", "solar installation", "umuriro w'izuba"],
  "motorcycle-repair": ["motorcycle", "moto", "pikipiki", "bike repair"],
  drafting: ["drafting", "technical drawing", "cad", "blueprint", "dessin technique"],
  "logistics-driving": ["driving", "driver", "truck", "logistics", "gutwara", "chauffeur"],
  "beauty-therapy": ["beauty", "nails", "makeup", "skincare", "esthetics", "beauté"],

  // ── Technology ─────────────────────────────────────────────────────────
  "computer-literacy": [
    "computer", "kompyuta", "computers", "computer basics", "ict", "ms office", "excel", "word", "spreadsheet",
    "typing", "email", "digital skills", "computer literacy", "informatique", "office skills",
  ],
  "software-engineering": [
    "software", "programming", "coding", "developer", "software engineer", "git", "code", "app development",
    "web development", "full stack", "backend", "frontend", "devops", "guhanga software", "informatique",
  ],
  "computer-science": ["computer science", "algorithms", "data structures", "complexity", "theory of computation"],
  cybersecurity: ["cybersecurity", "security", "hacking", "pentest", "network security", "cybersécurité"],
  telecommunications: ["telecom", "network", "networking", "fibre", "telecommunications"],
  robotics: ["robotics", "robot", "automation"],
  animation: ["animation", "animator", "animasiyo", "animate", "motion graphics", "2d animation", "3d animation", "blender", "animation dessin"],
  "video-editing": ["video editing", "editor", "premiere", "final cut", "montage", "gukata video", "post production"],
  cinematography: ["cinematography", "camera", "filming", "shooting", "director of photography", "cinéma"],
  "colour-grading": ["colour grading", "color grading", "grading", "colorgrading", "etalonnage"],
  photography: ["photography", "photographer", "amafoto", "camera work", "photo"],
  "sound-design": ["sound design", "audio", "mixing", "sound", "son"],
  podcasting: ["podcast", "podcasting", "radio show"],
  "graphic-design": ["graphic design", "graphics", "poster", "logo", "branding design", "design graphique"],
  "ui-ux": ["ui", "ux", "user experience", "interface design", "product design"],
  design: ["design", "ui design", "app design", "wireframe", "figma"],

  // ── Science & maths ────────────────────────────────────────────────────
  biology: ["biology", "biologiya", "ubuzima bw'ibinyabuzima", "cells", "genetics", "inheritance", "ecology", "biologie", "anatomy basics"],
  physics: ["physics", "physique", "force", "energy", "measurement", "mechanics", "electricity theory"],
  chemistry: ["chemistry", "chimie", "chemical", "molecules", "reactions"],
  statistics: ["statistics", "stats", "data analysis", "probability", "imibare", "spreadsheet analysis"],
  mathematics: ["mathematics", "maths", "math", "algebra", "calculus", "imibare"],

  // ── Agriculture & environment ──────────────────────────────────────────
  agronomy: ["agronomy", "farming", "ubuhinzi", "agriculture", "crops", "crop", "soil", "umurima", "agronomie", "irrigation"],
  horticulture: ["horticulture", "vegetables", "greenhouse", "flowers"],
  "animal-husbandry": ["livestock", "cattle", "ubworozi", "poultry", "goats", "animal husbandry", "élevage"],
  "environmental-science": ["environment", "climate", "conservation", "ibidukikije"],

  // ── Business & money ───────────────────────────────────────────────────
  economics: ["economics", "economy", "ubukungu", "inflation", "markets", "économie"],
  accounting: ["accounting", "bookkeeping", "comptabilité", "balance sheet", "cash flow"],
  entrepreneurship: ["business", "entrepreneurship", "ubucuruzi", "startup", "small business", "enterprise", "commerce"],
  marketing: ["marketing", "advertising", "sales", "social media marketing"],
  "project-management": ["project management", "projects", "planning", "gestion de projet"],
  finance: ["finance", "investing", "savings", "loans", "microfinance"],

  // ── Health & education ─────────────────────────────────────────────────
  nursing: ["nursing", "nurse", "patient care", "infirmier"],
  "public-health": ["public health", "community health", "epidemiology", "santé publique"],
  nutrition: ["nutrition", "diet", "food and health"],
  pedagogy: ["teaching", "pedagogy", "kwigisha", "teacher", "how to teach"],
  english: ["english", "icyongereza", "english language", "grammar"],
  kinyarwanda: ["kinyarwanda", "ikinyarwanda", "kinyarwanda grammar"],
  french: ["french", "igifaransa", "français"],
  swahili: ["swahili", "kiswahili", "igiswahili"],
  communication: ["communication", "public speaking", "presentation", "writing", "itumanaho", "speaking", "listening", "email writing", "communication professionnelle"],
  journalism: ["journalism", "reporter", "itangazamakuru", "news writing"],
  copywriting: ["copywriting", "content writing", "writing for the web"],

  // ── Law & governance ───────────────────────────────────────────────────
  law: ["law", "amabwiriza", "legal", "droit", "contracts"],
  "public-administration": ["public administration", "government", "policy"],
  "electoral-systems": ["electoral systems", "elections", "voting"],
};

/** Words too common to be evidence of any subject. */
const STOP = new Set([
  "i", "a", "an", "the", "to", "want", "wants", "wanted", "learn", "learning", "study", "how", "do", "does",
  "can", "could", "should", "would", "please", "help", "me", "my", "with", "for", "in", "on", "of", "and",
  "or", "is", "are", "be", "what", "which", "where", "start", "begin", "good", "best", "course", "courses",
  "lesson", "lessons", "class", "classes", "training", "skill", "skills", "job", "work", "about", "know",
  "ndifuza", "kwiga", "ndashaka", "gusa", "kandi", "cyane", "muri", "ku", "na", "ya", "wa", "za", "ni",
  "je", "veux", "apprendre", "comment", "pour", "les", "des", "un", "une", "le", "la", "et", "en",
]);

/** Normalise: lowercase, strip punctuation and extra space. */
function norm(s: string) {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s+#]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(s: string) {
  return norm(s)
    .split(" ")
    .filter((t) => t.length > 1 && !STOP.has(t));
}

/**
 * Prefix match so "tailor" hits "tailoring" and "animat" hits "animation".
 *
 * Both sides must be at least four characters before a prefix counts. Without
 * that guard, the common words in a sentence ("I want to learn…") match the
 * first letters of unrelated terms and every subject scores equally — which is
 * worse than returning nothing, because it looks confident.
 */
function wordHit(query: string, term: string) {
  if (term.includes(" ")) return ` ${query} `.includes(` ${term} `);
  return query.split(" ").some((w) => {
    if (w === term) return true;
    if (w.length < 4 || term.length < 4) return false;
    return w.startsWith(term) || term.startsWith(w);
  });
}

type Candidate = { slug: string; score: number; matchedOn: string };

/**
 * Score every subject against the query. Higher is better.
 *
 * Weights: an exact vocabulary phrase (0.9) beats a single vocabulary word
 * (0.7), which beats a name token (0.6), which beats a scope word (0.4). An
 * authored course gets a small bonus, because a learner who asks about a subject
 * is better served by pointing at a course that exists than one that does not.
 */
export function scoreSubjects(query: string): Candidate[] {
  const q = norm(query);
  if (!q) return [];
  const qTokens = tokens(query);
  if (!qTokens.length) return [];

  const out: Candidate[] = [];

  for (const s of ATLAS_SUBJECTS) {
    const nameTokens = tokens(s.name);
    const scopeTokens = tokens(s.scope);
    let best = 0;
    let matchedOn = "";

    for (const term of VOCAB[s.slug] ?? []) {
      if (term === q) {
        best = Math.max(best, 1);
        matchedOn = term;
      } else if (term.includes(" ")) {
        if (q.includes(term)) {
          best = Math.max(best, 0.9);
          matchedOn = matchedOn || term;
        }
      } else if (wordHit(q, term)) {
        best = Math.max(best, 0.7);
        matchedOn = matchedOn || term;
      }
    }

    for (const nt of nameTokens) {
      if (qTokens.some((t) => t === nt || (nt.length >= 4 && t.startsWith(nt)))) {
        best = Math.max(best, 0.6);
        matchedOn = matchedOn || nt;
      }
    }

    for (const st of scopeTokens) {
      if (st.length >= 5 && qTokens.includes(st)) {
        best = Math.max(best, 0.4);
        matchedOn = matchedOn || st;
      }
    }

    if (best === 0) continue;
    const score = best + (s.authored ? 0.1 : 0);
    out.push({ slug: s.slug, score, matchedOn });
  }

  return out.sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug));
}

/**
 * The subjects behind a learner's sentence, best first.
 *
 * A result with `authored: false` is not a failure — it is the honest answer
 * "we know this subject, and there is no course for it yet". The UI must say
 * that rather than pretending, and the same list is how the gap report is built.
 */
export function matchSubjects(query: string, limit = 5): SubjectMatch[] {
  const scored = scoreSubjects(query).slice(0, limit);
  return scored.map((c) => {
    const s = findAtlasSubject(c.slug)!;
    const course = s.course ? COURSES.find((k) => k.slug === s.course) : undefined;
    return {
      slug: s.slug,
      name: s.name,
      domain: s.domain,
      scope: s.scope,
      authored: Boolean(course),
      course: course?.slug,
      courseTitle: course?.title,
      matchedOn: c.matchedOn || s.name,
      score: Number(c.score.toFixed(2)),
    };
  });
}

/**
 * Courses ordered for a learner, using subject matches plus lesson search.
 * A course scores when its subject matched, its title mentions a query word, or
 * one of its lesson summaries does.
 */
export function matchCourses(query: string, limit = 5) {
  const subjectHits = new Map(matchSubjects(query, 8).map((m) => [m.slug, m.score]));
  const qTokens = tokens(query);
  const q = norm(query);

  const scored = COURSES.map((c) => {
    let score = 0;
    let why = "";

    for (const [slug, s] of subjectHits) {
      const subject = findAtlasSubject(slug);
      if (subject?.course === c.slug) {
        score = Math.max(score, s);
        why = why || subject!.name;
      }
    }

    const hay = norm(`${c.title} ${c.description} ${c.skill}`);
    if (q.length > 2 && hay.includes(q)) {
      score = Math.max(score, 0.95);
      why = why || c.title;
    }
    for (const t of qTokens) {
      if (hay.split(" ").some((w) => w === t || (t.length >= 4 && w.startsWith(t)))) {
        score = Math.max(score, Math.max(score, 0.5));
        why = why || t;
      }
    }

    return { course: c, score, why };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.course.title.localeCompare(b.course.title))
    .slice(0, limit);

  return scored.map((x) => ({
    slug: x.course.slug,
    title: x.course.title,
    skill: x.course.skill,
    level: x.course.level,
    hours: x.course.hours,
    lessons: x.course.modules.reduce((n, m) => n + m.lessons.length, 0),
    why: x.why,
    score: Number(x.score.toFixed(2)),
  }));
}

/**
 * A one-paragraph, honest answer for the assistant to open with.
 * It names what exists, and says plainly when a subject has no course yet.
 */
export function routingAnswer(query: string): string | null {
  const subjects = matchSubjects(query, 3);
  if (!subjects.length) return null;
  const best = subjects[0];
  const course = best.authored ? COURSES.find((c) => c.slug === best.course) : undefined;

  if (course) {
    const lessons = course.modules.reduce((n, m) => n + m.lessons.length, 0);
    return (
      `That is ${best.name.toLowerCase()} — the closest course is “${course.title}” ` +
      `(${lessons} lessons, about ${course.hours} hours, ${course.level.toLowerCase()}). ` +
      `It starts with ${course.modules[0]?.lessons[0]?.title.toLowerCase() ?? "the fundamentals"}. ` +
      `Nothing here is a certificate: you finish the lessons, then prove the skill with a task that a person reviews.`
    );
  }

  const siblings = subjects
    .slice(1)
    .filter((s) => s.authored)
    .slice(0, 2)
    .map((s) => `${s.name.toLowerCase()} → ${s.courseTitle}`);

  return (
    `${best.name} is in the Atlas, but there is no authored course for it yet — saying otherwise would be a lie. ` +
    (siblings.length
      ? `The nearest courses that do exist: ${siblings.join("; ")}. `
      : "") +
    // The scope already ends in a full stop; do not add a second one.
    `The Atlas entry says this field is about “${best.scope.toLowerCase().replace(/\.$/, "")}”.`
  );
}
