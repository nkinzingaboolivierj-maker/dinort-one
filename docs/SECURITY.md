# DINORT ONE — Security

Security here is specific behaviour in the codebase, not a list of aspirations.

## Authentication

- Sessions are NextAuth JWT, signed with `NEXTAUTH_SECRET`, `httpOnly` cookies.
- Passwords hashed with bcrypt (cost 12). Login is rate-limited per IP + identifier.
- OAuth (Google/GitHub) is optional; accounts link by verified email.
- Suspended users (`isSuspended`) are rejected at authorize time, not just hidden in the UI.

## Multi-factor authentication (TOTP)

- Enrolment: `POST /api/v1/user/mfa {action:"begin"}` returns a QR data-URL and the manual key; `{action:"confirm", code}` activates it. The secret is only stored **after** it is confirmed — an abandoned enrolment leaves no half-credential.
- Secrets are encrypted with **AES-256-GCM** (`MFA_ENCRYPTION_KEY`, falling back to `NEXTAUTH_SECRET`). The key, IV and auth tag are separate columns, so a database leak alone does not expose TOTP secrets.
- Verification uses ±1 time step (30s) to tolerate clock drift; a used step is not reusable.
- **8 recovery codes**, each bcrypt-hashed, **single-use**, shown exactly once.
- Failed attempts are logged with the user id and reason and rate-limited.
- Disabling MFA requires the account password.

Login behaviour (verified by live test):

| Request | Result |
|---|---|
| correct password, no code, MFA enabled | `302 → /api/auth/error?error=MFA_REQUIRED` |
| correct password, wrong code | `302 → /api/auth/error?error=MFA_INVALID`, no session |
| correct password, valid TOTP | session issued |
| correct password, valid recovery code | session issued, code consumed |

## Authorisation

- Every API route resolves the session and checks role explicitly (`requireRole`). Admin routes return `403` for non-admins; there is no client-side-only gate.
- Resource routes verify ownership (e.g. a submission's media is readable by its owner or an admin), not just "is logged in".
- Server components and route handlers both enforce; the UI hiding a button is never the control.

## Payments

- **Nothing activates from the browser.** Returning to a success URL does nothing; a plan changes only after `settlePayment()` runs from a verified webhook or a reconciliation poll.
- Stripe: `constructEvent` on the **raw** body — the route reads `req.text()` before any parsing.
- MoMo/Flutterwave: HMAC-SHA256 compared with `timingSafeEqual`; unsigned or badly signed callbacks get `401` (verified: unsigned → 401, `deadbeef` → 401, valid → settled).
- Webhook replay protection: each provider event id is recorded in `AuditLog` (`action: STRIPE_EVENT`, `entityId: event.id`); a duplicate delivery is acknowledged and ignored.
- Idempotency: `Payment.idempotencyKey` is unique; a repeat checkout with the same key returns the same payment (verified `replayed: true`).
- Prices are server-side constants in **integer minor units** (`toMinor` rejects floats). A client cannot choose its own price.
- `PAYMENTS_MODE=test` is the default: no provider call, references prefixed `TEST-`, clearly labelled in the UI. In `live`, missing keys produce `PROVIDER_NOT_CONFIGURED` — never a fake success.

## Uploads and media

- Type and size validated server-side against an allow-list; HTML/SVG-with-script style content types are refused to avoid stored XSS.
- Storage keys are sanitised to one segment: `path.basename`, `..` collapsed, control characters stripped. Keys are namespaced per user.
- Files are served through `/api/v1/files/[...key]` with an explicit `Content-Type` and `Content-Disposition`, not from a user-controlled static path.
- Content is sha256-hashed on upload, so duplicate/identical uploads are detectable.

## Data and privacy

- Users can export their passport and delete their account; deletion cascades (Prisma `onDelete: Cascade`) and storage objects are removed.
- Profile visibility (`PUBLIC` / `SHARED` / `PRIVATE`) is enforced in queries, including search.
- AI assessment discloses that an automated system is evaluating the work, and the submission UI states this before upload.
- Audit log records privileged actions (role changes, MFA changes, payments, refunds, admin reconciliation) with actor, entity and metadata.

## Headers and transport

- A **Content-Security-Policy is enforced in the app** (`src/middleware.ts`): `default-src 'self'`, `frame-ancestors 'none'` (clickjacking is impossible), `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests`. `script-src 'self' 'unsafe-inline'` is documented rather than hidden: Next 14 renders inline bootstrap scripts without a nonce attribute, and a nonce-only policy broke hydration in this build (verified), so the directives that cannot be bypassed by inline script are the ones enforced. `CSP_MODE=report-only` allows a monitored first deploy.
- Additional headers: `Strict-Transport-Security` (2 years, preload), `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `Permissions-Policy` (camera/mic self, geolocation off, payment self).
- Cookies are `Secure` in production (`NODE_ENV=production` + HTTPS origin).

## Known limitations (stated, not hidden)

- No IP allow-listing for admin — rely on SSO/network policy at the edge if required.
- Rate limiting is **distributed when `REDIS_URL` is set** (`rateLimitAsync`, atomic INCR + PEXPIRE), and in-process otherwise. `rateLimitDriver()` reports which is live. Money endpoints (checkout, 10/min), uploads (20/min) and reel renders (6/min) are limited per identity, not just per IP.
- Webhook events are stored in `AuditLog` rather than a dedicated table; sufficient for replay protection, not a full event store.
