"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
export function PostComposer() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/community/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, body }) });
    if (res.ok) { setMsg("Posted"); setTitle(""); setBody(""); window.location.reload(); }
    else setMsg("Log in to post");
  }
  return (
    <Card>
      <CardTitle>Share with the community</CardTitle>
      <CardDescription>Be useful, be kind, credit others. No spam, no harassment.</CardDescription>
      <form onSubmit={submit} className="mt-3 space-y-2">
        <Input placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea className="w-full rounded-input border border-line-strong p-3 text-sm" rows={3} placeholder="What's on your mind?" value={body} onChange={(e) => setBody(e.target.value)} required />
        <div className="flex items-center gap-3"><Button type="submit">Post</Button>{msg && <span className="text-sm text-dinort-gray600">{msg}</span>}</div>
      </form>
    </Card>
  );
}
