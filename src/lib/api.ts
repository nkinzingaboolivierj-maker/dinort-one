import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
export function ok(data: any, status = 200) { return NextResponse.json({ success: true, data }, { status }); }
export function fail(message: string, status = 400, code = "BAD_REQUEST", details?: any) {
  return NextResponse.json({ success: false, error: { message, code, details } }, { status });
}
export async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return session;
}
export async function requireRole(roles: string[]) {
  const session = await requireSession();
  if (!session) return null;
  if (!roles.includes((session.user as any).role)) return null;
  return session;
}
export function getClientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
