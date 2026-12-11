/**
 * The second wave of world courses.
 *
 * Kept in their own files and re-exported here so `courses.ts` does not grow
 * without limit, and so each subject can be reviewed on its own.
 */

import type { Course } from "../index";
import { BIOLOGY } from "./biology";
import { TAILORING } from "./tailoring";
import { CATERING } from "./catering";
import { COMMUNICATION } from "./communication";
import { COMPUTER_LITERACY } from "./computer-literacy";
import { SOFTWARE_ENGINEERING } from "./software-engineering";
import { ANIMATION } from "./animation";

export const MORE_WORLD_COURSES: Course[] = [
  BIOLOGY,
  TAILORING,
  CATERING,
  COMMUNICATION,
  COMPUTER_LITERACY,
  SOFTWARE_ENGINEERING,
  ANIMATION,
];
