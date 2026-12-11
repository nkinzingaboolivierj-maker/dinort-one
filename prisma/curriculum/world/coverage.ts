/**
 * Which authored course covers which ISCED-F detailed field.
 *
 * Written by hand and checked by `check-blueprints.mjs`: the coverage number the
 * product quotes is computed from this map, never typed into a slide.
 */

export const COURSE_FIELD: Record<string, string> = {
  "cinematography-basics": "0211",
  "colour-grading": "0211",
  "customer-support-excellence": "0413",
  "getting-paid-for-creative-work": "0411",
  "python-for-beginners": "0613",
  "world-software-engineering": "0613",
  "storytelling-for-documentary": "0211",
  "ui-design-principles": "0212",
  "video-editing-fundamentals": "0211",
  "world-agronomy": "0811",
  "world-animation": "0211",
  "world-biology": "0511",
  "world-catering": "1013",
  "world-communication": "0031",
  "world-computer-literacy": "0611",
  "world-economics": "0311",
  "world-electrical-installation": "0712",
  "world-kinyarwanda": "0232",
  "world-physics": "0533",
  "world-statistics": "0542",
  "world-tailoring": "0723",
};

export function coveredFields(): string[] {
  return [...new Set(Object.values(COURSE_FIELD))].sort();
}

export function coverage(authoredCourses: string[], detailedFieldCount: number) {
  const fields = new Set(authoredCourses.map((s) => COURSE_FIELD[s]).filter(Boolean));
  return {
    courses: authoredCourses.length,
    unmapped: authoredCourses.filter((s) => !COURSE_FIELD[s]),
    fields: fields.size,
    detailedFieldCount,
    percent: Math.round((fields.size / detailedFieldCount) * 1000) / 10,
  };
}
