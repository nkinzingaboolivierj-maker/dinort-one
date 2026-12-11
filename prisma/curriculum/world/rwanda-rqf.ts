/**
 * The Rwanda Qualifications Framework — and the line DINORT may not cross.
 *
 * Facts used here (public sources, 2021–2025):
 *   · The RQF has **10 qualification levels** and five domains of descriptors
 *     (knowledge & understanding; applied knowledge, understanding and practice;
 *     generic cognitive skills; communication, ICT and numeracy; autonomy,
 *     responsibility and working with others).
 *   · **RTB** coordinates TVET from level 1 to level 5.
 *   · **NESA** accredits private basic-education and TVET schools (levels 1–5)
 *     and awards certificates to learners who pass national examinations,
 *     including TVET level 5.
 *   · **HEC** regulates higher education and its qualifications.
 *
 * The rule this file exists to enforce:
 *
 *   **DINORT does not award an RQF qualification and must never display its
 *   certificate as one.** A DINORT record is a *competence record*: it says
 *   what a named person did, what evidence exists, and who reviewed it. It is
 *   not a level. Only an accredited awarding body can put a level on it.
 */

export type RqfLevel = {
  level: number;
  /** What the level typically represents in Rwanda. */
  label: string;
  /** Who may award a qualification at this level. */
  awardedBy: "RTB / NESA (TVET)" | "NESA (basic education)" | "HEC (higher education)" | "awarding body appointed by the regulator";
};

export const RQF_LEVELS: RqfLevel[] = [
  { level: 1, label: "Entry vocational / literacy-level certificate", awardedBy: "RTB / NESA (TVET)" },
  { level: 2, label: "TVET Certificate I / Ordinary Level certificate", awardedBy: "RTB / NESA (TVET)" },
  { level: 3, label: "TVET Certificate II / short vocational certificate", awardedBy: "RTB / NESA (TVET)" },
  { level: 4, label: "TVET Certificate III / Advanced certificate of secondary education", awardedBy: "RTB / NESA (TVET)" },
  { level: 5, label: "TVET Certificate IV–V (NESA awards at level 5)", awardedBy: "NESA (basic education)" },
  { level: 6, label: "Diploma / Bachelor-level entry", awardedBy: "HEC (higher education)" },
  { level: 7, label: "Advanced Diploma / Bachelor", awardedBy: "HEC (higher education)" },
  { level: 8, label: "Bachelor of Technology / Honours", awardedBy: "HEC (higher education)" },
  { level: 9, label: "Master", awardedBy: "HEC (higher education)" },
  { level: 10, label: "Doctorate", awardedBy: "HEC (higher education)" },
];

export type AwardingBody = {
  body: string;
  scope: string;
  /** What DINORT can do with this body. */
  dinortRole: string;
};

export const AWARDING_BODIES: AwardingBody[] = [
  {
    body: "RTB — Rwanda TVET Board",
    scope: "Coordinates TVET programmes and trainers across levels 1–5.",
    dinortRole: "Curriculum partner. DINORT maps its practical missions onto RTB trade standards; RTB remains the authority on the trade.",
  },
  {
    body: "NESA — National Examinations and School Inspection Authority",
    scope: "Accredits private basic-education and TVET schools (levels 1–5) and awards certificates on national examinations.",
    dinortRole: "Accreditation route. If DINORT ever awards a recognised TVET certificate, it is as an accredited centre under NESA, sitting NESA assessment — never in place of it.",
  },
  {
    body: "HEC — Higher Education Council",
    scope: "Regulates higher education and its qualifications.",
    dinortRole: "No role today. DINORT is not a higher-education institution and will not imply a degree.",
  },
  {
    body: "RP — Rwanda Polytechnic",
    scope: "Delivers TVET higher education across the polytechnics.",
    dinortRole: "Delivery partner for practical placements and workshop evidence.",
  },
];

/** The only two certificate-shaped objects DINORT may issue. */
export const DINORT_CERTIFICATE_TYPES = [
  {
    id: "competence-record",
    name: "DINORT Competence Record",
    says: "This named person submitted this work, it met this rubric, and this named reviewer accepted it.",
    doesNotSay: "That the holder is qualified at any RQF level.",
    requiresHumanReviewer: true,
    verifiable: true,
  },
  {
    id: "programme-completion",
    name: "DINORT Programme Completion",
    says: "The learner finished every lesson, task and assessment in a named DINORT programme.",
    doesNotSay: "That any external body recognises it.",
    requiresHumanReviewer: false,
    verifiable: true,
  },
] as const;

export function canDinortAward(level: number): false {
  void level;
  // Deliberately constant. If this ever returns true, the product is lying.
  return false;
}

export function awardableLevels(): number[] {
  return RQF_LEVELS.map((l) => l.level).filter((l) => canDinortAward(l));
}

/** How a partnership turns a DINORT record into a recognised qualification. */
export const ACCREDITATION_PATH = [
  { step: 1, action: "Choose the trade and the level (RTB trade standard, RQF level 1–5).", owner: "DINORT + RTB" },
  { step: 2, action: "Align missions, rubrics and evidence to the RTB competence standard.", owner: "DINORT curriculum" },
  { step: 3, action: "Apply to NESA for accreditation as a private TVET school / centre.", owner: "DINORT legal" },
  { step: 4, action: "External verifier witnesses assessments; NESA sets the examination conditions.", owner: "NESA" },
  { step: 5, action: "NESA awards the certificate; DINORT keeps the evidence and the audit trail.", owner: "NESA" },
  { step: 6, action: "Publish the level, the awarding body and the date on the public verification page.", owner: "DINORT" },
];

/** Recognition of prior learning: the route for someone who already can do the work. */
/**
 * The RPL route, stated precisely.
 *
 * RTB's RPL operational guidance covers TVET qualifications at levels 1–5, and
 * requires evidence that is relevant, valid, authentic, current and sufficient,
 * judged by competent, independent and impartial assessors. Eligibility in that
 * route starts at 18 years old with practical experience in the trade (commonly
 * two years). NESA's own remit is basic education and technical secondary schools
 * and the award of certificates on national examinations; HEC covers higher
 * education. DINORT runs none of these processes — it can prepare a candidate for
 * one and keep the evidence pack, and that is all it may claim.
 */
export const RPL_ELIGIBILITY = {
  levels: [1, 2, 3, 4, 5],
  minAge: 18,
  typicalExperienceYears: 2,
  evidenceTests: ["relevant", "valid", "authentic", "current", "sufficient"],
  assessorRequirements: ["competent", "independent", "impartial"],
  dinortRole: "prepare the candidate, assemble the evidence pack, never sign the level",
};

export const RPL_NOTE =
  "The RQF treats learning as registrable whether it was formal, non-formal or informal. That is the opening for an adult who has ten years of skill and no paper: evidence first, assessment second, and an awarding body — not DINORT — signs the level.";
