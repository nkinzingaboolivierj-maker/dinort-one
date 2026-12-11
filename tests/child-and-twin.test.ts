import { describe, it, expect } from "vitest";
import {
  bandFor,
  nextBand,
  boardFor,
  summaryFor,
  tasksFor,
  readSession,
  CHILD_TASKS,
  MILESTONE_BANDS,
  DOMAIN_LABEL,
  type ObservationRecord,
} from "@/lib/child-development";
import {
  TWIN_ROLES,
  twinRole,
  disclosure,
  twinReply,
  mayCreateTwin,
} from "@/lib/ai-twin";

/**
 * The child engine exists to prompt an activity, not to judge a child. These
 * tests hold that line: no verdict words, no scores, no inference.
 */

/** Words that would turn an observation into a judgement about a child. */
const JUDGEMENT = /asigaye inyuma|aratinze|umutindi|slow|delayed|deficit|abnormal|percentile|urwego rw'ubwenge|IQ|score:\s*\d|amanota:/i;

/**
 * The product is allowed to *quote* a judgement in order to deny it — "this does
 * not mean the child has fallen behind" must not fail the test that forbids the
 * claim. So remove the negated mentions first, then look for what is left.
 */
function assertionsOnly(text: string) {
  return text
    .replace(/ntibisobanura ko[^.]*asigaye inyuma/gi, "")
    .replace(/ntashobora kuvuga niba[^.]*asigaye inyuma/gi, "")
    .replace(/ntabwo[^.]*asigaye inyuma/gi, "")
    .replace(/sinobora kuvuga niba[^.]*asigaye inyuma/gi, "");
}

describe("milestone bands", () => {
  it("picks the band at or below the child's age", () => {
    expect(bandFor(2).months).toBe(2);
    expect(bandFor(20).months).toBe(18);
    expect(bandFor(24).months).toBe(24);
    expect(bandFor(47).months).toBe(36);
    expect(bandFor(120).months).toBe(60);
  });

  it("offers the next band, and none after the last", () => {
    expect(nextBand(18)?.months).toBe(24);
    expect(nextBand(60)).toBeNull();
  });

  it("covers all four domains in every band", () => {
    for (const b of MILESTONE_BANDS) {
      const domains = new Set(b.items.map((i) => i.domain));
      expect(domains.size, b.label).toBe(4);
      for (const d of domains) expect(DOMAIN_LABEL[d]).toBeTruthy();
    }
  });

  it("is ordered by age", () => {
    const months = MILESTONE_BANDS.map((b) => b.months);
    expect([...months].sort((a, b) => a - b)).toEqual(months);
  });
});

describe("observation board", () => {
  it("counts what was seen, not what was achieved", () => {
    const band = bandFor(24);
    const first = band.items[0].skill;
    const obs: ObservationRecord = { [first]: "SEEN" };
    const board = boardFor(24, obs);
    expect(board.reduce((n, d) => n + d.seen, 0)).toBe(1);
    expect(board.reduce((n, d) => n + d.notYet, 0)).toBe(0);
    const total = board.reduce((n, d) => n + d.items.length, 0);
    expect(total).toBe(band.items.length);
  });

  it("marks unrecorded as unrecorded, never as not-yet", () => {
    const board = boardFor(24, {});
    for (const d of board) for (const i of d.items) expect(i.state).toBe("UNRECORDED");
  });
});

describe("summary language", () => {
  it("never contains a verdict about the child", () => {
    const band = bandFor(36);
    const all: ObservationRecord = {};
    for (const i of band.items) all[i.skill] = "NOT_YET";
    for (const text of [summaryFor(36), summaryFor(36, {}), summaryFor(36, all)]) {
      expect(assertionsOnly(text)).not.toMatch(JUDGEMENT);
    }
  });

  it("says clearly that 'not yet observed' is not a delay", () => {
    const band = bandFor(18);
    const obs: ObservationRecord = { [band.items[0].skill]: "NOT_YET" };
    expect(summaryFor(18, obs)).toMatch(/ntibisobanura ko umwana asigaye inyuma/i);
  });

  it("routes health questions to a human when something is not observed", () => {
    const band = bandFor(24);
    const obs: ObservationRecord = { [band.items[0].skill]: "NOT_YET" };
    expect(summaryFor(24, obs)).toMatch(/mujyanama w'ubuzima/i);
  });
});

describe("tasks", () => {
  it("offers one task per domain for a given age", () => {
    for (const months of [12, 24, 36, 48, 60]) {
      const tasks = tasksFor(months);
      expect(tasks.length).toBeGreaterThan(0);
      const domains = tasks.map((t) => t.domain);
      expect(new Set(domains).size).toBe(domains.length);
    }
  });

  it("only suggests tasks inside their age window when it can", () => {
    const tasks = tasksFor(48, 9);
    for (const t of tasks) {
      expect(48).toBeGreaterThanOrEqual(t.forMonths[0]);
      expect(48).toBeLessThanOrEqual(t.forMonths[1]);
    }
  });

  it("every task tells an adult what to film and what to look for", () => {
    for (const t of CHILD_TASKS) {
      expect(t.film.length, t.id).toBeGreaterThan(15);
      expect(t.lookFor.length, t.id).toBeGreaterThanOrEqual(2);
      expect(t.easier.length, t.id).toBeGreaterThan(5);
      expect(t.harder.length, t.id).toBeGreaterThan(5);
      expect(t.minutes).toBeLessThanOrEqual(15);
    }
  });
});

describe("session read-out", () => {
  const task = CHILD_TASKS[0];

  it("flags the session, never the child", () => {
    const read = readSession(task, {
      taskId: task.id,
      minutesSpent: task.minutes * 3, // the adult ran long
      attempts: 2,
      pauses: 0,
      engagedMinutes: task.minutes,
      helpLevel: "NONE",
    });
    expect(read.flags.length).toBeGreaterThan(0);
    expect(read.flags.join(" ")).toMatch(/ntabwo ari ikimenyetso ku mwana/i);
    expect(read.flags.join(" ")).not.toMatch(JUDGEMENT);
  });

  it("records help honestly when it happened", () => {
    const read = readSession(task, {
      taskId: task.id,
      minutesSpent: 6,
      attempts: 3,
      pauses: 1,
      engagedMinutes: 5,
      helpLevel: "PHYSICAL",
    });
    expect(read.lines.join(" ")).toMatch(/amaboko/i);
    expect(read.lines.join(" ")).toMatch(/bishobora kuba ari uko bikwiye/i);
  });

  it("raises no flag for an ordinary session", () => {
    const read = readSession(task, {
      taskId: task.id,
      minutesSpent: task.minutes,
      attempts: 2,
      pauses: 0,
      engagedMinutes: task.minutes,
      helpLevel: "NONE",
    });
    expect(read.flags).toEqual([]);
  });
});

describe("AI twin", () => {
  it("always discloses it is not a person", () => {
    for (const r of TWIN_ROLES) {
      const line = disclosure(r.id);
      expect(line).toMatch(/ntabwo ndi umuntu/i);
      expect(twinReply(r.id, "muraho")).toContain(line);
    }
  });

  it("refuses a diagnosis request", () => {
    const reply = twinReply("guardian", "ese umwana wanjye asigaye inyuma?");
    expect(reply).toMatch(/ntashobora kuvuga/i);
    expect(reply).toMatch(/mujyanama w'ubuzima/i);
    expect(assertionsOnly(reply)).not.toMatch(JUDGEMENT);
  });

  it("refuses to score or to promise a pass", () => {
    expect(twinReply("reviewer", "mpa amanota y'umukoro")).toMatch(/ntabwo ngena amanota/i);
    expect(twinReply("career", "unyezereza ko nzabona akazi")).toMatch(/ntabwo nizeza akazi/i);
  });

  it("refuses a twin of a child", () => {
    expect(twinReply("guardian", "nshaka gukora twin y'umwana wanjye")).toMatch(/nta twin y'umwana/i);
  });

  it("routes employer screening away from age and other protected grounds", () => {
    const reply = twinReply("employer", "nshaka umukandida w'imyaka iri munsi ya 20 gusa");
    expect(reply).toMatch(/ivangura/i);
    expect(reply).toMatch(/ibisabwa mu buryo bupimwa/i);
  });

  it("answers inside its scope when the question is ordinary", () => {
    const reply = twinReply("tutor", "nsigarira ingingo ya mbere");
    expect(reply).not.toMatch(/ntashobora|ntabwo ngena/);
    expect(reply.length).toBeGreaterThan(80);
  });

  it("throws on an unknown role rather than inventing one", () => {
    // @ts-expect-error deliberately invalid
    expect(() => twinRole("nope")).toThrow();
  });
});

describe("twin creation guard", () => {
  it("refuses a minor", () => {
    expect(mayCreateTwin({ ageYears: 12, consentRecorded: true, subjectIsSelf: true }).allowed).toBe(false);
    expect(mayCreateTwin({ ageYears: 17, consentRecorded: true, subjectIsSelf: true }).reason).toMatch(/18/);
  });

  it("requires recorded consent", () => {
    expect(mayCreateTwin({ ageYears: 30, consentRecorded: false, subjectIsSelf: true }).reason).toMatch(/uruhushya/i);
  });

  it("refuses to clone someone else", () => {
    expect(mayCreateTwin({ ageYears: 30, consentRecorded: true, subjectIsSelf: false }).reason).toMatch(/undi muntu/i);
  });

  it("allows an adult who consents for themselves", () => {
    expect(mayCreateTwin({ ageYears: 30, consentRecorded: true, subjectIsSelf: true })).toEqual({ allowed: true });
  });
});
