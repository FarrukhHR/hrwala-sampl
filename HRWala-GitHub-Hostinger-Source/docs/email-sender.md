# Activity email sender and branding

Current status: Hostinger SMTP authentication was verified successfully after ACTIVITY_SMTP_PASS was added. The live activity worker now selects SMTP and the sender HRwala <hello@hrwala.net>. This check verified connection/authentication only; it did not send a message or establish recipient inbox delivery.

All activity emails use the display name HRwala, regardless of the name in the configured verified sender. The shared header uses the exact SiteHeader image at https://www.hrwala.net/assets/b7c26.png, followed by a dash and the job title when available. Employer application emails use New CV Received in the heading and subject; recipient links and job details are unchanged.

The existing Resend configuration sends from the verified notify.hrwala.net subdomain. A live hello@hrwala.net probe was rejected with HTTP 403: hrwala.net is not verified. Do not switch ACTIVITY_FROM_EMAIL to hello while relying on this configuration; that would stop delivery. That limitation applies to the Resend path; the configured Hostinger SMTP path now provides the requested root-domain sender.

For the requested Hostinger mailbox sender, add ACTIVITY_SMTP_PASS in Supabase Edge Function secrets using the hello@hrwala.net mailbox SMTP password. Do not put it into frontend env values or source control. Optional overrides are ACTIVITY_SMTP_HOST (default smtp.hostinger.com), ACTIVITY_SMTP_PORT (465), and ACTIVITY_SMTP_USER (hello@hrwala.net). When configured, the private worker uses HRwala <hello@hrwala.net> over authenticated SMTP. Its private diagnostic performs SMTP verification without sending a test email. Existing Supabase Auth SMTP configuration is not modified and its stored password cannot be read back through the public app.

Alternatively, verify the root hrwala.net domain in Resend and authorize the sending key for it, then set ACTIVITY_FROM_EMAIL=HRwala <hello@hrwala.net>. Root and subdomain verification are separate. Verify the requested sender before changing live delivery.

Resend delivery keeps provider idempotency keys. SMTP uses a stable per-event Message-ID and the existing claimed queue/ledger; it is at-least-once under a crash after send but before recording acceptance. No provider success is proof of inbox placement.
