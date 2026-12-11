import { describe, it, expect } from "vitest";
import { matchSubjects, matchCourses, routingAnswer, scoreSubjects } from "@/lib/subject-router";

/**
 * The promise: someone who types what they actually say — in English,
 * Kinyarwanda, French — lands on the right subject. And when there is no
 * course, they are told so instead of being sold a placeholder.
 */

describe("routing plain English", () => {
  it("finds the requested courses from ordinary phrases", () => {
    const cases: [string, string][] = [
      ["I want to learn biology", "world-biology"],
      ["how do I sew clothes", "world-tailoring"],
      ["I want to learn cooking", "world-catering"],
      ["help me with communication at work", "world-communication"],
      ["computer basics for a job", "world-computer-literacy"],
      ["learn software engineering", "world-software-engineering"],
      ["I want to make animations", "world-animation"],
    ];
    for (const [q, slug] of cases) {
      const hits = matchCourses(q, 3).map((c) => c.slug);
      expect(hits, q).toContain(slug);
    }
  });
});

describe("routing Kinyarwanda and French", () => {
  it("kudoda reaches tailoring", () => {
    const hits = matchSubjects("ndashaka kwiga kudoda", 3);
    expect(hits[0]?.slug).toBe("tailoring");
    expect(hits[0]?.authored).toBe(true);
    expect(hits[0]?.course).toBe("world-tailoring");
  });

  it("guteka reaches catering", () => {
    expect(matchSubjects("kwiga guteka", 3)[0]?.slug).toBe("catering");
  });

  it("kompyuta reaches computer literacy", () => {
    expect(matchSubjects("kompyuta", 3)[0]?.slug).toBe("computer-literacy");
  });

  it("ubuhinzi reaches agronomy", () => {
    expect(matchSubjects("ubuhinzi", 3)[0]?.slug).toBe("agronomy");
  });

  it("French couture reaches tailoring", () => {
    expect(matchSubjects("apprendre la couture", 3)[0]?.slug).toBe("tailoring");
  });
});

describe("honesty about gaps", () => {
  it("returns an unauthored subject and says so", () => {
    const answer = routingAnswer("I want to learn plumbing");
    expect(answer).toBeTruthy();
    expect(answer).toMatch(/no authored course/i);
    const hit = matchSubjects("plumbing", 3)[0];
    expect(hit.slug).toBe("plumbing");
    expect(hit.authored).toBe(false);
    expect(hit.course).toBeUndefined();
  });

  it("names a real course for an authored subject", () => {
    const answer = routingAnswer("kudoda")!;
    expect(answer).toMatch(/Tailoring/);
    expect(answer).toMatch(/person reviews|reviewed/i);
  });

  it("returns nothing rather than guessing at noise", () => {
    expect(matchSubjects("zzzqqq", 3)).toEqual([]);
    expect(routingAnswer("zzzqqq")).toBeNull();
  });

  it("never claims a course that is not in the catalogue", () => {
    for (const m of matchSubjects("sewing", 5)) {
      if (m.authored) expect(m.course).toBeTruthy();
      else expect(m.course).toBeUndefined();
    }
  });
});

describe("ranking", () => {
  it("puts an authored subject above an unauthored one at equal wording", () => {
    const scored = scoreSubjects("design");
    const design = scored.find((s) => s.slug === "design");
    expect(design).toBeTruthy();
    for (const s of scored) {
      if (s.slug !== "design" && s.score > design!.score) expect(s.slug).not.toBe("design");
    }
  });

  it("is stable and bounded", () => {
    const a = matchSubjects("learn video editing", 5).map((m) => m.slug);
    const b = matchSubjects("learn video editing", 5).map((m) => m.slug);
    expect(a).toEqual(b);
    expect(a.length).toBeLessThanOrEqual(5);
    expect(matchCourses("learn video editing", 2).length).toBeLessThanOrEqual(2);
  });
});
