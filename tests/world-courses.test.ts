import { describe, it, expect } from "vitest";
import { COURSES } from "@content/curriculum/index";
import { ATLAS, ATLAS_SUBJECTS, findAtlasSubject } from "@content/curriculum/world/atlas";

/**
 * The seven courses asked for by name. If one of these disappears, a learner
 * searching for that trade finds a gap where a course should be — so the slugs
 * are asserted, not just the count.
 */
const ASKED_FOR: [slug: string, atlasSlug: string][] = [
  ["world-biology", "biology"],
  ["world-tailoring", "tailoring"],
  ["world-catering", "catering"],
  ["world-communication", "communication"],
  ["world-computer-literacy", "computer-literacy"],
  ["world-software-engineering", "software-engineering"],
  ["world-animation", "animation"],
];

describe("the seven requested subjects", () => {
  it.each(ASKED_FOR)("%s exists and is reachable from the Atlas via %s", (slug, atlasSlug) => {
    expect(COURSES.map((c) => c.slug)).toContain(slug);
    const subject = findAtlasSubject(atlasSlug);
    expect(subject).toBeTruthy();
    expect(subject!.authored).toBe(true);
    expect(subject!.course).toBe(slug);
  });

  it("every requested course has modules, lessons, quizzes and tasks", () => {
    for (const [slug] of ASKED_FOR) {
      const course = COURSES.find((c) => c.slug === slug)!;
      expect(course.modules.length, slug).toBeGreaterThan(0);
      const lessons = course.modules.flatMap((m) => m.lessons);
      expect(lessons.length, slug).toBeGreaterThanOrEqual(2);
      for (const l of lessons) {
        expect(l.body.length, `${slug}: ${l.title} body`).toBeGreaterThan(600);
        expect(l.objectives.length, `${slug}: ${l.title} objectives`).toBeGreaterThanOrEqual(3);
        expect(l.quiz?.questions.length, `${slug}: ${l.title} quiz`).toBeGreaterThanOrEqual(3);
        expect(l.resources?.length, `${slug}: ${l.title} resources`).toBeGreaterThanOrEqual(2);
        expect(l.task?.rubric.length, `${slug}: ${l.title} rubric`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("every quiz has exactly one correct option per question", () => {
    for (const [slug] of ASKED_FOR) {
      const course = COURSES.find((c) => c.slug === slug)!;
      for (const l of course.modules.flatMap((m) => m.lessons)) {
        for (const q of l.quiz!.questions) {
          const correct = (q.options ?? []).filter((o) => o.correct);
          expect(correct.length, `${slug}: "${q.prompt.slice(0, 40)}…"`).toBe(1);
        }
      }
    }
  });

  it("rubric weights sum to 100 in every task", () => {
    for (const [slug] of ASKED_FOR) {
      const course = COURSES.find((c) => c.slug === slug)!;
      for (const l of course.modules.flatMap((m) => m.lessons)) {
        const total = l.task!.rubric.reduce((n, r) => n + r.weight, 0);
        expect(total, `${slug}: ${l.title}`).toBe(100);
      }
    }
  });
});

describe("atlas coverage", () => {
  it("never claims authorship without a course behind it", () => {
    for (const s of ATLAS_SUBJECTS) {
      if (s.authored) expect(COURSES.map((c) => c.slug)).toContain(s.course);
    }
  });

  it("still describes the gaps honestly", () => {
    const gaps = ATLAS_SUBJECTS.filter((s) => !s.authored);
    expect(gaps.length).toBeGreaterThan(100);
    for (const g of gaps) expect(g.course).toBeUndefined();
  });

  it("no duplicate subject slugs across domains", () => {
    const slugs = ATLAS.flatMap((d) => d.subjects.map((s) => s.slug));
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
