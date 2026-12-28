# Password reset

All entry points (forgot-password, candidate settings, employer settings) use `requestPasswordReset` in `src/job-portal/password-recovery.ts` with a fresh CAPTCHA token. Dashboard actions use the authenticated account email rather than an editable profile email.

Production reset redirects are explicitly allowed for both `hrwala.net` and `www.hrwala.net`, with candidate/employer intent. The shared helper uses the canonical www reset URL for production; local development preserves its origin. Do not overwrite SMTP settings or disable CAPTCHA to diagnose delivery.

Supabase currently uses custom SMTP. Delivery acceptance must be distinguished from inbox receipt: unknown account emails can return success without sending a message; email limits, CAPTCHA failures and SMTP errors must stay visible. Do not expose account existence in the public forgot-password form.

Checks:
- `node scripts/check-password-recovery.mjs`: redirect, CAPTCHA, error handling, expired/PKCE/OTP flows, password validation and sign-out.
- `node scripts/check-password-recovery-live.mjs`: creates and deletes an isolated QA account; verifies generated recovery tokens and password updates on both domains. It does not send any email or confirm inbox delivery.
- `node scripts/inspect-password-reset.mjs`: read-only safe configuration/log diagnostics. Never print SMTP passwords or recovery tokens.

2026-12-28: redirect-only remote update applied; SMTP/CAPTCHA settings preserved. Live token and password-update checks passed for apex and www domains. A separate mailer probe used an isolated reserved `.invalid` recipient; Hostinger accepted SMTP connection/authentication and rejected only the recipient with `554 5.7.1 Recipient domain is reserved for documentation`. No real recipient was used, so actual inbox delivery was not tested.
