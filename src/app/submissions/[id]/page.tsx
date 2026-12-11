import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { currentUser } from "@/lib/session";
import { FileText, Video, Image as ImageIcon, Music, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function SubmissionPage({ params }: { params: { id: string } }) {
  const user = await currentUser();
  if (!user) redirect("/signin");
  const sub = await db.submission.findUnique({
    where: { id: params.id },
    include: { assessments: { orderBy: { createdAt: "desc" } }, mission: { include: { skills: { include: { skill: true } } } } },
  });
  if (!sub) notFound();
  const isOwner = sub.userId === user.id;
  const isReviewer = ["ADMIN", "REVIEWER", "MODERATOR"].includes(user.role);
  if (!isOwner && !isReviewer) notFound();
  const a = sub.assessments[0];
  const icon = sub.type === "VIDEO" ? Video : sub.type === "IMAGE" ? ImageIcon : sub.type === "AUDIO" ? Music : FileText;
  const Icon = icon;
  const score = a?.score != null ? Math.round(a.score * 100) : null;
  const confidence = a?.confidence != null ? Math.round(a.confidence * 100) : null;
  const output: any = a?.output ?? {};
  return (
    <AppShell>
      <Link href={sub.mission ? `/missions/${sub.mission.slug}` : "/missions"} className="text-sm text-muted hover:underline">← Back to mission</Link>
      <div className="mt-3 mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2"><Icon className="h-5 w-5 text-heading" /><h1 className="text-2xl font-bold tracking-tight">{sub.mission?.title ?? "Submission"}</h1></div>
          <p className="mt-1 text-sm text-muted">{sub.type} · submitted {new Date(sub.createdAt).toLocaleString()} · AI disclosure: {sub.aiDisclosure.replace(/_/g, " ").toLowerCase()}</p>
        </div>
        <Badge variant={sub.status === "APPROVED" ? "success" : sub.status === "NEEDS_REVISION" ? "warning" : sub.status === "REJECTED" ? "danger" : "navy"}>{sub.status.replace(/_/g, " ")}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {sub.text && <Card><CardTitle>Submitted work</CardTitle><p className="mt-2 whitespace-pre-wrap text-sm text-body">{sub.text}</p></Card>}
          {sub.fileUrl && (
            <Card>
              <CardTitle>Attached asset</CardTitle>
              <CardDescription>{sub.fileName ?? sub.fileUrl}</CardDescription>
              <a className="mt-3 inline-block text-sm font-semibold text-heading underline" href={sub.fileUrl} target="_blank" rel="noreferrer">Open asset</a>
            </Card>
          )}
          {["VIDEO", "AUDIO"].includes(sub.type) && <MediaAnalysis submissionId={sub.id} />}
          <Card>
            <div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-heading" /><CardTitle>AI assessment</CardTitle></div>
            <CardDescription>AI provides evidence, not destiny. Every assessment is auditable and may require human review.</CardDescription>
            {!a ? (
              <p className="mt-3 text-sm text-muted">No assessment yet — processing.</p>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-line/40 p-3"><p className="text-xs text-muted">Score</p><p className="text-2xl font-bold">{score}%</p></div>
                  <div className="rounded-xl bg-line/40 p-3"><p className="text-xs text-muted">Confidence</p><p className="text-2xl font-bold">{confidence}%</p></div>
                  <div className="rounded-xl bg-line/40 p-3"><p className="text-xs text-muted">Status</p><p className="mt-1 text-sm font-semibold">{a.status.replace(/_/g, " ")}</p></div>
                </div>
                <div className="mt-4 space-y-3">
                  {(output.criteria ?? []).map((c: any) => (
                    <div key={c.key} className="rounded-xl border border-line p-3">
                      <div className="flex items-center justify-between text-sm font-medium"><span>{c.label}</span><span>{Math.round(c.score * 100)}%</span></div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-line/60"><div className="h-1.5 rounded-full bg-brand" style={{ width: `${Math.round(c.score * 100)}%` }} /></div>
                      <ul className="mt-2 space-y-1 text-xs text-muted">{c.evidence.map((e: string, i: number) => <li key={i}>• {e}</li>)}</ul>
                    </div>
                  ))}
                </div>
                {output.improvements?.length > 0 && (
                  <div className="mt-4"><p className="text-sm font-semibold">Improve next time</p><ul className="mt-1 space-y-1 text-sm text-body">{output.improvements.map((i: string, k: number) => <li key={k} className="flex gap-2"><AlertCircle className="mt-0.5 h-4 w-4 text-amber-500" />{i}</li>)}</ul></div>
                )}
                {output.strengths?.length > 0 && (
                  <div className="mt-4"><p className="text-sm font-semibold">Strengths</p><ul className="mt-1 space-y-1 text-sm text-body">{output.strengths.map((s: string, k: number) => <li key={k} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />{s}</li>)}</ul></div>
                )}
                {a.status === "NEEDS_REVIEW" && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">This assessment is queued for human review. Confidence or score thresholds require a human decision.</p>}
              </>
            )}
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardTitle>Audit trail</CardTitle>
            <CardDescription>Full provenance stored for every assessment.</CardDescription>
            {a ? (
              <dl className="mt-3 space-y-2 text-sm">
                {[["Agent", a.agent], ["Model", `${a.model} ${a.modelVersion ?? ""}`], ["Prompt version", a.promptVersion], ["Rubric version", a.rubricVersion], ["Latency", `${a.latencyMs ?? 0} ms`], ["Cost", `${((a.costMinor ?? 0) / 100).toFixed(2)}`], ["Human decision", a.finalDecision ?? "pending"]].map(([k, v]) => (
                  <div key={k as string} className="flex justify-between gap-3"><dt className="text-muted">{k}</dt><dd className="text-right font-medium">{String(v ?? "—")}</dd></div>
                ))}
              </dl>
            ) : <CardDescription>Waiting…</CardDescription>}
          </Card>
          {sub.mission && (
            <Card>
              <CardTitle>Skills in play</CardTitle>
              <div className="mt-2 flex flex-wrap gap-1.5">{sub.mission.skills.map((s) => <Badge key={s.id}>{s.skill.name}</Badge>)}</div>
              <CardDescription className="mt-3">Skills move from self-reported → demonstrated → verified only with evidence + human review.</CardDescription>
            </Card>
          )}
          {isReviewer && <ReviewActions submissionId={sub.id} />}
        </div>
      </div>
    </AppShell>
  );
}
function ReviewActions({ submissionId }: { submissionId: string }) {
  return (
    <Card>
      <CardTitle>Human review</CardTitle>
      <CardDescription>Approve, request revision, or reject. Your decision and notes are stored next to the AI output.</CardDescription>
      {/* client component */}
      <ReviewForm submissionId={submissionId} />
    </Card>
  );
}
import { ReviewForm } from "./ReviewForm";
import { MediaAnalysis } from "@/components/media/MediaAnalysis";
