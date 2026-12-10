# Layout restoration

The redesign described below was rejected. The dashboard, profile, jobs, forms and directory styles have been restored to their pre-redesign version (786de8b). The new overview, collapsing sidebar, fixed scrolling frame, advertising rails and progressive form presentation were removed. Dark mode and its toggle were removed. A small light-only reset script clears the previous browser preference, including requests from older cached HTML.

Functional account controls, job edit/clone, downloads, relevance matching, alert preferences and status notifications remain. Backend migrations were not reverted or executed during this restoration. No users or production data were changed.

Verification: npm run typecheck, production build and scripts/check-dashboard-ui.mjs (updated for the restored design). Current screenshots are under test-artifacts/restored-layout/.

The remaining sections describe backend setup and historical implementation; the visual redesign and dark-theme descriptions below are superseded by this restoration.

# Dashboard and portal refresh

Implemented in the existing HRwala source. No production database or account was changed during development.

## UI

- Candidate profile: stronger headline/address labels, readable responsibility text and tables, no rule below headings, rules above sections, styled Personal Details. The directory popup and exported PDF use the same profile component.
- Both dashboards: fixed desktop header/sidebar, narrower persistent collapsible sidebar with stronger icons, content-only scrolling. Dashboard summary cards, bar comparisons and review ratio link to their sections. Mobile keeps the existing compact navigation.
- Public job/candidate listings: fixed desktop search/header, left ATS filters, one result per row and a right advertising placement. Only results scroll; filters can scroll internally when their controls exceed the viewport. The ad placement is an HRwala advertising enquiry, not fabricated sponsor content.
- Candidate Jobs keeps its existing tabs, with refined rows, applied-job preview, per-alert dismissal, animated exits and Set Alert sheet.
- Employer Jobs: View/Edit controls and total Applied with new/old breakdown. Edit updates the owned record; Clone copies fields to a new record. New posting uses the HRwala GPT Job Post heading and sequential field questions. The flow is deterministic; it does not generate job copy with an LLM. New fields settle into the grid as the next question appears.
- Every application includes the profile; a PDF CV is optional. Downloads default to individual profile PDFs. Select multiple reveals selection and packages profiles in a ZIP; CV remains separately accessible.
- Conservative English typo correction on Space uses an explicit allowlist. It does not translate or guess Roman Urdu, names, addresses, credentials or numbers. It is not a full English grammar engine. Browser spellcheck still underlines other words.
- Related keyword matching works without an AI provider. AI-labelled search fields are prepared for optional server-side expansion. Top Jobs uses signed-in search/view interests and shows five columns on desktop.

## Database / functions required before release

Apply existing migrations through `20261210_account_media.sql`, then `20261211_dashboard_features.sql`. The new migration creates owner-restricted alert preferences and search interests, delivery idempotency, linked accounts and one-time linking requests, and an AI request quota. It refreshes derived candidate cards. Registered candidates without an explicit privacy setting become visible to verified employers; existing applications-only choices and hidden phone numbers remain respected.

Deploy:

```
supabase functions deploy account-control
supabase functions deploy search-expansion
supabase functions deploy job-alert-delivery --no-verify-jwt
```

Only the scheduled delivery function skips gateway JWT verification; it requires the private `x-alert-cron-secret` header. Account control validates each caller with Auth getUser and checks the immutable database role. Service role credentials stay inside Edge Functions.

Account deletion requires a recent sign-in and a second explicit confirmation; it removes owned storage files via the Storage API before deleting the Auth account. Existing cascade migrations are prerequisites. Linked-account switching requires both different-email accounts to be signed into once. The server stores only the account relationship, never passwords or another account's refresh token. A one-time short-lived linking token is kept in sessionStorage during setup. Future switches work across devices through the server relationship. Accounts requiring MFA must sign in normally rather than bypass MFA.

## Optional AI search

Search fields say AI-ready until a provider is configured. Server secrets: `OPENAI_API_KEY`, `SEARCH_AI_MODEL` (choose a supported model). Set build variable `VITE_AI_SEARCH_ENABLED=true` only after deploying search-expansion. The endpoint requires a verified session for paid expansion and limits each account to 30 requests/hour. Without configuration or on failure, related keyword search continues. Search text is sent to the provider only when enabled; CVs and candidate contact information are not sent.

## Email / WhatsApp delivery adapters

No provider was supplied. In-app matching/preferences work after the migration; external delivery remains disabled until these server secrets are configured:

- `ALERT_CRON_SECRET`: private scheduler credential.
- `ALERT_EMAIL_WEBHOOK_URL`: HTTPS email adapter URL.
- `ALERT_WHATSAPP_WEBHOOK_URL`: HTTPS WhatsApp adapter URL.
- `ALERT_DELIVERY_TOKEN`: bearer credential for those adapters.

The adapter receives JSON with `channel`, verified recipient `to`, `template: hrwala_job_alert`, and job `id/title/company/location/salary/url`. It also receives an Idempotency-Key header. Connect an email provider and an approved WhatsApp template/provider behind these adapters; they must respect that idempotency key. A success HTTP status records delivery; failures remain retryable. Never put these secrets in VITE_* variables. Set the public build flag `VITE_ALERT_DELIVERY_ENABLED=true` only once both delivery adapters are available.

Schedule a POST to `/functions/v1/job-alert-delivery` with `x-alert-cron-secret` (for example hourly). The worker respects daily/weekly preference cadence, explicit channel opt-ins, active job expiry and matching criteria. It scans jobs posted in the last eight days; provision scheduler uptime accordingly. Exactly-once external delivery depends on the adapter honouring the idempotency key.

## Verification

- `npm run typecheck`
- `node scripts/check-dashboard-logic.mjs`
- `node scripts/check-dashboard-functions.mjs` (mocked Edge Function identity/provider checks)
- `node scripts/check-dashboard-db.mjs` (isolated PGlite dependency used by existing database checks)
- `node scripts/check-dashboard-ui.mjs` (Playwright + Chrome; UI_BASE_URL defaults to localhost:8443; PLAYWRIGHT_MODULE can specify the installed Playwright module)
- Production build, existing CV parsing and server security checks.

Browser checks mock Supabase identities/data. They do not assert live account deletion, cross-device linking, email inbox delivery or WhatsApp delivery. Verify these using controlled accounts only after deploying the migration/functions and configuring providers.

## Completed local validation (11 December 2026)

Production build passed. The browser suite verified desktop/mobile frames, menu collapse, real PDF and ZIP downloads, alert dismissal/settings, job editing, sequential field progression, clone autofill, five-column Top Jobs, directory profile reuse and mobile overflow. It also checked English typo correction through a real React-controlled input. Isolated database tests and mocked Edge Function tests passed. Existing CV extraction/autofill, deleted-session cleanup, server security and agent-readiness checks passed.

Screenshots: `test-artifacts/dashboard/overview.png`, `profile.png`, `jobs.png`, `jobs-mobile.png`, `job-post.png`. These use fictional test accounts.

Supabase/Hostinger deployment credentials were not available in this session. No live schema deployment, account switching/deletion or external alert delivery was performed.

## Theme toggle and application status notifications

The header now includes a rotating sun/crescent toggle next to the profile icon. The setting persists across pages and browser restarts. `/theme-init.js` applies it before the application loads. Reduced-motion preferences disable the rotation. Profile PDFs retain light paper styling.

After the dashboard migration, apply `supabase/migrations/20261211_application_status_notifications.sql`. It atomically creates an employer-authored, status-specific message in the application's existing conversation and a private email queue entry whenever its status changes. Re-saving the same status creates no duplicate. Covered statuses: Viewed, Shortlisted, Interviewed, Hired, Rejected, and a return to Applied. It does not invent interview times, joining dates or offer details. The trusted status label is a server-controlled message field; clients cannot set it.

Redeploy `job-alert-delivery` so it includes `_shared/status-email-delivery.ts`. Use the existing email webhook and delivery token. The adapter must accept the additional `hrwala_application_status` template with `subject`, `text`, `status`, `applicationId` and the Messages link, and honour `Idempotency-Key: application-status:<event UUID>`. Schedule the authenticated worker POST every minute for prompt email delivery; job alert daily/weekly cadence is still respected. Status emails follow the candidate's Application Updates preference and do not depend on job-alert matching preferences. Failures retry with backoff (up to five attempts); expired worker claims can be reclaimed after 20 minutes.

Checks: `node scripts/check-status-notifications-db.mjs`, `node scripts/check-status-email-delivery.mjs`, and the updated dashboard browser suite. Live inbox delivery remains pending email adapter setup and deployment.
