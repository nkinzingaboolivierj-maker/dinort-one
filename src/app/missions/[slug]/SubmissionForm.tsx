"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Upload, CheckCircle2, Loader2 } from "lucide-react";

const TYPES = ["TEXT", "VIDEO", "IMAGE", "AUDIO", "PDF", "ZIP", "CODE", "URL"] as const;

export function SubmissionForm({ missionId }: { missionId: string }) {
  const [type, setType] = useState<string>("TEXT");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [disclosure, setDisclosure] = useState("NONE");
  const [phase, setPhase] = useState<"idle" | "uploading" | "submitting" | "done">("idle");
  const [uploadPct, setUploadPct] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  async function uploadFile(): Promise<{ key: string; url: string } | null> {
    if (!file) return null;
    setPhase("uploading");
    // XHR (not fetch) so real upload progress is available.
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `/api/v1/uploads?fileName=${encodeURIComponent(file.name)}`);
      xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
      xhr.upload.onprogress = (e) => { if (e.lengthComputable) setUploadPct(Math.round((e.loaded / e.total) * 100)); };
      xhr.onload = () => {
        try {
          const json = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300 && json.success) resolve({ key: json.data.key, url: json.data.url });
          else reject(new Error(json?.error?.message ?? "Upload failed"));
        } catch { reject(new Error("Upload failed")); }
      };
      xhr.onerror = () => reject(new Error("Network error during upload"));
      xhr.send(file);
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      let fileUrl: string | undefined;
      let storageKey: string | undefined;
      if (file) {
        const uploaded = await uploadFile();
        if (uploaded) { fileUrl = uploaded.url; storageKey = uploaded.key; }
      }
      setPhase("submitting");
      const body: any = { missionId, type, aiDisclosure: disclosure };
      if (type === "TEXT") body.text = text;
      else body.externalUrl = url || undefined;
      if (fileUrl) body.fileUrl = fileUrl;
      if (storageKey) body.storageKey = storageKey;
      if (file) { body.fileName = file.name; body.fileSize = file.size; body.mimeType = file.type; }

      const res = await fetch("/api/v1/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message ?? "Submission failed");
      setResult({ ...json.data, storageKey });
      setPhase("done");
      // Kick off the media pipeline for video/audio (real job, visible progress).
      if (["VIDEO", "AUDIO"].includes(type) && json.data?.id) {
        fetch(`/api/v1/submissions/${json.data.id}/media`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(() => null);
      }
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong");
      setPhase("idle");
    }
  }

  if (phase === "done" && result) {
    const score = result.assessment?.score != null ? Math.round(result.assessment.score * 100) : null;
    return (
      <div className="mt-4 rounded-xl border border-line p-4">
        <div className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-emerald-600" /><p className="font-medium">Submitted</p></div>
        <p className="mt-1 text-sm text-muted">
          Status: {result.status}
          {score != null ? ` · AI score ${score}%` : ""}
          {result.assessment?.model ? ` · ${result.assessment.model}` : ""}
          {["VIDEO", "AUDIO"].includes(type) ? " · media analysis queued" : ""}
        </p>
        <a className="mt-2 inline-block text-sm font-semibold text-heading underline" href={`/submissions/${result.id}`}>View submission &amp; analysis</a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-4">
      <div>
        <Label>Submission type</Label>
        <select value={type} onChange={(e) => setType(e.target.value)} className="h-14 w-full rounded-input border border-line-strong px-3">
          {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {type === "TEXT" ? (
        <div>
          <Label>Your work</Label>
          <textarea value={text} onChange={(e) => setText(e.target.value)} required rows={6} className="w-full rounded-input border border-line-strong p-3" placeholder="Describe what you built and how you approached it…" />
        </div>
      ) : (
        <>
          <div>
            <Label>File {["VIDEO","AUDIO","IMAGE","PDF","ZIP"].includes(type) ? "(uploaded securely, then analysed)" : "(optional)"}</Label>
            <label className="flex h-14 cursor-pointer items-center gap-2 rounded-input border border-dashed border-line-strong px-4 text-sm text-muted hover:border-line-strong">
              <Upload className="h-4 w-4" />
              <span className="truncate">{file ? `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB` : "Choose a file"}</span>
              <input type="file" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </label>
            {["VIDEO","AUDIO"].includes(type) && <p className="mt-1 text-xs text-muted">Video: up to 500 MB (mp4, mov, webm, mkv). Audio: up to 100 MB.</p>}
          </div>
          <div>
            <Label>Or a link (Drive, YouTube, GitHub, Figma)</Label>
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
          </div>
        </>
      )}

      <div>
        <Label>AI-work disclosure — required</Label>
        <select value={disclosure} onChange={(e) => setDisclosure(e.target.value)} className="h-14 w-full rounded-input border border-line-strong px-3">
          <option value="NONE">No AI used</option>
          <option value="MINOR">AI used for minor parts</option>
          <option value="SIGNIFICANT">Significant AI assistance</option>
          <option value="MOSTLY_AI">Mostly AI-generated</option>
        </select>
      </div>

      {phase === "uploading" && (
        <div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-line/60"><div className="h-2 rounded-full bg-brand transition-all" style={{ width: `${uploadPct}%` }} /></div>
          <p className="mt-1 text-xs text-muted">Uploading… {uploadPct}%</p>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={phase === "uploading" || phase === "submitting"}>
        {phase === "uploading" || phase === "submitting" ? <><Loader2 className="h-4 w-4 animate-spin" /> Working…</> : "Submit for assessment"}
      </Button>
    </form>
  );
}
