import Link from "next/link";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { PostComposer } from "./PostComposer";
import { MessagesSquare, Flag, Hash, Users, ArrowUpRight } from "lucide-react";

export const dynamic = "force-dynamic";

function relative(d: Date) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export default async function CommunityPage() {
  const [communities, posts, postCount, weekCount] = await Promise.all([
    db.community.findMany({ include: { _count: { select: { posts: true } } }, orderBy: { name: "asc" } }),
    db.post.findMany({ include: { author: true, community: true }, orderBy: { createdAt: "desc" }, take: 24 }),
    // Counting `posts.length` would silently cap at the page size (24) and
    // understate a busy community. Ask the database instead.
    db.post.count(),
    db.post.count({ where: { createdAt: { gte: new Date(Date.now() - 7 * 864e5) } } }),
  ]);

  const activeWeek = weekCount;

  return (
    <AppShell>
      <header className="border-b border-line pb-7">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="eyebrow">Community</p>
            <h1 className="mt-2.5 text-3xl display-tight text-balance sm:text-4xl">
              Where work gets seen before it gets graded.
            </h1>
            <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-muted">
              Post a draft, ask for a critique, find a collaborator. Collaboration is one of the six DNA axes —
              and it is measured from real threads, not from claims of teamwork.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/mentorship"><Button size="sm" variant="secondary">Find a mentor</Button></Link>
          </div>
        </div>

        <dl className="mt-7 grid grid-cols-3 divide-x divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {[
            { k: "Communities", v: communities.length },
            { k: "Posts", v: postCount },
            { k: "This week", v: activeWeek },
          ].map((s) => (
            <div key={s.k} className="px-5 py-4">
              <dt className="eyebrow">{s.k}</dt>
              <dd className="mt-1.5 font-display text-2xl tabular leading-none text-heading" style={{ fontWeight: 500 }}>{s.v}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        {/* Feed */}
        <div className="space-y-4">
          <PostComposer />

          {posts.length === 0 ? (
            <Card>
              <CardBody className="py-14 text-center">
                <MessagesSquare className="mx-auto h-6 w-6 text-muted" strokeWidth={1.5} />
                <p className="mt-3 text-sm font-medium text-heading">No posts yet</p>
                <p className="mx-auto mt-1.5 max-w-[42ch] text-xs leading-relaxed text-muted">
                  The first post is always the hardest. Share what you are working on and ask one specific question.
                </p>
              </CardBody>
            </Card>
          ) : (
            posts.map((p) => (
              <Card key={p.id}>
                <CardBody>
                  <div className="flex items-start gap-3">
                    <Avatar name={p.author?.name ?? "Member"} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-medium text-heading">{p.author?.name ?? "Member"}</span>
                        <span className="font-mono text-2xs text-muted">{relative(p.createdAt)}</span>
                        {p.community && <Badge variant="outline" className="ml-auto">{p.community.name}</Badge>}
                      </div>
                      {p.title && <p className="mt-2 text-[15px] font-medium leading-snug text-heading">{p.title}</p>}
                      <p className="mt-1.5 whitespace-pre-wrap text-[13.5px] leading-relaxed text-body">{p.body}</p>
                      <div className="mt-3 flex items-center gap-4">
                        <Link href="/reports" className="inline-flex items-center gap-1 text-2xs text-muted transition-colors hover:text-heading">
                          <Flag className="h-3 w-3" strokeWidth={2} /> Report
                        </Link>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))
          )}
        </div>

        {/* Rail */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Hash className="h-4 w-4 text-accent" strokeWidth={1.8} /> Communities
              </CardTitle>
            </CardHeader>
            <CardBody className="pt-3">
              {communities.length === 0 ? (
                <CardDescription>No communities created yet.</CardDescription>
              ) : (
                <ul className="divide-y divide-line">
                  {communities.map((c) => (
                    <li key={c.id} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm text-heading">{c.name}</span>
                        <span className="shrink-0 font-mono text-2xs text-muted">{c._count.posts}</span>
                      </div>
                      {c.description && <p className="mt-0.5 line-clamp-1 text-2xs text-muted">{c.description}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-4 w-4 text-accent" strokeWidth={1.8} /> How collaboration is scored
              </CardTitle>
            </CardHeader>
            <CardBody className="space-y-3 pt-3">
              <p className="text-xs leading-relaxed text-body">
                The Collaboration axis on your Learning DNA counts three real things, each read from a table:
              </p>
              <ul className="space-y-2">
                {[
                  ["Shared projects", "a project with more than one contributor"],
                  ["Posts written", "threads you started, not reactions"],
                  ["Mentor sessions", "completed, not booked"],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-start gap-2 text-xs text-body">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                    <span><span className="font-medium text-heading">{k}</span> — {v}</span>
                  </li>
                ))}
              </ul>
              <p className="text-2xs leading-relaxed text-muted">
                Nothing here is inferred from profile completeness. A silent account scores zero, and that is the honest answer.
              </p>
            </CardBody>
          </Card>

          <Link href="/mentorship">
            <Card interactive>
              <CardBody className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-heading">Mentorship</p>
                  <p className="mt-0.5 text-2xs text-muted">Sessions are recorded as evidence</p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" strokeWidth={2} />
              </CardBody>
            </Card>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
