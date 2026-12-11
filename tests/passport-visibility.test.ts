import { describe, it, expect } from "vitest";
import { publicPassport, passportFor } from "@/lib/passport";

const evidence = (over: any = {}) => ({ id: "e1", type: "PORTFOLIO", title: "Evidence", description: "d", verified: true, url: "/api/v1/files/uploads/u1/secret.pdf", visibility: "PUBLIC", createdAt: new Date(), ...over });
const cred = (over: any = {}) => ({ id: "c1", publicId: "pub1", title: "Credential", issuer: "DINORT ONE", issueDate: new Date(), status: "ACTIVE", verificationUrl: null, ...over });

const user = (over: any = {}) => ({
  id: "u1", email: "person@example.invalid", name: "Test Person", role: "USER",
  profile: { displayName: "Test Person", visibility: "PUBLIC", headline: "Tailor", bio: "b", location: "Kigali", country: "RW", languages: ["rw"], accessibilityPrefs: { secret: true } },
  skills: [
    { skill: { name: "Tailoring" }, level: "ADVANCED", status: "VERIFIED", verifiedAt: new Date() },
    { skill: { name: "Self claim" }, level: "EXPERT", status: "SELF_REPORTED", verifiedAt: null },
  ],
  evidence: [evidence(), evidence({ id: "e2", verified: false }), evidence({ id: "e3", visibility: "PRIVATE" }), evidence({ id: "e4", visibility: "EMPLOYERS_ONLY" })],
  projects: [{ id: "p1", title: "Project", visibility: "PUBLIC" }, { id: "p2", title: "Hidden", visibility: "PRIVATE" }],
  experiences: [{ id: "x1", title: "Intern", organization: "Host", verified: true }, { id: "x2", title: "Claim", verified: false }],
  credentials: [cred(), cred({ id: "c2", status: "REVOKED", publicId: "pub2" })],
  wallet: { balanceMinor: 5000 },
  subscription: { plan: "PRO" },
  ...over,
});

describe("public passport visibility", () => {
  it("never exposes contact details, wallet or subscription", () => {
    const p = publicPassport(user(), { kind: "anonymous" });
    const text = JSON.stringify(p);
    expect(text).not.toContain("person@example.invalid");
    expect(text).not.toContain("5000");
    expect(text).not.toContain("PRO");
  });

  it("shows only verified evidence, and never a private file link", () => {
    const p = publicPassport(user(), { kind: "anonymous" })!;
    expect(p.evidence.map((e: any) => e.id)).toEqual(["e1"]);
    expect(JSON.stringify(p.evidence)).not.toContain("/api/v1/files/");
  });

  it("hides unverified experience and revoked credentials", () => {
    const p = publicPassport(user(), { kind: "anonymous" })!;
    expect(p.experience.map((x: any) => x.id)).toEqual(["x1"]);
    expect(p.credentials.map((c: any) => c.publicId)).toEqual(["pub1"]);
  });

  it("hides a self-reported skill and keeps a verified one", () => {
    const p = publicPassport(user(), { kind: "anonymous" })!;
    expect(p.skills).toHaveLength(1);
    expect(p.skills[0].status).toBe("VERIFIED");
  });

  it("hides private projects from everybody but shows employer-only ones to an employer", () => {
    expect(publicPassport(user(), { kind: "anonymous" })!.projects.map((x: any) => x.id)).toEqual(["p1"]);
    expect(publicPassport(user(), { kind: "employer" })!.projects.map((x: any) => x.id)).toEqual(["p1"]);
    expect(publicPassport(user(), { kind: "employer" })!.evidence.map((e: any) => e.id)).toContain("e4");
    expect(publicPassport(user(), { kind: "anonymous" })!.evidence.map((e: any) => e.id)).not.toContain("e4");
  });

  it("does not serve a private profile to a stranger, but does to its owner", () => {
    const privateUser = user({ profile: { ...user().profile, visibility: "PRIVATE" } });
    expect(passportFor(privateUser, { kind: "anonymous" })).toEqual({ blocked: "PROFILE_PRIVATE" });
    const owner = passportFor(privateUser, { kind: "owner" });
    expect(owner).toBeTruthy();
    expect("blocked" in owner!).toBe(false);
  });
});
