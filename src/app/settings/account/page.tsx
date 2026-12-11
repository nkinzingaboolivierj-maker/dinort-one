"use client";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useState } from "react";
export default function AccountSettings() {
  const [msg, setMsg] = useState("");
  async function save(e: React.FormEvent) { e.preventDefault(); const res = await fetch("/api/v1/user/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ displayName: (e.target as any).displayName.value, bio: (e.target as any).bio.value }) }); setMsg(res.ok ? "Saved" : "Failed — log in first"); }
  async function exportData() { const res = await fetch("/api/v1/user/account/export"); const data = await res.json(); const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "dinort-data-export.json"; a.click(); }
  async function del() { const password = prompt("Enter password to delete account"); if (!password) return; const res = await fetch("/api/v1/user/account/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm: "DELETE", password }) }); alert(res.ok ? "Account deleted" : "Deletion failed"); }
  return <div className="space-y-6"><Card><CardTitle>Profile</CardTitle><CardDescription>Control what is private, visible to employers, public, or shared for a purpose.</CardDescription><form onSubmit={save} className="mt-4 space-y-4"><div><Label>Display name</Label><Input name="displayName" /></div><div><Label>Bio</Label><Input name="bio" /></div><Button type="submit">Save profile</Button>{msg && <span className="ml-3 text-sm">{msg}</span>}</form></Card><Card><CardTitle>Data export</CardTitle><CardDescription>Download your DINORT data: profile, skills, projects, portfolio, learning history, credentials.</CardDescription><Button className="mt-3" variant="secondary" onClick={exportData}>Download my data</Button></Card><Card><CardTitle>Delete account</CardTitle><CardDescription>Soft-delete + anonymize. Legal retention per policy. This cannot be undone.</CardDescription><Button className="mt-3" variant="secondary" onClick={del}>Delete my account</Button></Card></div>;
}
