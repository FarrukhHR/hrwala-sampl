# HRWala password recovery deployment

The application implements Forgot password -> reset email -> branded New Password page -> Next -> login. Candidate and employer Settings reset links use the same page.

## Supabase dashboard configuration

1. Deploy the application including public/.htaccess (Apache/Hostinger) or server.mjs (Node). Both /forgot-password and /reset-password must serve login.html.
2. Authentication > URL Configuration: set Site URL to https://hrwala.net. Add these Redirect URLs:
   - https://hrwala.net/reset-password?intent=find
   - https://hrwala.net/reset-password?intent=post
   Add equivalent www URLs only if www is a supported application origin. For local tests allow the actual localhost port and these reset paths too.
3. Authentication > Email Templates > Reset Password: subject `Reset your HRWala password`; paste supabase/templates/recovery.html into the body. Keep {{ .ConfirmationURL }} unchanged: Supabase verifies the one-time token before redirecting to the requested reset page.
4. Ensure production SMTP sender credentials and the email provider are configured. The frontend cannot configure or verify email delivery. CAPTCHA uses the existing application's configured site key; permit the production hostname.

No database migration is needed. These remote dashboard settings have NOT been applied from this workspace.

## Acceptance test with your own test account

- Open login, enter email, click Forgot password, complete CAPTCHA and send the reset email.
- Open Reset password from the email in a browser. Confirm the HRWala New Password screen appears rather than the dashboard.
- Enter matching passwords meeting the displayed policy, click Next. Confirm return to login with success text, old password rejected and new password accepted.
- Repeat for employer intent. Test expired/used links: show a clear error and Request a new reset link, never a false success.
- Unknown email shows the same generic sent confirmation to protect account privacy. Do not interpret it as proof of delivery.

Reference: https://supabase.com/docs/guides/auth/redirect-urls and https://supabase.com/docs/guides/auth/auth-email-templates
