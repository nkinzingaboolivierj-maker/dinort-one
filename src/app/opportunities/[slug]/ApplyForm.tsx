"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/input";
export function ApplyForm({ opportunityId }: { opportunityId: string }) {
  const [coverNote, setCoverNote] = useState("");
  const [state, setState] = useState("");
  async function apply(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    const res = await fetch(`/api/v1/opportunities/${opportunityId}/apply`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ coverNote }) });
    setState(res.ok ? "done" : "error");
    if (res.ok) window.location.reload();
  }
  if (state === "done") return <p className="mt-3 text-sm text-emerald-700">Application submitted.</p>;
  return (
    <form onSubmit={apply} className="mt-3 space-y-3">
      <div><Label>Cover note (optional)</Label><textarea value={coverNote} onChange={(e) => setCoverNote(e.target.value)} rows={4} className="w-full rounded-input border border-line-strong p-3 text-sm" placeholder="Why you're a strong fit — point to evidence." /></div>
      <Button type="submit" className="w-full" disabled={state === "loading"}>{state === "loading" ? "Submitting…" : "Apply with my passport"}</Button>
      {state === "error" && <p className="text-sm text-red-600">Could not submit — try again.</p>}
    </form>
  );
}
