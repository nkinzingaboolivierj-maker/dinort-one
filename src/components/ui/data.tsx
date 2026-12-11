"use client";

/**
 * DDL 2.0 data components.
 *
 * The point of these is honesty: every bar, ring and radar traces to a number
 * the API already returns, and the "no signal" state is rendered as a gap —
 * not a zero — so a missing measurement can never be mistaken for a bad score.
 */

import { cn } from "@/lib/utils";
import { useId } from "react";

const TONE = {
  brand: "rgb(var(--brand))",
  accent: "rgb(var(--accent))",
  jade: "rgb(49 155 116)",
  amber: "rgb(238 133 27)",
  crimson: "rgb(208 57 67)",
  muted: "rgb(var(--muted))",
} as const;
export type Tone = keyof typeof TONE;

/* -------------------------------------------------------------------------- */
/* Meter — a labelled 0–100 bar with an explicit no-signal state              */
/* -------------------------------------------------------------------------- */
export function Meter({
  label,
  value,
  tone = "brand",
  caption,
  noSignalLabel = "no signal yet",
  size = "md",
}: {
  label: string;
  value: number | null;
  tone?: Tone;
  caption?: string;
  noSignalLabel?: string;
  size?: "sm" | "md";
}) {
  // Accept both 0–1 ratios (API/DNA output) and 0–100 scores (form inputs).
  // Anything ≤ 1 is a ratio; above 1 it is already a percentage. Without this
  // the dashboard drew Craft 71 as a full bar, which is a lie.
  const pct = value === null ? 0 : Math.max(0, Math.min(100, Math.round(value <= 1 ? value * 100 : value)));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-heading">{label}</span>
        {value === null ? (
          <span className="text-2xs uppercase tracking-[0.12em] text-muted">{noSignalLabel}</span>
        ) : (
          <span className="font-mono text-xs tabular text-body">{pct}</span>
        )}
      </div>
      <div
        className={cn("relative mt-2 overflow-hidden rounded-full bg-line", size === "sm" ? "h-1" : "h-1.5")}
        role="meter"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        {value === null ? (
          // Dashes say "not measured". A 0-width bar would read as "measured zero".
          <div className="flex h-full w-full items-center gap-[3px] px-0.5 opacity-60">
            {Array.from({ length: 22 }).map((_, i) => (
              <span key={i} className="h-px flex-1 bg-muted/50" />
            ))}
          </div>
        ) : (
          <div
            className="h-full rounded-full transition-[width] duration-700 ease-editorial"
            style={{ width: `${pct}%`, backgroundColor: TONE[tone] }}
          />
        )}
      </div>
      {caption && <p className="mt-1.5 text-xs leading-relaxed text-muted">{caption}</p>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ScoreRing — single value, drawn with an SVG arc                            */
/* -------------------------------------------------------------------------- */
export function ScoreRing({
  value,
  size = 96,
  thickness = 7,
  label,
  sublabel,
  tone = "brand",
}: {
  value: number | null;
  size?: number;
  thickness?: number;
  label?: string;
  sublabel?: string;
  tone?: Tone;
}) {
  const id = useId().replace(/:/g, "");
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  // Same normalisation as Meter: ≤1 is a ratio, >1 is already a percentage.
  const pct = value === null ? 0 : Math.max(0, Math.min(1, value <= 1 ? value : value / 100));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs>
          <linearGradient id={`ring-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={TONE[tone]} stopOpacity="0.95" />
            <stop offset="100%" stopColor={TONE[tone]} stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--line))" strokeWidth={thickness} />
        {value !== null && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={`url(#ring-${id})`}
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct)}
            style={{ transition: "stroke-dashoffset .9s cubic-bezier(.22,.61,.36,1)" }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {value === null ? (
          <span className="text-2xs uppercase tracking-[0.14em] text-muted">no signal</span>
        ) : (
          <span className="font-display tabular text-[1.35rem] leading-none text-heading">{Math.round(pct * 100)}</span>
        )}
        {label && <span className="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted">{label}</span>}
        {sublabel && <span className="text-[10px] text-muted">{sublabel}</span>}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* RadarChart — six axes; unmeasured axes collapse to the centre with a gap   */
/* -------------------------------------------------------------------------- */
export function RadarChart({
  axes,
  size = 300,
  className,
}: {
  axes: { label: string; value: number | null }[];
  size?: number;
  className?: string;
}) {
  const cx = size / 2;
  const cy = size / 2;
  // Reserve real room for the labels: 96px of horizontal gutter on each side is
  // enough for "Collaboration" at 11px. Anything tighter clips the word, which is
  // exactly what made this chart unreadable the first time.
  const R = size / 2 - 96;
  const n = axes.length;
  const point = (i: number, radius: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius] as const;
  };
  const ringLevels = [0.25, 0.5, 0.75, 1];
  const measured = axes.every((a) => a.value !== null);
  const norm = (v: number) => Math.max(0, Math.min(1, v <= 1 ? v : v / 100));
  const poly = measured
    ? axes.map((a, i) => point(i, R * Math.max(0.04, norm(a.value as number))).join(",")).join(" ")
    : null;

  /**
   * Abbreviations are authored, not chopped. Slicing produced "Collaborat.",
   * which reads as a typo; "Collab" reads as a label. Full word lives in <title>.
   */
  const ABBREV: Record<string, string> = {
    Collaboration: "Collab",
    Communication: "Comms",
    Presentation: "Pres.",
    Concentration: "Focus",
    Consistency: "Consist.",
  };
  const short = (label: string) => ABBREV[label] ?? (label.length > 12 ? `${label.slice(0, 11)}…` : label);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={className} role="img" aria-label="Learning DNA radar">
      {ringLevels.map((lvl) => (
        <polygon
          key={lvl}
          points={axes.map((_, i) => point(i, R * lvl).join(",")).join(" ")}
          fill="none"
          stroke="rgb(var(--line))"
          strokeWidth={lvl === 1 ? 1 : 0.75}
        />
      ))}
      {axes.map((_, i) => {
        const [x, y] = point(i, R);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgb(var(--line))" strokeWidth={0.75} />;
      })}
      {poly && (
        <polygon points={poly} fill="rgb(var(--brand) / 0.10)" stroke="rgb(var(--brand))" strokeWidth={1.6} strokeLinejoin="round" />
      )}
      {axes.map((a, i) => {
        if (a.value === null) {
          const [x, y] = point(i, R);
          return <circle key={a.label} cx={x} cy={y} r={2.4} fill="none" stroke="rgb(var(--muted))" strokeWidth={1} strokeDasharray="2 2" />;
        }
        const [x, y] = point(i, R * Math.max(0.04, norm(a.value)));
        return <circle key={a.label} cx={x} cy={y} r={3.2} fill="rgb(var(--brand))" stroke="rgb(var(--surface))" strokeWidth={1.6} />;
      })}
      {/* Labels: anchored inside the viewBox, never clipped. */}
      {axes.map((a, i) => {
        const [x, y] = point(i, R + 22);
        const dx = x - cx;
        const anchor = dx > 8 ? "start" : dx < -8 ? "end" : "middle";
        const label = short(a.label);
        return (
          <g key={a.label}>
            <title>{`${a.label}: ${a.value === null ? "no signal" : Math.round(norm(a.value) * 100)}`}</title>
            <text x={x} y={y} textAnchor={anchor} className="fill-[rgb(var(--heading))]" style={{ fontSize: 11, fontWeight: 500 }}>
              {label}
            </text>
            <text x={x} y={y + 12} textAnchor={anchor} className="fill-[rgb(var(--muted))]" style={{ fontSize: 10 }}>
              {a.value === null ? "no signal" : Math.round(norm(a.value) * 100)}
            </text>
            <text
              x={x}
              y={y + 13}
              textAnchor={anchor}
              className="fill-[rgb(var(--muted))]"
              style={{ fontSize: 10, fontFamily: "var(--font-mono)" }}
            >
              {a.value === null ? "—" : Math.round((a.value <= 1 ? a.value : a.value / 100) * 100)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* SparkBars — compact history strip, used for momentum and consistency       */
/* -------------------------------------------------------------------------- */
export function SparkBars({
  values,
  labels,
  tone = "brand",
  height = 40,
}: {
  values: number[];
  labels?: string[];
  tone?: Tone;
  height?: number;
}) {
  const max = Math.max(1, ...values);
  return (
    <div className="flex items-end gap-[3px]" style={{ height }} aria-hidden>
      {values.map((v, i) => (
        <div
          key={i}
          title={labels?.[i] ? `${labels[i]}: ${v}` : String(v)}
          className="flex-1 rounded-[2px] transition-all duration-500 ease-editorial"
          style={{
            height: `${Math.max(4, (v / max) * 100)}%`,
            backgroundColor: v === 0 ? "rgb(var(--line))" : TONE[tone],
            opacity: v === 0 ? 1 : 0.35 + 0.65 * (v / max),
          }}
        />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* StatBlock — a metric with numerator/denominator and a unit                  */
/* -------------------------------------------------------------------------- */
export function StatBlock({
  label,
  value,
  unit,
  sub,
  tone = "brand",
}: {
  label: string;
  value: string | number | null;
  unit?: string;
  sub?: string;
  tone?: Tone;
}) {
  return (
    <div>
      <p className="eyebrow">{label}</p>
      <p className="mt-2 flex items-baseline gap-1.5">
        {value === null ? (
          <span className="font-display text-2xl text-muted">—</span>
        ) : (
          <span className="font-display text-3xl tabular leading-none text-heading" style={{ fontWeight: 500, letterSpacing: "-0.03em" }}>
            {value}
          </span>
        )}
        {unit && <span className="text-xs text-muted">{unit}</span>}
      </p>
      <div className="mt-2 h-0.5 w-6 rounded-full" style={{ backgroundColor: TONE[tone] }} />
      {sub && <p className="mt-2 text-xs leading-relaxed text-muted">{sub}</p>}
    </div>
  );
}
