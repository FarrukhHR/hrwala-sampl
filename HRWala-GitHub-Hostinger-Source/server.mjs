import { handleMcp } from "./agent-mcp.mjs";
import { handleManagementStore } from "./management-store.mjs";
import { renderPublicRoute } from "./dist/server/prerender.mjs";
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { jobPath, jobSchema, jobIdFromPath, cleanJobTitle } from "./dist/job-seo.mjs";
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
const api = process.env.VITE_SUPABASE_URL || "https://tuoefnaaroqhguyuwson.supabase.co";
const key =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_o8mNxrNvN4GtAHpSoSTrOA_X9gNe0Y_";
const pages = new Set(JSON.parse(await fs.readFile(path.join(dist, "public-pages.json"), "utf8")));
const escape = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
async function jobs(id) {
  const query = id ? `&id=eq.${encodeURIComponent(id)}` : "";
  let result = [];
  for (let offset = 0; ; offset += 500) {
    const r = await fetch(
      `${api}/rest/v1/hrwala_jobs?select=*&status=eq.Open${query}&order=created_at.desc,id&offset=${offset}&limit=500`,
      { headers: { apikey: key }, signal: AbortSignal.timeout(10000) },
    );
    if (!r.ok) throw Error("Job service unavailable");
    const rows = await r.json();
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Karachi",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    result.push(
      ...rows
        .filter((r) => !r.payload.timeline || r.payload.timeline >= today)
        .map((r) => ({
          ...r.payload,
          jobTitle: cleanJobTitle(r.payload.jobTitle),
          id: r.id,
          postedAt: r.created_at,
          updatedAt: r.updated_at || r.created_at,
          status: r.status,
        })),
    );
    if (rows.length < 500) break;
  }
  return result;
}
function publicJob(record) {
  return {
    id: record.id,
    title: record.jobTitle,
    company: record.companyName,
    city: record.location,
    featured: false,
    sector: record.industry,
    role: record.jobTitle,
    type: record.jobType,
    experience: record.experienceYears,
    remote: record.location === "Remote",
    description: record.roleSpecs,
    record,
  };
}
function serialize(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
function replaceRoot(html, body) {
  return html.replace(
    /<div id="root"[^>]*>[\s\S]*<\/div>/,
    () => `<div id="root" data-prerender="true">${body}</div>`,
  );
}
function rewriteJob(html, job) {
  const ogTitle = job.jobTitle;
  const title = `${ogTitle} | HRwala`;
  const canonical = `https://www.hrwala.net${jobPath(job)}`;
  const description = `${job.jobTitle}${job.location ? `, ${job.location}` : ""}. ${job.jobType}. ${job.salaryRange || "View details and apply on HRwala."}`;
  const shareImage = "https://www.hrwala.net/job-share-logo.png";
  html = html
    .replace(
      /<meta (?:property="og:image"|property="og:image:secure_url"|name="twitter:image")[^>]*>/g,
      (match) => match.replace(/content="[^"]*"/, () => `content="${shareImage}"`),
    )
    .replace(
      /<link rel="image_src"[^>]*>/,
      () => `<link rel="image_src" href="${shareImage}" />`,
    )
    .replace(
      /<meta property="og:image:type"[^>]*>/,
      '<meta property="og:image:type" content="image/png" />',
    )
    .replace(
      /<meta property="og:image:width"[^>]*>/,
      '<meta property="og:image:width" content="512" />',
    )
    .replace(
      /<meta property="og:image:height"[^>]*>/,
      '<meta property="og:image:height" content="512" />',
    )
    .replace(
      /<meta property="og:image:alt"[^>]*>/,
      () => `<meta property="og:image:alt" content="${escape(ogTitle)}" />`,
    )
    .replace(/<title>.*?<\/title>/s, () => `<title>${escape(title)}</title>`)
    .replace(
      /<meta name="robots"[^>]*>/,
      '<meta name="robots" content="index, follow" />',
    )
    .replace(/<link rel="canonical"[^>]*>/, () => `<link rel="canonical" href="${canonical}" />`)
    .replace(
      /<meta name="description"[^>]*>/,
      () => `<meta name="description" content="${escape(description)}" />`,
    )
    .replace(
      /<meta property="og:title"[^>]*>/,
      () => `<meta property="og:title" content="${escape(ogTitle)}" />`,
    )
    .replace(
      /<meta property="og:url"[^>]*>/,
      () => `<meta property="og:url" content="${canonical}" />`,
    )
    .replace(
      /<meta property="og:description"[^>]*>/,
      () => `<meta property="og:description" content="${escape(description)}" />`,
    )
    .replace(
      /<meta name="twitter:title"[^>]*>/,
      () => `<meta name="twitter:title" content="${escape(ogTitle)}" />`,
    )
    .replace(
      /<meta name="twitter:description"[^>]*>/,
      () => `<meta name="twitter:description" content="${escape(description)}" />`,
    );
  html = replaceRoot(html, renderPublicRoute(jobPath(job), [], job));
  html = html.replace(
    /(<script id="hrwala-public-job"[^>]*>)[\s\S]*?(<\/script>)/,
    (_match, open, close) => open + serialize(job) + close,
  );
  return html.replace(
    "</head>",
    () => `<script type="application/ld+json">${serialize(jobSchema(job))}</script></head>`,
  );
}
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
};
export const server = http.createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://js.hcaptcha.com https://*.hcaptcha.com; style-src 'self' 'unsafe-inline'; img-src 'self' https: data: blob:; font-src 'self' https://static.figma.com data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://cloudflare-dns.com https://dns.google https://challenges.cloudflare.com https://*.challenges.cloudflare.com https://*.hcaptcha.com; frame-src https://www.google.com https://maps.google.com https://challenges.cloudflare.com https://*.challenges.cloudflare.com https://*.hcaptcha.com; media-src 'self' https: blob:; worker-src 'self' blob:; manifest-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'",
  );
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  const send = (status, body, type = "text/html; charset=utf-8") => {
    res.writeHead(status, {
      "Content-Type": type,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": /\/assets\/[^/?]+-[A-Za-z0-9_-]{8,}\.(?:js|mjs|css|woff2?|ttf)(?:\?|$)/.test(
        req.url || "",
      )
        ? "public, max-age=31536000, immutable"
        : "no-cache",
    });
    res.end(req.method === "HEAD" ? undefined : body);
  };
  try {
    if ((req.url || "").length > 8192) {
      send(414, "URI too long", "text/plain");
      return;
    }
    const url = new URL(req.url, "https://www.hrwala.net");
    let decodedPath;
    try {
      decodedPath = decodeURIComponent(url.pathname);
    } catch {
      send(400, "Bad request", "text/plain");
      return;
    }
    if (
      decodedPath.includes("\\") ||
      decodedPath.includes("\0") ||
      decodedPath
        .split("/")
        .some(
          (segment) => segment === ".." || (segment.startsWith(".") && segment !== ".well-known"),
        )
    ) {
      send(400, "Bad request", "text/plain");
      return;
    }
    if (/^\/server(?:\/|$)/i.test(decodedPath) || /\.(map|php)$/i.test(decodedPath)) {
      send(404, "Not found", "text/plain");
      return;
    }
    if (url.pathname === "/mcp" || url.pathname === "/mcp/") {
      await handleMcp(req, res, () => fs.readFile(path.join(dist, "llms.txt"), "utf8"));
      return;
    }
    if (url.pathname === "/api/management-store" || url.pathname === "/api/management-store/") {
      await handleManagementStore(req, res);
      return;
    }
    if (url.pathname === "/.well-known/mcp/server-card.json")
      res.setHeader("Access-Control-Allow-Origin", "*");
    if (url.pathname === "/") {
      res.setHeader("Vary", "Accept");
      res.setHeader(
        "Link",
        '</llms.txt>; rel="describedby"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown"',
      );
    }
    if (!["GET", "HEAD"].includes(req.method)) {
      send(405, "Method not allowed", "text/plain");
      return;
    }
    const legacyCity = /^\/jobs-in-([a-z-]+)\/?$/i.exec(url.pathname);
    const canonicalPath = legacyCity
      ? `/jobs/${legacyCity[1].toLowerCase()}`
      : /^\/job-portal\/?$/.test(url.pathname)
        ? "/"
        : /^\/job-portal\/login\/?$/.test(url.pathname)
          ? "/login"
          : url.pathname;
    if (
      req.headers.host?.split(":")[0]?.toLowerCase() === "hrwala.net" ||
      canonicalPath !== url.pathname ||
      req.headers["x-forwarded-proto"] === "http"
    ) {
      res.writeHead(301, {
        Location: `https://www.hrwala.net${canonicalPath}${url.search}`,
      });
      res.end();
      return;
    }
    if (url.pathname === "/job-portal/login") {
      res.writeHead(301, { Location: `https://www.hrwala.net/login${url.search}` });
      res.end();
      return;
    }
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
      res.writeHead(301, { Location: url.pathname.slice(0, -1) + url.search });
      res.end();
      return;
    }
    const markdown = (req.headers.accept || "").split(",").some((value) => {
      const [type, ...parameters] = value.trim().split(";");
      const quality = parameters.find((p) => p.trim().startsWith("q="));
      return (
        type.toLowerCase() === "text/markdown" && (!quality || Number(quality.trim().slice(2)) > 0)
      );
    });
    if (url.pathname === "/" && markdown) {
      send(200, await fs.readFile(path.join(dist, "index.md")), mime[".md"]);
      return;
    }
    if (url.pathname === "/" || url.pathname === "/jobs") {
      const current = await jobs();
      let html = await fs.readFile(
        path.join(dist, url.pathname === "/" ? "index.html" : "jobs.html"),
        "utf8",
      );
      html = replaceRoot(html, renderPublicRoute(url.pathname, current.map(publicJob), null));
      html = html.replace(
        /(<script id="hrwala-public-jobs"[^>]*>)[\s\S]*?(<\/script>)/,
        (_match, open, close) => open + serialize(current.map(publicJob)) + close,
      );
      send(200, html);
      return;
    }
    if (url.pathname === "/sitemap.xml") {
      const currentJobs = await jobs();
      const dates = JSON.parse(await fs.readFile(path.join(dist, "page-lastmod.json"), "utf8"));
      const urls = [...new Set(["/", "/discover", "/jobs", ...pages, ...currentJobs.map(jobPath)])];
      for (const job of currentJobs) dates[jobPath(job)] = job.updatedAt || job.postedAt;
      const latest = currentJobs
        .map((j) => j.updatedAt || j.postedAt)
        .sort()
        .at(-1);
      for (const listing of ["/", "/jobs"])
        if (latest && latest > dates[listing]) dates[listing] = latest;
      send(
        200,
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((p) => `<url><loc>https://www.hrwala.net${escape(p)}</loc><lastmod>${escape(dates[p])}</lastmod></url>`).join("")}</urlset>`,
        mime[".xml"],
      );
      return;
    }
    if (pages.has(url.pathname) && url.pathname.startsWith("/jobs/")) {
      const current = await jobs();
      const file = path.join(dist, `${url.pathname.slice(1)}.html`);
      let html = await fs.readFile(file, "utf8");
      html = replaceRoot(html, renderPublicRoute(url.pathname, current.map(publicJob), null));
      html = html.replace(
        /(<script id="hrwala-public-jobs"[^>]*>)[\s\S]*?(<\/script>)/,
        (_match, open, close) => open + serialize(current.map(publicJob)) + close,
      );
      send(200, html);
      return;
    }
    const imageJob = /^\/og\/jobs\/([^/]+)\.png$/.exec(url.pathname);
    if (imageJob) {
      const job = (await jobs(decodeURIComponent(imageJob[1])))[0];
      if (!job) {
        send(404, "Not found", "text/plain");
        return;
      }
      res.setHeader("Cache-Control", "public, max-age=300");
      send(200, await fs.readFile(path.join(dist, "job-share-logo.png")), "image/png");
      return;
    }
    if (url.pathname === "/jobs" && url.searchParams.get("job")) {
      const job = (await jobs(url.searchParams.get("job")))[0];
      if (job) {
        res.writeHead(302, { Location: jobPath(job) });
        res.end();
        return;
      }
    }
    if (/^\/jobs\/[^/]+$/.test(url.pathname)) {
      const job = (await jobs(jobIdFromPath(url.pathname)))[0];
      if (!job) {
        send(404, await fs.readFile(path.join(dist, "404.html")));
        return;
      }
      if (url.pathname !== jobPath(job)) {
        res.writeHead(301, { Location: jobPath(job) });
        res.end();
        return;
      }
      send(200, rewriteJob(await fs.readFile(path.join(dist, "job-detail.html"), "utf8"), job));
      return;
    }
    if (url.pathname.startsWith("/server/")) {
      send(404, await fs.readFile(path.join(dist, "404.html")));
      return;
    }
    let route = decodeURIComponent(url.pathname);
    if (route.includes("\0") || route.split("/").includes("..")) {
      send(400, "Bad request");
      return;
    }
    if ((route === "/login" || route === "/signup") && url.searchParams.get("intent") === "post")
      route += "-employer.html";
    else if (route === "/forgot-password" || route === "/reset-password") route = "/login.html";
    else if (route === "/") route = "/index.html";
    else if (
      [
        "/discover",
        "/jobs",
        "/login",
        "/signup",
        "/select-profile",
        "/dashboard",
        "/employer-dashboard",
        "/candidates",
        "/support-admin",
        "/management-dashboard",
        ...pages,
      ].includes(route)
    )
      route += ".html";
    const file = path.resolve(dist, "." + route);
    if (!file.startsWith(dist + path.sep)) {
      send(404, "Not found");
      return;
    }
    try {
      const data = await fs.readFile(file);
      send(200, data, mime[path.extname(file)] || "application/octet-stream");
    } catch {
      send(404, await fs.readFile(path.join(dist, "404.html")));
    }
  } catch (error) {
    send(
      503,
      "The service is temporarily unavailable. Please try again.",
      "text/plain; charset=utf-8",
    );
  }
});
server.headersTimeout = 15000;
server.requestTimeout = 30000;
server.keepAliveTimeout = 5000;
if (process.env.NODE_ENV !== "test") server.listen(Number(process.env.PORT || 3000), "0.0.0.0");
