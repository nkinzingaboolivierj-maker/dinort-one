import { db } from "@/lib/db";
import { ok } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const skills = await db.skill.findMany({ where: q ? { name: { contains: q, mode: "insensitive" } } : {}, take: 50, orderBy: { name: "asc" } });
  return ok(skills);
}
