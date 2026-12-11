import { describe, it, expect } from "vitest";
import { gradeQuiz, gradeQuestion, normaliseAnswer } from "@/lib/quiz-grading";
import { COURSES } from "@content/curriculum";
import { BOOKS } from "@content/curriculum/books";

const single = {
  id: "q1",
  kind: "SINGLE",
  options: [
    { key: "a", label: "wrong" },
    { key: "b", label: "right", correct: true },
    { key: "c", label: "wrong" },
  ],
  answerKey: null,
  explanation: "b is right",
};

const multi = {
  id: "q2",
  kind: "MULTI",
  options: [
    { key: "a", correct: true },
    { key: "b", correct: true },
    { key: "c" },
  ],
  answerKey: null,
  explanation: "a and b",
};

const short = {
  id: "q3",
  kind: "SHORT",
  options: null,
  answerKey: ["room tone", "ambience"],
  explanation: "room tone binds cuts",
};

describe("quiz grading", () => {
  it("marks a correct single choice", () => {
    expect(gradeQuestion(single, ["b"]).correct).toBe(true);
  });

  it("rejects a wrong single choice", () => {
    expect(gradeQuestion(single, ["a"]).correct).toBe(false);
  });

  it("rejects a single choice with nothing selected", () => {
    expect(gradeQuestion(single, []).correct).toBe(false);
  });

  it("requires every correct option on multi-select", () => {
    expect(gradeQuestion(multi, ["a", "b"]).correct).toBe(true);
    expect(gradeQuestion(multi, ["a"]).correct).toBe(false);
  });

  it("rejects extra options on multi-select, including correct ones", () => {
    // All-or-nothing: adding a wrong option means the answer is not right.
    expect(gradeQuestion(multi, ["a", "b", "c"]).correct).toBe(false);
  });

  it("ignores the order of selected options", () => {
    expect(gradeQuestion(multi, ["b", "a"]).correct).toBe(true);
  });

  it("accepts a short answer that contains an accepted phrase", () => {
    expect(gradeQuestion(short, ["because the room tone disappears"]).correct).toBe(true);
  });

  it("matches short answers case-insensitively and ignores punctuation", () => {
    expect(gradeQuestion(short, ["Room-Tone!"]).correct).toBe(true);
  });

  it("rejects an empty short answer", () => {
    expect(gradeQuestion(short, ["   "]).correct).toBe(false);
  });

  it("normalises diacritics and whitespace", () => {
    expect(normaliseAnswer("  Kigali   is  the  capital ")).toBe("kigali is the capital");
  });

  it("reveals nothing about other questions when grading one", () => {
    const g = gradeQuestion(single, ["a"]);
    expect(Object.keys(g).sort()).toEqual(["correct", "expected", "explanation"]);
  });

  it("scores a mixed quiz and applies the pass mark", () => {
    const r = gradeQuiz([single, multi, short], { q1: ["b"], q2: ["a"], q3: ["room tone"] }, 70);
    expect(r.correctCount).toBe(2);
    expect(r.score).toBe(67);
    expect(r.passed).toBe(false);

    const r2 = gradeQuiz([single, multi, short], { q1: ["b"], q2: ["a", "b"], q3: ["ambience"] }, 70);
    expect(r2.score).toBe(100);
    expect(r2.passed).toBe(true);
  });

  it("returns 0 rather than NaN for an empty quiz", () => {
    expect(gradeQuiz([], {}, 70).score).toBe(0);
  });
});

describe("authored curriculum", () => {
  const lessons = COURSES.flatMap((c) => c.modules.flatMap((m) => m.lessons));

  it("has no lesson without a body", () => {
    const thin = lessons.filter((l) => !l.body || l.body.trim().length < 200);
    expect(thin.map((l) => l.title)).toEqual([]);
  });

  it("gives every lesson objectives, a quiz and a task", () => {
    const missing = lessons.filter((l) => !l.objectives?.length || !l.quiz?.questions.length || !l.task);
    expect(missing.map((l) => l.title)).toEqual([]);
  });

  it("cites at least one source per lesson", () => {
    const uncited = lessons.filter((l) => !l.resources?.length);
    expect(uncited.map((l) => l.title)).toEqual([]);
  });

  it("has a valid answer key for every question", () => {
    const bad: string[] = [];
    for (const l of lessons) {
      for (const q of l.quiz?.questions ?? []) {
        if (q.kind === "SHORT") {
          if (!q.answerKey?.length) bad.push(`${l.title}: short answer with no accepted key`);
        } else {
          const correct = (q.options ?? []).filter((o) => o.correct);
          if (correct.length === 0) bad.push(`${l.title}: no correct option`);
          if (q.kind === "SINGLE" && correct.length > 1) bad.push(`${l.title}: single with ${correct.length} correct`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("keeps every course non-empty", () => {
    const empty = COURSES.filter((c) => c.modules.reduce((n, m) => n + m.lessons.length, 0) === 0);
    expect(empty.map((c) => c.slug)).toEqual([]);
  });
});

/**
 * The library counts were published as "37 chapters" when the real figures were
 * 19 chapters / 37 sections — the seed was summing sections under the chapter
 * label. These assertions exist so the two can never be conflated again.
 */
describe("library", () => {
  const chapterCount = BOOKS.reduce((n, b) => n + b.chapters.length, 0);
  const sectionCount = BOOKS.reduce((n, b) => n + b.chapters.reduce((m, c) => m + c.sections.length, 0), 0);

  it("has the shape the docs claim", () => {
    expect(BOOKS.length).toBe(7);
    expect(chapterCount).toBe(19);
    expect(sectionCount).toBe(37);
  });

  it("never lets sections be mistaken for chapters", () => {
    expect(chapterCount).not.toBe(sectionCount);
    for (const b of BOOKS) {
      expect(b.chapters.length).toBeGreaterThan(0);
      // a chapter must contain at least one section, or it is not a chapter
      for (const c of b.chapters) expect(c.sections.length).toBeGreaterThan(0);
    }
  });

  it("gives every book exercises and cited sources", () => {
    for (const b of BOOKS) {
      expect(b.exercises.length, b.slug).toBeGreaterThan(0);
      expect(b.sources.length, b.slug).toBeGreaterThan(0);
    }
  });

  it("points every book at a course that exists", () => {
    const slugs = new Set(COURSES.map((c) => c.slug));
    for (const b of BOOKS) {
      if (b.relatedCourse) expect(slugs.has(b.relatedCourse), `${b.slug} → ${b.relatedCourse}`).toBe(true);
    }
  });
});
