"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Check, AlertCircle, ArrowRight } from "lucide-react";
import { signIn } from "next-auth/react";
import { GoogleMark } from "@/components/brand/GoogleMark";
import { cn } from "@/lib/utils";

/** Live password feedback — rules match the API validator exactly. */
function rules(pw: string) {
  return [
    { label: "8 characters or more", ok: pw.length >= 8 },
    { label: "Contains a letter", ok: /[a-zA-Z]/.test(pw) },
    { label: "Contains a number", ok: /\d/.test(pw) },
  ];
}

export default function SignUp() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const checks = rules(form.password);
  const valid = checks.every((c) => c.ok) && form.name.trim().length > 1 && form.email.includes("@");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await fetch("/api/v1/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) setError(data.error?.message || "Signup failed");
    else setDone(true);
  }

  if (done) {
    return (
      <div>
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-jade-50 dark:bg-jade-500/15">
          <Check className="h-5 w-5 text-jade-600 dark:text-jade-300" strokeWidth={2.2} />
        </span>
        <h1 className="mt-5 text-[2rem] leading-tight display-tight">Account created</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Check your email to verify the address, then log in. Your passport starts empty — and
          that is the point: everything on it gets earned.
        </p>
        <Link href="/signin" className="mt-8 block">
          <Button className="w-full" size="lg">Go to log in <ArrowRight className="h-4 w-4" strokeWidth={2} /></Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Badge variant="outline">Free · no card</Badge>
      <h1 className="mt-4 text-[2rem] leading-tight display-tight">Create your passport</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        One DINORT ID for learning, proving and working across the ecosystem.
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" autoComplete="name" required placeholder="Amina Uwase"
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" required placeholder="At least 8 characters"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {checks.map((c) => (
              <li key={c.label} className={cn("flex items-center gap-1.5 text-2xs", c.ok ? "text-jade-600 dark:text-jade-300" : "text-muted")}>
                <span className={cn("flex h-3 w-3 items-center justify-center rounded-full border", c.ok ? "border-jade-500 bg-jade-500" : "border-line-strong")}>
                  {c.ok && <Check className="h-2 w-2 text-brand-fg" strokeWidth={3.5} />}
                </span>
                {c.label}
              </li>
            ))}
          </ul>
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-md bg-crimson-50 px-3 py-2 text-xs text-crimson-600 dark:bg-crimson-500/10 dark:text-crimson-300">
            <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" strokeWidth={2} />{error}
          </p>
        )}

        <Button className="w-full" type="submit" size="lg" loading={busy} disabled={!valid}>
          {busy ? "Creating…" : "Create account"}
        </Button>
        <p className="text-2xs leading-relaxed text-muted">
          By continuing you agree to the terms and privacy policy. You can export or delete your
          data at any time from Settings.
        </p>
      </form>

      <div className="mt-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-2xs uppercase tracking-[0.14em] text-muted">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
        className="mt-4 flex h-11 w-full items-center justify-center gap-3 rounded-input border border-line-strong bg-surface text-sm font-medium text-heading transition-colors hover:bg-line/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-focus/20"
      >
        <GoogleMark />
        Sign up with Google
      </button>
      <p className="mt-2 text-center text-2xs leading-relaxed text-muted">
        One click, no password. You can add two-factor later in Settings → Security.
      </p>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/signin" className="font-medium text-heading underline decoration-line-strong underline-offset-4 hover:decoration-accent">
          Log in
        </Link>
      </p>
    </div>
  );
}
