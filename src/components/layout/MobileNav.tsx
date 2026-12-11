"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, GraduationCap, Briefcase, Sparkles, User } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/learn", label: "Learn", icon: GraduationCap },
  { href: "/opportunities", label: "Work", icon: Briefcase },
  { href: "/ai", label: "AI", icon: Sparkles },
  { href: "/passport", label: "Passport", icon: User },
];

/** Bottom tab bar — the mobile-first shell. Hidden on desktop where the sidebar is used. */
export function MobileNav() {
  const pathname = usePathname();
  if (pathname === "/" || pathname.startsWith("/signin") || pathname.startsWith("/signup") || pathname.startsWith("/verify")) return null;
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 w-full max-w-full border-t border-line bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-between px-1.5">
        {ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={cn(
                  "flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-medium transition-colors",
                  active ? "text-heading" : "text-muted"
                )}
              >
                <item.icon className="h-5 w-5" strokeWidth={2} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
