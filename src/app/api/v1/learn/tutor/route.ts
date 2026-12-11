import { requireSession, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
import { runAi } from "@/lib/ai-gateway";
import { BOOKS } from "@content/curriculum/books";
import { isLocale, LOCALE_META, translate, type Locale } from "@/lib/i18n";

const MODES: Record<string, string> = {
  EXPLAIN: "Explain the concept the learner is stuck on, using the lesson's own vocabulary. Use one concrete example.",
  Socratic: "Do not give the answer. Ask one question that moves the learner one step closer, then stop.",
  QUIZ: "Ask the learner one short question about this lesson and wait. Do not provide the answer until they respond.",
  HINT: "Give the smallest hint that unblocks them. Never give the full solution.",
  PLAN: "Turn the lesson into a concrete 3-step study plan with times.",
};

/**
 * The tutor is scoped to a lesson. It receives the lesson's own objectives,
 * summary and body so it cannot drift into general-purpose chat, and it is told
 * explicitly not to invent facts the lesson does not contain.
 */
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const userId = (session.user as any).id as string;

  const body = await req.json().catch(() => null);
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const lessonId = typeof body?.lessonId === "string" ? body.lessonId : undefined;
  const mode = (typeof body?.mode === "string" ? body.mode.toUpperCase() : "EXPLAIN") as keyof typeof MODES;
  // The UI language is a teaching parameter, not a decoration: a learner who reads
  // Kinyarwanda gets an explanation in Kinyarwanda.
  const locale: Locale = isLocale(body?.locale) ? (body.locale as Locale) : "en";
  const languageRule =
    locale === "en"
      ? "5. Reply in the learner's language. If they write Kinyarwanda, answer in Kinyarwanda."
      : `5. Reply in ${LOCALE_META[locale].label}. Lesson field text may be in English — translate the teaching into ${LOCALE_META[locale].label}, but quote terms exactly as the lesson states them.`;
  const threadId = typeof body?.threadId === "string" ? body.threadId : undefined;
  const bookSlug = typeof body?.bookSlug === "string" ? body.bookSlug : undefined;
  const book = bookSlug ? BOOKS.find((b) => b.slug === bookSlug) : undefined;

  if (!message) return fail("Write a question first.", 422, "VALIDATION");
  if (message.length > 2000) return fail("Keep the question under 2000 characters.", 422, "TOO_LONG");

  const lesson = lessonId && !book
    ? await db.lesson.findUnique({
        where: { id: lessonId },
        select: {
          id: true, title: true, summary: true, bodyMarkdown: true, objectives: true,
          keyTerms: true, module: { select: { title: true, course: { select: { title: true } } } },
        },
      })
    : null;

  // Reuse the learner's thread so follow-ups have context, but never another user's.
  let thread = threadId
    ? await db.tutorThread.findFirst({ where: { id: threadId, userId }, include: { messages: { orderBy: { createdAt: "asc" }, take: 12 } } })
    : null;
  if (!thread) {
    thread = await db.tutorThread.create({
      data: {
        userId,
        lessonId: lesson?.id ?? null,
        title: lesson?.title ?? book?.title ?? message.slice(0, 60),
        mode: mode === "Socratic" ? "QUIZ" : mode,
      },
      include: { messages: true },
    });
  }

  await db.tutorMessage.create({ data: { threadId: thread.id, role: "user", body: message } });

  const context = book
    ? [
        `BOOK: ${book.title} — ${book.subtitle}`,
        `SECTIONS: ${book.chapters.map((c) => c.title).join(" · ")}`,
        `BODY (excerpt): ${book.chapters.map((c) => c.sections.map((s) => `${s.heading}: ${s.body}`).join("\n")).join("\n").slice(0, 4000)}`,
      ].join("\n")
    : lesson
    ? [
        `COURSE: ${lesson.module.course.title} › ${lesson.module.title}`,
        `LESSON: ${lesson.title}`,
        `SUMMARY: ${lesson.summary ?? ""}`,
        `OBJECTIVES: ${(lesson.objectives ?? []).join("; ")}`,
        `KEY TERMS: ${JSON.stringify(lesson.keyTerms ?? [])}`,
        `LESSON BODY (excerpt): ${(lesson.bodyMarkdown ?? "").slice(0, 4000)}`,
      ].join("\n")
    : "No lesson attached — answer generally but stay on learning and evidence.";

  const history = (thread.messages ?? [])
    .slice(-6)
    .map((m) => `${m.role === "user" ? "Learner" : "Tutor"}: ${m.body}`)
    .join("\n");

  const prompt = [
    "You are the DINORT Tutor. You teach from the lesson material below and nothing else.",
    "Rules:",
    "1. If the answer is in the lesson, teach it using the lesson's own vocabulary and cite the section name.",
    "2. If the answer is NOT in the lesson, say so plainly and name what the lesson does cover.",
    "3. Never invent a fact, statistic, citation or tool name.",
    "4. Never promise a pass, a grade or a job.",
    languageRule,
    "",
    `MODE: ${MODES[mode] ?? MODES.EXPLAIN}`,
    "",
    context,
    "",
    history ? `CONVERSATION SO FAR:\n${history}` : "",
    "",
    `Learner: ${message}`,
  ].join("\n");

  const result = await runAi({ agent: "tutor", taskType: "TUTOR", input: prompt, userId });

  let reply: string;
  if ((result.output as any)?.mock) {
    reply = book ? mockBookReply(message, book, mode) : mockTutorReply(message, lesson, mode);
  } else {
    reply = (result.output as any)?.text ?? "I could not produce an answer just now. Try rephrasing, or re-read the section above.";
  }

  const msg = await db.tutorMessage.create({
    data: {
      threadId: thread.id,
      role: "tutor",
      body: reply,
      citations: lesson
        ? [{ type: "lesson", id: lesson.id, title: lesson.title }]
        : book
          ? [{ type: "book", slug: book.slug, title: book.title }]
          : [],
    },
  });

  return ok({
    threadId: thread.id,
    message: { id: msg.id, role: "tutor", body: reply },
    model: result.model,
    disclaimer: "Tutoring is a study aid. Only assessed work can be verified.",
  });
}

/**
 * Deterministic fallback used when AI_PROVIDER=mock (the shipped default).
 * It answers from the lesson's own fields, so even with no model configured the
 * tutor never fabricates — it can only reflect what the curriculum contains.
 */
function mockTutorReply(message: string, lesson: any, mode: string): string {
  if (!lesson) {
    return [
      "I can only teach from the material on this page, and no lesson is attached to this thread.",
      "",
      "Open a lesson and ask again — I will answer from that lesson's objectives, body and key terms.",
    ].join("\n");
  }

  const objectives: string[] = lesson.objectives ?? [];
  const terms: { term: string; definition: string }[] = lesson.keyTerms ?? [];
  const asked = message.toLowerCase();
  const hit = terms.find((t) => asked.includes(t.term.toLowerCase()));

  if (mode === "QUIZ" || mode === "Socratic") {
    return `Let us find out what you already have.\n\n${
      objectives[0]
        ? `In your own words: ${objectives[0].replace(/^[A-Z]/, (c) => c.toLowerCase())}?`
        : "What is the main idea of this lesson, in one sentence?"
    }\n\nAnswer in two or three sentences and I will tell you what is missing.`;
  }

  if (mode === "PLAN") {
    return [
      `A three-step plan for **${lesson.title}**:`,
      "",
      `**Step 1 — 15 minutes.** Read the lesson again with only the objectives in mind: ${objectives.slice(0, 2).join("; ")}.`,
      `**Step 2 — 30 minutes.** Do the practice task. Do not skip it; the task is what produces evidence.`,
      `**Step 3 — 10 minutes.** Take the quiz. If you score below the pass mark, re-read the section on ${terms[0]?.term ?? "the core concept"} and retake it.`,
      "",
      "Reading and quiz scores do not move your passport. The submitted task does.",
    ].join("\n");
  }

  if (hit) {
    return [
      `**${hit.term}** — ${hit.definition}`,
      "",
      `In this lesson, that term matters because: ${objectives.find((o) => o.toLowerCase().includes(hit.term.toLowerCase().slice(0, 6))) ?? objectives[0] ?? "it is used throughout the worked example."}`,
      "",
      "If you want, ask me for the worked example step by step.",
    ].join("\n");
  }

  if (mode === "HINT") {
    return [
      "Here is the smallest hint I can give without doing it for you:",
      "",
      `Look at the objectives again — one of them is the thing you are stuck on: “${objectives[0] ?? lesson.summary ?? lesson.title}”.`,
      "",
      "Try writing your attempt in one sentence. I will tell you which part is off.",
    ].join("\n");
  }

  return [
    `I can only teach from this lesson's material, so let me stay inside it.`,
    "",
    `**${lesson.title}** is about: ${lesson.summary ?? lesson.title}`,
    "",
    objectives.length ? `By the end you should be able to:\n${objectives.map((o) => `• ${o}`).join("\n")}` : "",
    "",
    terms.length
      ? `The key terms to get right are ${terms.map((t) => `**${t.term}**`).join(", ")}. Ask me about any of them and I will define it and show where it is used.`
      : "",
    "",
    `If your question is outside this lesson, tell me — I will say plainly that it is not covered here rather than guessing.`,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Book-scoped fallback. Same rule as the lesson tutor: answer from the volume
 * or say plainly that the volume does not cover it.
 */
function mockBookReply(message: string, book: (typeof BOOKS)[number], mode: string) {
  const asked = message.toLowerCase();
  const hit = book.chapters.find((c) => asked.includes(c.title.toLowerCase().split(" ")[0]));

  if (mode === "QUIZ") {
    return `Without looking back: what does the chapter *${book.chapters[0]?.title}* argue, in one sentence?\n\nAnswer and I will tell you what is missing.`;
  }
  if (mode === "PLAN") {
    return [
      `A plan for **${book.title}** (${book.readingMinutes} min):`,
      "",
      `**Read** the first chapter (${book.chapters[0]?.title}) at normal speed — do not skim.`,
      `**Do** exercise 1: ${book.exercises[0]?.title ?? "the first exercise at the end of the book"} (${book.exercises[0]?.minutes ?? 30} min).`,
      `**Ask** me about the part you did not believe. Then take the companion course to turn it into evidence.`,
    ].join("\n");
  }
  if (hit) {
    const first = hit.sections[0];
    return `**${hit.title}** — ${first?.heading}: ${(first?.body ?? "").slice(0, 420)}…\n\nAsk me about any other section by name; I answer from this volume only.`;
  }
  return [
    `I can only answer from **${book.title}**, so let me stay inside it.`,
    "",
    `Its chapters are: ${book.chapters.map((c) => `*${c.title}*`).join(", ")}.`,
    "",
    `Ask about one of those, or ask me for a study plan (${book.readingMinutes} minutes) and I will turn the book into three steps.`,
  ].join("\n");
}
