# DINORT ONE — Demonstration deployment

This branch is prepared for a controlled academic demonstration, not a production release.

Before inviting external users, configure an isolated staging database, a least-privilege runtime database role, secure secrets, HTTPS, storage, backups, monitoring, and an administrator account created through the documented bootstrap.

The source audit reports that many API routes have not yet been exercised with authenticated sessions and tenant context is not resolved in every data route. Do not load real student, lecturer, institution, or employer data. Use synthetic demo records only.

Defaults for this demonstration must remain AI_PROVIDER=mock and PAYMENTS_MODE=test until real providers are independently configured and verified. Competency verification remains human-reviewed; payment must never buy verification.

See docs/FINAL_REPORT.md, docs/GO_LIVE_CHECKLIST.md, docs/SECURITY_REVIEW.md, and docs/PRODUCTION_DEPLOYMENT.md.
