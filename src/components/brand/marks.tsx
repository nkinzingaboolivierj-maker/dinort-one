import { cn } from "@/lib/utils";

/**
 * The DINORT mark — a "D" whose counter is a seven-rung ladder.
 *
 * The seven rungs are the product's loop (Learn → Build → Prove → Verify →
 * Connect → Work → Grow). The accent rung is the fourth — Verify — because that
 * is the moment a claim becomes evidence, which is the only thing this platform
 * actually sells. Drawn as a D first so the mark reads as a letter at 16px; the
 * ladder is what you notice at 32px and above.
 */
export function DinortMark({ className, size = 28 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={cn("shrink-0", className)} aria-hidden>
      <rect width="32" height="32" rx="8" fill="currentColor" />
      {/* the D: one stem, one bowl */}
      <path
        d="M10.5 8.8v14.4"
        stroke="rgb(var(--surface))"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M10.5 8.8h4.1a7.2 7.2 0 0 1 0 14.4h-4.1"
        stroke="rgb(var(--surface))"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
      {/* the ladder inside the counter — the fourth rung carries the accent */}
      <path d="M17.2 12.4v2.1" stroke="rgb(var(--surface))" strokeWidth="1.1" strokeLinecap="round" opacity="0.9" />
      <path d="M19.5 11.6v3.7" stroke="rgb(var(--accent))" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M21.8 12.4v2.1" stroke="rgb(var(--surface))" strokeWidth="1.1" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}

export function Wordmark({ className, showMark = true }: { className?: string; showMark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {showMark && <DinortMark className="text-brand" />}
      <span className="flex flex-col leading-none">
        <span className="font-sans text-[15px] font-semibold tracking-[-0.015em] text-heading">
          DINORT<span className="ml-1 text-muted">ONE</span>
        </span>
        <span className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.22em] text-muted">DINORT GROUP</span>
      </span>
    </span>
  );
}

/**
 * The stage ribbon. Used in the hero and the dashboard.
 * The active stage is derived from real evidence, so a new learner sees "Learn"
 * highlighted and a verified one sees "Work".
 */
const STAGES = ["Learn", "Build", "Prove", "Verify", "Connect", "Work", "Grow"] as const;

export function StageRibbon({ active = 0, className }: { active?: number; className?: string }) {
  return (
    <ol className={cn("flex flex-wrap items-center gap-x-1 gap-y-2", className)} aria-label="Your stage">
      {STAGES.map((s, i) => (
        <li key={s} className="flex items-center gap-1">
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-2xs font-medium tracking-wide transition-colors",
              i === active ? "bg-brand text-brand-fg" : i < active ? "text-body" : "text-muted",
            )}
          >
            {s}
          </span>
          {i < STAGES.length - 1 && (
            <span className={cn("h-px w-3", i < active ? "bg-accent" : "bg-line-strong")} aria-hidden />
          )}
        </li>
      ))}
    </ol>
  );
}
