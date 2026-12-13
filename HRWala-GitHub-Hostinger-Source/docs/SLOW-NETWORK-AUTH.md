# Authentication and CV scanning on slower connections

The login form no longer statically imports CV parsing, Executive Profile generation or CV section extraction. The isolated production build test verifies these modules and PDF.js stay outside the initial login chunk. Reader and parser downloads start together only when a CV is selected. CV processing remains local; CV contents are not sent to an AI provider.

The PDF reader reports preparing/opening/reading page/field-matching stages. Word decompression uses fflate's asynchronous implementation to keep the UI responsive. A successful scan remains required for candidate signup. The Cancel scan button is removed. Retry CV scanning does not mark a document scanned, and stale scans cannot overwrite a newly selected document.

CAPTCHA scripts share one in-flight request and allow 60 seconds instead of abandoning a slow download at 15 seconds. Failed script downloads receive up to two automatic retries. Turnstile uses its documented automatic widget retry/expiry/timeout refresh. Reconnecting triggers fresh verification, and every error/expiry/retry clears the old token. Server CAPTCHA checks remain enabled. A network/provider block still requires that provider to become reachable; no fabricated token or verification bypass is used.

Routes show a lightweight branded shell while their own chunks load. Failed chunks have an explicit recovery screen. Auth code is warmed on link hover/focus/touch, without downloading the heavy CV parser. PDF/application chunks with content hashes are immutable cached; HTML stays revalidated. Apache compression is enabled when mod_deflate is available. Deploy the complete build, including public/.htaccess, to apply hosting changes.

Validation:
- node scripts/check-captcha-network.mjs: simulated slow download, concurrent script reads, timeout/retry recovery and scan-required signup.
- node scripts/check-auth-network-browser.mjs: real asynchronous Word extraction/progress and mocked provider widget retry/reconnect in Chrome.
- node scripts/check-cv-autofill.mjs: real PDF extraction, table mapping, empty/unsupported documents and data preservation.
- node scripts/check-server-security.mjs: server headers/CSP parity and security checks.
- node scripts/check-network-build.mjs: production asset compilation in tmp/pdfs/network-build, with the SEO hook excluded so tracked dist is not changed.

Provider reference: https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/

No universal load-time guarantee is implied: first-time reader downloads, actual connection speed and external authentication/provider availability still affect elapsed time. The improvements remove unnecessary initial downloads, short timeout failures and silent blank/error states.


## Deployment-safe CV reader correction

A reported cv-text hashed chunk returned HTTP 404 on the deployed site. The small readCvText wrapper now loads with the signup form, while the large document engines remain deferred. HTML is revalidated; the build retains one prior generation of hashed assets when the prior dist assets are present in the checkout. The service worker uses cache-first behavior for content-hashed assets, including .mjs, and can recover an already-cached asset after a network 404. A clean hosting build without prior dist files cannot reconstruct already-deleted historical chunks; deploy the complete output and refresh a previously open stale signup page once.

PDF extraction uses the matching PDF.js legacy engine and legacy worker for broader mobile compatibility. Worker bytes download once with KB progress and are reused through a Blob worker URL, so Opening PDF is no longer hiding the entire worker download. PDF contents stay local. Scan completion and existing text/file validations remain required.
