import { cn } from "@/lib/utils";
import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef, useId } from "react";

const base =
  "w-full rounded-input border border-line-strong bg-surface text-heading placeholder:text-muted/70 " +
  "transition-[border-color,box-shadow] duration-150 ease-editorial " +
  "focus:border-focus focus:outline-none focus:ring-4 focus:ring-focus/12 " +
  "disabled:cursor-not-allowed disabled:bg-line/40 disabled:text-muted";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input ref={ref} className={cn(base, "h-10 px-3 text-sm", className)} {...props} />
  ),
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn(base, "min-h-[104px] px-3 py-2.5 text-sm leading-relaxed", className)} {...props} />
  ),
);
Textarea.displayName = "Textarea";

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select ref={ref} className={cn(base, "h-10 pl-3 pr-8 text-sm", className)} {...props} />
  ),
);
Select.displayName = "Select";

export function Label({ className, children, hint, required, ...props }: React.LabelHTMLAttributes<HTMLLabelElement> & { hint?: string; required?: boolean }) {
  return (
    <label className={cn("mb-1.5 flex items-baseline justify-between gap-3 text-sm font-medium text-heading", className)} {...props}>
      <span>
        {children}
        {required && <span className="ml-0.5 text-crimson-500" aria-hidden>*</span>}
      </span>
      {hint && <span className="text-2xs font-normal text-muted">{hint}</span>}
    </label>
  );
}

export function Field({ label, hint, error, required, htmlFor, children }: {
  label: string; hint?: string; error?: string; required?: boolean; htmlFor?: string; children: React.ReactNode;
}) {
  const auto = useId();
  const id = htmlFor ?? auto;
  return (
    <div>
      <Label htmlFor={id} hint={hint} required={required}>{label}</Label>
      {children}
      {error && <p className="mt-1.5 text-xs text-crimson-600 dark:text-crimson-300">{error}</p>}
    </div>
  );
}
