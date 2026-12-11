"use client";
import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
export default function MentorshipPage() {
  const [mentorEmail, setMentorEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [msg, setMsg] = useState("");
  async function request(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/mentorship", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mentorEmail, topic }) });
    const json = await res.json();
    setMsg(res.ok ? "Mentorship request sent." : (json?.error?.message ?? "Log in to request mentorship."));
  }
  return (
    <AppShell>
      <div className="mb-6"><h1 className="text-3xl font-bold tracking-tight">Mentorship</h1><p className="mt-2 max-w-2xl text-muted">1:1 and group mentorship, portfolio reviews and career guidance — matched on expertise overlap, not popularity.</p></div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Request a mentor</CardTitle>
          <CardDescription>Enter the mentor&apos;s DINORT email and what you need help with.</CardDescription>
          <form onSubmit={request} className="mt-3 space-y-3">
            <div><Label>Mentor email</Label><Input type="email" value={mentorEmail} onChange={(e) => setMentorEmail(e.target.value)} required /></div>
            <div><Label>Topic</Label><Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Documentary editing feedback" /></div>
            <Button type="submit">Send request</Button>
            {msg && <p className="text-sm text-body">{msg}</p>}
          </form>
        </Card>
        <Card>
          <CardTitle>How mentorship works</CardTitle>
          <ul className="mt-2 space-y-2 text-sm text-body">
            <li>• Requests are explicit — mentors accept or decline.</li>
            <li>• Sessions can be scheduled, with notes stored privately.</li>
            <li>• Portfolio reviews produce evidence you can attach to skills.</li>
            <li>• Safety: report any inappropriate behaviour; Trust & Safety acts on reports.</li>
          </ul>
        </Card>
      </div>
    </AppShell>
  );
}
