import { AppShell } from "@/components/layout/AppShell";
import Link from "next/link";
const LINKS = [{ href: "/settings/account", label: "Account" }, { href: "/settings/billing", label: "Billing" }, { href: "/settings/notifications", label: "Notifications" }, { href: "/settings/privacy", label: "Privacy" }, { href: "/settings/security", label: "Security" }];
export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <AppShell><h1 className="text-3xl font-bold tracking-tight mb-6">Settings</h1><div className="grid gap-6 lg:grid-cols-[240px_1fr]"><nav className="space-y-1">{LINKS.map((l) => <Link key={l.href} href={l.href} className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-line/60">{l.label}</Link>)}</nav><div>{children}</div></div></AppShell>;
}
