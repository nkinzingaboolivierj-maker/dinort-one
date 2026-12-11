# API contract

`site/api-contract.js` is the shape the Next.js route handlers must implement. It runs in-process so
the rules can be tested before a database or an HTTP server exists. **It is not a server**: it
opens no socket, depends on no framework, and `verify-api.mjs` asserts both.

## Routes

| Method | Path | Rule |
|---|---|---|
| GET | `/me` | returns the caller's id, role and tenant |
| GET | `/records?type=` | lists only the session tenant's records, after `can()` |
| POST | `/records` | creates in the session tenant; body is `{ type, data }` |
| GET | `/records/:id` | 404 for a foreign id, identical to a missing id |
| PATCH | `/records/:id` | patches data; payment keys refused |
| POST | `/records/:id/transitions` | `{ to, reason }`; reason required for ACCEPTED/REJECTED |
| GET | `/audit` | AUDITOR and INSTITUTION_ADMIN only, own tenant only |

## Six rules, each with a test

- **A1** no session → `401 NO_SESSION`; a session naming a user who is gone → `401 STALE_SESSION`.
- **A2** a body containing `institutionId`, `tenant`, `tenantId`… → `400 TENANT_IN_BODY`, audited.
  Ignoring the field silently would be worse: the caller would believe it worked.
- **A3** a record from another tenant answers exactly what a missing record answers, byte for byte,
  so the API never confirms that someone else's record exists.
- **A4** permission refusals are `403` with a reason code and **no record payload**.
- **A5** `payment, paid, plan, subscription, price, invoice, tier` → `422 PAYMENT_FIELD`, even nested
  inside `data`.
- **A6** every request carries a `requestId` and appends an audit row: method, path, status, actor,
  tenant. Refusals are rows too.

## What must change in a real deployment

The session must come from a signed cookie or a bearer token verified server-side. This module takes
`{ userId, institutionId }` as an argument and trusts it: that trust is exactly what the framework
integration must supply, and it must be the only place that decides the tenant.
