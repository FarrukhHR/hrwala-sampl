# HRwala email verification

Public Supabase settings were checked on 3 December 2026: mailer_autoconfirm=false, so Confirm email is already ON. No service keys or passwords are needed in the frontend.

1. Open Supabase project HRwala -> Authentication -> Email -> Templates -> Confirm signup.
2. Set subject to `Verify your HRwala email`.
3. Paste the contents of `supabase/templates/confirm-signup.html` into the template body, then Save.
4. Authentication -> URL Configuration: Site URL `https://hrwala.net`. Allow production redirect URLs `https://hrwala.net/login**` and `https://hrwala.net/signup**`; only add localhost URLs for development if needed.
5. Keep Confirm email ON. Keep custom SMTP enabled with working mailbox credentials. An SMTP authentication error must be fixed with the mailbox provider; upgrading the database plan does not fix incorrect email credentials.
6. Test with an inbox you control: sign up, confirm that the verification screen remains visible, copy the emailed code, verify, then check that the dashboard opens. Try an invalid/expired code and a resend after cooldown. Also test the confirmation-link fallback.

The frontend calls Supabase verifyOtp with type email; only Supabase-issued codes and a confirmed session can complete verification. No password, OTP, access token or refresh token is stored in the pending-verification draft. A candidate CV stays in the existing browser storage until profile/application upload.

This repository template does not automatically change the hosted Supabase email template. A dashboard save is required. Inbox delivery must be tested after that save; frontend tests cannot prove email delivery.
