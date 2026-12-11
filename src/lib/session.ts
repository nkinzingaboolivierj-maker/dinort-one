import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function currentUser() {
  const session = await getServerSession(authOptions);
  const id = (session?.user as any)?.id;
  if (!id) return null;
  const user = await db.user.findUnique({
    where: { id },
    include: {
      profile: true,
      subscription: true,
      wallet: true,
      skills: { include: { skill: true }, orderBy: { updatedAt: "desc" } },
      credentials: { orderBy: { issueDate: "desc" } },
      enrollments: { include: { course: { include: { modules: { include: { lessons: true } } } } } },
      notifications: { orderBy: { createdAt: "desc" }, take: 8 },
    },
  });
  return user;
}
