import { describe, it, expect } from "vitest";
import { LOCALES, DICTS, translate, isLocale, LOCALE_META, INTL_LOCALE, type Locale } from "@/lib/i18n";
import { classifyMedia, kindFromMime, kindFromExtension, pipelineFor, decodeSample } from "@/lib/media-detect";
import { buildExam, markExam, normalise, shortAnswerMatches } from "@/lib/exam";
import { analyseStar, summariseInterview, INTERVIEW_QUESTIONS } from "@/lib/interview";
import { ATLAS, atlasCounts, findAtlasSubject } from "@content/curriculum/world/marked";
import { COURSES, TOTAL_LESSONS } from "@content/curriculum/index";

const EN_KEYS = Object.keys(DICTS.en);

describe("i18n", () => {
  it("ships every English key in all four languages", () => {
    for (const loc of LOCALES) {
      const missing = EN_KEYS.filter((k) => !(k in DICTS[loc]));
      expect({ loc, missing }).toEqual({ loc, missing: [] });
    }
  });

  it("has no empty translation in Kinyarwanda or Kirundi", () => {
    for (const loc of ["rw", "rn"] as Locale[]) {
      const empty = EN_KEYS.filter((k) => !DICTS[loc][k] || !String(DICTS[loc][k]).trim());
      expect({ loc, empty }).toEqual({ loc, empty: [] });
    }
  });

  it("translates a known key and falls back to English for an unknown one", () => {
    expect(translate("rw", "nav.learn")).not.toBe("nav.learn");
    expect(translate("rw", "nav.learn")).not.toBe(translate("en", "nav.learn"));
    expect(translate("rw", "does.not.exist")).toBe("does.not.exist");
  });

  it("rejects a locale it does not support", () => {
    expect(isLocale("rw")).toBe(true);
    expect(isLocale("sw")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("gives every locale a native name and an Intl tag", () => {
    for (const loc of LOCALES) {
      expect(LOCALE_META[loc].native.length).toBeGreaterThan(2);
      expect(INTL_LOCALE[loc]).toMatch(/^[a-z]{2}-[A-Z]{2}$/);
    }
    expect(LOCALE_META.rw.native.toLowerCase()).toContain("kinyarwanda");
    expect(LOCALE_META.rn.native.toLowerCase()).toContain("rundi");
  });

  it("has real Kinyarwanda, not English copied across", () => {
    // A handful of the most-visible strings must actually differ from English.
    for (const key of ["nav.home", "nav.learn", "learn.title", "action.continue"]) {
      expect(DICTS.rw[key]).not.toBe(DICTS.en[key]);
    }
  });
});

const head = (arr: number[]) => new Uint8Array([...arr, ...Array(16).fill(0)]);

describe("media detection", () => {
  const mp4 = head([0, 0, 0, 32, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
  const heic = head([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63]);
  const jpeg = head([0xff, 0xd8, 0xff, 0xe0]);
  const png = head([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const pdf = head([0x25, 0x50, 0x44, 0x46]);
  const zip = head([0x50, 0x4b, 0x03, 0x04]);

  it("reads a video from its container header", () => {
    const r = classifyMedia({ mimeType: "video/mp4", bytes: mp4 });
    expect(r.kind).toBe("VIDEO");
    expect(r.format).toBe("mp4");
    expect(r.basis).toBe("container");
    expect(r.conflict).toBe(false);
  });

  it("catches a video submitted as a JPEG", () => {
    const r = classifyMedia({ mimeType: "image/jpeg", fileName: "photo.jpg", bytes: mp4 });
    expect(r.kind).toBe("VIDEO");
    expect(r.conflict).toBe(true);
    expect(r.basis).toBe("conflict");
    expect(r.declaredKind).toBe("IMAGE");
    expect(r.reason).toMatch(/MP4/i);
  });

  it("separates HEIC stills from MP4 video", () => {
    expect(classifyMedia({ bytes: heic }).kind).toBe("IMAGE");
    expect(classifyMedia({ bytes: heic }).format).toBe("heic");
  });

  it("identifies photos and documents", () => {
    expect(classifyMedia({ bytes: jpeg }).format).toBe("jpeg");
    expect(classifyMedia({ bytes: png }).format).toBe("png");
    expect(classifyMedia({ bytes: pdf }).kind).toBe("DOCUMENT");
    expect(classifyMedia({ bytes: zip }).kind).toBe("ARCHIVE");
  });

  it("degrades honestly without bytes", () => {
    const meta = classifyMedia({ mimeType: "video/mp4" });
    expect(meta.basis).toBe("metadata");
    expect(meta.confidence).toBeLessThan(0.99);

    const ext = classifyMedia({ fileName: "clip.mov" });
    expect(ext.basis).toBe("extension");
    expect(ext.confidence).toBeLessThan(meta.confidence);

    const nothing = classifyMedia({});
    expect(nothing.kind).toBe("UNKNOWN");
    expect(nothing.confidence).toBe(0);
  });

  it("maps MIME and extension without guessing wildly", () => {
    expect(kindFromMime("video/quicktime")).toBe("VIDEO");
    expect(kindFromMime("image/webp")).toBe("IMAGE");
    expect(kindFromMime("application/vnd.openxmlformats-officedocument.wordprocessingml.document")).toBe("ARCHIVE");
    expect(kindFromMime("application/x-unknown")).toBeNull();
    expect(kindFromExtension("a.mkv")).toBe("VIDEO");
    expect(kindFromExtension("a.docx")).toBe("ARCHIVE");
    expect(kindFromExtension("a.qqq")).toBeNull();
  });

  it("picks a different pipeline per kind", () => {
    expect(pipelineFor("VIDEO").agent).toBe("video");
    expect(pipelineFor("IMAGE").agent).toBe("vision");
    expect(pipelineFor("DOCUMENT").agent).toBe("document");
    expect(pipelineFor("UNKNOWN").agent).toBe("assessment");
    expect(pipelineFor("VIDEO").steps.length).toBeGreaterThan(pipelineFor("AUDIO").steps.length);
  });

  it("refuses an oversized base64 sample instead of allocating it", () => {
    expect(decodeSample("A".repeat(9000))).toBeNull();
    expect(decodeSample(null)).toBeNull();
    expect(decodeSample(Buffer.from(mp4).toString("base64"))).toBeInstanceOf(Uint8Array);
  });
});

describe("exam setting and marking", () => {
  it("sets a paper with marks, a pass mark and a time", () => {
    const e = buildExam("Physics", "intermediate");
    expect(e.items.length).toBe(5);
    expect(e.totalMarks).toBe(e.items.reduce((n, i) => n + i.marks, 0));
    expect(e.passMark).toBe(Math.ceil(e.totalMarks * 0.7));
    expect(e.minutes).toBe(Math.round(e.totalMarks * 1.5));
    expect(e.items.every((i) => i.markScheme.length > 10)).toBe(true);
  });

  it("scales difficulty without breaking the arithmetic", () => {
    const a = buildExam("Agronomy", "foundation");
    const b = buildExam("Agronomy", "advanced");
    expect(b.totalMarks).toBeGreaterThan(a.totalMarks);
  });

  it("marks objective items from the stored key", () => {
    const e = buildExam("Physics", "intermediate");
    const answers: Record<string, string | string[]> = {
      [e.items[0].id]: "b",
      [e.items[1].id]: ["a", "b", "d"],
      [e.items[2].id]: "uncertainty",
      [e.items[3].id]: "confounder",
    };
    const r = markExam(e, answers);
    expect(r.perItem.slice(0, 4).every((i) => i.awarded === i.marks)).toBe(true);
    expect(r.percent).toBeGreaterThan(0);
  });

  it("awards zero for an empty attempt and never NaN", () => {
    const r = markExam(buildExam("Physics", "foundation"), {});
    expect(r.awarded).toBe(0);
    expect(Number.isNaN(r.percent)).toBe(false);
    expect(r.passed).toBe(false);
  });

  it("always routes a written answer to a human", () => {
    const e = buildExam("History", "advanced");
    const r = markExam(e, {});
    expect(r.needsHuman).toBe(true);
    expect(r.reason.toLowerCase()).toContain("human");
  });

  it("subtracts a mark for a multi-select that is one short, but zero if it picks a forbidden option", () => {
    const e = buildExam("Physics", "intermediate");
    const multi = e.items[1];
    const oneShort = markExam(e, { [multi.id]: ["a", "b"] }).perItem[1];
    const forbidden = markExam(e, { [multi.id]: ["a", "b", "c"] }).perItem[1];
    expect(oneShort.awarded).toBe(multi.marks - 1);
    expect(forbidden.awarded).toBe(0);
  });

  it("normalises answers for comparison", () => {
    expect(normalise("  Uncertáinty! ")).toBe("uncertainty");
    expect(shortAnswerMatches("Uncertainty", ["uncertainty"])).toBe(true);
    expect(shortAnswerMatches("a margin of error", ["margin of error"])).toBe(true);
    expect(shortAnswerMatches("", ["x"])).toBe(false);
  });
});

describe("interview scoring", () => {
  it("recognises a complete STAR answer", () => {
    const r = analyseStar(
      "Last year at the clinic we were behind on records, so I was responsible for catching up. I built a checklist, then I trained two staff. As a result we cleared 800 files in 9 days.",
    );
    expect(r.present.length).toBeGreaterThanOrEqual(3);
    expect(r.coverage).toBeGreaterThan(0.5);
  });

  it("flags a vague answer and offers a probe", () => {
    const r = analyseStar("I'm good with people and I always try my best.");
    expect(r.missing.length).toBeGreaterThan(0);
    expect(r.probe).toBeTruthy();
    expect(r.coverage).toBeLessThan(0.5);
  });

  it("does not call a transcript ready on one weak answer", () => {
    const s = summariseInterview([{ question: "q", answer: "I work hard." }]);
    expect(s.readyForHuman).toBe(false);
    expect(s.answered).toBe(1);
  });

  it("ignores blank answers when measuring", () => {
    const s = summariseInterview(
      INTERVIEW_QUESTIONS.slice(0, 3).map((q) => ({ question: q, answer: "   " })),
    );
    expect(s.answered).toBe(0);
    expect(s.meanCoverage).toBe(0);
  });

  it("fixes exactly six questions", () => {
    expect(INTERVIEW_QUESTIONS.length).toBe(6);
  });
});

describe("world subject atlas", () => {
  it("covers the major domains of world knowledge", () => {
    const keys = ATLAS.map((d) => d.key);
    for (const k of [
      "natural-sciences", "formal-sciences", "engineering", "health", "agriculture",
      "social-sciences", "humanities", "law-governance", "business", "trades", "media", "education",
    ]) {
      expect(keys).toContain(k);
    }
  });

  it("names a large number of subjects without duplicates", () => {
    const all = ATLAS.flatMap((d) => d.subjects.map((s) => s.slug));
    expect(all.length).toBeGreaterThan(150);
    expect(new Set(all).size).toBe(all.length);
  });

  it("every subject says what the field actually does", () => {
    const vague = ATLAS.flatMap((d) => d.subjects).filter((s) => s.scope.trim().length < 20);
    expect(vague.map((s) => s.slug)).toEqual([]);
  });

  it("marks a subject authored only when a real course exists", () => {
    const counts = atlasCounts();
    expect(counts.domains).toBe(ATLAS.length);
    expect(counts.authored).toBeGreaterThan(0);
    expect(counts.authored + counts.gaps).toBe(counts.subjects);

    for (const d of ATLAS) {
      for (const s of d.subjects) {
        if (!s.authored) continue;
        expect(COURSES.map((c) => c.slug)).toContain(s.course!);
      }
    }
  });

  it("finds a subject by slug or by course slug", () => {
    expect(findAtlasSubject("physics")?.course).toBe("world-physics");
    expect(findAtlasSubject("world-physics")?.slug).toBe("physics");
  });
});

describe("world courses", () => {
  it("ships authored courses for fields outside the original seven", () => {
    const slugs = COURSES.map((c) => c.slug);
    for (const s of [
      "world-physics", "world-statistics", "world-agronomy",
      "world-economics", "world-electrical-installation", "world-kinyarwanda",
    ]) {
      expect(slugs).toContain(s);
    }
  });

  it("every lesson, including the new ones, is fully authored with a task", () => {
    const lessons = COURSES.flatMap((c) => c.modules.flatMap((m) => m.lessons));
    expect(lessons.length).toBe(TOTAL_LESSONS);
    const incomplete = lessons.filter((l) => !l.task || !l.quiz || !l.objectives?.length || !l.resources?.length);
    expect(incomplete.map((l) => l.title)).toEqual([]);
  });

  it("keeps Kinyarwanda authored in Kinyarwanda", () => {
    const course = COURSES.find((c) => c.slug === "world-kinyarwanda")!;
    expect(course.description).toMatch(/Kinyarwanda/i);
    const text = course.modules.flatMap((m) => m.lessons).map((l) => l.body).join(" ");
    // A real Kinyarwanda body uses high-frequency function words English does not.
    expect(text).toMatch(/ntabwo|kandi|cyangwa|ijwi|amasomo/i);
  });
});
