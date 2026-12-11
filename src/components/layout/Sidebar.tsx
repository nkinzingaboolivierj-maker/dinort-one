"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home, Sparkles, GraduationCap, Briefcase, LayoutDashboard, Users, Wallet,
  Settings, Search, Award, Clapperboard, ChevronRight, BookMarked, Compass, MessagesSquare, FileCheck2, ClipboardList,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Wordmark } from "@/components/brand/marks";
import { useI18n } from "@/components/i18n/LanguageProvider";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";

type NavItem = {
  href: string;
  labelKey: string;
  icon: any;
  badge?: string;
};
type NavGroup = { labelKey: string; items: NavItem[] };

const GROUPS: NavGroup[] = [
  {
    labelKey: "nav.workspace",
    items: [
      { href: "/dashboard", labelKey: "nav.home", icon: Home },
      { href: "/ai", labelKey: "nav.ai", icon: Sparkles },
      { href: "/digital-human", labelKey: "Digital Human", icon: Users },
      { href: "/ai/exam", labelKey: "nav.exam", icon: FileCheck2 },
      { href: "/workspace", labelKey: "nav.projects", icon: LayoutDashboard },
      { href: "/search", labelKey: "nav.search", icon: Search },
    ],
  },
  {
    labelKey: "nav.growth",
    items: [
      { href: "/learn", labelKey: "nav.learn", icon: GraduationCap },
      { href: "/learn/subjects", labelKey: "nav.subjects", icon: Compass },
      { href: "/library", labelKey: "nav.library", icon: BookMarked },
      { href: "/missions", labelKey: "nav.missions", icon: Award },
      { href: "/interview", labelKey: "nav.interview", icon: MessagesSquare },
      { href: "/placements", labelKey: "nav.placements", icon: ClipboardList },
      { href: "/passport", labelKey: "nav.passport", icon: Award },
      { href: "/studio/reel", labelKey: "nav.reel", icon: Clapperboard, badge: "new" },
    ],
  },
  {
    labelKey: "nav.market",
    items: [
      { href: "/opportunities", labelKey: "nav.opportunities", icon: Briefcase },
      { href: "/talent", labelKey: "nav.talent", icon: Users },
      { href: "/community", labelKey: "nav.community", icon: Users },
      { href: "/wallet", labelKey: "nav.wallet", icon: Wallet },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { t } = useI18n();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col border-r border-line bg-surface lg:flex">
      <div className="flex h-16 items-center px-5">
        <Link href="/" className="ring-focus rounded-md"><Wordmark /></Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Main">
        {GROUPS.map((group) => (
          <div key={t(group.labelKey)} className="mb-6">
            <p className="px-3 pb-2 pt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-muted/80">
              {t(group.labelKey)}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "ring-focus group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-150",
                        active
                          ? "bg-line/70 font-medium text-heading"
                          : "text-body hover:bg-line/40 hover:text-heading",
                      )}
                    >
                      {/* the active rail — a 2px mark, not a filled pill */}
                      {active && (
                        <span className="absolute -left-3 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-accent" aria-hidden />
                      )}
                      <item.icon className={cn("h-[18px] w-[18px]", active ? "text-heading" : "text-muted group-hover:text-heading")} strokeWidth={1.75} />
                      <span className="flex-1 truncate">{t(item.labelKey)}</span>
                      {item.badge && (
                        <span className="rounded-full bg-accent/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-accent">
                          {t("nav.new", item.badge)}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-line p-3">
        <div className="mb-2">
          <LanguageSwitcher />
        </div>
        <Link
          href="/settings"
          className={cn(
            "ring-focus flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
            pathname.startsWith("/settings") ? "bg-line/70 font-medium text-heading" : "text-body hover:bg-line/40 hover:text-heading",
          )}
        >
          <Settings className="h-[18px] w-[18px] text-muted" strokeWidth={1.75} />
          <span className="flex-1">{t("nav.settings")}</span>
          <ChevronRight className="h-3.5 w-3.5 text-muted/60" strokeWidth={2} />
        </Link>
        <div className="mt-2 rounded-md bg-line/40 px-3 py-2.5">
          <p className="text-[11px] leading-relaxed text-muted">
            {t("honesty.claims")}
          </p>
        </div>
      </div>
    </aside>
  );
}
