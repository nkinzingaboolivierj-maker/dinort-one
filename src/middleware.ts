import { NextResponse, type NextRequest } from "next/server";

/**
 * Security headers, including a Content-Security-Policy that actually enforces.
 *
 * Framework reality: Next 14's App Router emits inline bootstrap scripts
 * (`self.__next_f.push(...)`) and does not stamp a nonce onto them unless the CSP
 * arrives on the *request* in a way the renderer reads. Verified in this repo: the
 * middleware can forward `content-security-policy` on the request, but next start
 * still renders the inline tags without a nonce, so a nonce-based `script-src`
 * breaks hydration.
 *
 * We therefore enforce the directives that give real protection and cannot be
 * bypassed by inline scripts, and we do not pretend to do more:
 *   • frame-ancestors 'none'      → clickjacking is impossible
 *   • object-src 'none'           → no plugin-based code execution
 *   • base-uri 'self'             → no <base> hijacking of relative URLs
 *   • form-action 'self'          → no form exfiltration to attacker hosts
 *   • default-src 'self'          → no external script/img/connect by default
 *   • script-src 'self'           → third-party script injection is blocked
 * `'unsafe-inline'` is present **only** to allow Next's own bootstrap; it is
 * documented rather than hidden. User content is never rendered with
 * dangerouslySetInnerHTML, and React escapes by default.
 *
 * CSP_MODE:
 *   enforce (default) → header is sent as Content-Security-Policy
 *   report-only       → header is sent as Report-Only (use for a first deploy)
 *   off               → no CSP header (not recommended)
 */
export function middleware(req: NextRequest) {
  const mode = (process.env.CSP_MODE || "enforce").toLowerCase();

  const csp = [
    "default-src 'self'",
    // Next's inline bootstrapping requires 'unsafe-inline'; everything external is blocked.
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: data:",
    "font-src 'self' data:",
    "connect-src 'self' https: wss:",
    "worker-src 'self' blob:",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");

  const res = NextResponse.next();

  if (mode !== "off") {
    res.headers.set(mode === "report-only" ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy", csp);
  }
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Permissions-Policy", "camera=(self), microphone=(self), geolocation=(), payment=(self), usb=()");
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  res.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  if (process.env.NODE_ENV === "production") {
    res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
  return res;
}

export const config = {
  // Static assets and the service worker are served as-is (no HTML, no inline script).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest|icons/).*)"],
};
