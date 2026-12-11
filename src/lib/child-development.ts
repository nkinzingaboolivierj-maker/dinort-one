/**
 * Child development engine.
 *
 * WHAT THIS IS
 * A curated subset of the CDC/AAP "Learn the Signs. Act Early." milestones
 * (2022 revision), used to choose one activity for an adult to do *with* a
 * child, and to record what was observed. It is a prompt for a parent or
 * caregiver, not an assessment of a child.
 *
 * WHAT THIS IS NOT, AND MUST NEVER BECOME
 *  • It does not diagnose. A milestone not yet observed is not a delay; the
 *    only people who decide that are clinicians using validated screeners.
 *  • It does not assign a child a score, a level, a rank or a percentile.
 *  • It does not infer emotion, attention, temperament or "ability" from video.
 *  • It does not hold a child's account. Under Rwanda's Law N°058/2021 (Art. 9)
 *    a child under 16 is represented by a holder of parental responsibility, and
 *    consent must be in the child's interest — so the profile belongs to the
 *    parent, and the child never logs in.
 *
 * Language rules, enforced by tests: output may say "ntibyagaragaye ubu"
 * (not yet observed) and may suggest a conversation with a health worker. It may
 * never say a child is behind, slow, delayed, or at a level.
 *
 * Source: CDC/AAP, Learn the Signs. Act Early., milestone checklists revised
 * February 2022 — twelve checklists from 2 to 60 months, 159 milestones, each one
 * reached by 75% or more of children by that age. This file carries a subset and
 * says so in the UI.
 */

export type Domain = "SOCIAL" | "LANGUAGE" | "COGNITIVE" | "MOTOR";

export const DOMAIN_LABEL: Record<Domain, { rw: string; en: string }> = {
  SOCIAL: { rw: "Imibanire n'amarangamutima", en: "Social & emotional" },
  LANGUAGE: { rw: "Ururimi n'itumanaho", en: "Language & communication" },
  COGNITIVE: { rw: "Gutekereza no kwiga", en: "Thinking & learning" },
  MOTOR: { rw: "Imikorere y'umubiri", en: "Movement & motor" },
};

export type Milestone = { domain: Domain; skill: string };

export type MilestoneBand = {
  months: number;
  label: string;
  items: Milestone[];
};

/**
 * A subset of the twelve checklists. Each item is phrased as the CDC phrases it:
 * a thing most children (75%+) can do by that age, not a target to hit exactly.
 */
export const MILESTONE_BANDS: MilestoneBand[] = [
  {
    months: 2,
    label: "Amezi 2",
    items: [
      { domain: "SOCIAL", skill: "Aratetereza cyangwa anishimira ijwi ry'umuntu amuzi" },
      { domain: "LANGUAGE", skill: "Atanga amajwi atari irirombo" },
      { domain: "COGNITIVE", skill: "Akurikira ikintu n'amaso iyo kigenda" },
      { domain: "MOTOR", skill: "Iyo ari ku nda, azamura umutwe" },
    ],
  },
  {
    months: 4,
    label: "Amezi 4",
    items: [
      { domain: "SOCIAL", skill: "Araseka iyo abonanye n'umuntu" },
      { domain: "LANGUAGE", skill: "Asubiza amajwi iyo avugiwe" },
      { domain: "COGNITIVE", skill: "Iyo abonye ibiryo, afungura umunwa" },
      { domain: "MOTOR", skill: "Ashobora gufata umutwe neza iyo ahetswe" },
    ],
  },
  {
    months: 6,
    label: "Amezi 6",
    items: [
      { domain: "SOCIAL", skill: "Amenya abantu amuzi" },
      { domain: "LANGUAGE", skill: "Avuga amajwi y'inyuguti (ba, ma)" },
      { domain: "COGNITIVE", skill: "Ashaka ibintu abona, agafata n'amaboko" },
      { domain: "MOTOR", skill: "Ahindukira ava ku nda ajya ku mugongo" },
    ],
  },
  {
    months: 9,
    label: "Amezi 9",
    items: [
      { domain: "SOCIAL", skill: "Aratetereza iyo umuhamagaye izina rye" },
      { domain: "LANGUAGE", skill: "Avuga amajwi asubiramo (ba-ba-ba)" },
      { domain: "COGNITIVE", skill: "Ashakisha ikintu cyahishe" },
      { domain: "MOTOR", skill: "Yicara nta nkoni" },
    ],
  },
  {
    months: 12,
    label: "Umwaka 1",
    items: [
      { domain: "SOCIAL", skill: "Aramuramutsa akubitiye ukuboko" },
      { domain: "LANGUAGE", skill: "Avuga ijambo rimwe rifite ijambo risobanuye" },
      { domain: "MOTOR", skill: "Arahaguruka yishingikirije ku kintu" },
      { domain: "COGNITIVE", skill: "Ashyira ikintu mu kindi" },
    ],
  },
  {
    months: 15,
    label: "Amezi 15",
    items: [
      { domain: "SOCIAL", skill: "Aereka ikintu ashaka ko ureba" },
      { domain: "LANGUAGE", skill: "Avuga ijambo 1–3 atari 'mama' cyangwa 'papa'" },
      { domain: "COGNITIVE", skill: "Akora ibintu abonye abandi babikora (kwigana)" },
      { domain: "MOTOR", skill: "Atangira gutambuka yigenga" },
    ],
  },
  {
    months: 18,
    label: "Umwaka 1 n'igice",
    items: [
      { domain: "SOCIAL", skill: "Arakina aherekejwe n'abandi bana" },
      { domain: "LANGUAGE", skill: "Avuga amagambo 3 cyangwa menshi" },
      { domain: "COGNITIVE", skill: "Akora ibintu yigana abakuru" },
      { domain: "MOTOR", skill: "Atambuka neza, aratambika ku ntabo" },
    ],
  },
  {
    months: 24,
    label: "Imyaka 2",
    items: [
      { domain: "SOCIAL", skill: "Amenya iyo abandi bababaye" },
      { domain: "LANGUAGE", skill: "Avuga amagambo abiri ahamwe (nka: 'amazi menshi')" },
      { domain: "COGNITIVE", skill: "Atabira ibintu ku buryo bwo kwigana" },
      { domain: "MOTOR", skill: "Ariruka, aratera umupira" },
    ],
  },
  {
    months: 36,
    label: "Imyaka 3",
    items: [
      { domain: "SOCIAL", skill: "Yinjira mu bakina na bo" },
      { domain: "LANGUAGE", skill: "Avugana inshuro 2–3 asubiza" },
      { domain: "COGNITIVE", skill: "Abaza 'kuki?' kenshi" },
      { domain: "MOTOR", skill: "Ashora ikintu mu kanwa n'ikiyiko, ashushanya uruziga" },
    ],
  },
  {
    months: 48,
    label: "Imyaka 4",
    items: [
      { domain: "SOCIAL", skill: "Yumva amategeko y'umukino, asabana mu bakina" },
      { domain: "LANGUAGE", skill: "Avuga interuro y'amagambo 4 cyangwa menshi" },
      { domain: "COGNITIVE", skill: "Avuga amabara amwe, akora ubwenge bwo kwigana" },
      { domain: "MOTOR", skill: "Afata umupira munini" },
    ],
  },
  {
    months: 60,
    label: "Imyaka 5",
    items: [
      { domain: "SOCIAL", skill: "Akurikiza amategeko y'umukino" },
      { domain: "LANGUAGE", skill: "Avuga inkuru ngufi, abantu bose bamwumva" },
      { domain: "COGNITIVE", skill: "Abara kugeza kuri 10, amenya inyuguti amwe" },
      { domain: "MOTOR", skill: "Asimbukira ku kuguru kumwe" },
    ],
  },
];

export const SOURCE_NOTE =
  "Inkomoko: CDC/AAP “Learn the Signs. Act Early.”, urutonde rwavuguruwe Gashyantare 2022 — utu ni ibimenyetso bike byatoranyijwe, atari urutonde rwuzuye kandi atari ikizamini cyo gupima umwana.";

export function bandFor(months: number): MilestoneBand {
  const sorted = [...MILESTONE_BANDS].sort((a, b) => a.months - b.months);
  let chosen = sorted[0];
  for (const b of sorted) if (months >= b.months) chosen = b;
  return chosen;
}

export function nextBand(months: number): MilestoneBand | null {
  const sorted = MILESTONE_BANDS.filter((b) => b.months > months).sort((a, b) => a.months - b.months);
  return sorted[0] ?? null;
}

/** An observation is what an adult saw on one day. Absent is not "failed". */
export type Observation = "SEEN" | "NOT_YET" | "NO_OPPORTUNITY";

export type ObservationRecord = Record<string, Observation>; // key: milestone skill

export type DomainBoard = {
  domain: Domain;
  label: { rw: string; en: string };
  seen: number;
  notYet: number;
  noOpportunity: number;
  items: { skill: string; state: Observation | "UNRECORDED" }[];
};

/**
 * Summarise what was observed this session. Deliberately returns counts and
 * never a verdict, a percentage of "development", or a comparison to other
 * children — those are the shapes that turn a prompt into a screening tool.
 */
export function boardFor(months: number, observations: ObservationRecord = {}): DomainBoard[] {
  const band = bandFor(months);
  const domains: Domain[] = ["SOCIAL", "LANGUAGE", "COGNITIVE", "MOTOR"];
  return domains.map((domain) => {
    const items = band.items
      .filter((i) => i.domain === domain)
      .map((i) => ({ skill: i.skill, state: observations[i.skill] ?? ("UNRECORDED" as const) }));
    return {
      domain,
      label: DOMAIN_LABEL[domain],
      seen: items.filter((i) => i.state === "SEEN").length,
      notYet: items.filter((i) => i.state === "NOT_YET").length,
      noOpportunity: items.filter((i) => i.state === "NO_OPPORTUNITY").length,
      items,
    };
  });
}

/**
 * The sentence a parent reads. Two rules:
 *  1. "Not yet observed" is never paraphrased into a judgement about the child.
 *  2. If anything is not yet observed, the next step is a task and a
 *     conversation with a health worker — never a score.
 */
export function summaryFor(months: number, observations: ObservationRecord = {}): string {
  const board = boardFor(months, observations);
  const notYet = board.reduce((n, d) => n + d.notYet, 0);
  const seen = board.reduce((n, d) => n + d.seen, 0);
  const unrecorded = board.reduce((n, d) => n + d.items.length, 0) - notYet - seen;

  if (seen + notYet === 0) {
    return "Nta kintu kirabonywe ubu. Hitamo umukoro umwe, ukore nawe, hanyuma wandike ibyo wabonye — nta manota ariho.";
  }
  if (notYet === 0) {
    return `Wabonye ibimenyetso ${seen}. Komeza umukoro w'urwego rukurikira, ariko ntubihugire nk'ikizamini: umwana yiga mu nzira ye.`;
  }
  return (
    `Wabonye ibimenyetso ${seen}, kandi ${notYet} ntiyagaragaye ubu` +
    (unrecorded > 0 ? ` (${unrecorded} ntiyanditswe)` : "") +
    ". “Ntiyagaragaye ubu” ntibisobanura ko umwana asigaye inyuma: bivuze gusa ko hataraboneka umwanya wo kumureba." +
    " Kora umukoro ukurikira, wongere urebe; niba bikomeje, ganira n'umujyanama w'ubuzima w'umwana — we ufite ubushobozi bwo gupima."
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tasks: the thing an adult actually does *with* a child, and films.
// ─────────────────────────────────────────────────────────────────────────────

export type ChildTask = {
  id: string;
  title: string;
  domain: Domain;
  forMonths: [number, number];
  minutes: number;
  materials: string[];
  steps: string[];
  /** What the camera should be able to see, so the review is possible. */
  film: string;
  /** What the adult is watching for — phrased as an observation, not a test. */
  lookFor: string[];
  /** If the child is not ready today, do this instead of pushing. */
  easier: string;
  harder: string;
};

export const CHILD_TASKS: ChildTask[] = [
  {
    id: "stack-3",
    title: "Kubaka umunara w'ibintu 3",
    domain: "COGNITIVE",
    forMonths: [12, 30],
    minutes: 8,
    materials: ["ibikombe 3 cyangwa amabuye 3", "ikirago cyangwa itapi"],
    steps: [
      "Icara ku butaka, ushyire ibintu 3 imbere yawe n'umwana.",
      "Baka kimwe, ushyire ku kindi, uvuge: “dore, hejuru”.",
      "Mureke abikore ubwe; ntubimushyirireho ukuboko.",
      "Niba yikubita hasi, uraseka, utangire bundi bushya — nta gutoteza.",
    ],
    film: "Fata amashusho y'abanayo n'amaboko, umunara wose ugaragara mu ishusho.",
    lookFor: ["Yashyize ku kindi nta bufasha?", "Yabyitayeho igihe kingana iki?", "Yasabye ubufasha gute?"],
    easier: "Tangira n'ibintu 2 gusa, ubimushyirireho rimwe mbere.",
    harder: "Mubaze kubaka umunara muremure kurusha uwa mbere.",
  },
  {
    id: "name-point",
    title: "Kwereka ibice by'umubiri ku izina",
    domain: "LANGUAGE",
    forMonths: [12, 36],
    minutes: 6,
    materials: ["nta kintu gikenewe"],
    steps: [
      "Vuga: “iri ni ijisho” ushyira ukuboko kwawe ku jisho ryawe.",
      "Baza: “ijisho ryawe ni hehe?” ureke igihe cyo gusubiza.",
      "Niba adasubije, mwereke ukuboko kwe, uvuge izina, ntubihutire.",
      "Subiramo amagambo 3 gusa: ijisho, ugutwi, izuru.",
    ],
    film: "Fata imbonerahamwe y'umwana n'ukuboko kwawe — ijwi rigomba kumvikana.",
    lookFor: ["Yerekeje ku gice cy'umubiri?", "Yavuze ijambo ubwe?", "Yasubije amaso mu yandi?"],
    easier: "Koresha ibice 1 gusa, ushyire ukuboko kwe ku gice cye.",
    harder: "Baza ibice 5, hanyuma umusabe kubicisha ku kindi muntu.",
  },
  {
    id: "roll-ball",
    title: "Gusunikira umupira imbere na we",
    domain: "MOTOR",
    forMonths: [9, 24],
    minutes: 7,
    materials: ["umupira muto", "ahantu hatagira ibintu byinshi"],
    steps: [
      "Icara imbere ye, intera ingana n'amaboko 2.",
      "Sunikira umupira buhoro, uvuge: “dore uraza”.",
      "Tegereza ko awusubiza; ntubimushyirire mu kuboko.",
      "Niba awukubise, mwishimire, wongere.",
    ],
    film: "Fata uhereye ku ruhande, umubiri wose n'umupira bigaragara.",
    lookFor: ["Yasunikanye amaboko yombi?", "Yahinduye umubiri ngo ahite ku mupira?", "Yakoze inshuro 3 zikurikirana?"],
    easier: "Sunikira umupira mu kuboko kwe, hanyuma umureke awusunike.",
    harder: "Koresha umupira muto cyane, cyangwa umusabe kuwutera n'amaguru.",
  },
  {
    id: "sound-pairs",
    title: "Gutegera amajwi abiri atandukanye",
    domain: "SOCIAL",
    forMonths: [6, 24],
    minutes: 5,
    materials: ["ikintu kivuga (nka ikiyiko ku kibindi)", "ijwi ryawe"],
    steps: [
      "Kora ijwi rimwe, uhagarare, ureke umwana ategere.",
      "Kora irindi jwi, utegere ibisubizo bye.",
      "Hinduranya ijwi ry'ijoro n'iryawe, ureba niba ahindura amaso.",
      "Nta guhatira: umwana akeneye kwumva mbere yo kuvuga.",
    ],
    film: "Fata n'ijwi rifite urusaku ruke, urebe mu maso ye.",
    lookFor: ["Yahinduye amaso aho ijwi riva?", "Yakoze ijwi we ubwe?", "Yashimishijwe n'ihinduka?"],
    easier: "Kora ijwi rimwe gusa, kandi rinini.",
    harder: "Mufate ijwi ry'agace kure y'umwana, hanyuma umusabe kwerekana aho riva.",
  },
  {
    id: "sort-colour",
    title: "Gutandukanya ibintu mu mabara 2",
    domain: "COGNITIVE",
    forMonths: [30, 60],
    minutes: 10,
    materials: ["ibintu 6 by'amabara 2 (3 + 3)", "amasahani 2"],
    steps: [
      "Shyira ibintu byose hagati yanyu.",
      "Shyira kimwe mu isahani, uvuge: “iby'umutuku hano”.",
      "Mureke abikore; ntubamubwire “oya” cyane — baza ikibazo: “iki kijya hehe?”",
      "Mu nyuma, mubare hamwe ibiri mu isahani imwe.",
    ],
    film: "Fata hejuru urebe amaboko n'amasahani yombi.",
    lookFor: ["Yatandukanyije amabara?", "Yabajije ikibazo?", "Yabaze ibintu nta bufasha?"],
    easier: "Koresha ibintu 2 gusa, umwe umushyiriraho.",
    harder: "Ongeraho ibara rya gatatu n'ubwoko bw'ibintu (ingano).",
  },
  {
    id: "story-say",
    title: "Gusubiramo inkuru ngufi",
    domain: "LANGUAGE",
    forMonths: [36, 60],
    minutes: 10,
    materials: ["igitabo cyangwa inkuru y'amagambo 30"],
    steps: [
      "Soma inkuru ngufi, uhagarara ku mashusho, ubaza: “iki kiba hano?”",
      "Soma ubugira kabiri, ureke umwana yuzuze amagambo.",
      "Musabe kuvuga inkuru mu magambo ye — ntubamushyirire amagambo mu kanwa.",
      "Andika amagambo 3 yavuze nk'uko ari.",
    ],
    film: "Fata ijwi neza kandi urebe mu maso ye igihe avuga.",
    lookFor: ["Yavuze interuro y'amagambo 4?", "Yakurikije ibyabaye mu nkuru?", "Yongeyeho ibintu bitari mu nkuru?"],
    easier: "Koresha inkuru y'amashusho gusa, umusabe kwerekana.",
    harder: "Musabe kuvuga inkuru nk'aho ari we wabayeho.",
  },
];

export function tasksFor(months: number, limit = 3): ChildTask[] {
  const fits = CHILD_TASKS.filter((t) => months >= t.forMonths[0] && months <= t.forMonths[1]);
  const pool = fits.length ? fits : CHILD_TASKS;
  // One task per domain where possible, so a week is balanced rather than four
  // variations of the same skill.
  const byDomain = new Map<Domain, ChildTask>();
  for (const t of pool) if (!byDomain.has(t.domain)) byDomain.set(t.domain, t);
  return [...byDomain.values()].slice(0, limit);
}

/**
 * What a task session records. These are the "details" a parent or reviewer
 * looks at — and every field is a count of something that happened, not an
 * inference about the child.
 */
export type TaskSession = {
  taskId: string;
  /** Wall-clock minutes the adult spent, from the app's own timing. */
  minutesSpent: number;
  /** How many times the child attempted, according to the adult tapping "wongeye". */
  attempts: number;
  /** Adult asked to pause — recorded because a 40-minute session for a 2-year-old is a flag on the adult, not the child. */
  pauses: number;
  /** Minutes the child stayed engaged before moving away, as tapped by the adult. */
  engagedMinutes: number;
  /** Did the adult have to help physically? */
  helpLevel: "NONE" | "VERBAL" | "PHYSICAL";
  notes?: string;
};

export type SessionRead = {
  lines: string[];
  /** Flags are about the *session*, never about the child's ability. */
  flags: string[];
};

export function readSession(task: ChildTask, s: TaskSession): SessionRead {
  const lines: string[] = [];
  const flags: string[] = [];

  lines.push(`Umukoro: ${task.title} · intego ${task.minutes} min · byakoreshejwe ${s.minutesSpent} min.`);
  lines.push(`Inshuro zageragejwe: ${s.attempts}.`);

  if (s.minutesSpent > task.minutes * 2) {
    flags.push(
      `Igihe cyarenze inshuro 2 intego yariho (${s.minutesSpent} vs ${task.minutes}). Ku myaka ${task.forMonths[0]}–${task.forMonths[1]} iyi ni ikimenyetso cy'uko umukoro uremereye cyangwa ukeneye kuruhuka — ntabwo ari ikimenyetso ku mwana.`,
    );
  }
  if (s.engagedMinutes < Math.max(2, task.minutes / 3)) {
    flags.push(
      `Yahaye umukoro iminota ${s.engagedMinutes} gusa. Ku bana bato iyi ngiro isanzwe; gerageza umukoro woroheje (${task.easier.toLowerCase()}).`,
    );
  }
  if (s.helpLevel === "PHYSICAL") {
    lines.push("Wamufashije amaboko. Bishobora kuba ari uko bikwiye kuri uyu munsi — andika ko byabaye.");
  }
  if (s.pauses >= 3) {
    flags.push("Byahagaritswe inshuro 3 cyangwa nyinshi. Reba ko ahantu hadatunganye cyangwa ko umwana yumva nabi.");
  }

  lines.push(
    s.helpLevel === "NONE"
      ? "Nta bufasha bw'amaboko bwakoreshejwe — ibyo wabonye ni ibye bwite."
      : `Ubufasha bwakoreshejwe: ${s.helpLevel === "VERBAL" ? "amagambo gusa" : "amaboko"}.`,
  );

  return { lines, flags };
}
