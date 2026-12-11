/**
 * ISCED-F 2013 — the world's classification of fields of education.
 *
 * Source of truth: UNESCO Institute for Statistics, *ISCED Fields of Education
 * and Training 2013 (ISCED-F 2013)*, adopted by the UNESCO General Conference,
 * November 2013. 11 broad fields · 29 narrow fields · 81 detailed fields.
 *
 * This file is DATA ONLY. It does not claim that every field has a course.
 * `authored` is never written here — it is computed from the real course list
 * by `./atlas.ts`, so the catalogue cannot drift from the truth.
 *
 * Why a classification and not a wish-list: "all the courses in the world" is
 * not a number anyone can author. ISCED-F is the number the world already
 * agreed on, so a learner can always find their field, and we can always say
 * honestly which fields have lessons behind them today.
 */

export type IscedDetailed = {
  /** 4-digit ISCED-F code. */
  code: string;
  name: string;
  /** English name of the detailed field, from the UNESCO manual. */
};

export type IscedNarrow = {
  /** 3-digit code. */
  code: string;
  name: string;
  /** Which DINORT Atlas domain this field maps onto. */
  atlasDomain: string;
  detailed: IscedDetailed[];
};

export type IscedBroad = {
  /** 2-digit code. */
  code: string;
  name: string;
  /** Kinyarwanda gloss — a translation of the field name, not a qualification. */
  nameRw: string;
  narrow: IscedNarrow[];
};

export const ISCED_F_YEAR = 2013;
export const ISCED_F_SOURCE = "UNESCO-UIS, ISCED-F 2013 (adopted Nov 2013)";

export const ISCED_F: IscedBroad[] = [
  {
    code: "00",
    name: "Generic programmes and qualifications",
    nameRw: "Porogaramu rusange n'impamyabumenyi zo kwiga gukora",
    narrow: [
      {
        code: "001",
        name: "Basic programmes and qualifications",
        atlasDomain: "natural-sciences",
        detailed: [
          { code: "0011", name: "Basic programmes and qualifications" },
        ],
      },
      {
        code: "002",
        name: "Literacy and numeracy",
        atlasDomain: "education-language",
        detailed: [
          { code: "0021", name: "Literacy and numeracy" },
        ],
      },
      {
        code: "003",
        name: "Personal skills and development",
        atlasDomain: "education-language",
        detailed: [
          { code: "0031", name: "Personal skills and development" },
        ],
      },
    ],
  },
  {
    code: "01",
    name: "Education",
    nameRw: "Uburezi",
    narrow: [
      {
        code: "011",
        name: "Education",
        atlasDomain: "education-language",
        detailed: [
          { code: "0111", name: "Education science" },
          { code: "0112", name: "Training for pre-school teachers" },
          { code: "0113", name: "Teacher training without subject specialisation" },
          { code: "0114", name: "Teacher training with subject specialisation" },
        ],
      },
    ],
  },
  {
    code: "02",
    name: "Arts and humanities",
    nameRw: "Ubuhanzi n'ubumuntu",
    narrow: [
      {
        code: "021",
        name: "Arts",
        atlasDomain: "media-creative",
        detailed: [
          { code: "0211", name: "Audio-visual techniques and media production" },
          { code: "0212", name: "Fashion, interior and industrial design" },
          { code: "0213", name: "Fine arts" },
          { code: "0214", name: "Handicrafts" },
          { code: "0215", name: "Music and performing arts" },
        ],
      },
      {
        code: "022",
        name: "Humanities (except languages)",
        atlasDomain: "humanities-arts",
        detailed: [
          { code: "0221", name: "Religion and theology" },
          { code: "0222", name: "History and archaeology" },
          { code: "0223", name: "Philosophy and ethics" },
        ],
      },
      {
        code: "023",
        name: "Languages",
        atlasDomain: "education-language",
        detailed: [
          { code: "0231", name: "Language acquisition" },
          { code: "0232", name: "Literature and linguistics" },
        ],
      },
    ],
  },
  {
    code: "03",
    name: "Social sciences, journalism and information",
    nameRw: "Ubumenyi bw'imibereho, itangazamakuru n'amakuru",
    narrow: [
      {
        code: "031",
        name: "Social and behavioural sciences",
        atlasDomain: "social-sciences",
        detailed: [
          { code: "0311", name: "Economics" },
          { code: "0312", name: "Political sciences and civics" },
          { code: "0313", name: "Psychology" },
          { code: "0314", name: "Sociology and cultural studies" },
          { code: "0319", name: "Social and behavioural sciences, n.e.c." },
        ],
      },
      {
        code: "032",
        name: "Journalism and information",
        atlasDomain: "media-creative",
        detailed: [
          { code: "0321", name: "Journalism and reporting" },
          { code: "0322", name: "Library, information and archival studies" },
        ],
      },
    ],
  },
  {
    code: "04",
    name: "Business, administration and law",
    nameRw: "Ubucuruzi, ubuyobozi n'amategeko",
    narrow: [
      {
        code: "041",
        name: "Business and administration",
        atlasDomain: "business-management",
        detailed: [
          { code: "0411", name: "Accounting and taxation" },
          { code: "0412", name: "Finance, banking and insurance" },
          { code: "0413", name: "Management and administration" },
          { code: "0414", name: "Marketing and advertising" },
          { code: "0415", name: "Secretarial and office work" },
          { code: "0416", name: "Wholesale and retail sales" },
          { code: "0417", name: "Work skills" },
        ],
      },
      {
        code: "042",
        name: "Law",
        atlasDomain: "law-governance",
        detailed: [
          { code: "0421", name: "Law" },
        ],
      },
    ],
  },
  {
    code: "05",
    name: "Natural sciences, mathematics and statistics",
    nameRw: "Ubumenyi bw'ibimera n'ibinyabuzima, imibare n'imibare y'ibarurishamibare",
    narrow: [
      {
        code: "051",
        name: "Biological and related sciences",
        atlasDomain: "natural-sciences",
        detailed: [
          { code: "0511", name: "Biology" },
          { code: "0512", name: "Biochemistry" },
        ],
      },
      {
        code: "052",
        name: "Environment",
        atlasDomain: "agriculture-environment",
        detailed: [
          { code: "0521", name: "Environmental sciences" },
          { code: "0522", name: "Natural environments and wildlife" },
        ],
      },
      {
        code: "053",
        name: "Physical sciences",
        atlasDomain: "natural-sciences",
        detailed: [
          { code: "0531", name: "Chemistry" },
          { code: "0532", name: "Earth sciences" },
          { code: "0533", name: "Physics" },
        ],
      },
      {
        code: "054",
        name: "Mathematics and statistics",
        atlasDomain: "natural-sciences",
        detailed: [
          { code: "0541", name: "Mathematics" },
          { code: "0542", name: "Statistics" },
        ],
      },
    ],
  },
  {
    code: "06",
    name: "Information and Communication Technologies",
    nameRw: "Ikoranabuhanga rya mudasobwa n'itumanaho",
    narrow: [
      {
        code: "061",
        name: "Information and Communication Technologies",
        atlasDomain: "engineering",
        detailed: [
          { code: "0611", name: "Computer use" },
          { code: "0612", name: "Database and network design and administration" },
          { code: "0613", name: "Software and applications development and analysis" },
        ],
      },
    ],
  },
  {
    code: "07",
    name: "Engineering, manufacturing and construction",
    nameRw: "Ubuhanga bw'ikoranabuhanga, inganda n'ubwubatsi",
    narrow: [
      {
        code: "071",
        name: "Engineering and engineering trades",
        atlasDomain: "engineering",
        detailed: [
          { code: "0711", name: "Chemical engineering and processes" },
          { code: "0712", name: "Electricity and energy" },
          { code: "0713", name: "Electronics and automation" },
          { code: "0714", name: "Mechanics and metal trades" },
          { code: "0715", name: "Motor vehicles, ships and aircraft" },
          { code: "0716", name: "Civil engineering" },
        ],
      },
      {
        code: "072",
        name: "Manufacturing and processing",
        atlasDomain: "trades-applied",
        detailed: [
          { code: "0721", name: "Food processing" },
          { code: "0722", name: "Materials (glass, paper, plastic and wood)" },
          { code: "0723", name: "Textiles (clothes, footwear and leather)" },
          { code: "0724", name: "Mining and extraction" },
        ],
      },
      {
        code: "073",
        name: "Architecture and construction",
        atlasDomain: "engineering",
        detailed: [
          { code: "0731", name: "Architecture and town planning" },
          { code: "0732", name: "Building and civil engineering" },
        ],
      },
    ],
  },
  {
    code: "08",
    name: "Agriculture, forestry, fisheries and veterinary",
    nameRw: "Ubuhinzi, amashyamba, amafi n'ubuvuzi bw'amatungo",
    narrow: [
      {
        code: "081",
        name: "Agriculture",
        atlasDomain: "agriculture-environment",
        detailed: [
          { code: "0811", name: "Crop and livestock production" },
          { code: "0812", name: "Horticulture" },
        ],
      },
      {
        code: "082",
        name: "Forestry",
        atlasDomain: "agriculture-environment",
        detailed: [
          { code: "0821", name: "Forestry" },
        ],
      },
      {
        code: "083",
        name: "Fisheries",
        atlasDomain: "agriculture-environment",
        detailed: [
          { code: "0831", name: "Fisheries" },
        ],
      },
      {
        code: "084",
        name: "Veterinary",
        atlasDomain: "agriculture-environment",
        detailed: [
          { code: "0841", name: "Veterinary" },
        ],
      },
    ],
  },
  {
    code: "09",
    name: "Health and welfare",
    nameRw: "Ubuzima n'imibereho myiza",
    narrow: [
      {
        code: "091",
        name: "Health",
        atlasDomain: "medicine-health",
        detailed: [
          { code: "0911", name: "Dental studies" },
          { code: "0912", name: "Medicine" },
          { code: "0913", name: "Nursing and midwifery" },
          { code: "0914", name: "Medical diagnostic and treatment technology" },
          { code: "0915", name: "Therapy and rehabilitation" },
          { code: "0916", name: "Pharmacy" },
          { code: "0917", name: "Traditional and complementary medicine and therapy" },
        ],
      },
      {
        code: "092",
        name: "Welfare",
        atlasDomain: "social-sciences",
        detailed: [
          { code: "0921", name: "Care of the elderly and of disabled adults" },
          { code: "0922", name: "Child care and youth services" },
          { code: "0923", name: "Social work and counselling" },
        ],
      },
    ],
  },
  {
    code: "10",
    name: "Services",
    nameRw: "Serivisi",
    narrow: [
      {
        code: "101",
        name: "Personal services",
        atlasDomain: "trades-applied",
        detailed: [
          { code: "1011", name: "Domestic services" },
          { code: "1012", name: "Hair and beauty services" },
          { code: "1013", name: "Hotel, restaurants and catering" },
          { code: "1014", name: "Sports" },
          { code: "1015", name: "Travel, tourism and leisure" },
        ],
      },
      {
        code: "102",
        name: "Hygiene and occupational health services",
        atlasDomain: "medicine-health",
        detailed: [
          { code: "1021", name: "Community sanitation" },
          { code: "1022", name: "Occupational health and safety" },
        ],
      },
      {
        code: "103",
        name: "Security services",
        atlasDomain: "law-governance",
        detailed: [
          { code: "1031", name: "Military and defence" },
          { code: "1032", name: "Protection of persons and property" },
        ],
      },
      {
        code: "104",
        name: "Transport services",
        atlasDomain: "trades-applied",
        detailed: [
          { code: "1041", name: "Transport services" },
        ],
      },
    ],
  },
];

/** Every detailed field, flattened, with its parents attached. */
export const ISCED_DETAILED = ISCED_F.flatMap((b) =>
  b.narrow.flatMap((n) =>
    n.detailed.map((d) => ({ ...d, narrow: n.code, narrowName: n.name, broad: b.code, broadName: b.name, atlasDomain: n.atlasDomain })),
  ),
);

export function iscedCounts() {
  const narrow = ISCED_F.reduce((n, b) => n + b.narrow.length, 0);
  return { broad: ISCED_F.length, narrow, detailed: ISCED_DETAILED.length };
}

export function findIsced(code: string) {
  return (
    ISCED_F.find((b) => b.code === code) ??
    ISCED_F.flatMap((b) => b.narrow).find((n) => n.code === code) ??
    ISCED_DETAILED.find((d) => d.code === code) ??
    null
  );
}

/** Which Atlas domains the classification covers — for the "can I find my field?" test. */
export function iscedDomains(): Record<string, number> {
  return ISCED_DETAILED.reduce<Record<string, number>>((acc, d) => {
    acc[d.atlasDomain] = (acc[d.atlasDomain] ?? 0) + 1;
    return acc;
  }, {});
}
