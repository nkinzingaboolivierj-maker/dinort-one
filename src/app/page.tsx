import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DinortMark, Wordmark, StageRibbon } from "@/components/brand/marks";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  ArrowRight, ArrowUpRight, Clapperboard, Dna, Radar, ShieldCheck, Sparkles, Search,
  GraduationCap, Briefcase, Fingerprint,
} from "lucide-react";

export const metadata = { title: "DINORT ONE — One Platform. Infinite Opportunities." };

/** The three claims are ordered by how hard they are to fake. */
const PILLARS = [
  {
    n: "01",
    icon: Clapperboard,
    title: "Reel Director",
    line: "A showreel cut from your own assessed work.",
    body: "Every clip is scored on shot energy, narration, assessment and audio health — then the reel explains each cut. 1080p, rendered in about a second.",
    href: "/studio/reel",
    link: "Open the studio",
    screenshot: true,
  },
  {
    n: "02",
    icon: Dna,
    title: "Learning DNA",
    line: "Six axes that cannot be padded.",
    body: "Craft, Depth, Consistency, Range, Momentum, Collaboration — measured from assessments, evidence and ISO weeks. Ten pieces of work in one week is still one week.",
    href: "/passport/dna",
    link: "See the axes",
    screenshot: false,
  },
  {
    n: "03",
    icon: Radar,
    title: "Opportunity Radar",
    line: "Which two skills stand between you and the job.",
    body: "Readiness is 60% skill coverage and 40% evidence similarity, both shown. Every gap resolves to the exact course or mission that closes it.",
    href: "/opportunities/radar",
    link: "Scan the radar",
    screenshot: false,
  },
];

const LOOP = [
  { icon: GraduationCap, label: "Learn", desc: "Courses and missions mapped to real skills." },
  { icon: ShieldCheck, label: "Prove", desc: "AI assessment with a human override, always auditable." },
  { icon: Fingerprint, label: "Verify", desc: "Credentials bound to artefacts, not to a résumé line." },
  { icon: Briefcase, label: "Work", desc: "Matched on evidence, with the maths shown." },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-canvas">
      {/* ------------------------------------------------------------------ */}
      <header className="sticky top-0 z-50 border-b border-line/70 bg-canvas/80 backdrop-blur-xl">
        <div className="shell flex h-16 items-center justify-between gap-6">
          <Link href="/" className="ring-focus rounded-md">
            <Wordmark />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-body md:flex" aria-label="Primary">
            <Link href="/learn" className="transition-colors hover:text-heading">Learn</Link>
            <Link href="/opportunities" className="transition-colors hover:text-heading">Opportunities</Link>
            <Link href="/studio/reel" className="transition-colors hover:text-heading">Studio</Link>
            <Link href="/search" className="transition-colors hover:text-heading">Search</Link>
            <Link href="/pricing" className="transition-colors hover:text-heading">Pricing</Link>
          </nav>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Link href="/signin" className="hidden sm:block">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* ---------------------------------------------------------------- */}
        {/* Hero                                                             */}
        {/* ---------------------------------------------------------------- */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-grid-fade" aria-hidden />

          <div className="shell relative grid items-start gap-14 pb-24 pt-20 sm:pt-28 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
           <div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="outline" dot className="border-line-strong">
                v5 · design language 2.0 · every surface
              </Badge>
              <span className="mono-label">Built in Kigali · used everywhere</span>
            </div>

            <h1 className="mt-7 max-w-[19ch] text-5xl leading-[1.02] display-tight sm:text-6xl lg:text-[5.1rem]">
              Skills you can{" "}
              <span className="relative whitespace-nowrap">
                prove
                <svg className="absolute -bottom-1 left-0 w-full" height="10" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden>
                  <path d="M1 7c40-5 90-6 198-3" stroke="rgb(var(--accent))" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85" />
                </svg>
              </span>
              , not just list.
            </h1>

            <p className="mt-7 max-w-[46ch] text-lg leading-relaxed text-body">
              DINORT ONE is one ecosystem for learning, proving and working. Every claim on
              your passport traces back to an artefact that was actually assessed — a cut,
              a transcript, a score, a reviewer.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/signup">
                <Button size="lg">
                  Start free <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Button>
              </Link>
              <Link href="/search">
                <Button size="lg" variant="secondary">
                  <Search className="h-4 w-4" strokeWidth={1.8} /> Search opportunities
                </Button>
              </Link>
            </div>

            <div className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-6 border-t border-line pt-7">
              <div>
                <p className="mono-label">The loop</p>
                <StageRibbon className="mt-2.5" active={1} />
              </div>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-xs text-muted">
                <span><span className="font-mono text-heading tabular">101</span> tests</span>
                <span><span className="font-mono text-heading tabular">42</span> pages</span>
                <span><span className="font-mono text-heading tabular">3.1s</span> video → transcript</span>
                <span><span className="font-mono text-heading tabular">65 MB</span> of local models</span>
              </div>
            </div>
           </div>

           {/* A specimen passport — the product's central object, shown rather than described. */}
           <aside className="relative hidden lg:block" aria-label="Career Passport specimen">
             <div className="absolute -inset-x-6 -top-6 bottom-6 rounded-3xl bg-gradient-to-br from-accent/25 via-transparent to-transparent blur-2xl" aria-hidden />
             <div className="surface-raised relative animate-slide-up overflow-hidden shadow-xl dark:border-ink-700">
               <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                 <span className="mono-label">career passport</span>
                 <span className="inline-flex items-center gap-1.5 text-2xs font-medium text-jade-600 dark:text-jade-300">
                   <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} /> verified
                 </span>
               </div>
               <div className="px-5 pb-5 pt-4">
                 <div className="flex items-center gap-3">
                   <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-800 font-semibold text-white">DU</span>
                   <div className="min-w-0">
                     <p className="truncate text-sm font-semibold text-heading">Demo User</p>
                     <p className="truncate text-xs text-muted">Filmmaker &amp; editor · Kigali, RW</p>
                   </div>
                 </div>

                 <div className="mt-4 grid grid-cols-3 gap-2 border-y border-line py-3 text-center">
                   {[
                     ["12", "skills"],
                     ["5", "assessed"],
                     ["0.86", "readiness"],
                   ].map(([v, l]) => (
                     <div key={l}>
                       <p className="font-display text-lg tabular leading-none text-heading">{v}</p>
                       <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted">{l}</p>
                     </div>
                   ))}
                 </div>

                 <div className="mt-4 space-y-2.5">
                   {[
                     ["Craft", 0.74],
                     ["Consistency", 1.0],
                     ["Collaboration", 0.6],
                   ].map(([label, v]) => (
                     <div key={label as string}>
                       <div className="flex items-baseline justify-between">
                         <span className="text-xs text-body">{label}</span>
                         <span className="font-mono text-[10px] tabular text-muted">{Math.round(Number(v) * 100)}</span>
                       </div>
                       <div className="mt-1 h-1 overflow-hidden rounded-full bg-line">
                         <div
                           className="h-full rounded-full bg-ink-700 dark:bg-ink-300"
                           style={{ width: `${Number(v) * 100}%` }}
                         />
                       </div>
                     </div>
                   ))}
                 </div>

                 <div className="mt-4 flex flex-wrap gap-1.5">
                   {["Video Editing", "Color Grading", "Storytelling"].map((s) => (
                     <span key={s} className="rounded-full bg-line/70 px-2 py-0.5 text-[10px] font-medium text-body">{s}</span>
                   ))}
                 </div>
               </div>
               <div className="border-t border-line bg-line/30 px-5 py-2.5">
                 <p className="font-mono text-[10px] leading-relaxed text-muted">DINORT-VER-000001 · evidence-bound</p>
               </div>
             </div>
           </aside>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Pillars — asymmetric, numbered, not a card grid                   */}
        {/* ---------------------------------------------------------------- */}
        <section className="shell pb-8">
          <div className="flex items-end justify-between gap-6 border-b border-line pb-5">
            <h2 className="max-w-[24ch] text-3xl display-tight">
              Three things a normal platform cannot claim.
            </h2>
            <p className="hidden max-w-[34ch] text-sm leading-relaxed text-muted sm:block">
              Each one is built on data the platform already owns — which is why none of
              them can be faked by a competitor with better copywriting.
            </p>
          </div>

          <div className="divide-y divide-line">
            {PILLARS.map((p) => (
              <Link
                key={p.title}
                href={p.href}
                className="group grid gap-6 py-9 transition-colors sm:grid-cols-[88px_1fr_auto] sm:items-start sm:gap-10"
              >
                <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2 sm:pt-1">
                  <span className="font-mono text-2xs tracking-[0.18em] text-muted">{p.n}</span>
                  <p.icon className="h-[18px] w-[18px] text-accent" strokeWidth={1.6} />
                </div>
                <div className="max-w-[62ch]">
                  <h3 className="text-xl text-heading">{p.title}</h3>
                  <p className="mt-1.5 text-base font-medium text-body">{p.line}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{p.body}</p>
                </div>
                <div className="flex items-center gap-2 self-start pt-1 text-sm font-medium text-heading sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                  {p.link}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 ease-editorial group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.8} />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* The loop — four columns with real rules                           */}
        {/* ---------------------------------------------------------------- */}
        <section className="bleed-x border-y border-line bg-surface">
          <div className="shell py-16">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {LOOP.map((s, i) => (
                <div key={s.label} className="relative">
                  <div className="flex items-center gap-2.5">
                    <s.icon className="h-[18px] w-[18px] text-accent" strokeWidth={1.7} />
                    <span className="eyebrow">{s.label}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{s.desc}</p>
                  <span className="mt-4 block font-mono text-2xs text-line-strong">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Honesty strip                                                     */}
        {/* ---------------------------------------------------------------- */}
        <section className="shell py-20">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
            <div>
              <p className="eyebrow">What we refuse to do</p>
              <h2 className="mt-4 max-w-[22ch] text-3xl display-tight">
                A transcript that invents words is worse than no transcript.
              </h2>
              <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-body">
                Whisper returned <span className="font-mono text-sm text-heading">&ldquo;(phone ringing)&rdquo;</span> for a
                440 Hz test tone — a confident caption for audio with no speech at all. So the
                pipeline now runs a voice-activity gate before the model, and non-speech returns
                <em> available: false</em> with the measured reason.
              </p>
              <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-body">
                The same rule runs through the product: missing data renders as{" "}
                <span className="font-medium text-heading">&ldquo;no signal&rdquo;</span>, never as a flattering zero.
              </p>
              <Link href="/pricing" className="mt-7 inline-flex items-center gap-1.5 text-sm font-medium text-heading underline decoration-line-strong underline-offset-4 hover:decoration-accent">
                Read the honest limitations <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </Link>
            </div>

            {/* A live-looking specimen card, built from the real measured numbers */}
            <div className="surface-raised overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <span className="mono-label">media job · specimen</span>
                <Badge variant="success" dot>verified</Badge>
              </div>
              <dl className="divide-y divide-line">
                {[
                  ["Transcript", "22 words · 2 timed segments"],
                  ["Delivery", "120 wpm · 0 fillers · good pace"],
                  ["Audio health", "peak −1.9 dBFS · healthy"],
                  ["Assets", "6 keyframes · proxy · WAV · scene report"],
                  ["Processing", "3.1 s end-to-end"],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 px-5 py-3">
                    <dt className="text-xs text-muted">{k}</dt>
                    <dd className="text-right text-sm text-heading tabular">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="border-t border-line bg-line/30 px-5 py-3">
                <p className="font-mono text-2xs leading-relaxed text-muted">
                  provider=local · model=Xenova/whisper-tiny.en · vad=accept
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Closing CTA                                                       */}
        {/* ---------------------------------------------------------------- */}
        <section className="bleed-x border-t border-ink-800 bg-ink-950 text-white">
          <div className="shell relative overflow-hidden py-20">
            <div className="pointer-events-none absolute -right-20 -top-20 opacity-[0.10]" aria-hidden>
              <svg width="480" height="480" viewBox="0 0 32 32" fill="none">
                <path
                  d="M9.5 22.5V13.2M13.7 22.5V10.4M17.9 22.5V12.1M22.1 22.5V8.7"
                  stroke="rgb(var(--brand-fg))" strokeWidth="0.7" strokeLinecap="round"
                />
                <circle cx="16" cy="16" r="12.6" stroke="rgb(var(--brand-fg))" strokeWidth="0.28" />
                <circle cx="16" cy="16" r="8.4" stroke="rgb(var(--brand-fg))" strokeWidth="0.2" />
                <circle cx="16" cy="16" r="3.2" stroke="rgb(var(--brand-fg))" strokeWidth="0.2" />
              </svg>
            </div>
            <div className="relative max-w-[46ch]">
              <p className="font-mono text-2xs uppercase tracking-[0.16em] text-white/45">DINORT GROUP</p>
              <h2 className="mt-4 text-4xl text-white display-tight">
                Start with one piece of work. Leave with proof.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-white/65">
                Free to begin. No degree required. Works on a phone, offline-tolerant,
                and every score explains itself.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/signup">
                  <Button size="lg" className="!bg-surface !text-ink-950 hover:!bg-white/90">
                    Create your passport <ArrowRight className="h-4 w-4" strokeWidth={2} />
                  </Button>
                </Link>
                <Link href="/learn">
                  <Button size="lg" variant="ghost" className="!text-white/75 hover:!bg-white/10 hover:!text-white">
                    Browse courses
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-canvas">
        <div className="shell flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <Wordmark />
          <nav className="flex flex-wrap gap-x-7 gap-y-2 text-xs text-muted" aria-label="Footer">
            <Link href="/learn" className="hover:text-heading">Learn</Link>
            <Link href="/opportunities" className="hover:text-heading">Opportunities</Link>
            <Link href="/community" className="hover:text-heading">Community</Link>
            <Link href="/pricing" className="hover:text-heading">Pricing</Link>
            <Link href="/signin" className="hover:text-heading">Log in</Link>
          </nav>
          <p className="text-xs text-muted">© {new Date().getFullYear()} DINORT GROUP</p>
        </div>
      </footer>
    </div>
  );
}
