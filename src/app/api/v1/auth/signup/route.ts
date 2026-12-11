import { db } from "@/lib/db";
import { signupSchema } from "@/lib/validation";
import { ok, fail } from "@/lib/api";
import bcrypt from "bcryptjs";
import { audit } from "@/lib/audit";
import { emit } from "@/lib/events";
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 422, "VALIDATION", parsed.error.flatten());
  const { name, email, password } = parsed.data;
  const exists = await db.user.findUnique({ where: { email: email.toLowerCase() } });
  if (exists) return fail("Email already registered", 409, "CONFLICT");
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await db.user.create({
    data: { name, email: email.toLowerCase(), passwordHash, profile: { create: { displayName: name } }, wallet: { create: {} }, subscription: { create: { plan: "FREE" } } },
    include: { profile: true },
  });
  await audit(user.id, "USER_SIGNUP", "User", user.id);
  await emit("user.created", { userId: user.id });
  return ok({ id: user.id, email: user.email, name: user.name }, 201);
}
