# DINORT ONE — Deployment Runbook

## Services
PostgreSQL 16, Redis 7, S3-compatible storage, AI provider, payment provider(s), Resend (email), Sentry (optional).

## Setup order
1. Copy env: `cp .env.example .env.local` — fill ALL keys (see ENV-GUIDE)
2. Start infra: `docker compose up -d` (or provision managed Postgres/Redis)
3. Migrate: `npx prisma migrate deploy`
4. Build: `npm ci && npm run build`
5. Start: `npm start` (or Docker / Vercel / Railway / Render / Fly)
6. Workers: run BullMQ workers for video/media processing (same codebase, separate process)
7. Webhooks: configure Stripe/MoMoPay webhook URLs + secrets
8. Verify: `/api/v1/health`, signup → login → dashboard → course → mission → assessment → application → billing (test mode)

## Feature flags
Admin → Feature Flags: rollout by %, country, org, plan, cohort. New features ship dark, then canary.

## Security checklist
- `SEED_DEMO_DATA=false`, `PAYMENTS_MODE=test` until live
- Rotate all secrets, restrict DB/Redis to private network, HTTPS only
- Enable Sentry, structured logs, alerting for payments/AI/video failures
- Test backups + restore (never claim backups valid without testing)

## Backups / Recovery
Automated Postgres backups + point-in-time recovery, object-storage versioning, incident runbooks, restore drills.

## Background worker (media pipeline)

The media worker is a separate process in production:

```bash
# docker compose service, or a systemd unit / Procfile worker dyno
DATABASE_URL=... REDIS_URL=redis://redis:6379 \
LOCAL_STORAGE_DIR=/var/lib/dinort/storage \
FFMPEG_PATH=/usr/bin/ffmpeg \
npm run worker
```

- Scale workers independently of the web tier; jobs are retryable (3 attempts, exponential backoff).
- The worker probes ffmpeg at boot and exits loudly if it is missing, rather than silently dropping jobs.
- Without `REDIS_URL` the web process runs jobs inline — valid for a single small instance, reported honestly as `driver: "inline"`.

## Persistent volumes

| Path | Reason |
|---|---|
| `/var/lib/postgresql/data` | Database |
| `LOCAL_STORAGE_DIR` | Uploads, proxies, keyframes, audio, transcripts. **Losing this orphans media rows.** |

If you deploy more than one web instance, use `S3_*` instead of local storage, or mount a shared filesystem — otherwise a file uploaded to instance A is a 404 on instance B.

## Object storage

Set `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` (and `S3_ENDPOINT` for R2/MinIO/Spaces). Uploads go to the bucket; `/api/v1/files/...` redirects to a signed URL. The storage driver is chosen at runtime and reported by `GET /api/v1/uploads`.

## Webhooks

| Provider | URL | Secret |
|---|---|---|
| Stripe | `https://<domain>/api/v1/billing/webhooks/stripe` | `STRIPE_WEBHOOK_SECRET` (`whsec_...`), set the same value in the dashboard |
| MTN MoMo | `https://<domain>/api/v1/billing/webhooks/momopay` | `MOMOPAY_CALLBACK_SECRET`, used as the HMAC-SHA256 key for `x-signature` |

Verify delivery end to end in the provider dashboard before setting `PAYMENTS_MODE=live`. A missed webhook is recoverable by design: `POST /api/v1/admin/reconcile` (or the Operations page button) polls the provider and settles anything a dropped callback left pending.

## PWA / service worker

`public/sw.js` caches the app shell and the offline page, and **never** caches `/api/*`. If you change the shell caching strategy, bump `CACHE_VERSION` in `sw.js` so clients pick it up. Serve over HTTPS — service workers require it outside localhost.

## Local AI models

```bash
npm run models:fetch          # ~65 MB, once per release (or bake into the image)
```

Mount `MODELS_DIR` (default `./.models`) as a volume shared by web and worker so both reuse one copy. The worker warms both models at boot (`Whisper ~1.3 s`, `embeddings ~180 ms`) so the first job is not penalised. On small instances set `OMP_NUM_THREADS=1` and keep `MEDIA_WORKER_CONCURRENCY` at 1–2.

Turning it off: `TRANSCRIPTION_PROVIDER=none` (the API then reports `available:false` honestly instead of failing).

## Security headers / CSP

Enforced by `src/middleware.ts`. Roll out with `CSP_MODE=report-only` for a week if you have a CSP collector, then switch to `enforce` (the default). Do **not** delete the middleware: it also sets HSTS, COOP/CORP and `X-Frame-Options`.

## Health checks

| Probe | Path | Expect |
|---|---|---|
| Liveness | `/api/health` | 200 |
| Readiness | `/api/health?deep=1` | 200 with DB check |
