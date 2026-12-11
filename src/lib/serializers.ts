// Typed API serializers — keep DB shape private, API shape stable.
export function serializeUser(u: any) {
  if (!u) return null;
  return {
    id: u.id, email: u.email, name: u.name, role: u.role, image: u.image, locale: u.locale, timezone: u.timezone,
    emailVerified: u.emailVerified, createdAt: u.createdAt,
    profile: u.profile ? serializeProfile(u.profile) : undefined,
    skills: u.skills?.map((us: any) => ({ id: us.id, skill: us.skill, level: us.level, status: us.status, verifiedAt: us.verifiedAt })) ?? [],
    subscription: u.subscription ? { plan: u.subscription.plan, status: u.subscription.status, currentPeriodEnd: u.subscription.currentPeriodEnd } : undefined,
    wallet: u.wallet ? { id: u.wallet.id, currency: u.wallet.currency, balanceMinor: u.wallet.balanceMinor, pendingMinor: u.wallet.pendingMinor } : undefined,
  };
}
export function serializeProfile(p: any) {
  if (!p) return null;
  return { id: p.id, displayName: p.displayName, bio: p.bio, location: p.location, country: p.country, languages: p.languages, interests: p.interests, availability: p.availability, visibility: p.visibility, headline: p.headline, portfolioUrl: p.portfolioUrl };
}
export function serializeCourse(c: any) { return { id: c.id, title: c.title, slug: c.slug, description: c.description, status: c.status, priceMinor: c.priceMinor, currency: c.currency, isSponsored: c.isSponsored, skills: c.skills?.map((s: any) => s.skill) ?? [], modules: c.modules ?? [] }; }
export function serializeMission(m: any) { return { id: m.id, title: m.title, slug: m.slug, description: m.description, type: m.type, difficulty: m.difficulty, estimatedMinutes: m.estimatedMinutes, rubric: m.rubric, status: m.status, skills: m.skills?.map((s: any) => s.skill) ?? [] }; }
export function serializeOpportunity(o: any) { return { id: o.id, title: o.title, slug: o.slug, description: o.description, type: o.type, workMode: o.workMode, location: o.location, salaryMinor: o.salaryMinor, currency: o.currency, deadline: o.deadline, status: o.status, isSponsored: o.isSponsored, organization: o.organization, skills: o.skills?.map((s: any) => s.skill) ?? [] }; }
export function serializeAssessment(a: any) { return { id: a.id, submissionId: a.submissionId, agent: a.agent, taskType: a.taskType, model: a.model, modelVersion: a.modelVersion, promptVersion: a.promptVersion, rubricVersion: a.rubricVersion, score: a.score, confidence: a.confidence, output: a.output, evidence: a.evidence, finalDecision: a.finalDecision, status: a.status, createdAt: a.createdAt }; }
export function serializeCredential(c: any) { return { id: c.id, publicId: c.publicId, title: c.title, issuer: c.issuer, issueDate: c.issueDate, status: c.status, verificationUrl: c.verificationUrl }; }
export function serializePassport(user: any) {
  return {
    identity: serializeUser(user),
    skills: user.skills?.map((us: any) => ({ skill: us.skill, level: us.level, status: us.status, verifiedAt: us.verifiedAt })) ?? [],
    evidence: user.evidence ?? [],
    projects: user.projects ?? [],
    experience: user.experiences ?? [],
    credentials: user.credentials?.map(serializeCredential) ?? [],
    achievements: [],
  };
}
