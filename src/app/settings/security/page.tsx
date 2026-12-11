"use client";
import { useEffect, useState } from "react";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, KeyRound, Copy, Check } from "lucide-react";

type Status = { enabled: boolean; pending: boolean; recoveryCodesRemaining: number; lastUsedAt: string | null } | null;

export default function SecuritySettings() {
  const [status, setStatus] = useState<Status>(null);
  const [enrol, setEnrol] = useState<{ qrDataUrl: string; manualKey: string; otpauthUrl: string } | null>(null);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [recovery, setRecovery] = useState<string[] | null>(null);
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState(false);

  async function load() {
    const res = await fetch("/api/v1/user/mfa");
    const json = await res.json();
    if (json.success) setStatus(json.data);
  }
  useEffect(() => { load(); }, []);

  async function call(action: string, payload: any = {}) {
    setMsg("");
    const res = await fetch("/api/v1/user/mfa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...payload }) });
    const json = await res.json();
    if (!json.success) { setMsg(json?.error?.message ?? "Failed"); return null; }
    return json.data;
  }

  async function begin() {
    const d = await call("begin");
    if (d) setEnrol({ qrDataUrl: d.qrDataUrl, manualKey: d.manualKey, otpauthUrl: d.otpauthUrl });
  }
  async function confirm() {
    const d = await call("confirm", { code });
    if (d) { setRecovery(d.recoveryCodes); setEnrol(null); setCode(""); setMsg("MFA enabled."); load(); }
  }
  async function disable() {
    const d = await call("disable", { password });
    if (d) { setMsg("MFA disabled."); setPassword(""); load(); }
  }
  async function copyCodes() {
    if (!recovery) return;
    await navigator.clipboard.writeText(recovery.join("\n"));
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-heading" /><CardTitle>Two-factor authentication</CardTitle></div>
          {status?.enabled ? <Badge variant="success">Enabled</Badge> : <Badge>Off</Badge>}
        </div>
        <CardDescription className="mt-1">
          TOTP (Google Authenticator, 1Password, Authy, Microsoft Authenticator). Secrets are encrypted at rest with AES-256-GCM; recovery codes are stored hashed.
        </CardDescription>

        {status?.enabled && (
          <div className="mt-4 space-y-2 text-sm text-body">
            <p>Recovery codes remaining: <strong>{status.recoveryCodesRemaining}</strong></p>
            <p>Last used: {status.lastUsedAt ? new Date(status.lastUsedAt).toLocaleString() : "—"}</p>
          </div>
        )}

        {!status?.enabled && !enrol && (
          <Button className="mt-4" onClick={begin}>Set up two-factor authentication</Button>
        )}

        {enrol && (
          <div className="mt-5 grid gap-4 sm:grid-cols-[240px_1fr]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={enrol.qrDataUrl} alt="Scan with your authenticator app" width={240} height={240} className="rounded-xl border border-line" />
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium">1. Scan the QR code</p>
                <p className="text-xs text-muted">Or enter this key manually:</p>
                <code className="mt-1 block break-all rounded-lg bg-line/40 p-2 text-xs">{enrol.manualKey}</code>
              </div>
              <div>
                <Label>2. Enter the 6-digit code</Label>
                <Input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" placeholder="123456" maxLength={7} />
              </div>
              <Button onClick={confirm} disabled={code.replace(/\s/g, "").length < 6}>Confirm and enable</Button>
            </div>
          </div>
        )}

        {recovery && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-amber-900">Recovery codes — save these now</p>
              <button onClick={copyCodes} className="flex items-center gap-1 text-xs font-medium text-amber-900 underline">{copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}{copied ? "Copied" : "Copy"}</button>
            </div>
            <p className="mt-1 text-xs text-amber-800">Each code works once. They are not stored in plaintext and cannot be shown again.</p>
            <div className="mt-2 grid grid-cols-2 gap-1 font-mono text-sm text-amber-950">{recovery.map((c) => <span key={c}>{c}</span>)}</div>
          </div>
        )}

        {msg && <p className="mt-3 text-sm text-body">{msg}</p>}
      </Card>

      {status?.enabled && (
        <Card>
          <div className="flex items-center gap-2"><KeyRound className="h-5 w-5 text-heading" /><CardTitle>Disable two-factor authentication</CardTitle></div>
          <CardDescription>Your password is required. Disabling removes the second factor immediately.</CardDescription>
          <div className="mt-3 max-w-sm space-y-3">
            <div><Label>Password</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            <Button variant="secondary" onClick={disable} disabled={!password}>Disable MFA</Button>
          </div>
        </Card>
      )}

      <Card>
        <CardTitle>Sessions & devices</CardTitle>
        <CardDescription>JWT sessions expire after 30 days. Sessions are cryptographically signed with NEXTAUTH_SECRET — rotate it to invalidate every session at once.</CardDescription>
      </Card>
    </div>
  );
}
