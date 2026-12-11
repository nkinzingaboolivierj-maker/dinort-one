import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
import { communityPostSchema } from "@/lib/validation";
export const dynamic = "force-dynamic";
export async function GET() {
  const posts = await db.post.findMany({ include: { author: { include: { profile: true } }, community: true }, orderBy: { createdAt: "desc" }, take: 50 });
  return ok(posts);
}
export async function POST(req: Request) {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const body = await req.json().catch(() => null);
  const parsed = communityPostSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());
  const post = await db.post.create({ data: { ...parsed.data, authorId: (session.user as any).id } });
  return ok(post, 201);
}
