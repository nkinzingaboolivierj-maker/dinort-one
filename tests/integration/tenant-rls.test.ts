/**
 * Integration test against a real PostgreSQL database, through Prisma, as the unprivileged
 * application role. Row-level security — not application code — is what is being tested here.
 *
 * Blocked (not skipped quietly) when no application database is configured:
 *   node scripts/db/local-setup.mjs   # writes .env.local, then
 *   DATABASE_URL=<owner> npx prisma migrate deploy
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PrismaClient } from "@prisma/client";

function appUrl(): string | null {
  if (process.env.APP_DATABASE_URL) return process.env.APP_DATABASE_URL;
  try {
    const env = fs.readFileSync(".env.local", "utf8");
    const m = env.match(/^DATABASE_URL="([^"]+)"/m);
    return m ? m[1] : null;
  } catch { return null; }
}
const URL_APP = appUrl();
const URL_OWNER = process.env.DIRECT_DATABASE_URL || (() => {
  try { const m = fs.readFileSync(".env.local", "utf8").match(/^DIRECT_DATABASE_URL="([^"]+)"/m); return m ? m[1] : null; } catch { return null; }
})();

const hasDb = Boolean(URL_APP);
if (!hasDb) console.log("BLOCKED: no application database configured — tenant RLS integration tests did not run");

const suite = hasDb ? describe : describe.skip;
let app: PrismaClient;
let owner: PrismaClient;
const S = `t${Date.now().toString(36)}`;
const A = `tenant_a_${S}`, B = `tenant_b_${S}`;
const UA = `test_student_${S}`, UB = `test_student_b_${S}`, UO = `test_outsider_${S}`;

async function withTenant(orgId: string | null, userId: string | null, fn: (tx: any) => Promise<any>): Promise<any> {
  return app.$transaction(async (tx) => {
    if (orgId) await tx.$queryRawUnsafe(`SELECT set_config('app.tenant_id', '${orgId}', true)`);
    if (userId) await tx.$queryRawUnsafe(`SELECT set_config('app.user_id', '${userId}', true)`);
    return fn(tx);
  });
}

suite("tenant isolation on real PostgreSQL", () => {
  beforeAll(async () => {
    app = new PrismaClient({ datasourceUrl: URL_APP! });
    owner = new PrismaClient({ datasourceUrl: URL_OWNER || URL_APP! });
    await owner.user.createMany({
      data: [
        { id: UA, email: `${UA}@example.invalid`, name: "Test Student A", role: "USER" },
        { id: UB, email: `${UB}@example.invalid`, name: "Test Student B", role: "USER" },
        { id: UO, email: `${UO}@example.invalid`, name: "Test Outsider", role: "USER" },
      ],
      skipDuplicates: true,
    });
    await withTenant(A, UA, (tx) => tx.organization.create({ data: { id: A, name: "Tenant A (synthetic)", slug: A, type: "TRAINING" } }));
    await withTenant(B, UB, (tx) => tx.organization.create({ data: { id: B, name: "Tenant B (synthetic)", slug: B, type: "TRAINING" } }));
    await withTenant(A, UA, (tx) => tx.organizationMember.create({ data: { id: `om_a_${S}`, organizationId: A, userId: UA, role: "MEMBER" } }));
    await withTenant(B, UB, (tx) => tx.organizationMember.create({ data: { id: `om_b_${S}`, organizationId: B, userId: UB, role: "MEMBER" } }));
    await withTenant(A, UA, (tx) => tx.evidence.create({ data: { id: `ev_a_${S}`, userId: UA, organizationId: A, type: "PORTFOLIO", title: "Synthetic evidence A" } }));
    await withTenant(B, UB, (tx) => tx.evidence.create({ data: { id: `ev_b_${S}`, userId: UB, organizationId: B, type: "PORTFOLIO", title: "Synthetic evidence B" } }));
  }, 60_000);

  afterAll(async () => {
    // cleanup as the owner (the test tenants are synthetic and disposable)
    try {
      await owner.$executeRawUnsafe(`DELETE FROM "Evidence" WHERE id LIKE 'ev\\_%${S}'`);
      await owner.$executeRawUnsafe(`DELETE FROM "OrganizationMember" WHERE "organizationId" IN ('${A}','${B}')`);
      await owner.$executeRawUnsafe(`DELETE FROM "Organization" WHERE id IN ('${A}','${B}')`);
      await owner.$executeRawUnsafe(`DELETE FROM "User" WHERE id IN ('${UA}','${UB}','${UO}')`);
    } catch { /* best effort in a local database */ }
    await app?.$disconnect();
    await owner?.$disconnect();
  }, 30_000);

  it("resolves only the memberships the user actually has", async () => {
    const rows = await withTenant(null, UA, (tx) => tx.organizationMember.findMany({ where: { userId: UA } }));
    expect(rows.map((r: any) => r.organizationId)).toEqual([A]);
  });

  it("a user cannot resolve a tenant they do not belong to", async () => {
    const rows = await withTenant(null, UA, (tx) => tx.organizationMember.findMany({ where: { userId: UA } }));
    const requested = rows.find((r: any) => r.organizationId === B);
    expect(requested).toBeUndefined();
  });

  it("a user with no membership sees no institution at all", async () => {
    const rows = await withTenant(null, UO, (tx) => tx.organization.findMany({}));
    expect(rows).toHaveLength(0);
  });

  it("tenant A reads its own evidence and not tenant B's", async () => {
    const a = await withTenant(A, UA, (tx) => tx.evidence.findMany({}));
    const b = await withTenant(B, UB, (tx) => tx.evidence.findMany({}));
    expect(a.map((r: any) => r.id)).toEqual([`ev_a_${S}`]);
    expect(b.map((r: any) => r.id)).toEqual([`ev_b_${S}`]);
  });

  it("reading by primary key across tenants returns null, not a row", async () => {
    const row = await withTenant(A, UA, (tx) => tx.evidence.findUnique({ where: { id: `ev_b_${S}` } }));
    expect(row).toBeNull();
  });

  it("tenant A cannot update tenant B's evidence", async () => {
    const res = await withTenant(A, UA, (tx) => tx.evidence.updateMany({ where: { id: `ev_b_${S}` }, data: { title: "hijacked" } }));
    expect(res.count).toBe(0);
    const after = await withTenant(B, UB, (tx) => tx.evidence.findUnique({ where: { id: `ev_b_${S}` } }));
    expect(after?.title).toBe("Synthetic evidence B");
  });

  it("tenant A cannot delete tenant B's evidence", async () => {
    const res = await withTenant(A, UA, (tx) => tx.evidence.deleteMany({ where: { id: `ev_b_${S}` } }));
    expect(res.count).toBe(0);
    const still = await withTenant(B, UB, (tx) => tx.evidence.findUnique({ where: { id: `ev_b_${S}` } }));
    expect(still).not.toBeNull();
  });

  it("tenant A cannot create a record labelled as tenant B", async () => {
    await expect(
      withTenant(A, UA, (tx) => tx.evidence.create({ data: { id: `ev_forged_${S}`, userId: UA, organizationId: B, type: "PORTFOLIO", title: "forged" } }))
    ).rejects.toThrow();
    const inB = await withTenant(B, UB, (tx) => tx.evidence.findUnique({ where: { id: `ev_forged_${S}` } }));
    expect(inB).toBeNull();
  });

  it("tenant A cannot move its own record into tenant B", async () => {
    await expect(
      withTenant(A, UA, (tx) => tx.evidence.update({ where: { id: `ev_a_${S}` }, data: { organizationId: B } }))
    ).rejects.toThrow();
  });

  it("without tenant context the same table yields nothing", async () => {
    const rows = await app.evidence.findMany({});
    expect(rows).toHaveLength(0);
  });

  it("a pooled connection does not carry the previous transaction's tenant", async () => {
    const inside = await withTenant(A, UA, (tx) => tx.evidence.count({}));
    const after = await app.evidence.count({});
    expect(inside).toBe(1);
    expect(after).toBe(0);
  });

  it("audit rows are tenant-bound and cannot be written into another tenant", async () => {
    await withTenant(A, UA, (tx) => tx.auditLog.create({ data: { id: `al_a_${S}`, organizationId: A, action: "test.isolation" } }));
    await expect(
      withTenant(B, UB, (tx) => tx.auditLog.create({ data: { id: `al_bad_${S}`, organizationId: A, action: "test.forged" } }))
    ).rejects.toThrow();
    const seenByA = await withTenant(A, UA, (tx) => tx.auditLog.findMany({ where: { action: "test.isolation" } }));
    const seenByB = await withTenant(B, UB, (tx) => tx.auditLog.findMany({ where: { action: "test.isolation" } }));
    expect(seenByA).toHaveLength(1);
    expect(seenByB).toHaveLength(0);
  });

  it("a cross-tenant join through the global user table exposes nothing", async () => {
    const rows = await withTenant(A, UA, (tx) => tx.evidence.findMany({ include: { user: true } }));
    expect(rows).toHaveLength(1);
    expect(rows[0].user.id).toBe(UA);
    const bRows = await withTenant(B, UB, (tx) => tx.evidence.findMany({ include: { user: true } }));
    expect(bRows.every((r: any) => r.user.id === UB)).toBe(true);
  });
});
