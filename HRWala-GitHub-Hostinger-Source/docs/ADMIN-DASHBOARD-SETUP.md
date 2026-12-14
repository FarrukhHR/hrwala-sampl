# HRWala Admin Dashboard

The frontend and the admin-control Edge Function are separate deployments. Provisioning the administrator login alone does not deploy the data API.

## Activate

1. Apply `supabase/migrations/20261214_platform_admin.sql` in the project's Supabase SQL editor, after existing profile/account-role migrations.
2. Sign in to the Supabase CLI with `npx --yes supabase login`, then deploy `admin-control` with `npm run deploy:admin`. Run `npm run check:admin:live` to verify the browser connection. The Edge Function uses Supabase's server-side service-role environment; never expose that key to Vite.
3. In a trusted local terminal set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, then run `node scripts/setup-platform-admin.mjs`. Enter the requested account password at the hidden prompt. The script grants access to the verified `adminhrwala@gmail.com` account only. It preserves an existing password; add `--reset-password` if you deliberately want to set it again. Remove the service-role variable after setup.
4. Deploy the frontend with the existing Hostinger process. Open `https://hrwala.net/admin-dashboard`.

## Features

Counts include all non-deleted auth registrations, including incomplete accounts. Lists filter by employer/employee and support name/email/city search. Account details show stored registration metadata, canonical profiles, nested profile editing, photos, video and CV links. Private files receive temporary signed links; Refresh renews them. Passwords and authentication secrets are never displayed.

Open user dashboard runs the actual candidate/employer dashboard in an isolated browser workspace, with separate auth storage and broadcast channels. Changes save to that user's account. Sessions last 15 minutes; Close dashboard clears workspace storage and deletes the recorded refresh session. Already issued access tokens remain valid until their normal expiry. Two-factor protected accounts cannot be impersonated; their profile editor remains available. Unverified accounts require email verification before opening their dashboard.

Every API action verifies the signed-in user against the server-managed admin membership. End users cannot grant themselves admin access through editable metadata. Views, edits and dashboard sessions are audited. Profile saves reject stale writes.

## Deployment verification

Sign in as admin, verify counts/list/search, inspect employee and employer details, open each dashboard, save a reversible profile change and close it. Confirm the admin remains signed in. Verify a normal user receives HTTP 403 from admin-control and cannot call service-only SQL functions. Check signed CV/video links, profile preview, the audit log and expired session behavior. Validate migration on staging before production.

## If the dashboard says the admin service cannot be reached

Creating the admin login does not deploy the data API. A live 404 with `Requested function was not found` means `admin-control` has not been deployed. In PowerShell, from this app folder run:

```powershell
npx --yes supabase login
npm run deploy:admin
npm run check:admin:live
```

The CLI login uses your Supabase management account/access token, not the project API secret. Do not share either credential. Deployment uses the API bundler, so Docker is not required. The committed config disables the gateway JWT check; the function itself still verifies each user's JWT and administrator membership before returning any data. Deployment of only this backend function does not require a frontend rebuild. Deploy the frontend separately to publish layout/error-message updates.
