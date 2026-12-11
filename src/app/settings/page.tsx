"use client";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { User, ShieldCheck, Bell, Lock, CreditCard, ArrowRight } from "lucide-react";
import Link from "next/link";

const SECTIONS = [
  { href: "/settings/account", icon: User, title: "Account", description: "Name, email, password, language and region." },
  { href: "/settings/security", icon: ShieldCheck, title: "Security", description: "Two-factor authentication (TOTP), recovery codes, active sessions." },
  { href: "/settings/billing", icon: CreditCard, title: "Billing", description: "Plan, invoices, payment method and cancellation." },
  { href: "/settings/notifications", icon: Bell, title: "Notifications", description: "What you get told about, and where." },
  { href: "/settings/privacy", icon: Lock, title: "Privacy & data", description: "Profile visibility, AI memory, export and deletion." },
];

export default function Settings() {
  return (
    <AppShell>
      <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      <p className="mt-2 text-muted">Control your account, your security and your data.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {SECTIONS.map((s) => (
          <Link key={s.href} href={s.href} className="group">
            <Card className="h-full transition-shadow hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <s.icon className="h-5 w-5 text-heading" />
                  <CardTitle>{s.title}</CardTitle>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-dinort-gray400 transition-transform group-hover:translate-x-0.5" />
              </div>
              <CardDescription className="mt-2">{s.description}</CardDescription>
            </Card>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
