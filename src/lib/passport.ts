/**
 * What a passport may show, and to whom.
 *
 * A passport is public by design — that is its purpose — but "public" never means "everything". The
 * rules here are the ones the product promises:
 *   - a private profile is not served at all
 *   - an anonymous reader sees only verified evidence, active credentials and public projects
 *   - contact details, wallet, subscription and session material are never included
 *   - an employer sees the same public view plus items marked EMPLOYERS_ONLY
 *   - the owner (and reviewers) see the full record through serializePassport
 */
import { serializeCredential, serializeProfile } from "./serializers";
import { serializeUserSkill } from "./skill-serializer";

const ACTIVE = "ACTIVE";
const PUBLIC = "PUBLIC";
const EMPLOYERS = "EMPLOYERS_ONLY";

export type Viewer = { kind: "anonymous" } | { kind: "employer" } | { kind: "owner" } | { kind: "reviewer" };

function allows(itemVisibility: string | undefined | null, viewer: Viewer): boolean {
  const v = itemVisibility || PUBLIC;
  if (v === "PRIVATE") return false;
  if (v === PUBLIC) return true;
  if (v === EMPLOYERS) return viewer.kind === "employer";
  return false;
}

export function publicPassport(user: any, viewer: Viewer) {
  if (!user) return null;
  const profile = user.profile;
  const identity = {
    displayName: profile?.displayName ?? user.name,
    headline: profile?.headline ?? null,
    bio: profile?.bio ?? null,
    location: profile?.location ?? null,
    country: profile?.country ?? null,
    languages: profile?.languages ?? [],
    visibility: profile?.visibility ?? PUBLIC,
  };
  return {
    identity,
    profile: profile ? serializeProfile({ ...profile, accessibilityPrefs: undefined, learningPrefs: undefined, professionalPrefs: undefined }) : null,
    skills: (user.skills ?? [])
      .filter((us: any) => us.status === "VERIFIED" || us.status === "DEMONSTRATED")
      .map((us: any) => serializeUserSkill(us)),
    evidence: (user.evidence ?? [])
      .filter((e: any) => e.verified === true && allows(e.visibility, viewer))
      // a public passport links to the record, never to a private file
      .map((e: any) => ({ id: e.id, type: e.type, title: e.title, description: e.description ?? null, verified: true, createdAt: e.createdAt })),
    projects: (user.projects ?? [])
      .filter((p: any) => allows(p.visibility, viewer))
      .map((p: any) => ({ id: p.id, title: p.title, summary: p.summary ?? p.description ?? null, status: p.status ?? null })),
    experience: (user.experiences ?? [])
      .filter((x: any) => x.verified === true)
      .map((x: any) => ({ id: x.id, title: x.title, organization: x.organization ?? null, startDate: x.startDate, endDate: x.endDate })),
    credentials: (user.credentials ?? [])
      .filter((c: any) => c.status === ACTIVE)
      .map((c: any) => serializeCredential(c)),
  };
}

export function passportFor(user: any, viewer: Viewer) {
  if (!user) return null;
  if ((user.profile?.visibility ?? PUBLIC) === "PRIVATE" && viewer.kind !== "owner" && viewer.kind !== "reviewer") {
    return { blocked: "PROFILE_PRIVATE" as const };
  }
  if (viewer.kind === "owner" || viewer.kind === "reviewer") {
    return { full: true as const, passport: publicPassport(user, viewer) };
  }
  return { full: false as const, passport: publicPassport(user, viewer) };
}
