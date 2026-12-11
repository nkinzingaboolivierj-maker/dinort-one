"use client";

import { signIn } from "next-auth/react";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, KeyRound, ArrowLeft, AlertCircle } from "lucide-react";
import { GoogleMark } from "@/components/brand/GoogleMark";

type Step = "credentials" | "mfa";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<Step>("credentials");
  const [mfaCode, setMfaCode] = useState("");
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const mfaRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === "mfa") mfaRef.current?.focus();
  }, [step, recoveryMode]);

  async function attempt(code: string) {
    setBusy(true);
    setError("");
    const res = await signIn("credentials", { email, password, mfaCode: code || undefined, redirect: false });
    setBusy(false);
    if (!res?.error) {
      // Keep redirects on the current browser origin (including hosted previews).
      const target = new URL(res?.url || "/dashboard", window.location.origin);
      window.location.assign(target.pathname + target.search + target.hash);
      return;
    }
    if (res.error === "MFA_REQUIRED") { setStep("mfa"); setMfaCode(""); setError(""); return; }
    if (res.error === "MFA_INVALID") {
      setStep("mfa");
      setError(recoveryMode ? "That recovery code is not valid or was already used." : "That code is not valid. Codes rotate every 30 seconds — try the current one.");
      setMfaCode("");
      return;
    }
    setError("Invalid email or password");
    setStep("credentials");
  }

  return (
    <div>
      {step === "credentials" ? (
        <>
          <p className="eyebrow">DINORT ID</p>
          <h1 className="mt-3 text-[2rem] leading-tight display-tight">Welcome back</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Sign in to continue building evidence.
          </p>

          <form onSubmit={(e) => { e.preventDefault(); attempt(""); }} className="mt-8 space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/forgot-password" className="text-xs text-muted hover:text-heading hover:underline">Forgot?</Link>
              </div>
              <Input id="password" name="password" type="password" autoComplete="current-password" required placeholder="••••••••"
                value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>

            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-md bg-crimson-50 px-3 py-2 text-xs text-crimson-600 dark:bg-crimson-500/10 dark:text-crimson-300">
                <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                {error}
              </p>
            )}

            <Button className="w-full" type="submit" size="lg" loading={busy}>
              {busy ? "Checking…" : "Log in"}
            </Button>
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
            Continue with Google
          </button>
          <p className="mt-2 text-center text-2xs leading-relaxed text-muted">
            Google sign-in skips the password. Accounts with two-factor enabled still require the code.
          </p>

          <p className="mt-6 text-center text-sm text-muted">
            New here?{" "}
            <Link href="/signup" className="font-medium text-heading underline decoration-line-strong underline-offset-4 hover:decoration-accent">
              Create your passport
            </Link>
          </p>

          <div className="mt-10 flex items-center justify-center gap-2 text-2xs text-muted">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>Protected by two-factor authentication</span>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2.5">
            {recoveryMode
              ? <KeyRound className="h-[18px] w-[18px] text-accent" strokeWidth={1.8} />
              : <ShieldCheck className="h-[18px] w-[18px] text-accent" strokeWidth={1.8} />}
            <Badge variant="outline">{recoveryMode ? "Recovery" : "Two-factor"}</Badge>
          </div>
          <h1 className="mt-4 text-[2rem] leading-tight display-tight">
            {recoveryMode ? "Recovery code" : "One more step"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {recoveryMode
              ? "Enter one of the recovery codes you saved when you enabled 2FA. Each code works once."
              : <>Enter the 6-digit code from your authenticator app for <span className="font-medium text-heading">{email}</span>.</>}
          </p>

          <form onSubmit={(e) => { e.preventDefault(); attempt(mfaCode.replace(/\s/g, "")); }} className="mt-8 space-y-4">
            <div>
              <Label htmlFor="mfa">{recoveryMode ? "Recovery code" : "Authentication code"}</Label>
              <Input
                id="mfa" name="mfaCode" ref={mfaRef}
                inputMode={recoveryMode ? "text" : "numeric"}
                autoComplete="one-time-code"
                placeholder={recoveryMode ? "XXXXX-XXXXX" : "000000"}
                maxLength={recoveryMode ? 11 : 6}
                required
                value={mfaCode}
                onChange={(e) => setMfaCode(recoveryMode ? e.target.value.toUpperCase() : e.target.value.replace(/\D/g, ""))}
                className="h-12 text-center font-mono text-lg tracking-[0.4em]"
              />
            </div>
            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-md bg-crimson-50 px-3 py-2 text-xs text-crimson-600 dark:bg-crimson-500/10 dark:text-crimson-300">
                <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" strokeWidth={2} />{error}
              </p>
            )}
            <Button className="w-full" type="submit" size="lg" loading={busy}>
              {busy ? "Verifying…" : "Verify and continue"}
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-between text-xs">
            <button type="button" onClick={() => { setRecoveryMode(!recoveryMode); setMfaCode(""); setError(""); }}
              className="font-medium text-heading hover:underline underline-offset-4">
              {recoveryMode ? "Use authenticator app" : "Use a recovery code"}
            </button>
            <button type="button" onClick={() => { setStep("credentials"); setMfaCode(""); setError(""); setRecoveryMode(false); }}
              className="inline-flex items-center gap-1 text-muted hover:text-heading">
              <ArrowLeft className="h-3 w-3" strokeWidth={2} /> Back
            </button>
          </div>
        </>
      )}
    </div>
  );
}
