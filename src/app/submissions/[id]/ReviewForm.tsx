"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
export function ReviewForm({ submissionId }: { submissionId: string }) {
  const [decision, setDecision] = useState("APPROVED");
  const [notes, setNotes] = useState("");
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/v1/assessments/${submissionId}/review`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ decision, notes }) });
    setMsg(res.ok ? "Decision recorded" : "Failed — reviewer role required");
    if (res.ok) window.location.reload();
  }
  return (
    <form onSubmit={submit} className="mt-3 space-y-3">
      <div><Label>Decision</Label><select value={decision} onChange={(e) => setDecision(e.target.value)} className="h-12 w-full rounded-input border border-line-strong px-3"><option>APPROVED</option><option>NEEDS_REVISION</option><option>REJECTED</option></select></div>
      <div><Label>Notes</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Reason for decision (stored in audit log)" /></div>
      <Button type="submit" className="w-full">Record decision</Button>
      {msg && <p className="text-sm text-dinort-gray600">{msg}</p>}
    </form>
  );
}
