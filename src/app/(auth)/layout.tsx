import Link from "next/link";
import { Wordmark, DinortMark } from "@/components/brand/marks";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ShieldCheck, Dna, Radar } from "lucide-react";

const CLAIMS = [
  { icon: ShieldCheck, title: "Evidence, not assertions", body: "Every verified skill traces to an artefact that was assessed and reviewed." },
  { icon: Dna, title: "A signature you cannot pad", body: "Six axes measured from real rows. Missing data prints as no signal." },
  { icon: Radar, title: "The gap, named", body: "Readiness shows its maths, and every missing skill resolves to a next step." },
];

/**
 * Auth shell: the argument on the left, the form on the right.
 * On mobile the argument collapses to a single line so the form stays above the fold.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* ---------------------------------------------------------------- */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-ink-950 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden>
          <svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice" fill="none">
            <path d="M9.5 22.5V13.2M13.7 22.5V10.4M17.9 22.5V12.1M22.1 22.5V8.7" stroke="white" strokeWidth="0.35" strokeLinecap="round" />
            <circle cx="16" cy="16" r="12.6" stroke="white" strokeWidth="0.12" />
            <circle cx="16" cy="16" r="8.4" stroke="white" strokeWidth="0.09" />
            <circle cx="16" cy="16" r="4" stroke="white" strokeWidth="0.06" />
          </svg>
        </div>
        <div className="pointer-events-none absolute -left-24 top-1/3 h-[420px] w-[420px] rounded-full bg-accent/10 blur-3xl" aria-hidden />

        <div className="relative">
          <Link href="/" className="inline-block">
            <span className="flex items-center gap-2.5">
              <DinortMark size={30} className="text-white" />
              <span className="flex flex-col leading-none">
                <span className="text-[15px] font-semibold tracking-[-0.015em]">DINORT <span className="text-white/55">ONE</span></span>
                <span className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.22em] text-white/45">DINORT GROUP</span>
              </span>
            </span>
          </Link>
        </div>

        <div className="relative max-w-[42ch]">
          <p className="font-mono text-2xs uppercase tracking-[0.18em] text-white/40">
            Learn → Build → Prove → Verify → Connect → Work → Grow
          </p>
          <h2 className="mt-5 font-display text-[2.6rem] leading-[1.06] text-white" style={{ fontWeight: 380, letterSpacing: "-0.03em" }}>
            A passport that is earned, not filled in.
          </h2>
          <ul className="mt-9 space-y-5">
            {CLAIMS.map((c) => (
              <li key={c.title} className="flex gap-3.5">
                <c.icon className="mt-0.5 h-[17px] w-[17px] shrink-0 text-accent" strokeWidth={1.6} />
                <div>
                  <p className="text-sm font-medium text-white">{c.title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-white/55">{c.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center justify-between border-t border-white/10 pt-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
            194 tests · 48 pages · 51 API routes
          </p>
          <p className="text-[11px] text-white/35">© {new Date().getFullYear()} DINORT GROUP</p>
        </div>
      </aside>

      {/* ---------------------------------------------------------------- */}
      <div className="flex flex-col bg-canvas">
        <div className="flex h-16 items-center justify-between px-6 lg:px-12">
          <Link href="/" className="lg:invisible"><Wordmark /></Link>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center px-6 pb-16 lg:px-12">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
