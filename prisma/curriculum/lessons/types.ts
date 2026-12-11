/** Structural types re-declared for the expansion files, kept in sync with index.ts. */
export type QuizOption = { key: string; label: string; correct?: boolean; why?: string };
export type Question = {
  prompt: string;
  kind?: "SINGLE" | "MULTI" | "SHORT";
  options?: QuizOption[];
  answerKey?: string[];
  explanation: string;
};
export type Resource = {
  title: string;
  kind?: "READING" | "VIDEO" | "TOOL" | "DATASET" | "BOOK" | "REFERENCE";
  href?: string;
  citation?: string;
  note?: string;
  free?: boolean;
};
export type Task = {
  title: string;
  brief: string;
  deliverable: string;
  effortMins: number;
  rubric: { criterion: string; weight: number; levels: string[] }[];
};
export type Lesson = {
  title: string;
  type?: "VIDEO" | "READING" | "QUIZ" | "PROJECT";
  summary: string;
  body: string;
  objectives: string[];
  keyTerms?: { term: string; definition: string }[];
  workedExample?: { title: string; steps: string[]; result: string };
  commonMistakes?: { mistake: string; why: string; fix: string }[];
  readingMinutes?: number;
  resources?: Resource[];
  quiz?: { title: string; passMark?: number; questions: Question[] };
  task?: Task;
};
export type Module = { title: string; lessons: Lesson[] };
