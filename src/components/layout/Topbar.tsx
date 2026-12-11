"use client";

import Link from "next/link";
import { Search, Bell, Menu, X, Command } from "lucide-react";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/LanguageProvider";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";

const MOBILE_NAV = [
  { href: "/dashboard", labelKey: "nav.home" },
  { href: "/learn", labelKey: "nav.learn" },
  { href: "/passport/dna", labelKey: "nav.dna" },
  { href: "/studio/reel", labelKey: "nav.reel" },
  { href: "/opportunities/radar", labelKey: "nav.radar" },
  { href: "/opportunities", labelKey: "nav.opportunities" },
  { href: "/wallet", labelKey: "nav.wallet" },
  { href: "/settings", labelKey: "nav.settings" },
];

export function Topbar() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; image?: string | null } | null>(null);

  // Identity is read once from the session endpoint so the shell stays importable
  // from client components without pulling server-only modules into the bundle.
  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((s) => s?.user && setUser({ name: s.user.name ?? "You", image: s.user.image ?? null }))
      .catch(() => {});
  }, []);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-5 sm:px-8">
        <button
          className="ring-focus -ml-2 rounded-md p-2 text-body hover:bg-line/60 lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? t("action.menuClose") : t("action.menuOpen")}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" strokeWidth={1.8} /> : <Menu className="h-5 w-5" strokeWidth={1.8} />}
        </button>

        {/* Search is a button that opens the palette — not a fake input. */}
        <button
          onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }))}
          className="ring-focus group flex h-9 min-w-0 max-w-md flex-1 items-center gap-2.5 rounded-md border border-line bg-surface px-3 text-sm text-muted transition-colors hover:border-line-strong hover:text-body"
        >
          <Search className="h-4 w-4" strokeWidth={1.8} />
          <span className="min-w-0 flex-1 truncate text-left">{t("action.searchPlaceholder")}</span>
          <kbd className="hidden items-center gap-0.5 rounded border border-line px-1 py-0.5 font-mono text-[10px] text-muted sm:flex">
            <Command className="h-2.5 w-2.5" strokeWidth={2} />K
          </kbd>
        </button>

        <div className="ml-auto flex items-center gap-1">
          <div className="hidden sm:block">
            <LanguageSwitcher variant="compact" />
          </div>
          <ThemeToggle />
          <Link
            href="/notifications"
            className="ring-focus relative hidden rounded-md p-2 text-body transition-colors hover:bg-line/60 hover:text-heading sm:block"
            aria-label={t("action.notifications")}
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.8} />
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-accent ring-2 ring-canvas" aria-hidden />
          </Link>
          <Link href="/settings/account" className="ring-focus ml-1 hidden shrink-0 rounded-full sm:block" aria-label={t("action.account")}>
            <Avatar name={user?.name ?? "You"} src={user?.image} size="sm" />
          </Link>
        </div>
      </div>

      {/* Mobile sheet */}
      <div className={cn("overflow-hidden border-t border-line transition-[max-height] duration-300 ease-editorial lg:hidden", open ? "max-h-96" : "max-h-0 border-t-0")}>
        <nav className="grid gap-1 p-4" aria-label={t("action.menu")}>
          {MOBILE_NAV.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm text-body hover:bg-line/50 hover:text-heading">
              {t(l.labelKey)}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
