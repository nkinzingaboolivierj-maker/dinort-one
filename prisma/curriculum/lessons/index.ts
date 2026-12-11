import type { Module } from "./types";
import { videoEditing } from "./video-editing";
import { python } from "./python";
import { design } from "./design";
import { colour } from "./colour";
import { cinematography } from "./cinematography";
import { storytelling } from "./storytelling";
import { support } from "./support";
import { money } from "./money";
import type { Course } from "../index";

/**
 * Expansion modules, keyed by course slug. The base course keeps its own first
 * modules; these are appended so the authored order stays readable in the file
 * where it was written.
 */
export const EXTRA: Record<string, Module[]> = {
  "video-editing-fundamentals": videoEditing,
  "python-for-beginners": python,
  "ui-design-principles": design,
  "colour-grading": colour,
  "cinematography-basics": cinematography,
  "storytelling-for-documentary": storytelling,
  "customer-support-excellence": support,
};

/**
 * Courses that do not extend a base course. These exist because the material
 * does not belong to any of the seven original subjects, and the alternative —
 * leaving it out — would be a course-shaped hole.
 */
export const NEW_COURSES: Course[] = [
  {
    slug: "getting-paid-for-creative-work",
    title: "Getting Paid for Creative Work",
    description:
      "Rates, one-page terms, invoices and the awkward conversations. The part of a creative career nobody teaches, priced honestly.",
    skill: "Business",
    level: "BEGINNER",
    hours: 4,
    modules: money,
  },
];
