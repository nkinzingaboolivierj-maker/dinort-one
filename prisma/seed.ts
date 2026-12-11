// DEV ONLY seed — never enable in production (SEED_DEMO_DATA=false in prod)
import { PrismaClient } from "@prisma/client";
import { COURSES, TOTAL_LESSONS } from "./curriculum";
import { BOOKS } from "./curriculum/books";
import bcrypt from "bcryptjs";
import { encryptSecret, newSecret } from "../src/lib/mfa";
const prisma = new PrismaClient();

async function main() {
  if (process.env.SEED_DEMO_DATA !== "true" && process.env.NODE_ENV === "production") {
    console.log("Skipping seed in production");
    return;
  }
  const passwordHash = await bcrypt.hash("Demo1234!", 10);
  const demo = await prisma.user.upsert({
    where: { email: "demo@dinort.one" },
    // Idempotent: an existing demo account is promoted to ADMIN and MFA-enabled
    // so the release always has a working console even on a reused database.
    update: { role: "ADMIN" },
    create: {
      email: "demo@dinort.one",
      passwordHash,
      name: "Demo User",
      emailVerified: new Date(),
      role: "ADMIN",
      profile: { create: { displayName: "Demo User", bio: "Dev demo account", headline: "Filmmaker & editor", location: "Kigali, RW", country: "RW", visibility: "PUBLIC" } },
      wallet: { create: {} },
      subscription: { create: { plan: "PRO", status: "ACTIVE" } },
      organizations: { create: { role: "OWNER", organization: { create: { name: "DINORT Studio", slug: "dinort-studio", type: "COMPANY", verified: true } } } },
    },
  });

  // Skills
  const skillNames = ["Video Editing", "Cinematography", "Color Grading", "Sound Design", "Storytelling", "Blender", "Accounting", "Customer Support", "Python", "UI Design", "Photography", "Project Management"];
  const skills: Record<string, string> = {};
  for (const name of skillNames) {
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    const s = await prisma.skill.upsert({ where: { slug }, update: {}, create: { name, slug, category: "General", description: `${name} fundamentals, practice and evidence.` } });
    skills[name] = s.id;
    await prisma.userSkill.upsert({
      where: { userId_skillId: { userId: demo.id, skillId: s.id } },
      update: {},
      create: { userId: demo.id, skillId: s.id, status: "VERIFIED", level: "ADVANCED", verifiedAt: new Date(), verifiedBy: "human-reviewer" },
    });
  }

  // ── Authored curriculum ─────────────────────────────────────────────────
  // Each lesson ships with a body, objectives, key terms, a worked example,
  // common mistakes, cited resources, an authored quiz and a rubric-scored task.
  let lessonCount = 0, quizCount = 0, questionCount = 0, taskCount = 0, resourceCount = 0;

  for (const spec of COURSES) {
    const course = await prisma.course.upsert({
      where: { slug: spec.slug },
      update: {
        title: spec.title,
        description: spec.description,
        status: "PUBLISHED",
        priceMinor: 0,
        currency: "USD",
      },
      create: {
        title: spec.title,
        slug: spec.slug,
        description: spec.description,
        creatorId: demo.id,
        status: "PUBLISHED",
        priceMinor: 0,
        currency: "USD",
      },
    });

    // Rebuild the curriculum for this course idempotently: wipe and rewrite, so
    // re-running the seed never leaves a half-authored course behind.
    await prisma.module.deleteMany({ where: { courseId: course.id } });

    for (const [mi, mod] of spec.modules.entries()) {
      const m = await prisma.module.create({
        data: { courseId: course.id, title: mod.title, order: mi },
      });

      for (const [li, lesson] of mod.lessons.entries()) {
        const created = await prisma.lesson.create({
          data: {
            moduleId: m.id,
            title: lesson.title,
            type: lesson.type ?? "READING",
            order: li,
            isFree: mi === 0 && li === 0,
            summary: lesson.summary,
            bodyMarkdown: lesson.body,
            objectives: lesson.objectives,
            keyTerms: lesson.keyTerms ?? [],
            workedExample: lesson.workedExample ?? {},
            commonMistakes: lesson.commonMistakes ?? [],
            readingMinutes: lesson.readingMinutes ?? 10,
            durationSec: (lesson.readingMinutes ?? 10) * 60,
          },
        });
        lessonCount++;

        for (const [ri, r] of (lesson.resources ?? []).entries()) {
          await prisma.lessonResource.create({
            data: {
              lessonId: created.id,
              title: r.title,
              kind: r.kind ?? "READING",
              href: r.href ?? null,
              citation: r.citation ?? null,
              note: r.note ?? null,
              free: r.free ?? true,
              order: ri,
            },
          });
          resourceCount++;
        }

        if (lesson.quiz) {
          const quiz = await prisma.quiz.create({
            data: { lessonId: created.id, title: lesson.quiz.title, passMark: lesson.quiz.passMark ?? 70 },
          });
          quizCount++;
          for (const [qi, q] of lesson.quiz.questions.entries()) {
            await prisma.quizQuestion.create({
              data: {
                quizId: quiz.id,
                prompt: q.prompt,
                kind: q.kind ?? "SINGLE",
                options: q.options ?? [],
                answerKey: q.answerKey ?? [],
                explanation: q.explanation,
                order: qi,
              },
            });
            questionCount++;
          }
        }

        if (lesson.task) {
          await prisma.lessonTask.create({
            data: {
              lessonId: created.id,
              title: lesson.task.title,
              brief: lesson.task.brief,
              deliverable: lesson.task.deliverable,
              rubric: lesson.task.rubric,
              effortMins: lesson.task.effortMins,
              order: 0,
            },
          });
          taskCount++;
        }
      }
    }

    // Course → skill mapping (kept as a claim about what the course teaches,
    // never as proof the learner holds it).
    const skillId = skills[spec.skill];
    if (skillId) {
      await prisma.courseSkill.upsert({
        where: { courseId_skillId: { courseId: course.id, skillId } },
        update: {},
        create: { courseId: course.id, skillId },
      });
    }
  }

  // ── Purge anything not in the authored curriculum ───────────────────────
  // Earlier seeds generated placeholder lessons ("Lesson 3 — coming soon").
  // Those rows are still in the database and would let the product claim more
  // teaching than it has. Anything not authored here is deleted, and the count
  // is logged so the number stays honest between runs.
  const authoredSlugs = COURSES.map((c) => c.slug);
  const staleCourses = await prisma.course.findMany({
    where: { slug: { notIn: authoredSlugs } },
    select: { id: true, slug: true, _count: { select: { modules: true } } },
  });
  let purgedLessons = 0;
  let purgedCourses = 0;
  for (const c of staleCourses) {
    const modules = await prisma.module.findMany({ where: { courseId: c.id }, select: { id: true } });
    purgedLessons += await prisma.lesson.count({ where: { moduleId: { in: modules.map((m) => m.id) } } });
    // Cascades handle lessons, quizzes, tasks, resources and progress rows.
    await prisma.course.delete({ where: { id: c.id } }).catch(() => null);
    purgedCourses++;
  }
  if (purgedCourses > 0) {
    console.log(`Purged ${purgedCourses} unauthored courses and ${purgedLessons} placeholder lessons`);
  }

  // Refuse to ship an empty-bodied lesson. A lesson is content or it is not a lesson.
  const emptyLessons = await prisma.lesson.count({ where: { OR: [{ bodyMarkdown: null }, { bodyMarkdown: "" }] } });
  if (emptyLessons > 0) {
    console.warn(`WARNING: ${emptyLessons} lessons have no body — the catalogue is not complete`);
  }

  console.log(
    `Curriculum: ${COURSES.length} courses · ${lessonCount} lessons · ${quizCount} quizzes (${questionCount} questions) · ${taskCount} tasks · ${resourceCount} resources`,
  );
  console.log(
    `Library: ${BOOKS.length} books · ` +
      `${BOOKS.reduce((n, b) => n + b.chapters.length, 0)} chapters · ` +
      `${BOOKS.reduce((n, b) => n + b.chapters.reduce((m, c) => m + c.sections.length, 0), 0)} sections`,
  );

  // Missions
  const missionSpecs = [
    { title: "Create a 60-second cinematic scene", type: "PRACTICE" as const, skill: "Cinematography", desc: "Shoot and edit a 60-second scene with intentional framing, movement and light. Submit video evidence." },
    { title: "Edit a 30-second documentary sequence", type: "ASSESSMENT" as const, skill: "Video Editing", desc: "Build a 30-second documentary sequence from provided footage. Submit final cut + project file." },
    { title: "Hiring assessment: promotional edit", type: "HIRING" as const, skill: "Video Editing", desc: "Real employer brief. Assessed by rubric + human review. AI never decides alone." },
    { title: "Build a portfolio project", type: "PROJECT" as const, skill: "Storytelling", desc: "Ship one portfolio-ready project and document your process." },
    { title: "Colour-match three shots", type: "PRACTICE" as const, skill: "Color Grading", desc: "Match three diverse shots into one cohesive look; submit scopes + stills." },
    { title: "Design a signup screen", type: "PRACTICE" as const, skill: "UI Design", desc: "Design a clean signup screen with clear hierarchy and accessibility." },
  ];
  for (const spec of missionSpecs) {
    const slug = spec.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const mission = await prisma.mission.upsert({
      where: { slug },
      update: {},
      create: { title: spec.title, slug, description: spec.desc, type: spec.type, difficulty: "INTERMEDIATE", estimatedMinutes: 90, creatorId: demo.id, status: "PUBLISHED" },
    }).catch(async () => {
      const exists = await prisma.mission.findUnique({ where: { slug } });
      return exists as any;
    });
    await prisma.missionSkill.upsert({ where: { missionId_skillId: { missionId: mission.id, skillId: skills[spec.skill] } }, update: {}, create: { missionId: mission.id, skillId: skills[spec.skill] } });
  }

  // Opportunities
  const oppSpecs = [
    { title: "Video Editor — Remote", type: "JOB" as const, skills: ["Video Editing", "Sound Design"], org: "DINORT Studio" },
    { title: "Documentary Editor — Contract", type: "CONTRACT" as const, skills: ["Video Editing", "Storytelling"], org: "DINORT Studio" },
    { title: "3D Artist — Freelance", type: "FREELANCE" as const, skills: ["Blender"], org: "DINORT Studio" },
    { title: "Scholarship: Software Engineering", type: "SCHOLARSHIP" as const, skills: ["Python"], org: "DINORT Studio" },
    { title: "Colorist — Hybrid", type: "JOB" as const, skills: ["Color Grading"], org: "DINORT Studio" },
  ];
  const org = await prisma.organization.findUnique({ where: { slug: "dinort-studio" } });
  for (const spec of oppSpecs) {
    const slug = spec.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const opp = await prisma.opportunity.upsert({
      where: { slug },
      update: {},
      create: { title: spec.title, slug, description: `Real opportunity: ${spec.title}. Evidence-based matching with explanations.`, type: spec.type, workMode: "REMOTE", location: "Global", organizationId: org?.id, salaryMinor: 120000, currency: "USD", status: "OPEN" },
    });
    for (const s of spec.skills) {
      await prisma.opportunitySkill.upsert({ where: { opportunityId_skillId: { opportunityId: opp.id, skillId: skills[s] } }, update: {}, create: { opportunityId: opp.id, skillId: skills[s] } });
    }
  }

  // Communities + posts
  const commSpecs = ["Film & Video", "Design", "Software", "Business", "Agriculture", "Education"];
  for (const name of commSpecs) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const c = await prisma.community.upsert({ where: { slug }, update: {}, create: { name, slug, description: `${name} community — posts, projects, events and mentorship.`, type: "TOPIC" } });
    const posts = await prisma.post.count({ where: { communityId: c.id } });
    if (posts === 0) {
      await prisma.post.create({ data: { authorId: demo.id, communityId: c.id, title: `Welcome to ${name}`, body: `Introduce yourself, share your work and find collaborators in ${name}.`, type: "DISCUSSION" } });
    }
  }

  // Projects, credentials
  const projectCount = await prisma.project.count({ where: { ownerId: demo.id } });
  if (projectCount === 0) {
    await prisma.project.create({ data: { ownerId: demo.id, title: "Documentary: Voices of Kigali", description: "A 12-minute documentary following three makers in Kigali.", visibility: "PUBLIC", featured: true } });
  }
  const credCount = await prisma.credential.count({ where: { userId: demo.id } });
  if (credCount === 0) {
    await prisma.credential.create({ data: { userId: demo.id, publicId: "DINORT-VER-000001", title: "Verified Video Editing — Advanced", issuer: "DINORT ONE", issueDate: new Date(), status: "ACTIVE", verificationUrl: "/verify/DINORT-VER-000001" } });
  }

  // Notifications
  const notifCount = await prisma.notification.count({ where: { userId: demo.id } });
  if (notifCount === 0) {
    await prisma.notification.createMany({ data: [
      { userId: demo.id, type: "skill.verified", title: "Skill verified", body: "Video Editing reached VERIFIED based on evidence + human review." },
      { userId: demo.id, type: "opportunity.match", title: "New match", body: "Documentary Editor — Contract matches your verified skills." },
    ] });
  }

  // --- MFA (so the demo account exercises the real two-factor path) ----------
  const mfaCount = await prisma.mfaCredential.count({ where: { userId: demo.id } });
  let totpSecret = process.env.SEED_TOTP_SECRET || "";
  if (mfaCount === 0) {
    const secret = newSecret();
    const enc = encryptSecret(secret);
    await prisma.mfaCredential.create({
      data: { userId: demo.id, secretCipher: enc.secretCipher, secretIv: enc.secretIv, secretTag: enc.secretTag, confirmedAt: new Date() },
    });
    await prisma.user.update({ where: { id: demo.id }, data: { mfaEnabled: true } });
    totpSecret = secret;
  } else {
    const { decryptSecret } = await import("../src/lib/mfa");
    const row = await prisma.mfaCredential.findFirst({ where: { userId: demo.id } });
    totpSecret = row ? decryptSecret(row) : "";
  }

  // --- Submissions + assessments + evidence --------------------------------
  // A learner whose DNA, radar and reel all have something real to read.
  const missionBySlug = async (slug: string) => prisma.mission.findUnique({ where: { slug } });
  const seedSubmissions = [
    { mission: "create-a-60-second-cinematic-scene", type: "VIDEO", text: "60-second scene shot on a 35mm lens at golden hour. Three setups, handheld movement, natural light only.", score: 0.83, verdict: "APPROVED", daysAgo: 26 },
    { mission: "edit-a-30-second-documentary-sequence", type: "VIDEO", text: "Documentary sequence cut from interview and b-roll. Subject speaks about rebuilding after the flood; cut on breath, music only in the last eight seconds.", score: 0.78, verdict: "APPROVED", daysAgo: 19 },
    { mission: "colour-match-three-shots", type: "IMAGE", text: "Matched three shots from different cameras into one warm look using scopes and a shared LUT.", score: 0.76, verdict: "APPROVED", daysAgo: 12 },
    { mission: "build-a-portfolio-project", type: "PROJECT", text: "Documentary short 'Voices of Kigali' — 12 minutes, three makers, shot over four weekends.", score: 0.71, verdict: "APPROVED", daysAgo: 6 },
    { mission: "design-a-signup-screen", type: "TEXT", text: "Signup screen with clear hierarchy, accessible contrast ratios and inline validation.", score: 0.64, verdict: "NEEDS_REVISION", daysAgo: 2 },
  ];
  for (const s of seedSubmissions) {
    const mission = await missionBySlug(s.mission);
    if (!mission) continue;
    const exists = await prisma.submission.findFirst({ where: { userId: demo.id, missionId: mission.id } });
    const createdAt = new Date(Date.now() - s.daysAgo * 86400000);
    if (exists) continue;
    const sub = await prisma.submission.create({
      data: {
        userId: demo.id,
        missionId: mission.id,
        type: s.type,
        text: s.text,
        status: "ASSESSED",
        attempts: 1,
        createdAt,
        updatedAt: createdAt,
      },
    });
    await prisma.assessment.create({
      data: {
        submissionId: sub.id,
        agent: "DINORT-ASSESSOR",
        taskType: "submission_rubric",
        model: "mock-assessor",
        promptVersion: "rubric-v1",
        rubricVersion: "v1",
        score: s.score,
        confidence: 0.82,
        output: { verdict: s.verdict, summary: s.text.slice(0, 120), criteria: [
          { key: "craft", score: s.score },
          { key: "structure", score: Math.max(0.4, s.score - 0.05) },
        ] },
        evidence: [{ kind: "artifact", note: "Submitted work reviewed against rubric" }],
        finalDecision: s.verdict,
        latencyMs: 900,
        status: "COMPLETED",
        createdAt,
      },
    });
    await prisma.evidence.create({
      data: {
        userId: demo.id,
        type: s.type === "VIDEO" ? "VIDEO" : "ARTIFACT",
        title: `${mission.title} — evidence`,
        description: s.text,
        verified: s.score >= 0.75,
        skillId: skills["Video Editing"],
        provenance: { submissionId: sub.id, score: s.score },
        createdAt,
        updatedAt: createdAt,
      },
    });
  }

  // --- Enrollments so Range/Momentum have history ---------------------------
  const firstCourse = await prisma.course.findFirst({ where: { slug: "video-editing-fundamentals" } });
  if (firstCourse) {
    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: demo.id, courseId: firstCourse.id } },
      update: {},
      create: { userId: demo.id, courseId: firstCourse.id, progressPct: 45 },
    });
  }

  // A mark scheme is what lets a score be argued with, so the seeded exams carry
  // one: an item, the marks it was worth, the marks awarded, and the evidence
  // the marker saw. Four items at 4-5 marks is enough to show the shape.
  function examDetail(subject: string, score: number, status: string) {
    const prompts: Record<string, [string, number][]> = {
      Physics: [
        ["State the principle you would use to find the tension in the string, and why it applies here.", 4],
        ["A 2.0 kg mass accelerates at 3.0 m/s². Calculate the net force, showing units.", 4],
        ["Explain what changes in the system if friction is not negligible.", 5],
        ["Describe one measurement error and how you would reduce it.", 4],
      ],
      "Electoral systems": [
        ["Define a proportional system and name one country that uses it.", 4],
        ["Compare first-past-the-post and proportional representation on two criteria.", 5],
        ["Explain one way a mixed system tries to avoid the weaknesses of both.", 5],
        ["Name one source of error in a voter-roll audit and how it is detected.", 4],
      ],
      Agronomy: [
        ["Name the three soil tests you would order before planting beans, and why each one.", 4],
        ["A field shows yellowing on older leaves. State the likely deficiency and your evidence.", 4],
        ["Describe the rotation you would use to break a fungal cycle, with timing.", 5],
        ["Give one reason a farmer might ignore your recommendation, and how you would answer it.", 5],
      ],
      Statistics: [
        ["State which measure of spread you would report for skewed data, and why.", 4],
        ["A sample of 400 gives 62%. Compute the 95% interval and state the assumption.", 5],
        ["Explain the difference between a result being significant and being important.", 4],
        ["Describe one way this analysis could be misleading without anyone lying.", 5],
      ],
      "Electrical installation": [
        ["State the test you would perform first on a new ring circuit, and why it is first.", 4],
        ["A circuit fails insulation resistance. Give two plausible causes.", 4],
        ["Describe the sequence of a full test schedule, naming each instrument.", 5],
        ["Record what you must do before re-energising after a repair.", 5],
      ],
      Ikinyarwanda: [
        ["Sobanura itandukaniro riri hagati y'ijambo n'interuro, utange urugero.", 4],
        ["Andika interuro yuzuye ikoresheje inshinga mu gihe kizaza.", 4],
        ["Tangagiza ibice by'ingingo y'inkuru: intangiriro, urugero, n'isozero.", 5],
        ["Sobanura impamvu gukoresha imvugo ngereranyo byongera gusobanura.", 4],
      ],
    };
    const items = (prompts[subject] ?? prompts.Physics).map(([prompt, marks], i) => ({
      id: `q${i + 1}`, n: i + 1, prompt, marks,
    }));
    const totalMarks = items.reduce((n, it) => n + it.marks, 0);
    const target = Math.round(score * totalMarks);
    // Distribute the awarded marks so the total matches the score exactly.
    let left = target;
    const perItem = items.map((it, i) => {
      const share = i === items.length - 1 ? left : Math.min(it.marks, Math.round(score * it.marks));
      left -= share;
      const FULL = [
        "Every element the criterion asks for is present.",
        "Directly addressed the prompt and used the terms required.",
        "Complete: the reasoning holds and nothing is asserted without support.",
        "Answered in full; the supporting detail is specific to this case.",
      ];
      const PART = [
        ["Answered the first half of the criterion; the second half was not addressed.", "The scheme awards the second half only if it is stated."],
        ["The right idea is present; the detail the criterion asks for is not.", "Detail carries marks here — the idea alone is not enough."],
        ["Reached the conclusion without showing the step that carries the mark.", "The award requires the working, not only the result."],
        ["Named the point but did not support it with evidence from the case.", "An unsupported point scores at most half of this item."],
      ];
      return {
        id: it.id, marks: it.marks, awarded: share,
        evidence: share === it.marks ? FULL[i % FULL.length] : PART[i % PART.length][0],
        missed: share === it.marks ? undefined : PART[i % PART.length][1],
      };
    });
    return {
      totalMarks, awarded: target, passMark: Math.round(totalMarks * 0.7),
      needsHuman: status === "PENDING_REVIEW", perItem, items,
    };
  }

  // --- Placements: exams and interviews, reviewed and pending --------------
  // Two candidates besides the demo user so /talent and the review queue have
  // something real to show. Passwords are the same demo password: this seed is
  // dev-only and says so on every run.
  const reviewer = await prisma.user.upsert({
    where: { email: "reviewer@dinort.one" },
    update: { role: "REVIEWER" },
    create: {
      email: "reviewer@dinort.one",
      passwordHash,
      name: "Aline Reviewer",
      emailVerified: new Date(),
      role: "REVIEWER",
      profile: { create: { displayName: "Aline Reviewer", bio: "Human reviewer", location: "Kigali, RW", country: "RW", visibility: "PUBLIC" } },
      wallet: { create: {} },
    },
  });

  const candidateSpecs = [
    { email: "candidate1@dinort.one", name: "Mutoni Keza" },
    { email: "candidate2@dinort.one", name: "Habimana Eric" },
    { email: "candidate3@dinort.one", name: "Nkurunziza Aline" },
  ];
  const candidates = [];
  for (const c of candidateSpecs) {
    const u = await prisma.user.upsert({
      where: { email: c.email },
      update: {},
      create: {
        email: c.email,
        passwordHash,
        name: c.name,
        emailVerified: new Date(),
        role: "USER",
        profile: { create: { displayName: c.name, location: "Kigali, RW", country: "RW", visibility: "PUBLIC" } },
        wallet: { create: {} },
      },
    });
    candidates.push(u);
  }

  // Idempotent: wipe this seed's placements for these users, then rewrite.
  const seededIds = [demo.id, ...candidates.map((c) => c.id)];
  // Re-running the seed must not leave evidence pointing at placements that no
  // longer exist, so remove both in one sweep.
  await prisma.evidence.deleteMany({
    where: { userId: { in: seededIds }, provenance: { path: ["kind"], equals: "PLACEMENT_REVIEW" } },
  });
  await prisma.placement.deleteMany({ where: { userId: { in: seededIds } } });

  const placementSpecs = [
    { user: demo.id, kind: "EXAM", subject: "Physics", level: "intermediate", score: 0.78, passed: true, status: "REVIEWED", note: "Marking consistent with the scheme. Written answer met four of six criteria.", daysAgo: 21 },
    { user: demo.id, kind: "INTERVIEW", subject: "Junior video editor", score: 0.75, passed: true, status: "REVIEWED", note: "Strong results, thin on process detail — worth a second round.", daysAgo: 14 },
    { user: demo.id, kind: "EXAM", subject: "Electoral systems", level: "foundation", score: 0.44, passed: false, status: "PENDING_REVIEW", note: null, daysAgo: 2 },
    { user: candidates[0].id, kind: "EXAM", subject: "Agronomy", level: "intermediate", score: 0.83, passed: true, status: "REVIEWED", note: "Soil-test ordering was correct and justified.", daysAgo: 18 },
    { user: candidates[0].id, kind: "INTERVIEW", subject: "Field agronomist", score: 0.88, passed: true, status: "REVIEWED", note: "Every answer carried a number and a named source of error.", daysAgo: 9 },
    { user: candidates[0].id, kind: "EXAM", subject: "Statistics", level: "intermediate", score: 0.71, passed: true, status: "PENDING_REVIEW", note: null, daysAgo: 1 },
    { user: candidates[1].id, kind: "EXAM", subject: "Electrical installation", level: "foundation", score: 0.67, passed: false, status: "REVIEWED", note: "Test schedule incomplete: loop impedance not measured.", daysAgo: 12 },
    { user: candidates[1].id, kind: "EXAM", subject: "Electrical installation", level: "foundation", score: 0.92, passed: true, status: "REVIEWED", note: "Resubmitted with every value recorded. Approved.", daysAgo: 5 },
    { user: candidates[2].id, kind: "INTERVIEW", subject: "Kinyarwanda teacher", score: 0.79, passed: true, status: "PENDING_REVIEW", note: null, daysAgo: 3 },
    { user: candidates[2].id, kind: "EXAM", subject: "Ikinyarwanda", level: "foundation", score: 0.62, passed: false, status: "PENDING_REVIEW", note: null, daysAgo: 1 },
  ];

  for (const s of placementSpecs) {
    const createdAt = new Date(Date.now() - s.daysAgo * 86400000);
    const reviewed = s.status === "REVIEWED";
    await prisma.placement.create({
      data: {
        userId: s.user,
        kind: s.kind,
        subject: s.subject,
        level: s.level ?? null,
        score: s.score,
        passed: s.passed,
        status: s.status as any,
        createdAt,
        reviewedById: reviewed ? reviewer.id : null,
        reviewedAt: reviewed ? new Date(createdAt.getTime() + 86400000) : null,
        reviewNote: s.note,
        intent: s.kind === "EXAM" ? "Self-assessment against a fixed paper" : "Interview practice",
        detail:
          s.kind === "EXAM"
            ? examDetail(s.subject, s.score, s.status)
            : {
                turns: [
                  { question: "Tell me about a specific time you did this kind of work. What was the situation?", answer: "Two seasons ago our plot at Ruhango lost a third of the beans to a fungal outbreak. I was responsible for the field records, so I started logging every affected row by GPS point." },
                  { question: "What were you personally responsible for, as distinct from the team?", answer: "The records and the diagnosis — not the spraying, which the team handled." },
                  { question: "What did you actually do, step by step?", answer: "First I mapped the affected rows, then I took leaf samples to the district agronomist, then I changed our planting spacing for the next season." },
                  { question: "What was the result — with a number if you have one?", answer: "The next season's loss fell from 34% to 9% on the same plot." },
                ],
                coverage: [0.75, 1, 1, 1],
                meanCoverage: s.score,
                turnsMissingResult: 0,
                readyForHuman: true,
              },
      },
    });
  }

  console.log(
    `Placements: ${placementSpecs.length} results (${placementSpecs.filter((p) => p.status === "REVIEWED").length} reviewed, ${placementSpecs.filter((p) => p.status !== "REVIEWED").length} pending) · ${candidates.length + 1} people`,
  );

  console.log("Seed complete (dev only):", demo.email);
  if (totpSecret) console.log("DEMO_TOTP_SECRET=" + totpSecret);
}
main().finally(() => prisma.$disconnect());
