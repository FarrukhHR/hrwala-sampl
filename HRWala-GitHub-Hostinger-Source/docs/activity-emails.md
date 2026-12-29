# Activity emails

New hiring activity is queued by database triggers, independent of the browser. No historical activity is backfilled. The previous status-message trigger remains intact; future legacy email rows are marked skipped because the new queue handles those same events.

| Event | Recipient | Destination |
| --- | --- | --- |
| Application submitted | Employer | Candidates tab filtered to the job, with this application profile open |
| Application submitted | Candidate | Jobs > Applied For |
| Viewed, Shortlisted, Interviewed, Hired, Rejected, or moved back to Applied | Candidate | Jobs > Applied For |
| Application conversation message | Other participant | Messages with the conversation selected |
| Direct candidate/employer message | Other participant | Messages with the direct conversation selected |

The application confirmation includes the job name, company, location, job type and salary when provided. Message notification emails do not copy private conversation content. Recipients are resolved from the verified Auth account, never a profile-provided email or client-supplied recipient.

`hrwala_activity_emails` is service-only with RLS, unique event keys, bounded retries, row locking, stale-claim recovery and provider idempotency keys. No public trigger/claim endpoint can send arbitrary mail. User application/message email preferences are checked immediately before sending and are editable through the existing settings switches.

`activity-email-delivery` runs through `pg_cron` and `pg_net` every minute. Its private scheduler token is stored in Vault and the matching Edge secret. Provider acceptance is recorded as sent; this is not proof of delivery to a person's inbox. At light load an event is picked up on the next minute tick; backlog, retries and provider delivery can take longer.

The existing Resend sender under `notify.hrwala.net` is used through `INQUIRY_NOTIFY_FROM`; `ACTIVITY_FROM_EMAIL` can override it with another sender authorized by the same key. The key is send-only, so domain-list diagnostics return restricted_api_key. A fixed Resend test sink verifies actual send acceptance without emailing real users. Support notification emails now use the same existing sender fallback.

Setup: `node scripts/setup-activity-emails.mjs`. It reuses an existing scheduler token, deploys the worker, checks the provider, applies the queue migration, and enables the named schedule. Secrets are written only to a temporary OS directory and removed in finally. Never paste provider keys into frontend env values.

Checks:

- `node scripts/check-activity-emails-db.mjs` (isolated PGlite, installed outside the repo in the existing security-audit temp directory)
- `node scripts/check-activity-email-delivery.mjs` (mocked delivery, no real mail)
- `node scripts/check-activity-links-browser.mjs` (local preview plus Chrome and the temp browser-check Playwright installation)
- `node scripts/check-activity-emails-live.mjs` (explicit live test, only documented Resend delivered+label test addresses; creates a closed QA job and cleans up accounts/data)
- `npm run build`

Live queue monitoring (server/admin only): group by delivery_status and inspect last_error/attempts. Five unsuccessful attempts leave the event failed for operator review. Do not replay the old status email backlog or reset sent records. The worker's accepted counter means provider acceptance, not inbox delivery.

The frontend deployment must include EmployerDashboard/CandidateDashboard deep-link hydration and settings changes. Login preserves the original dashboard URL; links do not grant access or bypass profile/application permissions.
