"use client";
import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
export default function ReportPage() {
  const [targetType, setTargetType] = useState("USER");
  const [details, setDetails] = useState("");
  const [reason, setReason] = useState("HARASSMENT");
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ targetType, reason, details }) });
    const json = await res.json();
    setMsg(res.ok ? "Report submitted. Trust & Safety will review it." : (json?.error?.message ?? "Could not submit — log in first."));
  }
  return (
    <AppShell>
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight">Report a problem</h1>
        <p className="mt-2 text-muted">Report harassment, scams, fraud, impersonation, fake claims, copyright or unsafe content. Reports are confidential and reviewed by humans.</p>
        <Card className="mt-6">
          <CardTitle>New report</CardTitle>
          <CardDescription>False reports are also a violation.</CardDescription>
          <form onSubmit={submit} className="mt-4 space-y-4">
            <div><Label>What are you reporting?</Label>
              <select value={targetType} onChange={(e) => setTargetType(e.target.value)} className="h-14 w-full rounded-input border border-line-strong px-3">
                {["USER", "OPPORTUNITY", "COURSE", "POST", "PROJECT", "ORGANIZATION", "CREDENTIAL", "PAYMENT"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div><Label>Reason</Label>
              <select value={reason} onChange={(e) => setReason(e.target.value)} className="h-14 w-full rounded-input border border-line-strong px-3">
                {["HARASSMENT", "SCAM", "FRAUD", "IMPERSONATION", "FAKE_CREDENTIAL", "COPYRIGHT", "UNSAFE_CONTENT", "SPAM", "OTHER"].map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div><Label>Details</Label><textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={5} className="w-full rounded-input border border-line-strong p-3" placeholder="What happened? Include links or IDs." required /></div>
            <Button type="submit">Submit report</Button>
            {msg && <p className="text-sm text-body">{msg}</p>}
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
