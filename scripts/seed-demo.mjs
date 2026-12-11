#!/usr/bin/env node
/**
 * Synthetic demonstration data, in a database of its own.
 *
 *   DATABASE_URL="postgresql://…/dinort_demo" DIRECT_DATABASE_URL="…/dinort_demo" \
 *   node scripts/seed-demo.mjs
 *
 * Rules this script enforces, because a demonstration must never touch real records:
 *   • the database name must contain "demo" — otherwise it refuses to run at all
 *   • every record is obviously synthetic: tenant_a / tenant_b, test_student_001,
 *     "Demonstration Institute", @example.test addresses
 *   • it is idempotent: running it twice duplicates nothing
 *   • it prints the sign-in accounts it created and nothing else
 *
 * Writes go through one transaction per institution with the tenant context set, the way the
 * application does it, so the row-level security policies are exercised rather than bypassed.
 */
import crypto from "node:crypto";
import process from "node:process";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const url = process.env.DATABASE_URL || "";
if (!/\/[^/?]*demo[^/?]*(\?|$)/i.test(url)) {
  console.error(
    'refused: DATABASE_URL must point at a database whose name contains "demo".\n' +
      "Demonstration fixtures are never written into a production or development database."
  );
  process.exit(1);
}

const db = new PrismaClient();
const now = new Date();
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || `Demo-${crypto.randomBytes(6).toString("base64url")}`;

const ORG_A = { id: "tenant_a", name: "Demonstration Institute", slug: "demonstration-institute", type: "university" };

  // The submission page (like every other assessment screen) reads scores on a 0..1 scale and
  // rubric criteria as { key, label, score, evidence }. A human review is stored the same way, so
  // the audit panel shows real numbers instead of an empty rubric.
  const ASSESSMENT = {
    agent: "human",
    taskType: "REVIEW",
    model: "human-review",
    score: 0.82,
    confidence: 0.9,
    finalDecision: "PASS",
    status: "COMPLETED",
    rubricVersion: "r1",
    promptVersion: "n/a",
    output: {
      assessorId: "test_assessor_001",
      feedback:
        "Synthetic assessor feedback: the story is clear and consent is handled well. Framing could be tighter in the second minute.",
      criteria: [
        { key: "story", label: "Story structure", score: 0.86, evidence: ["Clear opening and a single through-line in the first 30 seconds."] },
        { key: "consent", label: "Consent and ethics", score: 0.9, evidence: ["Release form and on-camera consent both shown."] },
        { key: "execution", label: "Technical execution", score: 0.71, evidence: ["Audio is clean; two shots drift out of focus."] },
      ],
      strengths: ["Consent handled properly and on camera", "Interview audio is clean and audible"],
      improvements: ["Lock focus before the second interview", "Tighten the middle minute by 15 seconds"],
    },
  };
const ORG_B = { id: "tenant_b", name: "Second Demonstration Institute", slug: "second-demonstration-institute", type: "college" };

const USERS = [
  { id: "test_admin_001", email: "demo.admin@example.test", name: "Test Administrator", role: "ADMIN", org: ORG_A, memberRole: "OWNER" },
  { id: "test_assessor_001", email: "demo.assessor@example.test", name: "Test Assessor", role: "REVIEWER", org: ORG_A, memberRole: "MEMBER" },
  { id: "test_student_001", email: "demo.student@example.test", name: "Test Student", role: "USER", org: ORG_A, memberRole: "MEMBER" },
  { id: "test_employer_001", email: "demo.employer@example.test", name: "Test Employer", role: "EMPLOYER", org: null, memberRole: null },
  { id: "test_student_b_001", email: "demo.student.b@example.test", name: "Test Student B", role: "USER", org: ORG_B, memberRole: "MEMBER" },
];

const withTenant = (tenantId, fn) =>
  db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.tenant_id', ${tenantId}, true)`;
    return fn(tx);
  });

const bootstrap = (fn) =>
  db.$transaction(async (tx) => {
    // The flag the bootstrap policies read; it dies at COMMIT.
    await tx.$executeRaw`SELECT set_config('app.bootstrap', 'on', true)`;
    return fn(tx);
  });

const main = async () => {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  for (const org of [ORG_A, ORG_B]) {
    await bootstrap((tx) =>
      tx.organization.upsert({
        where: { id: org.id },
        update: { name: org.name, slug: org.slug, type: org.type },
        create: { ...org, description: "Synthetic demonstration institution. Not a real organisation." },
      })
    );
  }

  for (const u of USERS) {
    await db.user.upsert({
      where: { email: u.email },
      update: { name: u.name, role: u.role },
      create: { id: u.id, email: u.email, name: u.name, role: u.role, passwordHash, emailVerified: now },
    });
    if (u.org) {
      await bootstrap((tx) =>
        tx.organizationMember.upsert({
          where: { organizationId_userId: { organizationId: u.org.id, userId: u.id } },
          update: { role: u.memberRole },
          create: { organizationId: u.org.id, userId: u.id, role: u.memberRole },
        })
      );
    }
  }

  // Institution A: a course, a lesson, a mission brief, an opportunity.
  await withTenant(ORG_A.id, async (tx) => {
    await tx.course.upsert({
      where: { slug: "documentary-production" },
      update: {},
      create: {
        id: "demo_course_001",
        organizationId: ORG_A.id,
        creatorId: "test_assessor_001",
        slug: "documentary-production",
        title: "Documentary Production",
        description:
          "Synthetic demonstration course: research, shoot and edit a short documentary. Every record here is synthetic.",
        status: "PUBLISHED",
      },
    });

    await tx.module.upsert({
      where: { id: "demo_module_001" },
      update: {},
      create: { id: "demo_module_001", courseId: "demo_course_001", title: "Preparation and research", order: 1 },
    });

    await tx.lesson.upsert({
      where: { id: "demo_lesson_001" },
      update: {},
      create: {
        id: "demo_lesson_001",
        moduleId: "demo_module_001",
        title: "Framing a story from a real community",
        type: "TEXT",
        order: 1,
        durationSec: 720,
        readingMinutes: 12,
        summary: "Consent, framing and the questions to ask before filming.",
        bodyMarkdown:
          "## Before you film\n\nSynthetic lesson content used to demonstrate the learning path.\n\n" +
          "1. Agree what the story is about with the people in it.\n2. Record consent.\n3. Decide what you will not show.",
        objectives: ["Agree the story with participants", "Record consent", "Decide what not to show"],
      },
    });

    await tx.mission.upsert({
      where: { slug: "demo-community-story" },
      update: {},
      create: {
        id: "demo_mission_001",
        organizationId: ORG_A.id,
        creatorId: "test_assessor_001",
        slug: "demo-community-story",
        title: "Produce a two-minute community story",
        description:
          "Synthetic brief: research, film and edit a two-minute story about a local small business, then write 200 words on the decisions you made.",
        requirements: "Submit the film link and the written reflection.",
        type: "REAL_WORLD",
        status: "PUBLISHED",
      },
    });

    await tx.opportunity.upsert({
      where: { slug: "demo-junior-editor" },
      update: {},
      create: {
        id: "demo_opp_001",
        organizationId: ORG_A.id,
        slug: "demo-junior-editor",
        title: "Junior video editor (demonstration role)",
        description: "Synthetic opportunity used to show matching by recorded skills rather than job titles.",
        status: "OPEN",
        type: "JOB",
        workMode: "HYBRID",
        location: "Kigali",
      },
    });
  });

  // Institution B: one course, so separation can be demonstrated.
  await withTenant(ORG_B.id, async (tx) => {
    await tx.course.upsert({
      where: { slug: "demo-second-institute-course" },
      update: {},
      create: {
        id: "demo_course_b_001",
        organizationId: ORG_B.id,
        slug: "demo-second-institute-course",
        title: "Second Institute — demonstration course",
        description: "Synthetic record showing institutional separation.",
        status: "PUBLISHED",
      },
    });
  });

  // Learner work, a human review, and a credential that can be verified publicly.
  await withTenant(ORG_A.id, async (tx) => {
    await tx.evidence.upsert({
      where: { id: "demo_evidence_001" },
      update: {},
      create: {
        id: "demo_evidence_001",
        organizationId: ORG_A.id,
        userId: "test_student_001",
        type: "LINK",
        title: "Two-minute community story",
        description: "Synthetic submission: the finished film plus a reflection on consent and framing.",
        url: "https://example.test/demo/community-story",
        verified: true,
      },
    });

    await tx.submission.upsert({
      where: { id: "demo_submission_001" },
      update: {},
      create: {
        id: "demo_submission_001",
        organizationId: ORG_A.id,
        userId: "test_student_001",
        missionId: "demo_mission_001",
        type: "LINK",
        externalUrl: "https://example.test/demo/community-story",
        text: "Synthetic submission created for the demonstration: the film link and a short reflection.",
        status: "APPROVED",
      },
    });

    await tx.assessment.upsert({
      where: { id: "demo_assessment_001" },
      update: ASSESSMENT,
      create: { id: "demo_assessment_001", organizationId: ORG_A.id, submissionId: "demo_submission_001", ...ASSESSMENT },
    });

    await tx.credential.upsert({
      where: { publicId: "DEMO-CRED-0001" },
      update: {},
      create: {
        id: "demo_credential_001",
        organizationId: ORG_A.id,
        userId: "test_student_001",
        publicId: "DEMO-CRED-0001",
        title: "Documentary Production — practical competence (demonstration)",
        issuer: "Demonstration Institute",
        status: "ACTIVE",
        issueDate: now,
        evidenceId: "demo_evidence_001",
        assessmentId: "demo_assessment_001",
      },
    });
  });

  // 5. Skills, an enrolment, an experience entry and a placement, so the learner screens have
  //    something real to show. All synthetic.
  await withTenant(ORG_A.id, async (tx) => {
    const skills = [
      { id: "demo_skill_001", name: "Video Editing", slug: "video-editing", category: "Production" },
      { id: "demo_skill_002", name: "Story Structure", slug: "story-structure", category: "Production" },
      { id: "demo_skill_003", name: "Interview Technique", slug: "interview-technique", category: "Production" },
      { id: "demo_skill_004", name: "Colour Grading", slug: "colour-grading", category: "Post-production" },
    ];
    for (const sk of skills) {
      await tx.skill.upsert({ where: { slug: sk.slug }, update: {}, create: sk });
      await tx.userSkill.upsert({
        where: { id: `demo_us_${sk.id}` },
        update: {},
        create: {
          id: `demo_us_${sk.id}`,
          organizationId: ORG_A.id,
          userId: "test_student_001",
          skillId: sk.id,
          level: sk.slug === "video-editing" ? "ADVANCED" : "INTERMEDIATE",
          status: sk.slug === "video-editing" ? "VERIFIED" : "DEMONSTRATED",
          verifiedAt: sk.slug === "video-editing" ? now : null,
          verifiedBy: sk.slug === "video-editing" ? "test_assessor_001" : null,
        },
      });
    }

    await tx.enrollment.upsert({
      where: { id: "demo_enrollment_001" },
      update: { progressPct: 40 },
      create: {
        id: "demo_enrollment_001",
        organizationId: ORG_A.id,
        userId: "test_student_001",
        courseId: "demo_course_001",
        progressPct: 40,
      },
    });

    await tx.experience.upsert({
      where: { id: "demo_experience_001" },
      update: {},
      create: {
        id: "demo_experience_001",
        organizationId: ORG_A.id,
        userId: "test_student_001",
        type: "PLACEMENT",
        title: "Assistant editor, community media desk (demonstration)",
        organization: "Demonstration Institute",
        startDate: new Date(now.getTime() - 90 * 864e5),
        endDate: new Date(now.getTime() - 20 * 864e5),
        verified: true,
        verifiedBy: "test_assessor_001",
        description: "Synthetic placement record used to show workplace evidence.",
      },
    });

    await tx.placement.upsert({
      where: { id: "demo_placement_001" },
      update: {},
      create: {
        id: "demo_placement_001",
        organizationId: ORG_A.id,
        userId: "test_student_001",
        kind: "EXAM",
        subject: "Documentary editing — practical assessment",
        level: "intermediate",
        score: 0.82,
        passed: true,
        status: "PENDING_REVIEW",
        intent: "Synthetic placement awaiting a reviewer decision, used to show the review queue.",
      },
    });
  });


  const [orgs, users, courses, missions, opportunities, evidence, submissions, credentials] = await Promise.all([
    db.organization.count(),
    db.user.count(),
    withTenant(ORG_A.id, (tx) => tx.course.count()),
    withTenant(ORG_A.id, (tx) => tx.mission.count()),
    withTenant(ORG_A.id, (tx) => tx.opportunity.count()),
    withTenant(ORG_A.id, (tx) => tx.evidence.count()),
    withTenant(ORG_A.id, (tx) => tx.submission.count()),
    withTenant(ORG_A.id, (tx) => tx.credential.count()),
  ]);

  console.log("synthetic demonstration data written to", url.replace(/:[^:@]*@/, ":***@"));
  console.log(
    `counts (institution A): ${courses} courses · ${missions} missions · ${opportunities} opportunities · ` +
      `${evidence} evidence · ${submissions} submissions · ${credentials} credentials`
  );
  console.log(`globally: ${orgs} institutions · ${users} users\n`);
  console.log("sign in with:");
  for (const u of USERS) console.log(`  ${u.role.padEnd(9)} ${u.email.padEnd(32)} ${DEMO_PASSWORD}`);
  console.log("\nPublic verification page: /verify/DEMO-CRED-0001");
  console.log("Every record is synthetic. This database must never be promoted to production.");
};

main()
  .catch((e) => {
    console.error("seed failed:", String(e.message).split("\n")[0]);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
