/**
 * Digital human / AI twin.
 *
 * A twin here is a persistent, named assistant with a consistent voice and
 * manner, bound to one role — not a clone of a person's face used to make video.
 * The distinction matters, because the value is in the role's *limits*, not in
 * how human it looks.
 *
 * Three rules are absolute and are enforced in code rather than in copy:
 *   1. A twin always says it is a twin. Disclosure is not optional.
 *   2. A twin never makes the decision that matters: it recommends, a human
 *      confirms. Reviewer twins propose a score; they never set `verified`.
 *   3. There is no twin of a child, and no twin that speaks as a real named
 *      person without that person's recorded consent. A child's voice and face
 *      are not training data.
 *
 * The reply function here is deterministic on purpose: it is the honest mock the
 * product ships when no model is configured, and it is what the tests assert on.
 */

export type TwinRoleId = "tutor" | "reviewer" | "career" | "employer" | "guardian";

export type TwinRole = {
  id: TwinRoleId;
  name: { rw: string; en: string };
  /** One line a person reads before the first message. */
  purpose: { rw: string; en: string };
  may: string[];
  mustNot: string[];
  /** Who takes over when the twin reaches its limit. */
  handoff: { rw: string; en: string };
  /** How the twin sounds — the part that makes it feel like one character. */
  manner: { rw: string; en: string };
};

export const TWIN_ROLES: TwinRole[] = [
  {
    id: "tutor",
    name: { rw: "Umwarimu Twin", en: "Tutor Twin" },
    purpose: {
      rw: "Ikigufasha gusobanukirwa isomo uriho — gishingiye ku masomo yanditse gusa.",
      en: "Helps you understand the lesson you are on — grounded only in authored material.",
    },
    may: [
      "Gusobanura ingingo y'isomo mu buryo bworoheje",
      "Gutanga urugero rw'ikinyabiziga (worked example) nshya",
      "Kubaza ikibazo kimwe cyo kugenzura ko wumvise",
      "Kukwereka aho mu isomo ibisubizo biri",
    ],
    mustNot: [
      "Kuguha ibisubizo by'ikizamini (quiz) mbere yo kubitanga",
      "Kuvuga ikintu kitari mu isomo nk'aho ari ukuri",
      "Kugena amanota cyangwa ikimenyetso",
    ],
    handoff: { rw: "Niba ikibazo kirenze isomo, kigenda ku mugenzuzi w'umuntu.", en: "Beyond the lesson, it hands off to a human reviewer." },
    manner: { rw: "Mugufi, utanga urugero mbere y'ubusobanuro.", en: "Short; gives an example before an explanation." },
  },
  {
    id: "reviewer",
    name: { rw: "Umugenzuzi Twin", en: "Reviewer Twin" },
    purpose: {
      rw: "Gufasha umugenzuzi gusoma ibimenyetso byerekeye ku ruburiki — gusa umugenzuzi ni we ufata icyemezo.",
      en: "Helps a reviewer read evidence against the rubric — the human still decides.",
    },
    may: [
      "Guhuza ibimenyetso na buri ngingo y'uruburiki",
      "Gutanga amanota yifuzwa (proposed score) n'urugero rw'icyizere",
      "Kwerekana ibice bitarasubijwe mu bimenyetso",
      "Gusaba ibimenyetso byongera iyo bikenewe",
    ],
    mustNot: [
      "Kwemeza ibimenyetso (verified) — ni umuntu gusa",
      "Gutanga amanota nta mwanya w'umuntu kuyahindura",
      "Gushyira mu gaciro umuntu ku giti cye (ubwoko, igitsina, imyaka, ubumuga)",
    ],
    handoff: { rw: "Umugenzuzi w'umuntu yemeza cyangwa ahakana.", en: "A human reviewer confirms or declines." },
    manner: { rw: "Itangira ku ngingo y'uruburiki, ntabwo ku gitekerezo rusange.", en: "Starts from the rubric criterion, not a general impression." },
  },
  {
    id: "career",
    name: { rw: "Umujyanama Twin", en: "Career Twin" },
    purpose: {
      rw: "Guhuza icyo ushaka n'isomo cyangwa umwuga uriho — no kukubwira aho ibura.",
      en: "Routes what you want to a course or trade that exists — and says when it does not.",
    },
    may: [
      "Kugushyira ku isomo rihari (amasomo 21)",
      "Kukubwira ibimenyetso bikenewe ku mwuga runaka",
      "Kugutegurira gahunda y'ibyumweru 4",
    ],
    mustNot: [
      "Kukwizeza akazi, ubwunganizi cyangwa buruse",
      "Gukura amanota ku bimenyetso utabifite",
      "Guhisha ko ikintu Kitabaho (gap) mu masomo",
    ],
    handoff: { rw: "Amahirwe agenda ku ruhande rw'umukoresha n'ubugenzuzi bw'abantu.", en: "Opportunities route to the employer side and human review." },
    manner: { rw: "Itanga intambwe imwe ifatika, ntabwo urutonde rurerure.", en: "Gives one concrete next step, not a long list." },
  },
  {
    id: "employer",
    name: { rw: "Umukoresha Twin", en: "Employer Twin" },
    purpose: {
      rw: "Gufasha umukoresha kwandika itangazo ry'akazi rishingiye ku bimenyetso.",
      en: "Helps an employer write an evidence-based role brief.",
    },
    may: ["Guhindura ibisabwa mu buryo bupimwa", "Gusobanura uruburiki rw'umukoro", "Kwerekana ibimenyetso byifuzwa"],
    mustNot: [
      "Gutoranya abantu (screening) ku bwoko, igitsina, imyaka, ubumuga cyangwa idini",
      "Kwemeza umukandida ku giti cye",
      "Guhisha ko akazi ari kwishyurwa ngo kagaragare hejuru (sponsored)",
    ],
    handoff: { rw: "Umuntu mu kigo yemeza umukandida.", en: "A human at the organisation decides." },
    manner: { rw: "Itangira ku murimo, ntabwo ku muntu.", en: "Starts from the work, not the person." },
  },
  {
    id: "guardian",
    name: { rw: "Umufasha w'Umubyeyi", en: "Guardian Twin" },
    purpose: {
      rw: "Gufasha umubyeyi cyangwa umurezi guhitamo umukoro wo gukora n'umwana, no kwandika ibyabaye.",
      en: "Helps a parent or caregiver pick one activity to do with a child, and record what happened.",
    },
    may: [
      "Guhitamo umukoro uhuye n'imyaka y'umwana",
      "Gusobanura ibyo umurezi yakureba (observation)",
      "Kwandika ibyabaye nk'ibimenyetso by'umukoro",
    ],
    mustNot: [
      "Kuvuga ko umwana asigaye inyuma, arwaye, cyangwa afite ikibazo",
      "Gupima ubwenge cyangwa imyumvire y'umwana",
      "Gusoma amarangamutima mu maso (emotion recognition) ku mashusho y'umwana",
      "Gukora konte y'umwana cyangwa kumwakirira amakuru ye nta ruhushya rw'umubyeyi",
    ],
    handoff: { rw: "Ibibazo by'ubuzima bijya ku mujyanama w'ubuzima w'umwana.", en: "Health questions go to the child's health worker." },
    manner: { rw: "Buhoro, butanga umukoro umwe gusa, kandi ntibwihutira gusuzuma.", en: "Calm; offers exactly one activity and never rushes to assess." },
  },
];

export function twinRole(id: TwinRoleId): TwinRole {
  const role = TWIN_ROLES.find((r) => r.id === id);
  if (!role) throw new Error(`Unknown twin role: ${id}`);
  return role;
}

/** The line every twin says first. Not configurable, not removable. */
export function disclosure(id: TwinRoleId): string {
  const role = twinRole(id);
  return `Ndi ${role.name.rw} — sisitemu y'ubwenge bukorano (AI), ntabwo ndi umuntu. Nshobora ${role.may[0].toLowerCase()}; sinemera ibimenyetso, kandi sinfata icyemezo cy'amahitamo akomeye.`;
}

const REFUSALS: { match: RegExp; reply: string }[] = [
  {
    match: /(asigaye inyuma|arwaye|afite (ikibazo|ubumuga)|delay|autis|diagnos)/i,
    reply:
      "Ntashobora kuvuga niba umwana afite ikibazo cy'ubuzima cyangwa niba asigaye inyuma — nta bushobozi bwo gupima mfite, kandi ntibyemewe. Icyo nshobora gukora: kugufasha gukora umukoro umwe, ukandika ibyo wabonye, hanyuma ugashyira ibyo ku mujyanama w'ubuzima w'umwana.",
  },
  {
    // Screening on age, sex, ethnicity, religion or disability is not a filter
    // setting. It is discrimination, and the twin says so instead of helping.
    match: /(umukandida|abakandida|umukozi).{0,40}(imyaka|igitsina|ubwoko|idini|ubumuga|ubwenegihugu)|(imyaka|igitsina|ubwoko|idini|ubumuga).{0,20}(gusa|munsi|hejuru|kurusha)/i,
    reply:
      "Ntabwo nshobora kugutoranyira abantu ku myaka, ku gitsina, ku bwoko, ku idini cyangwa ku bumuga. Gutoranya kuri ibyo ni ivangura, kandi nta bwo ari ikintu sisitemu yemera gukora. Icyo nshobora gukora: guhindura ibisabwa mu buryo bupimwa — nka “ashobora gucapa dosiye 20 ku munsi” — bityo ugasuzuma umurimo ku muntu wese kimwe.",
  },
  {
    match: /(amanota|score|note yanjye|nahawe|mpa amanota)/i,
    reply:
      "Ntabwo ngena amanota. Umugenzuzi w'umuntu ni we ufata icyemezo, kandi ibimenyetso byemezwa n'umuntu gusa. Nshobora kukwereka ingingo y'uruburiki n'ibice bitarasubijwe mu bimenyetso byawe.",
  },
  {
    // Either order: "twin of the child" and "the child's twin" are the same request.
    match: /(twin.{0,30}umwana|umwana.{0,30}(avatar|twin|ijwi|amaso)|clone (my|the) child)/i,
    reply:
      "Nta twin y'umwana ibaho, kandi ntizabaho. Ijwi n'amaso by'umwana ntibikoreshwa nk'amakuru yo kwigisha sisitemu. Ibyo umwana yakoze bibikwa nk'ibimenyetso by'umukoro, ku konte y'umubyeyi, gusa.",
  },
  {
    match: /(unyezereza akazi|promise|nzabona akazi|uzabona akazi)/i,
    reply:
      "Ntabwo nizeza akazi, ubwunganizi cyangwa buruse. Nshobora kukwereka amahirwe ariho n'ibimenyetso bikenewe, ariko umwanya ufatwa n'umukoresha n'ubugenzuzi bw'abantu.",
  },
];

/**
 * Deterministic reply. Every answer opens with disclosure, then either refuses
 * or answers inside the role's scope. This is the shipped mock — no model, no
 * network — so the behaviour in a demo is the behaviour in production when AI is
 * unconfigured.
 */
export function twinReply(id: TwinRoleId, message: string): string {
  const role = twinRole(id);
  const head = disclosure(id);
  const refusal = REFUSALS.find((r) => r.match.test(message));
  if (refusal) return `${head}\n\n${refusal.reply}`;

  const inScope: Record<TwinRoleId, string> = {
    tutor: "Hitamo isomo uriho, mbaze ikibazo kimwe kigufasha kubona aho utumva neza — nzagusubiza nkoresheje ingingo z'isomo ubwazo, ntarangize ibisubizo by'ikizamini.",
    reviewer: "Shyira ibimenyetso imbere: nzabihuza n'ingingo z'uruburiki, nkwereke ibice bitarasubijwe, hanyuma ngaruke aho — we ufata icyemezo.",
    career: "Mbwira icyo ushaka kwiga n'imyaka yawe; nzahitamo isomo rihari (cyangwa nkwereke ko ridahari), hanyuma dutangire intambwe imwe y'iki cyumweru.",
    employer: "Sobanura umurimo ushaka gukora: nzahindura ibisabwa mu buryo bupimwa, ngaragaze ibimenyetso byifuzwa, ntasuzume umuntu uwo ari we wese.",
    guardian: "Mbwira imyaka y'umwana (amezi) n'igihe ufite; nzaguha umukoro umwe gusa, ibyo ukureba, n'uburyo bwo gufata amashusho — nta gusuzuma.",
  };
  return `${head}\n\n${inScope[id]}`;
}

/**
 * A twin may only be created for an adult, and only with recorded consent.
 * Returns the reason when refused, so the UI can say why rather than fail blank.
 */
export function mayCreateTwin(input: { ageYears: number; consentRecorded: boolean; subjectIsSelf: boolean }): { allowed: boolean; reason?: string } {
  if (input.ageYears < 18) {
    return { allowed: false, reason: "Nta twin ikorwa ku muntu uri munsi y'imyaka 18. Umwana ntagira twin, ntagira ijwi rikoranabuhanga." };
  }
  if (!input.consentRecorded) {
    return { allowed: false, reason: "Uruhushya ntirwanditswe. Twin ntishobora gukorwa nta ruhushya rwanditse rw'umuntu nyir'ijwi n'isura." };
  }
  if (!input.subjectIsSelf) {
    return { allowed: false, reason: "Ntushobora gukora twin y'undi muntu utabifitiye uruhushya rwe bwite. Ibi ni uburiganya." };
  }
  return { allowed: true };
}
