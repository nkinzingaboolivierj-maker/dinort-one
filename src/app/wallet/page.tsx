import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { currentUser } from "@/lib/session";
import { ArrowDownLeft, ArrowUpRight, Wallet as WalletIcon, Receipt, Info, CreditCard } from "lucide-react";

export const dynamic = "force-dynamic";

function money(minor: number, currency: string) {
  try { return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(minor / 100); }
  catch { return `${(minor / 100).toLocaleString()} ${currency}`; }
}

const STATUS_TONE = {
  SUCCEEDED: "success",
  PENDING: "warning",
  FAILED: "danger",
  REFUNDED: "default",
} as const;

export default async function WalletPage() {
  const user = await currentUser();
  if (!user) redirect("/signin");

  const [payments, txns] = await Promise.all([
    db.payment.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 12 }),
    db.walletTransaction.findMany({ where: { walletId: user.wallet?.id ?? "__none" }, orderBy: { createdAt: "desc" }, take: 12 }).catch(() => [] as any[]),
  ]);

  const currency = user.wallet?.currency ?? "USD";
  const balance = user.wallet?.balanceMinor ?? 0;
  const pending = user.wallet?.pendingMinor ?? 0;

  return (
    <AppShell>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-7">
        <div>
          <p className="eyebrow">Wallet</p>
          <h1 className="mt-2.5 text-3xl display-tight text-balance sm:text-4xl">Money in, money out, each row traceable.</h1>
          <p className="mt-2.5 max-w-[58ch] text-sm leading-relaxed text-muted">
            Balances are stored in integer minor units so nothing is lost to rounding. Every payment carries an
            idempotency key — a retried request can never charge twice.
          </p>
        </div>
        <Link href="/settings/billing"><Button size="sm">Manage plan</Button></Link>
      </header>

      {/* Balance band */}
      <div className="mt-7 grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="relative overflow-hidden rounded-xl border border-line bg-surface p-6">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-accent/70 to-transparent" aria-hidden />
          <div className="flex items-center justify-between">
            <p className="eyebrow">Available balance</p>
            <WalletIcon className="h-4 w-4 text-muted" strokeWidth={1.8} />
          </div>
          <p className="mt-3 font-display text-[2.5rem] leading-none tabular text-heading" style={{ fontWeight: 500 }}>
            {money(balance, currency)}
          </p>
          <p className="mt-2.5 text-2xs text-muted">
            {currency} · integer minor units · DINORT Wallet is not a regulated bank
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <p className="eyebrow">Pending</p>
            <ArrowDownLeft className="h-4 w-4 text-amber-600 dark:text-amber-400" strokeWidth={1.8} />
          </div>
          <p className="mt-3 font-display text-[2.5rem] leading-none tabular text-heading" style={{ fontWeight: 500 }}>
            {money(pending, currency)}
          </p>
          <p className="mt-2.5 text-2xs text-muted">Clears after the payment provider settles</p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <p className="eyebrow">Plan</p>
            <CreditCard className="h-4 w-4 text-muted" strokeWidth={1.8} />
          </div>
          <p className="mt-3 font-display text-[2.5rem] leading-none text-heading" style={{ fontWeight: 500 }}>
            {user.subscription?.plan ?? "FREE"}
          </p>
          <p className="mt-2.5 text-2xs text-muted">
            {user.subscription?.status ? String(user.subscription.status).toLowerCase() : "no active subscription"}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        {/* Payments */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-accent" strokeWidth={1.8} /> Payments
              </CardTitle>
              <CardDescription>
                Cards, bank transfer, mobile money (MoMoPay), Flutterwave and wallet balance.
              </CardDescription>
            </div>
            <span className="font-mono text-2xs text-muted">{payments.length}</span>
          </CardHeader>
          <CardBody className="pt-3">
            {payments.length === 0 ? (
              <div className="rounded-md border border-dashed border-line-strong px-4 py-10 text-center">
                <p className="text-sm font-medium text-heading">No payments yet</p>
                <p className="mx-auto mt-1.5 max-w-[40ch] text-xs leading-relaxed text-muted">
                  Free plan activity does not create payment rows. Upgrade only when a limit actually blocks you.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-heading">{p.description ?? "Payment"}</p>
                      <p className="mt-0.5 font-mono text-2xs text-muted">
                        {p.provider} · {new Date(p.createdAt).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-mono text-sm tabular text-heading">{money(p.amountMinor, p.currency)}</span>
                      <Badge variant={STATUS_TONE[p.status as keyof typeof STATUS_TONE] ?? "default"} dot>
                        {String(p.status).toLowerCase()}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <div className="space-y-5">
          {/* Ledger */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowUpRight className="h-4 w-4 text-accent" strokeWidth={1.8} /> Wallet ledger
              </CardTitle>
            </CardHeader>
            <CardBody className="pt-3">
              {txns.length === 0 ? (
                <CardDescription>No wallet movements. Payouts from completed work appear here.</CardDescription>
              ) : (
                <ul className="divide-y divide-line">
                  {txns.map((t: any) => {
                    const credit = (t.amountMinor ?? 0) > 0;
                    return (
                      <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                        <div className="min-w-0">
                          <p className="truncate text-sm text-heading">{t.description ?? t.type ?? "Transaction"}</p>
                          <p className="mt-0.5 font-mono text-2xs text-muted">{new Date(t.createdAt).toLocaleDateString()}</p>
                        </div>
                        <span className={`shrink-0 font-mono text-sm tabular ${credit ? "text-jade-600 dark:text-jade-400" : "text-body"}`}>
                          {credit ? "+" : ""}{money(t.amountMinor ?? 0, t.currency ?? currency)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardBody>
          </Card>

          <div className="flex items-start gap-3 rounded-xl border border-line bg-line/25 p-4">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={2} />
            <p className="text-2xs leading-relaxed text-body">
              <span className="font-medium text-heading">Held funds, not credit.</span>{" "}
              A pending balance is money the provider has accepted but not settled. It is never spendable before settlement,
              and it never appears on your passport.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
