"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
export function HiringBuilder({ organizationId }: { organizationId: string }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("JOB");
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/opportunities", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, description, type, organizationId, workMode: "REMOTE", currency: "USD", skillIds: [] }) });
    const json = await res.json();
    setMsg(res.ok ? "Draft published to your organization" : (json?.error?.message ?? "Failed"));
    if (res.ok) { setTitle(""); setDescription(""); }
  }
  return (
    <form onSubmit={submit} className="mt-3 space-y-2">
      <div><Label>Role title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Video Editor — Remote" required /></div>
      <div><Label>Brief</Label><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full rounded-input border border-line-strong p-3 text-sm" placeholder="What the person will do, how success is measured." /></div>
      <div><Label>Type</Label><select value={type} onChange={(e) => setType(e.target.value)} className="h-12 w-full rounded-input border border-line-strong px-3 text-sm">{["JOB","FREELANCE","CONTRACT","INTERNSHIP","SCHOLARSHIP"].map((t) => <option key={t}>{t}</option>)}</select></div>
      <Button type="submit" className="w-full">Publish listing</Button>
      {msg && <p className="text-sm text-body">{msg}</p>}
    </form>
  );
}
