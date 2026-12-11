/**
 * Tenant context for DINORT ONE.
 *
 * The tenant is never taken from a request body or a query string. It is resolved from the signed-in
 * user's membership rows, and then injected into the database transaction as a transaction-scoped
 * setting that PostgreSQL row-level security reads. Every tenant-owned query runs inside
 * `withTenant()`; a query that forgets it returns zero rows rather than another tenant's rows.
 *
 * Requirements this depends on (see docs/DATABASE_AND_RLS.md):
 *   - the runtime database role is not the owner, is not superuser and has no BYPASSRLS
 *   - migrations run as a separate, more privileged role
 *   - tables carry `organizationId` and have FORCE ROW LEVEL SECURITY
 */
import { db } from "./db";

export type TenantContext = {
  organizationId: string;
  userId: string;
  role: string;
};

export class TenantError extends Error {
  code: "NO_MEMBERSHIP" | "NOT_A_MEMBER" | "TENANT_IN_PAYLOAD";
  constructor(code: TenantError["code"], message: string) {
    super(message);
    this.code = code;
    this.name = "TenantError";
  }
}

/** Institutions the user belongs to. Runs before a tenant is chosen, scoped to the user's own rows. */
export async function membershipsFor(userId: string) {
  if (!userId) throw new TenantError("NO_MEMBERSHIP", "a user id is required");
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT set_config('app.user_id', ${userId}, true)`;
    return tx.organizationMember.findMany({
      where: { userId },
      select: { organizationId: true, role: true, organization: { select: { id: true, name: true, slug: true, type: true } } },
      orderBy: { organizationId: "asc" },
    });
  });
}

/**
 * Resolve the tenant for a request. `requested` may come from a cookie or a URL, but it only
 * *selects* among memberships the user already has; it can never grant one.
 */
export async function resolveTenant(userId: string, requested?: string | null): Promise<TenantContext> {
  const rows = await membershipsFor(userId);
  if (rows.length === 0) throw new TenantError("NO_MEMBERSHIP", "this account is not a member of any institution");
  const chosen = requested ? rows.find((r) => r.organizationId === requested) : rows[0];
  if (!chosen) throw new TenantError("NOT_A_MEMBER", "you are not a member of that institution");
  return { organizationId: chosen.organizationId, userId, role: String(chosen.role) };
}

/** Reject a payload that tries to name its own tenant. Silently ignoring it would be worse. */
export function assertNoTenantInPayload(body: unknown) {
  if (!body || typeof body !== "object") return;
  const banned = ["organizationId", "organization_id", "tenantId", "tenant_id", "tenant"];
  const found = banned.filter((k) => Object.prototype.hasOwnProperty.call(body, k));
  if (found.length) throw new TenantError("TENANT_IN_PAYLOAD", `the tenant comes from the session, not from the payload (${found.join(", ")})`);
}

/**
 * Run `fn` inside a transaction whose tenant context is set for that transaction only.
 * `SET LOCAL` semantics come from `set_config(..., true)`: when the transaction ends the setting is
 * gone, so a connection returned to the pool cannot carry another tenant's context.
 */
export async function withTenant<T>(ctx: TenantContext, fn: (tx: Parameters<Parameters<typeof db.$transaction>[0]>[0]) => Promise<T>): Promise<T> {
  if (!ctx?.organizationId || !ctx?.userId) throw new TenantError("NO_MEMBERSHIP", "a tenant context is required");
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT set_config('app.tenant_id', ${ctx.organizationId}, true)`;
    await tx.$queryRaw`SELECT set_config('app.user_id', ${ctx.userId}, true)`;
    return fn(tx);
  }, { timeout: 20_000, maxWait: 10_000 });
}

/** Resolve the user's first membership and apply it locally to all queries in this transaction. */
export async function withUserTenant<T>(userId: string, fn: (tx: Parameters<Parameters<typeof db.$transaction>[0]>[0], ctx: {userId:string;organizationId:string|null}) => Promise<T>): Promise<T> {
  if (!userId) throw new TenantError("NO_MEMBERSHIP", "a user id is required");
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT set_config('app.user_id', ${userId}, true)`;
    const member=await tx.organizationMember.findFirst({where:{userId},orderBy:{organizationId:"asc"},select:{organizationId:true}});
    const organizationId=member?.organizationId ?? null;
    if(organizationId) await tx.$queryRaw`SELECT set_config('app.tenant_id', ${organizationId}, true)`;
    return fn(tx,{userId,organizationId});
  },{timeout:20000,maxWait:10000});
}
