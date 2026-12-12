# Agent discovery deployment

Build with `npm run build` and deploy the complete dist directory, including dotfiles and `.well-known`. Preserve `.htaccess` on Apache/Hostinger. Apache needs mod_rewrite, mod_headers, mod_mime and PHP for `/mcp` (rewritten to mcp.php). The Node alternative uses `node server.mjs` with agent-mcp.mjs alongside it; it does not use PHP.

Public agent resources: `/llms.txt`, `/index.md`, `/.well-known/mcp/server-card.json`, and the read-only `/mcp` JSON-RPC endpoint (initialize, ping, resources/list, resources/read). No account, application, CV or candidate tools are exposed. The small /webmcp.js script runs synchronously in the HTML head, independently of the React application, and registers a public-information tool when the browser supports document.modelContext or legacy navigator.modelContext. Unsupported browsers continue normally.

Homepage requests explicitly accepting text/markdown receive index.md. Link headers advertise this alternate and llms.txt; Vary: Accept prevents mixed cached representations. Check through the deployed CDN, since Vite preview does not implement Apache rewrite/header rules.

The build writes content fingerprints to agent-lastmod.json. Preserve and commit that file after builds so unchanged content retains its modification time. Every generated sitemap URL receives lastmod; new fingerprints reflect the published build, not a claim about earlier edit history. Node sitemap uses recorded content dates and job timestamps. Job records currently lack updated_at, so creation time remains the fallback until a database update timestamp exists.

Address supplied by the owner: 9B-Commerical, Bahria Town, Lahore. No postal code was supplied or invented. Existing official social links are reused. Content-Signal expresses search=yes, ai-train=no; it is a policy signal rather than technical enforcement.

Implementation references: https://developer.chrome.com/docs/ai/webmcp/updates and https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1649 . Server cards follow the requested SEP-1649 proposal, which is not a universally supported discovery standard.

Verification after deployment:
- GET /robots.txt and /llms.txt return the expected text.
- GET / with Accept: text/markdown returns text/markdown plus Vary and Link.
- Normal GET / still returns the styled HTML and Organization/WebSite/Service JSON-LD.
- Sitemap includes lastmod for all URLs.
- Server card returns JSON with CORS enabled; POST /mcp supports initialization and public resource reading.
- In a WebMCP-enabled browser, inspect hrwala_public_information registration.

WebMCP registration runs immediately, at DOMContentLoaded/load/pageshow, and with bounded startup retries for late browser API injection. No polyfill fabricates native support. Run `node scripts/check-webmcp.mjs` for registration lifecycle checks. Native agent discovery still requires a WebMCP-enabled browser; a network-render error or unsupported browser is not proof that registration code is missing.
