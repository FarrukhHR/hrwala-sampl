# Preferred www domain

The application now uses https://www.hrwala.net as its preferred origin. Apache public/.htaccess and the Node server redirect the bare domain to www, preserving paths and queries. SEO metadata, job links and discovery resources use www. Both domains remain accepted by backend CORS.

## Publish

1. Deploy the updated frontend/hosting files through the normal Hostinger pipeline. The generated public/.htaccess must reach the site document root. If Hostinger hPanel has an independent www-to-bare redirect, remove that conflicting redirect or set the preferred domain to www. Both DNS names must continue pointing to the site with HTTPS enabled.
2. In Supabase Authentication > URL Configuration, set Site URL to https://www.hrwala.net and allow https://www.hrwala.net/** plus the existing https://hrwala.net/** during transition. Do this before enabling the hosting redirect, so Google login, email confirmation and password reset callbacks work.
3. Redeploy account-control and search-expansion Edge Functions for their www CORS additions. Deploy support-notify and job-alert-delivery if using their updated email URL defaults. Existing admin-control already accepts both origins.
4. If a SITE_ORIGIN secret is configured for support-notify, update it to https://www.hrwala.net. Confirm CAPTCHA permits the www hostname.
5. Purge hosting/CDN redirect cache. Previously cached permanent redirects may require testing in a fresh private browser window. Browser display settings may visually omit www while the actual URL remains www; focus the address bar to inspect the complete address.

Existing non-www browser sessions and local drafts are origin-specific. Users may need to sign in again on www; stored cloud profiles remain in the same Supabase project.

## Verify

https://hrwala.net/jobs?q=HR must return a Location of https://www.hrwala.net/jobs?q=HR. https://www.hrwala.net must serve the site without redirecting back to the bare domain. Check canonical and og:url tags, OAuth, reset email links and account settings on the www origin.

From the app folder, deploy the required CORS changes using your authenticated Supabase terminal:

```powershell
npx.cmd --yes supabase functions deploy account-control --project-ref tuoefnaaroqhguyuwson --use-api
npx.cmd --yes supabase functions deploy search-expansion --project-ref tuoefnaaroqhguyuwson --use-api
```

Keep existing function JWT settings when deploying. The frontend/hosting deployment is still a separate Hostinger step.
