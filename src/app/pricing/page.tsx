import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PLANS } from "@/lib/entitlements";
import { Check, Minus, ArrowUpRight, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

const ORDER = ["FREE", "PLUS", "PRO", "BUSINESS", "EDUCATION", "ENTERPRISE"] as const;

const PRICE: Record<string, string> = {
  FREE: "$0",
  PLUS: "$9",
  PRO: "$19",
  BUSINESS: "$49",
  EDUCATION: "$0",
  ENTERPRISE: "Talk to us",
};

const BLURB: Record<string, string> = {
  FREE: "Start learning and prove your first skill.",
  PLUS: "Publish courses and assess more video work.",
  PRO: "For working professionals who need the full loop.",
  BUSINESS: "Teams hiring on evidence instead of résumés.",
  EDUCATION: "For schools and training programmes.",
  ENTERPRISE: "Custom seats, SSO, dedicated support.",
};

const ROWS: { label: string; key: keyof (typeof PLANS)["FREE"]; format?: (v: any) => string }[] = [
  { label: "AI text credits", key: "ai_text" },
  { label: "Video assessments", key: "ai_video_assessment" },
  { label: "Storage", key: "storage_gb", format: (v) => (v === Infinity ? "Unlimited" : `${v} GB`) },
  { label: "Publish courses", key: "publish_course" },
  { label: "Publish missions", key: "publish_mission" },
  { label: "Hire postings", key: "hire_postings" },
  { label: "Mentor sessions", key: "mentor_sessions" },
  { label: "Advanced search", key: "advanced_search" },
  { label: "API access", key: "api_access" },
  { label: "Seats", key: "seats" },
];

function render(value: any, format?: (v: any) => string) {
  if (value === true) return <Check className="h-4 w-4 text-jade-600 dark:text-jade-400" strokeWidth={2.4} />;
  if (value === false || value === 0) return <Minus className="h-3.5 w-3.5 text-muted/60" strokeWidth={2} />;
  if (value === Infinity) return <span className="font-mono text-xs text-body">Unlimited</span>;
  if (format) return <span className="font-mono text-xs text-body">{format(value)}</span>;
  return <span className="font-mono text-xs tabular text-body">{value}</span>;
}

export default function PricingPage() {
  return (
    <AppShell>
      <header className="border-b border-line pb-8 text-center">
        <p className="eyebrow justify-center">Pricing</p>
        <h1 className="mx-auto mt-3 max-w-[30ch] text-balance text-3xl display-tight sm:text-[2.6rem]">
          Free to prove yourself. Paid to scale it.
        </h1>
        <p className="mx-auto mt-3 max-w-[62ch] text-sm leading-relaxed text-muted">
          Every plan includes the whole loop — learn, build, prove, verify, connect, work, grow.
          Paid plans raise the ceilings on assessment volume, publishing and seats. No plan buys verification:
          a human reviewer is never for sale.
        </p>
      </header>

      {/* Plan columns */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {ORDER.map((plan) => {
          const featured = plan === "PRO";
          return (
            <div
              key={plan}
              className={[
                "relative flex flex-col rounded-xl border p-5",
                featured
                  ? "border-accent/60 bg-surface shadow-md"
                  : "border-line bg-surface",
              ].join(" ")}
            >
              {featured && (
                <span className="absolute -top-2.5 left-4 rounded-full bg-accent px-2.5 py-0.5 font-mono text-2xs uppercase tracking-[0.14em] text-white">
                  most chosen
                </span>
              )}
              <p className="font-mono text-2xs uppercase tracking-[0.16em] text-muted">{plan}</p>
              <p className="mt-2 font-display text-[1.75rem] leading-none tabular text-heading" style={{ fontWeight: 500 }}>
                {PRICE[plan]}
                {plan !== "FREE" && plan !== "ENTERPRISE" && plan !== "EDUCATION" && (
                  <span className="ml-1 font-sans text-xs font-normal text-muted">/mo</span>
                )}
              </p>
              <p className="mt-2.5 min-h-[3.25rem] text-xs leading-relaxed text-muted">{BLURB[plan]}</p>
              <Link href={plan === "ENTERPRISE" ? "/organizations" : "/settings/billing"} className="mt-3">
                <Button size="sm" variant={featured ? "primary" : "secondary"} className="w-full">
                  {plan === "FREE" ? "Start free" : plan === "ENTERPRISE" ? "Contact" : "Choose"}
                </Button>
              </Link>
            </div>
          );
        })}
      </div>

      {/* Comparison table */}
      <div className="mt-10 overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <caption className="sr-only">Plan comparison</caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="px-5 py-3.5 font-mono text-2xs uppercase tracking-[0.14em] text-muted">What you get</th>
              {ORDER.map((p) => (
                <th key={p} scope="col" className={`px-3 py-3.5 text-center font-mono text-2xs uppercase tracking-[0.14em] ${p === "PRO" ? "text-heading" : "text-muted"}`}>
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={r.label} className={i > 0 ? "border-t border-line" : ""}>
                <th scope="row" className="px-5 py-3 text-[13px] font-normal text-body">{r.label}</th>
                {ORDER.map((p) => (
                  <td key={p} className={`px-3 py-3 text-center ${p === "PRO" ? "bg-accent/[0.03]" : ""}`}>
                    <span className="inline-flex justify-center">{render(PLANS[p][r.key], r.format)}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* The refusal, stated as a selling point */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {[
          {
            t: "Verification is never a paid feature",
            d: "A reviewer looks at your artefact because it was submitted, not because you upgraded. Paying changes volume limits, never the verdict.",
          },
          {
            t: "No engagement metrics for sale",
            d: "We do not sell streaks, badges or leaderboard position. The only number that moves is the one backed by work you did.",
          },
          {
            t: "Cancel and keep everything",
            d: "Downgrading stops new assessments. Your passport, evidence and public credential links stay live and verifiable.",
          },
        ].map((c) => (
          <div key={c.t} className="rounded-xl border border-line bg-surface p-5">
            <ShieldCheck className="h-4 w-4 text-accent" strokeWidth={1.8} />
            <p className="mt-2.5 text-sm font-medium text-heading">{c.t}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">{c.d}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-line/25 px-5 py-4">
        <p className="text-[13px] text-body">
          Building for a cohort, a school or a hiring pipeline?{" "}
          <span className="text-muted">Seats, SSO and invoice billing are set up with us directly.</span>
        </p>
        <Link href="/organizations">
          <Button size="sm" variant="secondary">Organisation plans <ArrowUpRight className="h-3 w-3" strokeWidth={2.2} /></Button>
        </Link>
      </div>
    </AppShell>
  );
}
