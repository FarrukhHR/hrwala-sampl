# HRwala Help & Feedback Email Setup

This guide activates async Help queries, Support Desk replies (`/support-admin`), Feedback & Suggestions, and email notifications with deep-links back into the user's conversation.

## 1. Run Database Migration
Run [`supabase/migrations/20261206_help_and_feedback.sql`](../supabase/migrations/20261206_help_and_feedback.sql) in the Supabase SQL Editor for your project (`tuoefnaaroqhguyuwson`).

- Default support admin email seeded in `public.hrwala_support_admins`: `hello@hrwala.net`.
- To authorize additional team members for `/support-admin`, insert their verified login email:
  ```sql
  insert into public.hrwala_support_admins (email)
  values ('team-member@hrwala.net')
  on conflict (email) do nothing;
  ```

## 2. Deploy Edge Function `support-notify`
From the repository root using the Supabase CLI:
```bash
supabase functions deploy support-notify --no-verify-jwt=false
```

## 3. Configure Email Provider Secrets
`support-notify` supports either **Resend** or **SMTP** (e.g. Hostinger mailbox):

### Option A — SMTP (Hostinger / Custom Mailbox)
```bash
supabase secrets set \
  SMTP_HOST=smtp.hostinger.com \
  SMTP_PORT=465 \
  SMTP_USER=hello@hrwala.net \
  SMTP_PASS="YOUR_MAILBOX_PASSWORD" \
  SUPPORT_FROM_EMAIL="HRwala Support <hello@hrwala.net>" \
  SUPPORT_NOTIFY_EMAIL=hello@hrwala.net \
  SITE_ORIGIN=https://hrwala.net
```

### Option B — Resend API
```bash
supabase secrets set \
  RESEND_API_KEY="re_xxxxxxxxx" \
  SUPPORT_FROM_EMAIL="HRwala Support <hello@hrwala.net>" \
  SUPPORT_NOTIFY_EMAIL=hello@hrwala.net \
  SITE_ORIGIN=https://hrwala.net
```

## 4. Deep-Link Behavior
- Admin reply emails include **Your Query**, **HRwala Support Reply**, and the **Open Conversation & Reply** button pointing to:
  - Employee: `https://hrwala.net/dashboard?tab=help&ticket=<ticket_id>`
  - Employer: `https://hrwala.net/employer-dashboard?tab=help&ticket=<ticket_id>`
- If the user is signed out when clicking the button, HRwala preserves the redirect through login and lands them directly on that exact Help conversation.
- HRwala team replies from `https://hrwala.net/support-admin`.
