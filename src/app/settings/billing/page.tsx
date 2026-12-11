"use client";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";
const PLANS = [
  { id: "FREE", name: "Free", price: "$0", features: ["50 AI credits", "2 GB storage", "1 video assessment/mo"] },
  { id: "PLUS", name: "Plus", price: "$9/mo", features: ["Publish courses & missions", "10 video assessments", "Advanced search"] },
  { id: "PRO", name: "Pro", price: "$19/mo", features: ["5 hire postings", "50 video assessments", "API access"] },
  { id: "BUSINESS", name: "Business", price: "$49/mo", features: ["10 seats", "50 hire postings", "Team learning"] },
];
export default function BillingSettings() {
  const [current, setCurrent] = useState("FREE");
  const [msg, setMsg] = useState("");
  useEffect(() => { fetch("/api/v1/billing/subscription").then((r) => r.json()).then((d) => { if (d.data?.plan) setCurrent(d.data.plan); }).catch(() => {}); }, []);
  async function choose(plan: string) {
    setMsg("Processing…");
    const res = await fetch("/api/v1/billing/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan, currency: "USD", provider: "STRIPE", idempotencyKey: "idem-" + Date.now() }) });
    const data = await res.json();
    if (res.ok) { setCurrent(plan); setMsg(data.data?.intent?.mock ? "Test mode — set PAYMENTS_MODE=live + Stripe keys in .env.local" : "Checkout started"); }
    else setMsg(data.error?.message || "Checkout failed — log in first");
  }
  return <div className="space-y-6"><div><h2 className="text-xl font-semibold">Subscription</h2><p className="text-sm text-muted">Entitlement-based billing: Plan → Entitlements → Limits → Usage. Supports cards, bank, mobile money and regional providers.</p></div><div className="grid gap-4 sm:grid-cols-2">{PLANS.map((p) => { const isCurrent = current === p.id; return <Card key={p.id} className={isCurrent ? "border-focus ring-1 ring-dinort-navy" : ""}><div className="flex items-center justify-between"><CardTitle>{p.name}</CardTitle>{isCurrent && <Badge variant="navy"><Check className="h-3 w-3" /> Current plan</Badge>}</div><p className="mt-2 text-2xl font-bold">{p.price}</p><ul className="mt-3 space-y-1 text-sm text-body">{p.features.map((f) => <li key={f} className="flex gap-2"><Check className="h-4 w-4 text-heading" />{f}</li>)}</ul><Button className="mt-4 w-full" variant={isCurrent ? "secondary" : "primary"} disabled={isCurrent} onClick={() => choose(p.id)}>{isCurrent ? "Current plan" : `Choose ${p.name}`}</Button></Card>; })}</div>{msg && <p className="text-sm text-body">{msg}</p>}<Card><CardTitle>Payment methods</CardTitle><CardDescription>Cards, bank transfer, mobile money (MoMoPay), Flutterwave and wallet — by country. Currency-aware, integer minor units.</CardDescription></Card><Card><CardTitle>Invoices & usage</CardTitle><CardDescription>AI text/image/video minutes, storage GB, transcription and seats are metered and shown meaningfully.</CardDescription></Card></div>;
}
