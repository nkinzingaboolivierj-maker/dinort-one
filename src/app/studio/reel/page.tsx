"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Field } from "@/components/ui/input";
import { ScoreRing, Meter } from "@/components/ui/data";
import { Clapperboard, Play, Download, Loader2, Film, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ReelStudioPage() {
  const [data, setData] = useState<any>(null);
  const [title, setTitle] = useState("My showreel");
  const [target, setTarget] = useState(30);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      const r = await fetch("/api/v1/reels");
      const j = await r.json();
      if (j.success) setData(j.data);
    } catch { /* offline */ }
  };
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [busy]);

  const create = async () => {
    setBusy(true);
    setMsg(""); setErr("");
    try {
      const r = await fetch("/api/v1/reels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, targetSec: Number(target) }),
      });
      const j = await r.json();
      if (j.success) { setMsg(`Queued — ${j.data.driver === "bullmq" ? "worker" : "inline"} rendering.`); await load(); }
      else setErr(j?.error?.message ?? "Could not queue the render");
    } catch { setErr("Network error"); }
    finally { setBusy(false); }
  };

  const preview = data?.preview?.candidates ?? [];
  const reels = data?.reels ?? [];

  return (
    <AppShell>
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Studio · automation</p>
        <h1 className="mt-2.5 text-3xl display-tight sm:text-4xl">Reel Director</h1>
        <p className="mt-2.5 max-w-[66ch] text-sm leading-relaxed text-muted">
          A showreel cut from your own assessed submissions. Each clip is scored on shot energy (0.28),
          narration (0.22), assessment (0.26), audio health (0.12) and human verification (0.12) — and
          every pick prints the reason it was chosen.
        </p>
      </header>

      <div className="mt-7 grid gap-5 lg:grid-cols-[1fr_380px]">
        {/* Left: candidate plan */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Film className="h-4 w-4 text-accent" strokeWidth={1.8} /> Cut plan
              </CardTitle>
              <CardDescription>
                {preview.length
                  ? `${preview.length} candidate${preview.length === 1 ? "" : "s"} · ${data.preview.totalSec}s of footage`
                  : "No analysed submissions with stored video yet."}
              </CardDescription>
            </div>
            <Badge variant="outline" className="shrink-0 font-mono">
              target {data?.preview?.target ?? 60}s
            </Badge>
          </CardHeader>
          <CardBody className="pt-4">
            {preview.length === 0 ? (
              <div className="rounded-md border border-dashed border-line-strong p-8 text-center">
                <Clapperboard className="mx-auto h-7 w-7 text-muted" strokeWidth={1.5} />
                <p className="mt-3 text-sm font-medium text-heading">Nothing to cut yet</p>
                <p className="mx-auto mt-1.5 max-w-[42ch] text-xs leading-relaxed text-muted">
                  Upload a video submission and let the media worker finish. Once it has a transcript
                  and an assessment, it appears here as a candidate clip.
                </p>
                <Link href="/missions" className="mt-4 inline-block">
                  <Button size="sm" variant="secondary">Submit a mission</Button>
                </Link>
              </div>
            ) : (
              <ol className="divide-y divide-line">
                {preview.map((c: any, i: number) => (
                  <li key={c.submissionId} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line font-mono text-2xs text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-heading">{c.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{c.reason}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-2xs text-muted">
                        <span>in {c.inSec}s</span>
                        <span>len {c.clipSec}s</span>
                        {c.signals && (
                          <>
                            <span title="cuts per 10 seconds, normalised">energy {Number(c.signals.energy ?? 0).toFixed(2)}</span>
                            <span title="share of the clip that carries speech">speech {Math.round(Number(c.signals.speech ?? 0) * 100)}%</span>
                            <span title="mean assessment score">quality {Number(c.signals.quality ?? 0).toFixed(2)}</span>
                            <span title="audio health">audio {String(c.signals.audio ?? "—")}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0">
                      <ScoreRing value={c.score} size={54} thickness={4.5} />
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {/* The scoring model, drawn. Every reel can be audited against this. */}
            {preview.length > 0 && (
              <div className="mt-6 border-t border-line pt-5">
                <p className="eyebrow">How the score is built</p>
                <div className="mt-3 space-y-2.5">
                  {[
                    ["Shot energy", 0.28, "cuts per 10 s, normalised"],
                    ["Assessment", 0.26, "mean score from the evaluator"],
                    ["Narration", 0.22, "share of the clip with speech"],
                    ["Audio health", 0.12, "silence and peak levels"],
                    ["Human verification", 0.12, "reviewed work outranks unreviewed"],
                  ].map(([label, weight, note]) => (
                    <div key={label as string} className="flex items-center gap-3">
                      <span className="w-32 shrink-0 text-xs text-body">{label}</span>
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                        <div className="h-full rounded-full bg-ink-700 dark:bg-ink-300" style={{ width: `${Number(weight) * 100 * 3.4}%` }} />
                      </div>
                      <span className="w-10 shrink-0 text-right font-mono text-2xs tabular text-heading">{Number(weight).toFixed(2)}</span>
                      <span className="hidden w-44 shrink-0 text-2xs text-muted sm:block">{note}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Right: render controls + result */}
        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle>Render</CardTitle></CardHeader>
            <CardBody className="space-y-4 pt-4">
              <Field label="Title" htmlFor="reel-title">
                <Input id="reel-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="My showreel" />
              </Field>
              <Field label="Target length" hint={`${target}s`} htmlFor="reel-target">
                <input
                  id="reel-target"
                  type="range" min={10} max={120} step={5} value={target}
                  onChange={(e) => setTarget(Number(e.target.value))}
                  className="w-full accent-[rgb(var(--brand))]"
                />
              </Field>
              <Button onClick={create} disabled={busy || preview.length === 0} className="w-full">
                {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Rendering…</> : <><Play className="h-4 w-4" strokeWidth={2} /> Render showreel</>}
              </Button>
              {msg && <p className="text-xs text-jade-600 dark:text-jade-300">{msg}</p>}
              {err && <p className="text-xs text-crimson-600 dark:text-crimson-300">{err}</p>}
              <p className="text-2xs leading-relaxed text-muted">
                Renders at 1080p30 H.264 with 0.35&nbsp;s fades. Rate-limited to 6 per minute.
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Your reels</CardTitle>
              <Badge variant="outline" className="shrink-0 font-mono">{reels.length}</Badge>
            </CardHeader>
            <CardBody className="pt-3">
              {reels.length === 0 ? (
                <p className="text-xs text-muted">Nothing rendered yet.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {reels.map((r: any) => (
                    <li key={r.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium text-heading">{r.title}</p>
                        <Badge
                          variant={r.status === "COMPLETED" ? "success" : r.status === "FAILED" ? "danger" : "default"}
                          dot
                        >
                          {r.status.toLowerCase()}
                        </Badge>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-2xs text-muted">
                        {r.durationSec != null && <span>{Number(r.durationSec).toFixed(2)}s</span>}
                        {r.sizeBytes != null && <span>{(r.sizeBytes / 1024).toFixed(0)} KB</span>}
                        {r.renderMs != null && <span>{r.renderMs} ms</span>}
                        {r.picks?.length > 0 && <span>{r.picks.length} clips</span>}
                      </div>
                      {r.url && (
                        <div className="mt-2 flex gap-2">
                          <a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-heading underline decoration-line-strong underline-offset-4 hover:decoration-accent">
                            <Play className="h-3 w-3" strokeWidth={2} /> Watch
                          </a>
                          <a href={r.url} download className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-heading">
                            <Download className="h-3 w-3" strokeWidth={2} /> Download
                          </a>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
