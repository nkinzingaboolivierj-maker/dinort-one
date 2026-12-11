import { ok } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() { return ok({ status: "healthy", service: "DINORT ONE", version: "1.0.0", timestamp: new Date().toISOString() }); }
