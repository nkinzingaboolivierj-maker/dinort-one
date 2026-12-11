import { db } from "@/lib/db";
import { requireSession, ok, fail } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() {
  const session = await requireSession();
  if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");
  const wallet = await db.wallet.findUnique({ where: { userId: (session.user as any).id }, include: { transactions: { orderBy: { createdAt: "desc" }, take: 50 } } });
  return ok(wallet ?? { balanceMinor: 0, pendingMinor: 0, currency: "USD", transactions: [], note: "DINORT Wallet is not a regulated bank. Balances where legally/technically appropriate." });
}
