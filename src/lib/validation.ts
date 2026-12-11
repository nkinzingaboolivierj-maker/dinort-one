import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128).regex(/^(?=.*[A-Za-z])(?=.*\d)/, "Password must contain letters and numbers"),
});
export const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });

export const updateProfileSchema = z.object({
  displayName: z.string().min(2).max(100).optional(),
  bio: z.string().max(2000).optional(),
  location: z.string().max(120).optional(),
  country: z.string().max(120).optional(),
  languages: z.array(z.string()).max(20).optional(),
  interests: z.array(z.string()).max(30).optional(),
  availability: z.string().max(200).optional(),
  visibility: z.enum(["PRIVATE", "EMPLOYERS_ONLY", "PUBLIC", "SHARED"]).optional(),
  headline: z.string().max(200).optional(),
  portfolioUrl: z.string().url().optional().or(z.literal("")),
  accessibilityPrefs: z.record(z.any()).optional(),
  learningPrefs: z.record(z.any()).optional(),
  professionalPrefs: z.record(z.any()).optional(),
});

export const mentorshipRequestSchema = z.object({
  mentorId: z.string().cuid(),
  topic: z.string().max(500).optional(),
  scheduledAt: z.string().datetime().optional(),
});
export const mentorshipUpdateSchema = z.object({
  status: z.enum(["ACCEPTED", "DECLINED", "COMPLETED", "CANCELLED"]),
  notes: z.string().max(5000).optional(),
});

export const communityPostSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  body: z.string().min(1).max(10000),
  communityId: z.string().cuid().optional(),
  type: z.enum(["DISCUSSION", "PROJECT", "EVENT", "OPPORTUNITY", "MENTORSHIP"]).default("DISCUSSION"),
});
export const communityCreateSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().max(2000).optional(),
  type: z.string().max(50).default("SKILL"),
});

export const courseCreateSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(10000).optional(),
  priceMinor: z.number().int().min(0).default(0),
  currency: z.string().length(3).default("USD"),
  skillIds: z.array(z.string().cuid()).max(20).default([]),
});
export const courseUpdateSchema = courseCreateSchema.partial().extend({ status: z.enum(["DRAFT", "IN_REVIEW", "PUBLISHED", "ARCHIVED"]).optional() });

export const missionCreateSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(10000).optional(),
  type: z.enum(["PRACTICE", "PROJECT", "ASSESSMENT", "REAL_WORLD", "HIRING"]).default("PRACTICE"),
  difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]).default("INTERMEDIATE"),
  estimatedMinutes: z.number().int().min(5).max(100000).optional(),
  requirements: z.string().max(10000).optional(),
  rubric: z.record(z.any()).optional(),
  skillIds: z.array(z.string().cuid()).max(20).default([]),
});

export const submissionCreateSchema = z.object({
  missionId: z.string().cuid().optional(),
  type: z.enum(["TEXT", "IMAGE", "VIDEO", "AUDIO", "PDF", "DOCUMENT", "ZIP", "CODE", "URL"]),
  text: z.string().max(50000).optional(),
  fileUrl: z.string().optional(),
  storageKey: z.string().max(500).optional(),
  fileName: z.string().max(255).optional(),
  fileSize: z.number().int().max(500 * 1024 * 1024).optional(),
  mimeType: z.string().max(100).optional(),
  externalUrl: z.string().url().optional(),
  repoUrl: z.string().url().optional(),
  aiDisclosure: z.enum(["NONE", "MINOR", "SIGNIFICANT", "MOSTLY_AI"]).default("NONE"),
});

export const opportunityCreateSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(20000).optional(),
  type: z.enum(["JOB", "FREELANCE", "PROJECT", "CONTRACT", "INTERNSHIP", "APPRENTICESHIP", "VOLUNTEER", "MENTORSHIP", "SCHOLARSHIP", "GRANT", "COMPETITION", "INCUBATOR", "ACCELERATOR", "INVESTOR", "PARTNERSHIP"]).default("JOB"),
  workMode: z.enum(["REMOTE", "HYBRID", "ONSITE", "FLEXIBLE"]).default("REMOTE"),
  location: z.string().max(200).optional(),
  salaryMinor: z.number().int().min(0).optional(),
  currency: z.string().length(3).default("USD"),
  deadline: z.string().datetime().optional(),
  skillIds: z.array(z.string().cuid()).max(30).default([]),
  organizationId: z.string().cuid().optional(),
});

export const applicationCreateSchema = z.object({
  opportunityId: z.string().cuid(),
  coverLetter: z.string().max(10000).optional(),
});

export const reportCreateSchema = z.object({
  targetType: z.enum(["USER", "OPPORTUNITY", "COURSE", "POST", "PROJECT", "ORGANIZATION", "CREDENTIAL", "PAYMENT"]),
  targetId: z.string().optional(),
  reportedId: z.string().cuid().optional(),
  reason: z.string().min(3).max(200),
  details: z.string().max(10000).optional(),
});

export const disputeCreateSchema = z.object({
  type: z.enum(["CREDENTIAL", "ASSESSMENT", "PAYMENT", "PROJECT", "CONTRACT", "EMPLOYMENT", "COURSE", "REFUND"]),
  targetType: z.string().max(50),
  targetId: z.string().optional(),
  evidence: z.array(z.any()).max(20).default([]),
});

export const notificationPrefsSchema = z.object({
  inApp: z.boolean().default(true),
  email: z.boolean().default(true),
  push: z.boolean().default(false),
  mentorship: z.boolean().default(true),
  opportunities: z.boolean().default(true),
  learning: z.boolean().default(true),
  payments: z.boolean().default(true),
  marketing: z.boolean().default(false),
});

export const accountExportSchema = z.object({ format: z.enum(["JSON", "CSV"]).default("JSON") });
export const accountDeleteSchema = z.object({
  confirm: z.literal("DELETE"),
  password: z.string().min(1),
  reason: z.string().max(1000).optional(),
});

export const billingCheckoutSchema = z.object({
  plan: z.string().min(1).max(50),
  currency: z.string().length(3).default("USD"),
  provider: z.enum(["STRIPE", "MOMOPAY", "FLUTTERWAVE", "BANK", "WALLET"]).default("STRIPE"),
  idempotencyKey: z.string().min(8).max(100),
});

export const searchQuerySchema = z.object({
  q: z.string().min(1).max(500),
  type: z.enum(["ALL", "PEOPLE", "JOBS", "COURSES", "PROJECTS", "SKILLS", "COMPANIES", "COMMUNITIES", "MENTORS", "EVENTS", "SCHOLARSHIPS"]).default("ALL"),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(50).default(20),
});

export const aiChatSchema = z.object({
  message: z.string().min(1).max(8000),
  agent: z.string().max(50).optional(),
  context: z.record(z.any()).optional(),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().min(1).max(1000) })).max(6).optional(),
});

export const reviewDecisionSchema = z.object({
  decision: z.enum(["APPROVE", "ADJUST", "REQUEST_REVISION", "REJECT", "APPROVED", "REJECTED", "NEEDS_REVISION"]),
  notes: z.string().max(10000).optional(),
  adjustedScore: z.number().min(0).max(100).optional(),
  reasonCode: z.string().max(100).optional(),
});

export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
});
