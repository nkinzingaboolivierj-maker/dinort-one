import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

type Variant = "default" | "navy" | "success" | "warning" | "danger" | "sponsored" | "outline" | "accent";

/**
 * Status badges use a dot + tint rather than a solid fill. Solid chips shout;
 * a dot reads as state at a glance without competing with the content.
 */
export function Badge({
  className,
  variant = "default",
  dot = false,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: Variant; dot?: boolean }) {
  const variants: Record<Variant, string> = {
    default: "bg-line/60 text-body",
    navy: "bg-brand text-brand-fg",
    success: "bg-jade-50 text-jade-700 dark:bg-jade-500/15 dark:text-jade-300",
    warning: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
    danger: "bg-crimson-50 text-crimson-600 dark:bg-crimson-500/15 dark:text-crimson-300",
    sponsored: "border border-line-strong bg-line/40 text-body dark:border-line-strong dark:bg-line/30 dark:text-body",
    outline: "border border-line-strong bg-transparent text-body",
    accent: "bg-accent text-accent-fg",
  };
  const dots: Record<Variant, string> = {
    default: "bg-muted", navy: "bg-brand-fg", success: "bg-jade-500", warning: "bg-amber-500",
    danger: "bg-crimson-500", sponsored: "bg-body", outline: "bg-muted", accent: "bg-accent-fg",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-2xs font-medium",
        variants[variant],
        className,
      )}
      {...props}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dots[variant])} aria-hidden />}
      {props.children}
    </span>
  );
}
