"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search, CornerDownLeft, ArrowUp, ArrowDown, Home, Compass, GraduationCap,
  Target, Fingerprint, Radar, Wallet, Users, Settings, Clapperboard,
  FileText, Building2, Sparkles, type LucideIcon,
} from "lucide-react";

/**
 * ⌘K — the only navigation surface that is faster than the sidebar.
 *
 * Design rules:
 *  · Commands are grouped and labelled; a flat list of strings is a placeholder.
 *  · Selection is keyboard-first; the mouse is the fallback, never the requirement.
 *  · Every row states where it goes. Nothing here is decorative.
 */

type Command = {
  id: string;
  label: string;
  hint?: string;
  group: "Go to" | "Build" | "Account";
  href?: string;
  icon: LucideIcon;
  keywords?: string;
};

const COMMANDS: Command[] = [
  { id: "home", label: "Dashboard", group: "Go to", href: "/dashboard", icon: Home, keywords: "home overview" },
  { id: "learn", label: "Learn", group: "Go to", href: "/learn", icon: GraduationCap, keywords: "courses study" },
  { id: "missions", label: "Missions", group: "Go to", href: "/missions", icon: Target, keywords: "tasks practice" },
  { id: "passport", label: "Career Passport", group: "Go to", href: "/passport", icon: Fingerprint, keywords: "skills evidence profile" },
  { id: "dna", label: "Learning DNA", group: "Go to", href: "/passport/dna", icon: Sparkles, keywords: "axes signature radar" },
  { id: "opportunities", label: "Opportunities", group: "Go to", href: "/opportunities", icon: Compass, keywords: "jobs roles freelance" },
  { id: "radar", label: "Opportunity Radar", group: "Go to", href: "/opportunities/radar", icon: Radar, keywords: "readiness match" },
  { id: "community", label: "Community", group: "Go to", href: "/community", icon: Users, keywords: "posts discussion" },
  { id: "wallet", label: "Wallet", group: "Go to", href: "/wallet", icon: Wallet, keywords: "balance payments billing" },
  { id: "search", label: "Full search", group: "Go to", href: "/search", icon: Search, keywords: "find people courses" },

  { id: "studio", label: "Creator Studio", hint: "draft a course", group: "Build", href: "/studio", icon: FileText, keywords: "publish teach" },
  { id: "reel", label: "Reel Studio", hint: "cut a showreel", group: "Build", href: "/studio/reel", icon: Clapperboard, keywords: "video director render" },
  { id: "org", label: "Organisations", hint: "hiring on evidence", group: "Build", href: "/organizations", icon: Building2, keywords: "company team hire" },

  { id: "settings", label: "Settings", group: "Account", href: "/settings", icon: Settings, keywords: "profile preferences" },
  { id: "security", label: "Security", hint: "2FA, sessions", group: "Account", href: "/settings/security", icon: Settings, keywords: "mfa password" },
  { id: "billing", label: "Billing & plan", group: "Account", href: "/settings/billing", icon: Wallet, keywords: "subscription invoice" },
];

const GROUPS = ["Go to", "Build", "Account"] as const;

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    };
    const opener = () => setOpen(true);
    window.addEventListener("keydown", handler);
    window.addEventListener("dinort:command", opener);
    return () => {
      window.removeEventListener("keydown", handler);
      window.removeEventListener("dinort:command", opener);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return COMMANDS;
    return COMMANDS.filter((c) =>
      `${c.label} ${c.hint ?? ""} ${c.keywords ?? ""}`.toLowerCase().includes(needle),
    );
  }, [q]);

  // A flat index over grouped results, so arrow keys move through what is drawn.
  const flat = useMemo(
    () => GROUPS.flatMap((g) => results.filter((r) => r.group === g)),
    [results],
  );

  useEffect(() => {
    if (active > flat.length - 1) setActive(Math.max(0, flat.length - 1));
  }, [flat.length, active]);

  const run = (c?: Command) => {
    if (!c) return;
    setOpen(false);
    if (c.href) router.push(c.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (i + 1) % Math.max(1, flat.length)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i - 1 + flat.length) % Math.max(1, flat.length)); }
    if (e.key === "Enter") { e.preventDefault(); run(flat[active]); }
  };

  if (!open) return null;

  let cursor = -1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink-950/45 p-4 pt-[14vh] backdrop-blur-[2px] animate-fade-in"
      onClick={() => setOpen(false)}
      role="presentation"
    >
      <div
        className="w-full max-w-[560px] overflow-hidden rounded-xl border border-line bg-surface shadow-xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
      >
        {/* Search row */}
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="h-4 w-4 shrink-0 text-muted" strokeWidth={2} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={onKeyDown}
            placeholder="Jump to a page, or type what you need…"
            className="h-[52px] flex-1 bg-transparent text-[15px] text-heading outline-none placeholder:text-muted"
            aria-label="Search commands"
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="shrink-0 rounded-xs border border-line px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted">esc</kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-1.5">
          {flat.length === 0 ? (
            <div className="px-3 py-10 text-center">
              <p className="text-sm font-medium text-heading">Nothing matches “{q}”</p>
              <p className="mt-1 text-xs text-muted">Try “passport”, “reel”, “wallet” — or press esc.</p>
            </div>
          ) : (
            GROUPS.map((g) => {
              const rows = results.filter((r) => r.group === g);
              if (rows.length === 0) return null;
              return (
                <div key={g} className="mb-0.5 last:mb-0">
                  <p className="px-2.5 pb-1 pt-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted">{g}</p>
                  {rows.map((c) => {
                    cursor += 1;
                    const isActive = cursor === active;
                    const Icon = c.icon;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onMouseEnter={() => setActive(flat.findIndex((f) => f.id === c.id))}
                        onClick={() => run(c)}
                        className={[
                          "flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors duration-100",
                          isActive ? "bg-line/70" : "hover:bg-line/40",
                        ].join(" ")}
                        aria-current={isActive ? "true" : undefined}
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-heading" : "text-muted"}`} strokeWidth={1.8} />
                        <span className={`min-w-0 flex-1 truncate text-[13.5px] ${isActive ? "text-heading" : "text-body"}`}>
                          {c.label}
                          {c.hint && <span className="ml-2 text-2xs text-muted">{c.hint}</span>}
                        </span>
                        {isActive && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={2} />}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        {/* Footer — states the keys rather than hiding them */}
        <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-2.5">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-wide text-muted">
            <span className="flex items-center gap-1"><ArrowUp className="h-3 w-3" strokeWidth={2.4} /><ArrowDown className="h-3 w-3" strokeWidth={2.4} /> move</span>
            <span className="flex items-center gap-1"><CornerDownLeft className="h-3 w-3" strokeWidth={2.4} /> open</span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wide text-muted">{flat.length} results</span>
        </div>
      </div>
    </div>
  );
}
