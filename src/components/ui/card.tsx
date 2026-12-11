import { cn } from "@/lib/utils";
import { HTMLAttributes, forwardRef } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  /** `flat` = hairline only, `raised` = shadow, `inset` = subtle fill (for nested blocks). */
  tone?: "flat" | "raised" | "inset";
  /** Interactive cards get a lift and a border shift, never a colour flash. */
  interactive?: boolean;
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, tone = "flat", interactive = false, ...props }, ref) => {
    const tones = {
      flat: "border-line bg-surface",
      raised: "border-line bg-raised shadow-sm",
      inset: "border-transparent bg-line/40",
    };
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-lg border transition-[box-shadow,border-color,transform] duration-200 ease-editorial",
          tones[tone],
          interactive &&
            "cursor-pointer hover:-translate-y-px hover:border-line-strong hover:shadow-md focus-within:border-line-strong",
          className,
        )}
        {...props}
      />
    );
  },
);
Card.displayName = "Card";

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-start justify-between gap-4 p-5 pb-0", className)} {...props} />;
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-center gap-3 border-t border-line px-5 py-3", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("font-sans text-base font-semibold tracking-[-0.01em] text-heading", className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mt-1 text-sm leading-relaxed text-muted", className)} {...props} />;
}
