import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "secondary" | "ghost" | "link" | "accent" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

/**
 * One button. The press is a 1px settle with a shadow change, not a scale pop —
 * scaling type looks cheap at small sizes and fights the optical alignment.
 */
export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ className, variant = "primary", size = "md", loading = false, children, disabled, ...props }, ref) => {
    const variants: Record<Variant, string> = {
      primary:
        "bg-brand text-brand-fg shadow-xs hover:bg-brand/90 hover:shadow-sm active:translate-y-px active:shadow-xs",
      secondary:
        "border border-line-strong bg-surface text-heading shadow-xs hover:border-muted/60 hover:bg-raised active:translate-y-px",
      ghost: "text-body hover:bg-line/50 hover:text-heading active:bg-line/70",
      link: "text-heading underline decoration-line-strong decoration-1 underline-offset-[5px] hover:decoration-accent",
      accent:
        "bg-accent text-accent-fg shadow-xs hover:brightness-[1.06] hover:shadow-sm active:translate-y-px",
      danger:
        "bg-crimson-500 text-white shadow-xs hover:bg-crimson-600 active:translate-y-px",
    };
    const sizes: Record<Size, string> = {
      sm: "h-8 gap-1.5 px-3 text-sm",
      md: "h-10 gap-2 px-4 text-sm",
      lg: "h-12 gap-2.5 px-6 text-base",
      icon: "h-10 w-10",
    };
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "ring-focus relative inline-flex select-none items-center justify-center whitespace-nowrap rounded-button font-medium",
          "transition-[background-color,border-color,box-shadow,transform,filter] duration-150 ease-editorial",
          "disabled:pointer-events-none disabled:opacity-45",
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";
