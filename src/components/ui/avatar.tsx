import { cn } from "@/lib/utils";

/**
 * Deterministic tint per name — two people with the same initials still look
 * different, which matters in community views.
 */
const TINTS = [
  "bg-ink-800 text-white",
  "bg-accent text-accent-fg",
  "bg-jade-600 text-white",
  "bg-ink-600 text-white",
  "bg-crimson-500 text-white",
  "bg-amber-600 text-white",
];

export function Avatar({
  name,
  src,
  size = "md",
  className,
}: { name: string; src?: string | null; size?: "xs" | "sm" | "md" | "lg" | "xl"; className?: string }) {
  const initials = name.trim().split(/\s+/).map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "?";
  const sizes = { xs: "h-6 w-6 text-[10px]", sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-14 w-14 text-base", xl: "h-20 w-20 text-xl" };
  const tint = TINTS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
  if (src) {
    return <img src={src} alt={name} className={cn("rounded-full object-cover", sizes[size], className)} />;
  }
  return (
    <span
      className={cn("inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold", tint, sizes[size], className)}
      aria-label={name}
      title={name}
    >
      {initials}
    </span>
  );
}
