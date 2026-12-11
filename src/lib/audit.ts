import { db } from "./db";
export async function audit(userId: string | undefined, action: string, entityType?: string, entityId?: string, metadata: any = {}, ip?: string) {
  try { await db.auditLog.create({ data: { userId, action, entityType, entityId, metadata, ip } }); } catch {}
}
