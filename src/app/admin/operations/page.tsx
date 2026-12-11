"use client";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Activity, Film, Search, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";

export default function OperationsPage() {
  const [media, setMedia] = useState<any>(null);
  const [index, setIndex] = useState<any>(null);
  const [recon, setRecon] = useState<any>(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");

  async function load() {
    const [m, i] = await Promise.all([
      fetch("/api/v1/admin/media-jobs").then((r) => r.json()).catch(() => null),
      fetch("/api/v1/admin/semantic-index").then((r) => r.json()).catch(() => null),
    ]);
    if (m?.success) setMedia(m.data); else if (m && !m.success) setErr(m?.error?.message ?? "admin access required");
    if (i?.success) setIndex(i.data);
  }
  useEffect(() => { load(); }, []);

  async function act(kind: "index" | "reconcile") {
    setBusy(kind); setErr("");
    const url = kind === "index" ? "/api/v1/admin/semantic-index" : "/api/v1/admin/reconcile";
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    const json = await res.json();
    if (json.success) { kind === "index" ? setIndex({ ...index, ...json.data, total: json.data.total }) : setRecon(json.data); load(); }
    else setErr(json?.error?.message ?? "Failed");
    setBusy("");
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Operations</h1>
        <p className="mt-2 text-muted">Live state of the media pipeline, semantic index and payment reconciliation. Nothing here is decorative.</p>
      </div>
      {err && <div className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{err}</div>}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2"><Film className="h-5 w-5 text-heading" /><CardTitle>Media pipeline</CardTitle></div>
            <Button size="sm" variant="secondary" onClick={load}><RefreshCw className="h-3.5 w-3.5" /> Refresh</Button>
          </div>
          <CardDescription className="mt-1">ffmpeg analysis for video and audio submissions.</CardDescription>
          {media ? (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={media.workerConfigured ? "success" : "default"}>queue: {media.queue}</Badge>
                <Badge variant={media.ffmpegConfigured ? "success" : "danger"}>ffmpeg {media.ffmpegConfigured ? "ready" : "missing"}</Badge>
                <Badge>avg {media.averageDurationMs} ms</Badge>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {["QUEUED", "RUNNING", "COMPLETED", "FAILED"].map((s) => (
                  <div key={s} className="rounded-xl bg-line/40 p-2.5 text-center">
                    <p className="text-xs text-muted">{s}</p>
                    <p className="text-lg font-bold">{media.counts?.[s] ?? 0}</p>
                  </div>
                ))}
              </div>
              {media.recent?.length > 0 && (
                <ul className="mt-3 divide-y divide-dinort-gray100 text-sm">
                  {media.recent.slice(0, 6).map((j: any) => (
                    <li key={j.id} className="flex items-center justify-between gap-2 py-2">
                      <span className="truncate">{j.type} · {j.submissionId.slice(0, 8)}…</span>
                      <span className="flex items-center gap-2">
                        {j.durationMs != null && <span className="text-xs text-muted">{j.durationMs} ms</span>}
                        <Badge variant={j.status === "COMPLETED" ? "success" : j.status === "FAILED" ? "danger" : "navy"}>{j.status}</Badge>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {media.failures?.length > 0 && (
                <div className="mt-3 rounded-xl bg-red-50 p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-red-800"><AlertCircle className="h-3.5 w-3.5" />Recent failures</p>
                  <ul className="mt-1 space-y-1 text-xs text-red-700">{media.failures.slice(0, 3).map((f: any) => <li key={f.id} className="truncate">{f.error}</li>)}</ul>
                </div>
              )}
            </>
          ) : <CardDescription className="mt-3">Loading…</CardDescription>}
        </Card>

        <Card>
          <div className="flex items-center gap-2"><Search className="h-5 w-5 text-heading" /><CardTitle>Semantic index</CardTitle></div>
          <CardDescription className="mt-1">Hybrid retrieval: vectors + keywords + verified boost.</CardDescription>
          {index ? (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="navy">{index.provider}</Badge>
                <Badge>{index.model}</Badge>
                <Badge>{index.dimensions}d</Badge>
                <Badge variant="success">{index.total} vectors</Badge>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {Object.entries(index.indexed ?? {}).map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-line/40 p-2.5 text-center">
                    <p className="text-[10px] uppercase text-muted">{k}</p>
                    <p className="text-lg font-bold">{String(v)}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted">{index.note}</p>
              <Button className="mt-3" size="sm" onClick={() => act("index")} disabled={busy === "index"}>
                {busy === "index" ? "Re-indexing…" : "Rebuild index"}
              </Button>
            </>
          ) : <CardDescription className="mt-3">Loading…</CardDescription>}
        </Card>
      </div>

      <Card className="mt-4">
        <div className="flex items-center gap-2"><Activity className="h-5 w-5 text-heading" /><CardTitle>Payment reconciliation</CardTitle></div>
        <CardDescription className="mt-1">Finds payments a provider settled but DINORT never applied (missed webhooks). Safe to run repeatedly.</CardDescription>
        <Button className="mt-3" size="sm" onClick={() => act("reconcile")} disabled={busy === "reconcile"}>
          {busy === "reconcile" ? "Reconciling…" : "Run reconciliation"}
        </Button>
        {recon && (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {[["checked", recon.checked], ["settled", recon.settled], ["failed", recon.failed], ["pending", recon.stillPending], ["skipped", recon.skipped]].map(([k, v]) => (
              <div key={k as string} className="rounded-xl bg-line/40 p-2.5 text-center">
                <p className="text-xs text-muted">{k}</p>
                <p className="text-lg font-bold">{String(v)}</p>
              </div>
            ))}
          </div>
        )}
        {recon?.details?.length > 0 && (
          <ul className="mt-3 space-y-1 text-xs text-dinort-gray600">
            {recon.details.slice(0, 5).map((d: any, i: number) => (
              <li key={i} className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-dinort-gray400" />{d.provider} · {d.action}{d.reason ? ` — ${d.reason}` : ""}</li>
            ))}
          </ul>
        )}
      </Card>
    </AppShell>
  );
}
