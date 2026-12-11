"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Film, Image as ImageIcon, Music, FileText, Layers, Clock, RefreshCw,
  CheckCircle2, AlertCircle, Loader2, Cpu, Mic, Volume2, Gauge,
} from "lucide-react";

type MediaData = {
  job: { status: string; stage: string; progress: number; attempts: number; durationMs: number | null; error: string | null; result: any } | null;
  assets: Record<string, { url: string; mimeType: string; sizeBytes: number; atSec?: number | null; sha256?: string | null }[]>;
  counts: Record<string, number>;
};

/** A fact row. Label in mono, value in mono, aligned — it reads as a measurement. */
function Fact({ k, v, sub }: { k: string; v: string; sub?: string }) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-2xs uppercase tracking-[0.12em] text-muted">{k}</p>
      <p className="mt-1 truncate font-mono text-[13px] tabular text-heading">{v}</p>
      {sub && <p className="mt-0.5 truncate text-2xs text-muted">{sub}</p>}
    </div>
  );
}

export function MediaAnalysis({ submissionId }: { submissionId: string }) {
  const [data, setData] = useState<MediaData | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/v1/submissions/${submissionId}/media`);
    const json = await res.json();
    if (json.success) setData(json.data);
    else setError(json?.error?.message ?? "Could not load media analysis");
  }, [submissionId]);

  useEffect(() => { load(); }, [load]);

  // Poll while the job is active (real state, not an animation).
  const jobStatus = data?.job?.status;
  useEffect(() => {
    if (!jobStatus || !["QUEUED", "RUNNING"].includes(jobStatus)) return;
    const id = setInterval(load, 2500);
    return () => clearInterval(id);
  }, [jobStatus, load]);

  async function rerun() {
    setBusy(true);
    const res = await fetch(`/api/v1/submissions/${submissionId}/media`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: "{}",
    });
    const json = await res.json();
    if (!res.ok) setError(json?.error?.message ?? "Re-run failed");
    setBusy(false);
    setTimeout(load, 800);
  }

  if (error) {
    return (
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Film className="h-4 w-4 text-accent" strokeWidth={1.8} /> Media analysis</CardTitle></CardHeader>
        <CardBody className="pt-3">
          <div className="flex items-start gap-2 rounded-md border border-crimson-500/25 bg-crimson-500/[0.06] p-3">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crimson-600 dark:text-crimson-400" strokeWidth={2} />
            <p className="text-xs leading-relaxed text-body">{error}</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Film className="h-4 w-4 text-accent" strokeWidth={1.8} /> Media analysis</CardTitle></CardHeader>
        <CardBody className="space-y-2 pt-3">
          <div className="h-3 w-1/3 animate-pulse rounded-xs bg-line" />
          <div className="h-16 animate-pulse rounded-md bg-line/60" />
        </CardBody>
      </Card>
    );
  }

  const job = data.job;
  const result = job?.result ?? {};
  const meta = result.metadata;
  const detection = result.detection;
  const keyframes = data.assets.KEYFRAME ?? [];
  const thumbs = data.assets.THUMBNAIL ?? [];
  const proxy = data.assets.PROXY?.[0];
  const transcript = data.assets.TRANSCRIPT?.[0];
  const report = data.assets.SCENE_REPORT?.[0];

  const isRunning = job && ["QUEUED", "RUNNING"].includes(job.status);

  const tone =
    job?.status === "COMPLETED" ? "success" as const
    : job?.status === "FAILED" ? "danger" as const
    : "warning" as const;

  return (
    <Card>
      <CardHeader>
        <div className="min-w-0">
          <CardTitle className="flex items-center gap-2">
            <Film className="h-4 w-4 text-accent" strokeWidth={1.8} /> Media analysis
          </CardTitle>
          <CardDescription>
            Local ffmpeg pipeline — metadata, proxy, shot detection, keyframes, audio extraction,
            then a voice-gated transcript. Every fact below is read from the file itself.
          </CardDescription>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {job && (
            <Badge variant={tone} dot>
              {job.status.toLowerCase()}
              {job.stage && job.status !== "COMPLETED" ? ` · ${job.stage}` : ""}
            </Badge>
          )}
          <Button size="sm" variant="ghost" onClick={rerun} disabled={busy}>
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} strokeWidth={2} /> Re-run
          </Button>
        </div>
      </CardHeader>

      <CardBody className="pt-1">
        {!job && (
          <div className="rounded-md border border-dashed border-line-strong px-4 py-10 text-center">
            <Cpu className="mx-auto h-5 w-5 text-muted" strokeWidth={1.5} />
            <p className="mt-2.5 text-sm font-medium text-heading">No analysis job yet</p>
            <p className="mx-auto mt-1.5 max-w-[42ch] text-xs leading-relaxed text-muted">
              Press re-run to process this submission. The worker extracts real measurements — it does not
              guess at quality.
            </p>
          </div>
        )}

        {isRunning && (
          <div className="rounded-md border border-line p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[13px] text-heading">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-muted" strokeWidth={2} />
                {job!.stage || "Queued"}
              </span>
              <span className="font-mono text-2xs tabular text-muted">attempt {job!.attempts}</span>
            </div>
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-line" role="meter" aria-valuenow={job!.progress} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-brand transition-[width] duration-500 ease-editorial" style={{ width: `${Math.max(job!.progress, 5)}%` }} />
            </div>
            <p className="mt-2 font-mono text-2xs tabular text-muted">{job!.progress}% complete</p>
          </div>
        )}

        {job?.status === "FAILED" && (
          <div className="rounded-md border border-crimson-500/25 bg-crimson-500/[0.06] p-4">
            <p className="flex items-center gap-2 text-[13px] font-medium text-heading">
              <AlertCircle className="h-3.5 w-3.5 text-crimson-600 dark:text-crimson-400" strokeWidth={2} /> Analysis failed
            </p>
            <p className="mt-1.5 break-words font-mono text-2xs leading-relaxed text-body">{job.error}</p>
          </div>
        )}

        {job?.status === "COMPLETED" && meta && (
          <div className="space-y-6">
            {/* Fact grid — the file's own numbers */}
            <section>
              <p className="mb-3 flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.14em] text-muted">
                <Gauge className="h-3 w-3" strokeWidth={2} /> Measured from file
              </p>
              <div className="grid grid-cols-2 gap-x-5 gap-y-4 rounded-md border border-line p-4 sm:grid-cols-4">
                <Fact k="Duration" v={`${meta.durationSec}s`} />
                <Fact k="Resolution" v={`${meta.width}×${meta.height}`} sub={meta.aspectRatio} />
                <Fact k="Frame rate" v={`${meta.fps} fps`} />
                <Fact k="Codec" v={(meta.codec ?? "—").toUpperCase()} />
                <Fact k="Bitrate" v={`${Math.round((meta.bitRate ?? 0) / 1000)} kbps`} />
                <Fact k="Audio" v={meta.hasAudio ? `${(meta.audioCodec ?? "—").toUpperCase()} · ${meta.audioChannels}ch` : "none"} />
                <Fact k="Processing" v={`${job.durationMs ? (job.durationMs / 1000).toFixed(1) : "?"} s`} />
                <Fact k="Attempts" v={String(job.attempts)} />
              </div>
            </section>

            {/* Shot detection */}
            {detection && (
              <section>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <p className="flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.14em] text-muted">
                    <Layers className="h-3 w-3" strokeWidth={2} /> Shots
                  </p>
                  <span className="font-mono text-[13px] tabular text-heading">{detection.shots?.length ?? 0}</span>
                  <span className="font-mono text-2xs text-muted">
                    threshold {detection.sceneThreshold} · {detection.sampledFrames} frames scanned
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(detection.shots ?? []).map((s: any) => (
                    <span key={s.index} className="rounded-full border border-line px-2 py-0.5 font-mono text-2xs tabular text-body">
                      #{s.index} <span className="text-muted">{s.startSec}–{s.endSec}s</span>
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Proxy */}
            {proxy && (
              <section>
                <p className="mb-2 font-mono text-2xs uppercase tracking-[0.14em] text-muted">Preview proxy</p>
                <video
                  src={proxy.url}
                  controls
                  preload="metadata"
                  className="w-full rounded-md border border-line bg-ink-950"
                  style={{ maxHeight: 380 }}
                />
              </section>
            )}

            {/* Keyframes */}
            {keyframes.length > 0 && (
              <section>
                <p className="mb-2 flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.14em] text-muted">
                  <ImageIcon className="h-3 w-3" strokeWidth={2} /> Keyframes — one per shot
                  <span className="tabular text-heading">{keyframes.length}</span>
                </p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                  {keyframes.map((k) => (
                    <figure key={k.url} className="overflow-hidden rounded-sm border border-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={k.url} alt={`Keyframe at ${k.atSec}s`} className="aspect-video w-full object-cover" loading="lazy" />
                      <figcaption className="border-t border-line bg-line/30 px-1.5 py-1 font-mono text-[9.5px] tabular text-muted">
                        {k.atSec}s
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* Contact sheet */}
            {thumbs.length > 0 && (
              <section>
                <p className="mb-2 flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.14em] text-muted">
                  <Clock className="h-3 w-3" strokeWidth={2} /> Contact sheet
                </p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {thumbs.map((t) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={t.url} src={t.url} alt={`Thumbnail at ${t.atSec}s`} className="h-16 shrink-0 rounded-sm border border-line object-cover" loading="lazy" />
                  ))}
                </div>
              </section>
            )}

            {/* Artefacts */}
            <section>
              <p className="mb-2 font-mono text-2xs uppercase tracking-[0.14em] text-muted">Artefacts</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {transcript ? (
                  <a href={transcript.url} target="_blank" rel="noreferrer"
                     className="flex items-center gap-2.5 rounded-md border border-line p-3 transition-colors hover:border-line-strong hover:bg-line/30">
                    <FileText className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
                    <span className="min-w-0 flex-1 truncate text-[13px] text-heading">Transcript</span>
                    <Badge variant="outline">{result.transcript?.available ? result.transcript.provider : "unavailable"}</Badge>
                  </a>
                ) : (
                  <div className="flex items-center gap-2.5 rounded-md border border-dashed border-line-strong p-3">
                    <Music className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
                    <span className="text-[13px] text-muted">No audio track — transcript skipped</span>
                  </div>
                )}
                {report && (
                  <a href={report.url} target="_blank" rel="noreferrer"
                     className="flex items-center gap-2.5 rounded-md border border-line p-3 transition-colors hover:border-line-strong hover:bg-line/30">
                    <Layers className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
                    <span className="min-w-0 flex-1 truncate text-[13px] text-heading">Scene report</span>
                    <Badge variant="outline">audit · json</Badge>
                  </a>
                )}
              </div>
            </section>

            {/* Honesty about what did not happen */}
            {result.transcript && !result.transcript.available && (
              <div className="flex items-start gap-3 rounded-md border border-line bg-line/25 p-3.5">
                <Mic className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={2} />
                <p className="text-xs leading-relaxed text-body">
                  <span className="font-medium text-heading">No transcript was invented.</span>{" "}
                  {result.transcript.reason ?? "Audio was extracted, but no transcription provider was available."}
                  {" "}The pipeline runs a voice-activity gate first, so silence never becomes words.
                </p>
              </div>
            )}

            {result.transcript?.available && (
              <div className="flex items-start gap-3 rounded-md border border-line bg-line/25 p-3.5">
                <Volume2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={2} />
                <p className="text-xs leading-relaxed text-body">
                  <span className="font-medium text-heading">Transcribed locally.</span>{" "}
                  Duration, shots and keyframes are ffmpeg facts; the transcript came from {result.transcript.provider}.
                  Both are recorded separately so a reviewer can tell which is which.
                </p>
              </div>
            )}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
