"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const SUGGESTIONS = ["remote video editing jobs", "documentary editor", "Blender courses", "mentors in design", "scholarship software engineering", "colorist contract"];

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function run(query: string) {
    if (!query.trim()) return;
    setLoading(true); setError("");
    try {
      const res = await fetch(`/api/v1/search?q=${encodeURIComponent(query)}`);
      const json = await res.json();
      if (json.success) setData(json.data); else setError("Search failed");
    } catch { setError("Network error"); }
    setLoading(false);
  }

  useEffect(() => { const p = new URLSearchParams(window.location.search).get("q"); if (p) { setQ(p); run(p); } }, []);

  const r = data?.results;
  return (
    <AppShell>
      <h1 className="text-3xl font-bold tracking-tight">Universal Search</h1>
      <p className="mt-2 max-w-2xl text-muted">People, jobs, courses, skills, projects, companies, communities, mentors, events — in natural language. Sponsored results are always labeled.</p>
      <form onSubmit={(e) => { e.preventDefault(); run(q); }} className="mt-5 flex max-w-2xl gap-2">
        <div className="relative flex-1"><Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder='Try: "I need a remote documentary editor"' className="h-14 w-full rounded-input border border-line-strong pl-11 pr-4" /></div>
        <Button type="submit" disabled={loading}>{loading ? "Searching…" : "Search"}</Button>
      </form>
      {!data && (
        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => <button key={s} onClick={() => { setQ(s); run(s); }}><Badge className="cursor-pointer px-3 py-1.5">{s}</Badge></button>)}
        </div>
      )}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {data && (
        <div className="mt-6 space-y-6">
          <Card>
            <div className="flex flex-wrap items-center gap-2"><Sparkles className="h-5 w-5 text-heading" /><CardTitle>Interpretation</CardTitle><Badge variant="navy">{data.intent.replace(/_/g, " ")}</Badge><span className="text-sm text-muted">{data.total} results</span></div>
            <CardDescription className="mt-2">{data.explanation}</CardDescription>
            {data.sponsored?.length > 0 && <div className="mt-3"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Sponsored — labeled</p><div className="mt-1 flex flex-wrap gap-2">{data.sponsored.map((s: any) => <Badge key={s.id} variant="sponsored">{s.title}</Badge>)}</div></div>}
          </Card>

          {r?.opportunities?.length > 0 && (
            <section><h2 className="mb-2 text-lg font-semibold">Opportunities</h2><div className="grid gap-3 sm:grid-cols-2">{r.opportunities.map((o: any) => (
              <Link key={o.id} href={`/opportunities/${o.slug}`}><Card className="h-full"><div className="flex items-center gap-2"><Badge>{o.type}</Badge><Badge>{o.workMode}</Badge>{o.organization?.verified && <Badge variant="success">Verified org</Badge>}</div><CardTitle className="mt-2">{o.title}</CardTitle><CardDescription className="line-clamp-2">{o.description}</CardDescription><div className="mt-2 flex flex-wrap gap-1">{o.skills?.slice(0,3).map((s: any) => <span key={s.id} className="rounded-full bg-line/60 px-2 py-0.5 text-xs">{s.skill.name}</span>)}</div></Card></Link>
            ))}</div></section>
          )}
          {r?.courses?.length > 0 && (
            <section><h2 className="mb-2 text-lg font-semibold">Courses</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{r.courses.map((c: any) => (
              <Link key={c.id} href={`/learn/${c.slug}`}><Card className="h-full"><Badge>Course</Badge><CardTitle className="mt-2">{c.title}</CardTitle><CardDescription className="line-clamp-2">{c.description}</CardDescription></Card></Link>
            ))}</div></section>
          )}
          {r?.people?.length > 0 && (
            <section><h2 className="mb-2 text-lg font-semibold">People</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{r.people.map((p: any) => (
              <Card key={p.id}><CardTitle>{p.profile?.displayName ?? p.name}</CardTitle><CardDescription>{p.profile?.headline ?? "DINORT member"}</CardDescription><div className="mt-2 flex flex-wrap gap-1">{p.skills?.slice(0,3).map((s: any) => <span key={s.id} className="rounded-full bg-line/60 px-2 py-0.5 text-xs">{s.skill.name}</span>)}</div></Card>
            ))}</div></section>
          )}
          {r?.skills?.length > 0 && (
            <section><h2 className="mb-2 text-lg font-semibold">Skills</h2><div className="flex flex-wrap gap-2">{r.skills.map((s: any) => <Badge key={s.id} variant="navy">{s.name}</Badge>)}</div></section>
          )}
          {r?.communities?.length > 0 && (
            <section><h2 className="mb-2 text-lg font-semibold">Communities</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{r.communities.map((c: any) => <Card key={c.id}><CardTitle>{c.name}</CardTitle><CardDescription>{c._count?.posts ?? 0} posts</CardDescription></Card>)}</div></section>
          )}
          {data.total === 0 && <Card><CardTitle>No results</CardTitle><CardDescription>Try broader words, or search in Kinyarwanda, French or Swahili — intent detection is language-aware.</CardDescription></Card>}
        </div>
      )}
    </AppShell>
  );
}
