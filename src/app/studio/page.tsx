import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { currentUser } from "@/lib/session";
import { hasEntitlement } from "@/lib/entitlements";
import { CourseComposer } from "./CourseComposer";
import { ArrowUpRight, Clapperboard, Library, Lock, ShieldCheck, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

const RULES = [
  { k: "Draft is private", v: "Only you can see it until it passes review." },
  { k: "Review checks claims", v: "Every skill a course claims is cross-checked against the skill graph." },
  { k: "Published is searchable", v: "It enters search and the Learn catalogue immediately." },
  { k: "Sponsored must be labelled", v: "Paid placements carry a visible sponsored mark. Always." },
];

export default async function StudioPage() {
  const user = await currentUser();
  if (!user) redirect("/signin");

  const plan = user.subscription?.plan ?? "FREE";
  const canPublish = hasEntitlement(plan, "publish_course");

  const [myCourses, skills, reels] = await Promise.all([
    db.course.findMany({
      where: { creatorId: user.id },
      include: { _count: { select: { modules: true, enrollments: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.skill.findMany({ orderBy: { name: "asc" }, take: 100 }),
    db.portfolioReel.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const published = myCourses.filter((c) => c.status === "PUBLISHED").length;
  const enrolments = myCourses.reduce((n, c) => n + c._count.enrollments, 0);

  return (
    <AppShell>
      <header className="border-b border-line pb-7">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="eyebrow">Creator Studio</p>
            <h1 className="mt-2.5 text-3xl display-tight text-balance sm:text-4xl">
              Publish the path, not the credential.
            </h1>
            <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-muted">
              AI can draft a syllabus outline, but it never silently publishes anything. A course structures
              learning; it cannot grant verified status — only assessed work from a learner does that.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/studio/reel">
              <Button size="sm" variant="secondary"><Clapperboard className="h-3.5 w-3.5" strokeWidth={1.8} /> Reel Director</Button>
            </Link>
          </div>
        </div>

        <dl className="mt-7 grid grid-cols-2 divide-x divide-line overflow-hidden rounded-lg border border-line bg-surface sm:grid-cols-4">
          {[
            { k: "Your courses", v: myCourses.length },
            { k: "Published", v: published },
            { k: "Enrolments", v: enrolments },
            { k: "Plan", v: plan },
          ].map((s) => (
            <div key={s.k} className="px-5 py-4">
              <dt className="eyebrow">{s.k}</dt>
              <dd className={`mt-1.5 tabular leading-none text-heading ${typeof s.v === "number" ? "font-display text-2xl" : "font-mono text-lg"}`}
                  style={typeof s.v === "number" ? { fontWeight: 500 } : undefined}>
                {s.v}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <CourseComposer canPublish={canPublish} plan={plan} skills={skills.map((s) => ({ id: s.id, name: s.name }))} />

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Library className="h-4 w-4 text-accent" strokeWidth={1.8} /> Your courses
              </CardTitle>
              <span className="font-mono text-2xs text-muted">{myCourses.length}</span>
            </CardHeader>
            <CardBody className="pt-3">
              {myCourses.length === 0 ? (
                <div className="rounded-md border border-dashed border-line-strong px-4 py-10 text-center">
                  <p className="text-sm font-medium text-heading">No courses yet</p>
                  <p className="mx-auto mt-1.5 max-w-[42ch] text-xs leading-relaxed text-muted">
                    Start with one module and three lessons. A short course that maps to a real skill outperforms
                    a long one that maps to none.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {myCourses.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-heading">{c.title}</p>
                        <p className="mt-0.5 font-mono text-2xs text-muted">
                          {c._count.modules} modules · {c._count.enrollments} enrolled
                        </p>
                      </div>
                      <Badge variant={c.status === "PUBLISHED" ? "success" : c.status === "DRAFT" ? "default" : "warning"} dot>
                        {String(c.status).toLowerCase()}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-accent" strokeWidth={1.8} /> Publishing rules
              </CardTitle>
            </CardHeader>
            <CardBody className="pt-3">
              <ul className="divide-y divide-line">
                {RULES.map((r) => (
                  <li key={r.k} className="py-2.5 first:pt-0 last:pb-0">
                    <p className="text-xs font-medium text-heading">{r.k}</p>
                    <p className="mt-0.5 text-2xs leading-relaxed text-muted">{r.v}</p>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clapperboard className="h-4 w-4 text-accent" strokeWidth={1.8} /> Recent reels
              </CardTitle>
              <Link href="/studio/reel" className="shrink-0 text-xs font-medium text-heading hover:underline underline-offset-4">Open</Link>
            </CardHeader>
            <CardBody className="pt-3">
              {reels.length === 0 ? (
                <CardDescription>
                  No reels rendered yet. The Reel Director cuts a showreel from assessed submissions — every clip traceable.
                </CardDescription>
              ) : (
                <ul className="divide-y divide-line">
                  {reels.map((r: any) => (
                    <li key={r.id} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                      <span className="truncate text-sm text-heading">{r.title ?? "Untitled reel"}</span>
                      <Badge variant={r.status === "COMPLETED" ? "success" : r.status === "FAILED" ? "danger" : "warning"} dot>
                        {String(r.status).toLowerCase()}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          {!canPublish && (
            <div className="flex items-start gap-3 rounded-xl border border-line bg-line/25 p-4">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={2} />
              <div>
                <p className="text-xs font-medium text-heading">Drafting is open. Publishing needs Plus.</p>
                <p className="mt-1 text-2xs leading-relaxed text-muted">
                  You can compose and save courses on the free plan. The publish step requires the
                  <span className="font-mono text-body"> publish_course </span> entitlement.
                </p>
                <Link href="/pricing" className="mt-2 inline-block text-2xs font-medium text-heading underline underline-offset-4">
                  Compare plans <ArrowUpRight className="inline h-2.5 w-2.5" strokeWidth={2.5} />
                </Link>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 rounded-xl border border-line bg-line/25 p-4">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={2} />
            <p className="text-2xs leading-relaxed text-body">
              <span className="font-medium text-heading">AI drafts, you decide.</span>{" "}
              Generated outlines are labelled as suggestions and never auto-published. The same rule applies to
              transcripts, captions and course descriptions.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
