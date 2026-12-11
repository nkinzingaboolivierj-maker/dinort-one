"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark" | "system";

/** No flash: the inline script in <head> sets the class before paint. */
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("system");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = (localStorage.getItem("dinort-theme") as Theme | null) ?? "system";
    setTheme(saved);
  }, []);

  const apply = (next: Theme) => {
    setTheme(next);
    localStorage.setItem("dinort-theme", next);
    const dark =
      next === "dark" || (next === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  };

  if (!mounted) return <div className={cn("h-9 w-9", className)} aria-hidden />;
  const isDark = theme === "dark" || (theme === "system" && typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <button
      onClick={() => apply(isDark ? "light" : "dark")}
      className={cn(
        "ring-focus inline-flex h-9 w-9 items-center justify-center rounded-md text-body transition-colors hover:bg-line/60 hover:text-heading",
        className,
      )}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light" : "Dark"}
    >
      {isDark ? <Sun className="h-[18px] w-[18px]" strokeWidth={1.8} /> : <Moon className="h-[18px] w-[18px]" strokeWidth={1.8} />}
    </button>
  );
}
