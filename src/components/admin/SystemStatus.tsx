"use client";

/**
 * Live platform status.
 *
 * The admin page used to print a hard-coded "API ✓ · Database ✓ · Storage ✓ · Payments ✓"
 * badge. That is exactly the kind of invented success this product forbids elsewhere, and it
 * was wrong the moment the database was down. This component asks the readiness endpoint and
 * shows what it answered — including "unknown" when the request fails.
 */
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { CardDescription } from "@/components/ui/card";

type Check = { ok: boolean; detail?: string };
type Ready = { success: boolean; data?: { status: string; checks: Record<string, Check>; at: string } };

export function SystemStatus() {
  const [state, setState] = useState<
    { kind: "loading" } | { kind: "error" } | { kind: "ready"; body: Ready }
  >({ kind: "loading" });

  useEffect(() => {
    let alive = true;
    fetch("/api/v1/health/ready", { cache: "no-store" })
      .then(async (r) => ({ ok: r.ok, body: (await r.json()) as Ready }))
      .then(({ body }) => alive && setState({ kind: "ready", body }))
      .catch(() => alive && setState({ kind: "error" }));
    return () => {
      alive = false;
    };
  }, []);

  if (state.kind === "loading") {
    return <CardDescription className="mt-2">Checking /api/v1/health/ready …</CardDescription>;
  }

  if (state.kind === "error") {
    return (
      <>
        <Badge variant="danger">Status unknown</Badge>
        <CardDescription className="mt-2">
          The readiness endpoint did not answer. Nothing is asserted about the platform while it
          cannot be measured.
        </CardDescription>
      </>
    );
  }

  const checks = state.body.data?.checks ?? {};
  const ready = state.body.data?.status === "ready";
  return (
    <>
      <Badge variant={ready ? "success" : "danger"}>
        {ready ? "Ready" : "Not ready"} — from /api/v1/health/ready
      </Badge>
      <CardDescription className="mt-2">
        {Object.entries(checks)
          .map(([k, v]) => `${k}: ${v.ok ? v.detail ?? "ok" : `failing (${v.detail ?? "unknown"})`}`)
          .join(" · ")}
      </CardDescription>
    </>
  );
}
