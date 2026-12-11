"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label, Field } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Check, X, Lock, Search, ArrowRight } from "lucide-react";

/**
 * Course composer.
 *
 * Skills are chosen from the real skill graph, capped at five, and searchable —
 * an unfiltered list of one hundred chips is a wall, not a control. The counter
 * and the disabled state both state the rule rather than hiding it.
 */
export function CourseComposer({
  canPublish,
  plan,
  skills,
}: {
  canPublish: boolean;
  plan: string;
  skills: { id: string; name: string }[];
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0");
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const MAX = 5;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q ? skills.filter((s) => s.name.toLowerCase().includes(q)) : skills;
    return base.slice(0, 40);
  }, [skills, query]);

  const chosen = skills.filter((s) => selected.includes(s.id));
  const canSubmit = title.trim().length >= 3 && !busy;

  function toggle(id: string) {
    setSelected((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < MAX ? [...cur, id] : cur,
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/v1/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        priceMinor: Math.round(Number(price) * 100),
        currency: "USD",
        skillIds: selected,
      }),
    });
    const json = await res.json();
    setBusy(false);
    if (res.ok) {
      setMsg({ kind: "ok", text: "Draft created — find it under your courses below." });
      setTitle("");
      setDescription("");
      setSelected([]);
      setQuery("");
    } else {
      setMsg({ kind: "err", text: json?.error?.message ?? "Could not create the draft." });
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="min-w-0">
          <CardTitle>New course draft</CardTitle>
          <CardDescription>
            {canPublish
              ? "You can draft and publish. Publishing still goes through review."
              : `Plan ${plan} can draft but not publish — the publish step needs Plus or higher.`}
          </CardDescription>
        </div>
        <Badge variant={canPublish ? "success" : "warning"} dot className="shrink-0">
          {canPublish ? "can publish" : "draft only"}
        </Badge>
      </CardHeader>

      <CardBody className="pt-4">
        <form onSubmit={submit} className="space-y-5">
          <Field label="Title" hint="What the learner gets, in one line.">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} placeholder="e.g. Colour grading for documentary" />
          </Field>

          <div>
            <Label htmlFor="course-desc">Description</Label>
            <textarea
              id="course-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What the course covers, and which artefact the learner will produce at the end."
              className="w-full rounded-input border border-line-strong bg-surface p-3 text-sm text-heading placeholder:text-muted focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/12"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-[180px_1fr] sm:items-start">
            <Field label="Price (USD)" hint="0 makes it free.">
              <Input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
            </Field>
            <div className="rounded-md border border-line bg-line/25 p-3">
              <p className="text-2xs leading-relaxed text-muted">
                <span className="font-medium text-heading">A course never grants verified status.</span>{" "}
                Claiming a skill here only means the course teaches it. The learner still has to submit work and have it assessed.
              </p>
            </div>
          </div>

          {/* Skill picker */}
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <Label htmlFor="skill-search">Skills taught</Label>
              <span className={`font-mono text-2xs tabular ${selected.length === MAX ? "text-accent" : "text-muted"}`}>
                {selected.length}/{MAX}
              </span>
            </div>

            {chosen.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {chosen.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggle(s.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand px-2.5 py-1 text-2xs font-medium text-brand-fg"
                  >
                    {s.name}
                    <X className="h-2.5 w-2.5" strokeWidth={3} />
                  </button>
                ))}
              </div>
            )}

            <div className="relative mt-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" strokeWidth={2} />
              <input
                id="skill-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={skills.length > 12 ? "Search the skill graph…" : "Pick skills"}
                className="h-9 w-full rounded-input border border-line-strong bg-surface pl-9 pr-3 text-[13px] text-heading placeholder:text-muted focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/12"
              />
            </div>

            <div className="mt-2 flex max-h-[148px] flex-wrap gap-1.5 overflow-y-auto rounded-md border border-line p-2.5">
              {filtered.length === 0 ? (
                <p className="px-1 py-2 text-2xs text-muted">No skill matches “{query}”.</p>
              ) : (
                filtered.map((s) => {
                  const on = selected.includes(s.id);
                  const full = !on && selected.length >= MAX;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggle(s.id)}
                      disabled={full}
                      className={[
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-2xs transition-colors duration-100",
                        on ? "border-brand bg-brand text-brand-fg"
                          : full ? "cursor-not-allowed border-line text-muted/50"
                          : "border-line text-body hover:border-line-strong hover:bg-line/50",
                      ].join(" ")}
                    >
                      {on && <Check className="h-2 w-2" strokeWidth={3.5} />}
                      {s.name}
                    </button>
                  );
                })
              )}
            </div>
            {selected.length >= MAX && (
              <p className="mt-1.5 text-2xs text-muted">Five is the limit — a course that claims everything verifies nothing.</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <Button type="submit" disabled={!canSubmit} loading={busy}>
              Create draft <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Button>
            {!canPublish && (
              <span className="inline-flex items-center gap-1.5 text-2xs text-muted">
                <Lock className="h-3 w-3" strokeWidth={2} /> publishing locked
              </span>
            )}
            {msg && (
              <span className={`text-xs ${msg.kind === "ok" ? "text-jade-700 dark:text-jade-400" : "text-crimson-600 dark:text-crimson-400"}`}>
                {msg.text}
              </span>
            )}
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
