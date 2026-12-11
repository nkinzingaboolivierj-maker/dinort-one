"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Languages, ChevronDown } from "lucide-react";
import { useI18n } from "./LanguageProvider";
import { LOCALE_META, LOCALES } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * The language switcher.
 *
 * It is a menu, not a toggle, because there are four languages and a toggle
 * cannot express four. The trigger shows the current language in its own name
 * ("Ikinyarwanda", not "Kinyarwanda") — a person switching to their own language
 * should recognise the word they call it, not the English exonym.
 */
export function LanguageSwitcher({ variant = "sidebar" }: { variant?: "sidebar" | "compact" }) {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const current = LOCALE_META[locale];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("lang.label")}
        className={cn(
          "ring-focus flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-body transition-colors hover:bg-line/40 hover:text-heading",
          variant === "compact" && "w-auto px-2 py-1.5 text-[12.5px]",
        )}
      >
        <Languages className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
        <span className="min-w-0 flex-1 truncate text-left">{current.native}</span>
        <span className="shrink-0 rounded-xs border border-line px-1 font-mono text-[9px] uppercase tracking-wide text-muted">
          {current.flag}
        </span>
        <ChevronDown className={cn("h-3 w-3 shrink-0 text-muted transition-transform", open && "rotate-180")} strokeWidth={2} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute bottom-full left-0 z-50 mb-1.5 w-full min-w-[226px] overflow-hidden rounded-lg border border-line bg-surface shadow-lg"
        >
          {LOCALES.map((l) => {
            const m = LOCALE_META[l];
            const active = l === locale;
            return (
              <button
                key={l}
                role="menuitemradio"
                aria-checked={active}
                onClick={() => { setLocale(l); setOpen(false); }}
                className={cn(
                  "flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] transition-colors hover:bg-line/40",
                  active ? "text-heading" : "text-body",
                )}
              >
                <span className="w-6 shrink-0 font-mono text-[9.5px] uppercase tracking-wide text-muted">{m.flag}</span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate", active && "font-medium")}>{m.native}</span>
                  <span className="block text-[10.5px] text-muted">{m.label}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={2.6} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
