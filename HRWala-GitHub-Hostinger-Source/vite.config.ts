import { retainBuildAssets } from "./scripts/retain-build-assets.ts";
import { fetchBuildJobs } from "./scripts/fetch-build-jobs.mjs";
import {
  organizationSchema,
  serviceSchema,
  hrServiceSchema,
} from "./src/job-portal/business-schema.ts";
import { resolveRouteSeo } from "./src/job-portal/seo.ts";
import { publicPages, cityPages, sectorPages } from "./src/job-portal/public-content.ts";
import { jobPath, jobSchema, jobIdFromPath } from "./src/job-portal/job-seo.ts";
import { jobShareImagePath } from "./src/job-portal/job-sharing.ts";
import {
  build as buildSsr,
  createServer,
  defineConfig,
  type HtmlTagDescriptor,
  type Plugin,
} from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "node:path";

import siteConfiguration from "./.figma/make/site.json" with { type: "json" };

// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // .figma/make/deploy-preview passes `--mode development` for cached-preview builds.
  const emitSourcemaps = mode === "development";

  return {
    base: process.env.FIGMA_PUBLIC_URL ? `${process.env.FIGMA_PUBLIC_URL}/` : "/",
    build: {
      sourcemap: emitSourcemaps ? "inline" : false,
      minify: !emitSourcemaps,
      rollupOptions: {
        output: {
          // Some static hosts serve .mjs as text/plain. Module workers require
          // a JavaScript MIME type, so ship the PDF worker with a .js suffix.
          assetFileNames: (asset) =>
            asset.names.some((name) => name.includes("pdf.worker"))
              ? "assets/[name]-[hash].js"
              : "assets/[name]-[hash][extname]",
        },
      },
    },
    plugins: [
      retainBuildAssets(),
      react(),
      tailwindcss(),
      figmaSiteConfiguration(siteConfiguration),
      hrwalaSeoPrerender(),
      figmaErrorOverlayReplay(),
      figmaReactRefreshBoundaryFallback(),
      figmaMakeKitPlugin({ storiesGlob: "/src/**/*.stories.{ts,tsx,js,jsx}" }),
      figmaLinkedPackageSourcemaps(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
    server: {
      host: process.env.FIGMA_DEV_SERVER_HOST || "0.0.0.0",
      port: parseInt(process.env.PORT || "8443"),
      strictPort: true,
      watch: {
        ignored: ["**/.figma/**"],
      },
    },
    preview: {
      host: process.env.FIGMA_DEV_SERVER_HOST || "0.0.0.0",
      port: parseInt(process.env.PORT || "8443"),
    },
  };
});

type FigmaSiteConfiguration = {
  title?: string;
  description?: string;
  language?: string;
  robots?: {
    index?: boolean;
  };
  icons?: {
    icon?: string;
  };
  openGraph?: {
    image?: string;
  };
  analytics?: {
    googleAnalyticsId?: string;
  };
  customScripts?: {
    headStart?: string;
    headEnd?: string;
    bodyStart?: string;
    bodyEnd?: string;
  };
  accessibility?: {
    addBypassLinks?: boolean;
  };
};

/** Applies /.figma/make/site.json to the generated document shell. */
function figmaSiteConfiguration(config: FigmaSiteConfiguration): Plugin {
  function sanitizeHtmlValue(value: string | undefined): string {
    return value?.replace(/[^a-zA-Z0-9_-]/g, "") || "";
  }
  function escapeHtmlText(value: string): string {
    return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function replaceHtmlCommentSlot(html: string, slotName: string, content: string): string {
    return html.replace(`<!-- ${slotName} -->`, content);
  }

  const title = config.title ?? "Figma Make App";
  const description = config.description ?? "";
  // Imported HTML keeps its own favicon. New Makes use PNG because Google Search does not
  // support SVG favicons, even though browsers do.
  const favicon = config.icons?.icon ?? "/favicon.png";
  const socialImage = config.openGraph?.image ?? "";
  const language = sanitizeHtmlValue(config.language) || "en";
  const googleAnalyticsId = sanitizeHtmlValue(
    process.env.VITE_GA_MEASUREMENT_ID || config.analytics?.googleAnalyticsId,
  );
  const headStart = config.customScripts?.headStart ?? "";
  const headEnd = config.customScripts?.headEnd ?? "";
  const bodyStart = config.customScripts?.bodyStart ?? "";
  const bodyEnd = config.customScripts?.bodyEnd ?? "";
  const robotsTxt = config.robots?.index === false ? "User-agent: *\nDisallow: /\n" : "";

  return {
    name: "figma-site-configuration",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!robotsTxt || req.url?.split("?")[0] !== "/robots.txt") return next();

        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.end(robotsTxt);
      });
    },
    generateBundle() {
      if (!robotsTxt) return;

      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: robotsTxt,
      });
    },
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        let result = html;
        result = replaceHtmlCommentSlot(result, "figma:lang", language);
        result = replaceHtmlCommentSlot(result, "figma:title", escapeHtmlText(title));
        result = replaceHtmlCommentSlot(result, "figma:head-start", headStart);
        result = replaceHtmlCommentSlot(result, "figma:head-end", headEnd);
        result = replaceHtmlCommentSlot(result, "figma:body-start", bodyStart);
        result = replaceHtmlCommentSlot(result, "figma:body-end", bodyEnd);

        const tags: HtmlTagDescriptor[] = [];
        if (description) {
          tags.push({
            tag: "meta",
            attrs: { name: "description", content: description },
            injectTo: "head",
          });
        }
        if (config.robots?.index === false) {
          tags.push({
            tag: "meta",
            attrs: { name: "robots", content: "noindex, nofollow" },
            injectTo: "head",
          });
        }
        if (favicon) {
          tags.push({ tag: "link", attrs: { rel: "icon", href: favicon }, injectTo: "head" });
        }
        if (title) {
          tags.push({
            tag: "meta",
            attrs: { property: "og:title", content: title },
            injectTo: "head",
          });
        }
        if (description) {
          tags.push({
            tag: "meta",
            attrs: { property: "og:description", content: description },
            injectTo: "head",
          });
        }
        if (socialImage) {
          tags.push(
            {
              tag: "meta",
              attrs: { property: "og:image", content: socialImage },
              injectTo: "head",
            },
            {
              tag: "meta",
              attrs: { name: "twitter:card", content: "summary_large_image" },
              injectTo: "head",
            },
            {
              tag: "meta",
              attrs: { name: "twitter:image", content: socialImage },
              injectTo: "head",
            },
          );
        }

        if (googleAnalyticsId) {
          tags.push(
            {
              tag: "script",
              attrs: {
                async: true,
                src: `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`,
              },
              injectTo: "head",
            },
            {
              tag: "script",
              children: `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', ${JSON.stringify(googleAnalyticsId)});
`,
              injectTo: "head",
            },
          );
        }

        if (config.accessibility?.addBypassLinks) {
          tags.push(
            {
              tag: "style",
              children: `
  .figma-bypass-link {
    position: fixed;
    top: 8px;
    left: 8px;
    z-index: 2147483647;
    transform: translateY(-150%);
    border-radius: 6px;
    background: #111827;
    color: #fff;
    padding: 8px 12px;
    font: 600 14px/1.2 system-ui, sans-serif;
    text-decoration: none;
  }
  .figma-bypass-link:focus {
    transform: translateY(0);
  }
`,
              injectTo: "head",
            },
            {
              tag: "a",
              attrs: { class: "figma-bypass-link", href: "#root" },
              children: "Skip to content",
              injectTo: "body-prepend",
            },
          );
        }

        return {
          html: result,
          tags,
        };
      },
    },
  };
}

/**
 * Replay the most recent build error to clients that connect after
 * it was first broadcast. Vite buffers an error payload only while
 * no clients are connected and clears the buffer on the first
 * reconnect (see `bufferedMessage` in `createWebSocketServer`), so
 * if the preview iframe reloads after Vite already delivered an
 * error to a live socket, the new socket misses the payload and
 * the overlay stays hidden even though the build is still broken.
 * We intercept `ws.send` to remember the latest error and replay
 * it on every new connection; the cache clears on a successful
 * `update` or `full-reload` so a stale overlay can't survive a
 * fixed build.
 */
function figmaErrorOverlayReplay(): Plugin {
  return {
    name: "figma-error-overlay-replay",
    apply: "serve",
    configureServer(server) {
      let lastError: object | null = null;

      const origSend = server.ws.send.bind(server.ws) as (...args: any[]) => void;
      server.ws.send = ((...args: any[]) => {
        const payload = args[0];
        if (payload && typeof payload === "object" && !Array.isArray(payload)) {
          const type = (payload as { type?: string }).type;
          if (type === "error") {
            lastError = payload as object;
          } else if (type === "update" || type === "full-reload") {
            lastError = null;
          }
        }
        return origSend(...args);
      }) as typeof server.ws.send;

      server.ws.on("connection", (socket) => {
        if (lastError !== null) {
          socket.send(JSON.stringify(lastError));
        }
      });
    },
  };
}

/**
 * Reload when a module that previously defined a React Refresh boundary stops
 * defining one. This happens when an agent moves a component into a new file
 * and replaces the old module with a re-export:
 *
 *   export { default } from './app/App'
 *
 * Vite otherwise accepts the update using the previous module's HMR boundary,
 * but the re-export-only transform no longer registers a replacement for the
 * mounted component family. React reports a successful refresh while leaving
 * the old tree mounted until the page is reloaded.
 */
function figmaReactRefreshBoundaryFallback(): Plugin {
  type ModuleNode = import("vite").ModuleNode;
  const hadRefreshBoundary = new Map<string, boolean>();
  const lostRefreshBoundaries = new Set<string>();
  let sendFullReload: (() => void) | null = null;

  return {
    name: "figma-react-refresh-boundary-fallback",
    apply: "serve",
    enforce: "post",
    configureServer(server) {
      sendFullReload = () => server.ws.send({ type: "full-reload", path: "*" });
    },
    handleHotUpdate({ modules, server, timestamp }) {
      if (lostRefreshBoundaries.size === 0) return;

      const visited = new Set<ModuleNode>();
      const pending = [...modules];
      while (pending.length > 0) {
        const current = pending.pop();
        if (!current || visited.has(current)) continue;
        visited.add(current);

        const moduleId = current.id?.split("?")[0];
        if (moduleId && lostRefreshBoundaries.has(moduleId)) {
          const invalidated = new Set<ModuleNode>();
          for (const updatedModule of modules) {
            server.moduleGraph.invalidateModule(updatedModule, invalidated, timestamp, true);
          }
          sendFullReload?.();
          return [];
        }

        pending.push(...current.importers);
      }
    },
    transform(code, id) {
      if (!/\.[jt]sx?(?:\?|$)/.test(id) || id.includes("/node_modules/")) return null;

      const moduleId = id.split("?")[0] ?? id;
      const hasRefreshBoundary = code.includes("registerExportsForReactRefresh");
      const previousHadRefreshBoundary = hadRefreshBoundary.get(moduleId);
      hadRefreshBoundary.set(moduleId, hasRefreshBoundary);

      if (hasRefreshBoundary) lostRefreshBoundaries.delete(moduleId);
      if (previousHadRefreshBoundary && !hasRefreshBoundary) {
        lostRefreshBoundaries.add(moduleId);
        queueMicrotask(() => sendFullReload?.());
      }

      return null;
    },
  };
}

/**
 * Serves a blank render-target page at /.figma/make/kit.html that
 * the Figma preview script drives directly. The page exposes a
 * registry of every file matching `storiesGlob` on
 * window.__FIGMA__.stories so the design surface can dynamically
 * import + mount each entry into its own grid view.
 *
 * Dev-only: `apply: 'serve'` gates the plugin to `vite dev`. Prod
 * builds (`vite build`) skip it entirely so the route doesn't leak
 * into shipped bundles.
 */
function figmaMakeKitPlugin(options: { storiesGlob: string | string[] }): Plugin {
  const storiesGlob = Array.isArray(options.storiesGlob)
    ? options.storiesGlob
    : [options.storiesGlob];
  const ROUTE = "/.figma/make/kit.html";
  const VIRTUAL_ID = "virtual:figma-stories";
  const RESOLVED_ID = "\0" + VIRTUAL_ID;
  const STORIES_MODULE = `export const stories = import.meta.glob(${JSON.stringify(storiesGlob)})`;
  const HTML_BOOTSTRAP = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body>
<div id="figma-make-kit-root"></div>
<script type="module">
  import { stories } from 'virtual:figma-stories'
  window.__FIGMA__ = Object.assign(window.__FIGMA__ ?? {}, { stories })
  window.dispatchEvent(new CustomEvent('figma.ready'))
</script>
</body>
</html>`;

  return {
    name: "figma-make-kit",
    apply: "serve",
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      return STORIES_MODULE;
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || "";
        if (url.split("?")[0] !== ROUTE) return next();

        try {
          res.setHeader("Content-Type", "text/html");
          res.end(await server.transformIndexHtml(url, HTML_BOOTSTRAP));
        } catch (err) {
          next(err as Error);
        }
      });
    },
  };
}

/**
 * Reports the sources of dependencies linked from outside node_modules (pnpm
 * or npm workspaces, `file:`, `link:`) under `node_modules/<name>/`, the way
 * installed packages appear in sourcemaps. Vite otherwise reports their real
 * path, such as `libraries/<name>/`.
 */
function figmaLinkedPackageSourcemaps(): Plugin {
  const packageJson = JSON.parse(
    fs.readFileSync(path.resolve(import.meta.dirname, "package.json"), "utf8"),
  );
  const linkedPackages = Object.keys({
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  }).flatMap((name) => {
    const installedDir = path.resolve(import.meta.dirname, "node_modules", name);
    try {
      const realDir = fs.realpathSync(installedDir);
      return realDir.split(path.sep).includes("node_modules") ? [] : [{ installedDir, realDir }];
    } catch {
      return [];
    }
  });
  const sourceMappingUrl = /\/\/# sourceMappingURL=(\S+)\s*$/;

  function installedPath(file: string) {
    const linked = linkedPackages.find(({ realDir }) => file.startsWith(realDir + path.sep));
    return linked && path.join(linked.installedDir, path.relative(linked.realDir, file));
  }
  function readSourceMap(file: string, code: string) {
    const url = sourceMappingUrl.exec(code)?.[1];
    try {
      if (url?.startsWith("data:")) {
        return {
          map: JSON.parse(Buffer.from(url.split(",")[1], "base64").toString()),
          mapDir: path.dirname(file),
        };
      }
      if (url) {
        const mapFile = path.resolve(path.dirname(file), url);
        return { map: JSON.parse(fs.readFileSync(mapFile, "utf8")), mapDir: path.dirname(mapFile) };
      }
    } catch {}
    // Without a usable input map, map every line to itself.
    const mappings = code.split("\n").map((_, i) => (i ? "AACA" : "AAAA"));
    const map = {
      version: 3,
      sources: [file],
      sourcesContent: [code],
      names: [],
      mappings: mappings.join(";"),
    };
    return { map, mapDir: path.dirname(file) };
  }

  return {
    name: "figma-linked-package-sourcemaps",
    enforce: "pre",
    load(id) {
      // Leave queried imports such as ?raw and ?url to Vite's own loaders.
      if (id.includes("?") || !/\.[cm]?[jt]sx?$/.test(id) || !installedPath(id)) return null;

      const code = fs.readFileSync(id, "utf8");
      const { map, mapDir } = readSourceMap(id, code);
      const sourceRoot = path.resolve(mapDir, map.sourceRoot ?? "");
      map.sources = map.sources.map((source: string) => {
        const original = path.resolve(sourceRoot, source);
        return installedPath(original) ?? original;
      });
      delete map.sourceRoot;
      return { code: code.replace(sourceMappingUrl, ""), map };
    },
  };
}

function hrwalaSeoPrerender(): Plugin {
  const siteOrigin = "https://www.hrwala.net";
  const ogImage = `${siteOrigin}/og-image.png`;

  const faqs = [
    {
      q: "How can HRWala.net help me find a job?",
      a: "Explore current opportunities through our job portal, build your profile and connect with employers looking for your skills.",
    },
    {
      q: "Can employers use HRWala.net for recruitment?",
      a: "Yes. Employers can share vacancies and connect with candidates through the HRWala job portal.",
    },
    {
      q: "What HR services does HRWala.net offer?",
      a: "We provide HR consulting, practical workplace guidance, HR systems support and services tailored to your organization.",
    },
    {
      q: "How can I get information about professional certifications?",
      a: "Contact our team using the form and select Certifications. We can share current program and enrollment information.",
    },
  ];

  const orgSchema = organizationSchema;

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "HRwala.net",
    url: `${siteOrigin}/`,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteOrigin}/jobs?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function renderHead(opts: {
    baseHead: string;
    title: string;
    ogTitle?: string;
    ogImage?: string;
    description: string;
    robots: string;
    canonical: string;
    schemas?: object[];
  }) {
    const viewportMatch = opts.baseHead.match(/<meta\s+name=["']viewport["'][^>]*>/i);
    const viewportTag = viewportMatch
      ? viewportMatch[0]
      : '<meta name="viewport" content="width=device-width, initial-scale=1.0" />';
    const cleanedHead = opts.baseHead
      .replace(/<meta\s+charset=["'][^"']+["'][^>]*>\s*/gi, "")
      .replace(/<meta\s+name=["']viewport["'][^>]*>\s*/gi, "")
      .replace(/<title>[\s\S]*?<\/title>/gi, "")
      .replace(/<meta\s+name=["']description["'][^>]*>\s*/gi, "")
      .replace(/<meta\s+name=["']robots["'][^>]*>\s*/gi, "")
      .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>\s*/gi, "")
      .replace(/<meta\s+name=["']twitter:[^"']+["'][^>]*>\s*/gi, "")
      .replace(/<link\s+rel=["']canonical["'][^>]*>\s*/gi, "")
      .replace(/<link\s+rel=["']image_src["'][^>]*>\s*/gi, "")
      .replace(/<script\s+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, "");

    const ogTitle = opts.ogTitle || opts.title;
    const shareImage = opts.ogImage || ogImage;
    const seoTags = [
      `<title>${esc(opts.title)}</title>`,
      `<meta name="description" content="${esc(opts.description)}" />`,
      `<meta name="robots" content="${esc(opts.robots)}" />`,
      `<link rel="canonical" href="${esc(opts.canonical)}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="HRwala.net" />`,
      `<meta property="og:locale" content="en_PK" />`,
      `<meta property="og:title" content="${esc(ogTitle)}" />`,
      `<meta property="og:description" content="${esc(opts.description)}" />`,
      `<meta property="og:url" content="${esc(opts.canonical)}" />`,
      `<meta property="og:image" content="${esc(shareImage)}" />`,
      `<meta property="og:image:secure_url" content="${esc(shareImage)}" />`,
      `<meta property="og:image:type" content="image/png" />`,
      `<meta property="og:image:width" content="${512}" />`,
      `<meta property="og:image:height" content="${512}" />`,
      `<meta property="og:image:alt" content="${esc(ogTitle)}" />`,
      `<link rel="image_src" href="${esc(shareImage)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${esc(ogTitle)}" />`,
      `<meta name="twitter:description" content="${esc(opts.description)}" />`,
      `<meta name="twitter:image" content="${esc(shareImage)}" />`,
    ].join("\n    ");
    const schemaTags = (opts.schemas || [])
      .map(
        (schema) =>
          `<script type="application/ld+json" data-hrwala-seo="true">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>`,
      )
      .join("\n    ");

    return `<meta charset="UTF-8" />\n    ${viewportTag}\n    ${seoTags}\n    ${cleanedHead.trim()}${schemaTags ? `\n    ${schemaTags}` : ""}`;
  }

  function renderRouteHtml(opts: {
    lang: string;
    baseHead: string;
    scripts: string;
    title: string;
    ogTitle?: string;
    ogImage?: string;
    description: string;
    robots: string;
    canonical: string;
    schemas?: object[];
    prerenderBody: string;
    publicJobs?: unknown[];
    publicJob?: unknown;
  }) {
    const head = renderHead(opts);
    return `<!doctype html>
<html lang="${esc(opts.lang)}">
  <head>
    ${head}
    <style id="hrwala-prerender-viewport">
      #root[data-prerender] .jp-tabs button[aria-selected="true"]{background:#0144ab!important;border-color:#0144ab!important;color:white!important}
      @media(min-width:768px){#root[data-prerender]>.jp-page{zoom:calc(100vw / 1440px)!important}#root[data-prerender] .all-jobs-page .jp-shared-header{zoom:calc(100vw / 1440px)!important}#root[data-prerender]>.design-viewport{height:calc(100vw * 5.2688)!important}#root[data-prerender]>.design-viewport>.design-canvas{transform:scale(calc(100vw / 1440px)) translateX(-50%)!important}}
      @media(max-width:767px){#root[data-prerender]>.design-viewport{height:calc(100vw * 6.0972)!important}#root[data-prerender]>.design-viewport>.design-canvas{transform:scale(calc(100vw / 1440px)) translateX(-50%)!important}#root[data-prerender]>.jp-page{zoom:1!important}#root[data-prerender] .jp-shared-header{zoom:calc(100vw / 1440px)!important}}
    </style>
  </head>
  <body>
    <div id="root" data-prerender="true">${opts.prerenderBody.replace(/<form(?![^>]*\bmethod=)/g, '<form method="post"')}</div>
    <script id="hrwala-public-jobs" type="application/json">${JSON.stringify(opts.publicJobs || []).replace(/</g, "\\u003c")}</script>
    <script id="hrwala-public-job" type="application/json">${JSON.stringify(opts.publicJob || null).replace(/</g, "\\u003c")}</script>
    ${opts.scripts}
  </body>
</html>
`;
  }

  const sharedNav = `<header><nav aria-label="Primary navigation"><a href="/">Job Portal</a> <a href="/discover">Discover</a> <a href="/jobs">Browse Jobs</a> <a href="/select-profile">Select Profile</a></nav></header>`;
  const sharedFooter = `<footer><p>HRwala.net — Bringing together talent, opportunities, and innovative HR solutions across Pakistan.</p><nav aria-label="Explore"><a href="/">Job Portal</a> <a href="/discover">Discover</a> <a href="/jobs">Browse Jobs</a> <a href="/discover#software">HRwala Software</a> <a href="/discover#certifications">Certifications</a></nav><p>Contact: <a href="mailto:hello@hrwala.net">hello@hrwala.net</a> | <a href="https://wa.me/923055243737">+92 305 5243737</a></p></footer>`;

  const homeBody = `${sharedNav}<main><h1>Find a Job That Opens New Doors</h1><p>The Right JOB Changes Everything. Connect with leading employers and employees across Pakistan.</p><p><a href="/jobs">Browse All Jobs</a> <a href="/discover">Explore HRwala Services</a></p><section><h2>Browse Jobs in Pakistan</h2><ul><li><a href="/jobs-in-lahore">Jobs in Lahore</a></li><li><a href="/jobs-in-karachi">Jobs in Karachi</a></li><li><a href="/jobs-in-islamabad">Jobs in Islamabad</a></li><li><a href="/jobs-in-rawalpindi">Jobs in Rawalpindi</a></li><li><a href="/jobs-in-faisalabad">Jobs in Faisalabad</a></li><li><a href="/jobs-in-remote">Remote Jobs in Pakistan</a></li></ul></section><section><h2>Top Employers on HRwala.net</h2><p>Hoverizon Tech Solutions, Best Western, PakNova Enterprise, Four Points by Sheraton, Destinations Connect, Arch Villas, Khoj Resorts, Radisson Blu, Ramada, Riphah International University.</p></section><section><h2>Why HRwala.net</h2><p>Employer profiles, candidate verification, HR consulting, recruitment support, and career tools built for Pakistan's workforce.</p></section></main>${sharedFooter}`;

  const discoverBody = `${sharedNav}<main><h1>About HRwala — HR Software, Recruitment &amp; Certifications in Pakistan</h1><p>A' La Carte: We Offer comprehensive HR services, talent acquisition, compliance, leadership training, and career development.</p><section id="software"><h2>HRwala HR Software</h2><p>All-in-one HR and recruitment software built to streamline employee management, hiring pipelines, and everyday HR operations.</p></section><section id="certifications"><h2>HR Certifications &amp; Training</h2><p>Industry-recognized HR certifications and capability-building programs for HR practitioners and business leaders in Pakistan.</p></section><section><h2>HRwala Leadership &amp; Team</h2><p>Led by experienced HR leaders, corporate lawyers, hospitality executives, cybersecurity specialists, technology builders, designers, and digital marketers.</p></section><section><h2>Frequently Asked Questions</h2>${faqs.map((f) => `<article><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></article>`).join("")}</section><section><h2>Get in Touch</h2><p>Contact HRwala.net at <a href="mailto:hello@hrwala.net">hello@hrwala.net</a> or <a href="https://wa.me/923055243737">+92 305 5243737</a>.</p></section></main>${sharedFooter}`;

  const jobsBody = `${sharedNav}<main><h1>Find Your Next Role in Pakistan</h1><p>Filter open opportunities across Pakistan by role, city, sector, experience, skills, education, and certification on HRwala.net.</p><p><a href="/">Back to Job Portal</a> <a href="/discover">Explore HRwala</a></p></main>${sharedFooter}`;

  return {
    name: "hrwala-seo-prerender",
    apply: "build" as const,
    async closeBundle() {
      const distDir = path.resolve(import.meta.dirname, "dist");
      const indexFile = path.join(distDir, "index.html");
      if (!fs.existsSync(indexFile)) return;

      const builtHtml = fs.readFileSync(indexFile, "utf8");
      const langMatch = builtHtml.match(/<html[^>]*lang=["']([^"']+)["']/i);
      const headMatch = builtHtml.match(/<head>([\s\S]*?)<\/head>/i);
      const bodyMatch = builtHtml.match(/<body>([\s\S]*?)<\/body>/i);
      if (!headMatch || !bodyMatch) return;

      const lang = langMatch?.[1] || "en";
      const verification = process.env.GOOGLE_SITE_VERIFICATION;
      const baseHead =
        headMatch[1] +
        (verification
          ? `<meta name="google-site-verification" content="${esc(verification)}">`
          : "");
      const scripts = bodyMatch[1]
        .replace(/<div\s+id=["']root["'][^>]*>[\s\S]*?<\/div>/i, "")
        .trim();

      const routes: Array<{
        fileName: string;
        title: string;
        ogTitle?: string;
        ogImage?: string;
        description: string;
        robots: string;
        canonical: string;
        schemas?: object[];
        prerenderBody: string;
      }> = [
        {
          fileName: "index.html",
          title: "Jobs in Pakistan — Find Jobs in Lahore, Karachi & Islamabad | HRwala",
          ogTitle: "HRwala.net — Jobs in Pakistan",
          description:
            "Find verified jobs in Pakistan across Lahore, Karachi, Islamabad, Faisalabad and Remote. Browse roles, top employers and HR solutions on HRwala.net.",
          robots: "index, follow",
          canonical: `${siteOrigin}/`,
          schemas: [orgSchema, websiteSchema, serviceSchema],
          prerenderBody: homeBody,
        },
        {
          fileName: "discover.html",
          title: "About HRwala — HR Software, Recruitment & Certifications in Pakistan",
          ogTitle: "About HRwala — HR Software, Recruitment & Certifications in Pakistan",
          description:
            "Learn about HRwala.net, our A' La Carte HR services, HRwala HR software, HR certifications, leadership team and partner network across Pakistan.",
          robots: "index, follow",
          canonical: `${siteOrigin}/discover`,
          schemas: [orgSchema, faqSchema, hrServiceSchema],
          prerenderBody: discoverBody,
        },
        {
          fileName: "jobs.html",
          title: "Browse Jobs in Pakistan — Search Open Vacancies | HRwala.net",
          ogTitle: "Browse Jobs in Pakistan | HRwala.net",
          description:
            "Search open positions in Pakistan by role, city, sector, experience and skills on HRwala.net.",
          robots: "index, follow",
          canonical: `${siteOrigin}/jobs`,
          schemas: [orgSchema],
          prerenderBody: jobsBody,
        },
        {
          fileName: "login.html",
          title: "Log In | HRwala.net",
          description: "Log in to your HRwala.net account.",
          robots: "noindex, nofollow",
          canonical: `${siteOrigin}/login`,
          prerenderBody: "<main><h1>Log in to HRwala</h1></main>",
        },
        {
          fileName: "signup.html",
          title: "Create Your Account | HRwala.net",
          description: "Create your candidate or employer account on HRwala.net.",
          robots: "noindex, nofollow",
          canonical: `${siteOrigin}/signup`,
          prerenderBody: "<main><h1>Create Your HRwala Profile</h1></main>",
        },
        {
          fileName: "select-profile.html",
          title: "Select Your Profile | HRwala.net",
          description: "Choose how you want to use HRwala.net.",
          robots: "noindex, nofollow",
          canonical: `${siteOrigin}/select-profile`,
          prerenderBody: "<main><h1>How would you like to use HRwala?</h1></main>",
        },
        {
          fileName: "dashboard.html",
          title: "Candidate Dashboard | HRwala.net",
          description: "Private candidate dashboard on HRwala.net.",
          robots: "noindex, nofollow",
          canonical: `${siteOrigin}/dashboard`,
          prerenderBody: "<main><h1>Candidate Dashboard</h1></main>",
        },
        {
          fileName: "employer-dashboard.html",
          title: "Employer Dashboard | HRwala.net",
          description: "Private employer dashboard on HRwala.net.",
          robots: "noindex, nofollow",
          canonical: `${siteOrigin}/employer-dashboard`,
          prerenderBody: "<main><h1>Employer Dashboard</h1></main>",
        },
        {
          fileName: "candidates.html",
          title: "Candidate Portal | HRwala.net",
          description: "Browse registered candidate profiles on HRwala.net.",
          robots: "noindex, nofollow",
          canonical: `${siteOrigin}/candidates`,
          prerenderBody: "<main><h1>Find Your Next Hire</h1></main>",
        },
        {
          fileName: "support-admin.html",
          title: "Support Desk | HRwala.net",
          description: "HRwala support queries and feedback administration.",
          robots: "noindex, nofollow",
          canonical: `${siteOrigin}/support-admin`,
          prerenderBody: "<main><h1>HRwala Support Desk</h1></main>",
        },
      ];

      for (const page of publicPages) {
        routes.push({
          fileName: `${page.path.slice(1)}.html`,
          title: `${page.title} | HRwala.net`,
          description: page.description,
          robots: "index, follow",
          canonical: `${siteOrigin}${page.path}`,
          prerenderBody: `${sharedNav}<main><h1>${esc(page.title)}</h1><p>${esc(page.description)}</p>${page.sections.map((section) => `<section><h2>${esc(section.heading)}</h2>${section.text.split("\n\n").map((paragraph) => `<p>${esc(paragraph)}</p>`).join("")}</section>`).join("")}${
            page.path === "/blog"
              ? `<ul>${publicPages
                  .filter((p) => p.path.startsWith("/blog/"))
                  .map((p) => `<li><a href="${p.path}">${esc(p.title)}</a></li>`)
                  .join("")}</ul>`
              : ""
          }</main>${sharedFooter}`,
        });
      }
      for (const page of [...cityPages, ...sectorPages])
        routes.push({
          fileName: `${page.path.slice(1)}.html`,
          title: `${page.title} | HRwala.net`,
          description: `Explore current ${page.title.toLowerCase()} and apply on HRwala.net.`,
          robots: "index, follow",
          canonical: `${siteOrigin}${page.path}`,
          prerenderBody: `${sharedNav}<main><h1>${esc(page.title)}</h1><p>Explore current ${esc(page.title.toLowerCase())} and compare requirements before applying.</p><a href="/jobs">Browse all jobs</a></main>${sharedFooter}`,
        });
      routes.push({
        fileName: "job-detail.html",
        title: "Job Details | HRwala.net",
        ogImage: `${siteOrigin}/job-share-logo.png`,
        description: "View job requirements and apply on HRwala.net.",
        robots: "noindex, follow",
        canonical: `${siteOrigin}/jobs`,
        prerenderBody: `${sharedNav}<main><h1>Job details</h1><p>Loading the current vacancy. <a href="/jobs">Browse all jobs</a>.</p></main>${sharedFooter}`,
      });
      for (const mode of ["login", "signup"]) {
        const base = routes.find((route) => route.fileName === `${mode}.html`)!;
        routes.push({ ...base, fileName: `${mode}-employer.html` });
      }
      let liveJobs: any[] = [];
      const excludedPublicJobIds = new Set(["a5dfe0bc-c1ba-481c-8e18-a76eed355088"]);
      const apiUrl = process.env.VITE_SUPABASE_URL || "https://tuoefnaaroqhguyuwson.supabase.co";
      const apiKey =
        process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
        process.env.VITE_SUPABASE_ANON_KEY ||
        "sb_publishable_o8mNxrNvN4GtAHpSoSTrOA_X9gNe0Y_";
      const snapshot = await fetchBuildJobs(apiUrl, apiKey);
      if (!snapshot.available)
        console.warn(
          `[hrwala-seo-prerender] Jobs snapshot unavailable after retry; continuing deployment with static sitemap. Live jobs still load in the browser. ${snapshot.error}`,
        );
      const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Karachi",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());
      liveJobs = snapshot.jobs
        .filter(
          (row) =>
            !excludedPublicJobIds.has(row.id) &&
            row.payload &&
            (!row.payload.timeline || row.payload.timeline >= today),
        )
        .map((row) => ({
          ...row.payload,
          jobTitle: row.payload.jobTitle
            .replace(/\bR&M Engineeer\b/gi, "R&M Engineer")
            .replace(/\bAl Automation Specialist\b/g, "AI Automation Specialist"),
          id: row.id,
          postedAt: row.created_at,
          updatedAt: row.updated_at || row.created_at,
          status: row.status,
        }));
      const jobLinks = liveJobs
        .map(
          (job) =>
            `<li><a href="${jobPath(job)}">${esc(job.jobTitle)} at ${esc(job.companyName)}</a> ? ${esc(job.location)} | ${esc(job.jobType)} | ${esc(job.salaryRange || "Salary not disclosed")}</li>`,
        )
        .join("");
      routes.find((route) => route.fileName === "jobs.html")!.prerenderBody +=
        `<section><h2>Current vacancies</h2><ul>${jobLinks || (snapshot.available ? "<li>No open jobs right now.</li>" : '<li>Browse current vacancies on the <a href="/jobs">jobs page</a>.</li>')}</ul></section>`;
      routes.find((route) => route.fileName === "index.html")!.prerenderBody +=
        `<section><h2>Latest jobs</h2><ul>${jobLinks}</ul><p><a href="/blog">Career guides</a> | <a href="/about">About</a> | <a href="/contact">Contact</a> | <a href="/privacy-policy">Privacy Policy</a> | <a href="/terms">Terms</a></p></section>`;
      for (const job of liveJobs)
        routes.push({
          fileName: `${jobPath(job).slice(1)}.html`,
          title: `${job.jobTitle} at ${job.companyName} | HRwala`,
          ogTitle: `${job.jobTitle} at ${job.companyName}`,
          ogImage: `${siteOrigin}${jobShareImagePath(job.id)}`,
          description: `${job.jobTitle} at ${job.companyName}, ${job.location}. ${job.jobType}. ${job.salaryRange || "View details and apply on HRwala."}`,
          robots: "index, follow",
          canonical: `${siteOrigin}${jobPath(job)}`,
          schemas: [jobSchema(job)],
          prerenderBody: `${sharedNav}<main><h1>${esc(job.jobTitle)}</h1><p>${esc(job.companyName)} | ${esc(job.location)} | ${esc(job.jobType)}</p><p>${esc(job.salaryRange || "Salary not disclosed")}</p><p>Posted: ${esc(job.postedAt)} | Apply by: ${esc(job.timeline || "Not specified")}</p><h2>Role specifications</h2><p>${esc(job.roleSpecs)}</p><h2>Requirements</h2><p>${esc(job.education)} | ${esc(job.experienceYears)} | ${esc(job.skills)}</p><h2>Benefits</h2><p>${esc(job.benefits)}</p><a href="${jobPath(job)}#apply">Apply for this job</a></main>${sharedFooter}`,
        });
      // Content fingerprints retain lastmod across rebuilds until published content changes.
      const historyFile = path.resolve(import.meta.dirname, "agent-lastmod.json");
      const history = JSON.parse(fs.readFileSync(historyFile, "utf8")) as Record<
        string,
        { hash: string; lastmod: string }
      >;
      const { createHash } = await import("node:crypto");
      const dates: Record<string, string> = {};
      for (const route of routes.filter((r) => r.robots.startsWith("index"))) {
        const hash = createHash("sha256")
          .update(
            JSON.stringify([route.title, route.description, route.prerenderBody, route.schemas]),
          )
          .digest("hex");
        const previous = history[route.canonical];
        const lastmod = previous?.hash === hash ? previous.lastmod : new Date().toISOString();
        history[route.canonical] = { hash, lastmod };
        dates[new URL(route.canonical).pathname] = lastmod;
      }
      fs.writeFileSync(historyFile, JSON.stringify(history, null, 2) + "\n");
      fs.writeFileSync(path.join(distDir, "page-lastmod.json"), JSON.stringify(dates));
      const urls = routes
        .filter((route) => route.robots.startsWith("index"))
        .map(
          (route) =>
            `  <url><loc>${esc(route.canonical)}</loc><lastmod>${dates[new URL(route.canonical).pathname]}</lastmod></url>`,
        )
        .join("\n");
      fs.writeFileSync(
        path.join(distDir, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
      );
      fs.writeFileSync(
        path.join(distDir, "public-pages.json"),
        JSON.stringify([
          ...publicPages.map((p) => p.path),
          ...cityPages.map((p) => p.path),
          ...sectorPages.map((p) => p.path),
        ]),
      );
      // Bundle its imports too: transpiling this file alone left a missing
      // ./job-format import and prevented the production Node server starting.
      await buildSsr({
        root: import.meta.dirname,
        configFile: false,
        logLevel: "warn",
        build: {
          ssr: path.resolve(import.meta.dirname, "src/job-portal/job-seo.ts"),
          copyPublicDir: false,
          outDir: distDir,
          emptyOutDir: false,
          rollupOptions: { output: { entryFileNames: "job-seo.mjs" } },
        },
      });
      const ssrServer = await createServer({
        root: import.meta.dirname,
        configFile: false,
        cacheDir: path.join(import.meta.dirname, "node_modules/.vite-prerender"),
        plugins: [react()],
        optimizeDeps: { noDiscovery: true, include: [] },
        server: { middlewareMode: true },
        appType: "custom",
      });
      const publicJobs = liveJobs.map((record) => ({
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
      }));
      let renderPublicRoute: (
        path: string,
        jobs: unknown[],
        job: unknown,
        intent?: "find" | "post",
      ) => string | null;
      try {
        const module = await ssrServer.ssrLoadModule("/src/prerender.tsx");
        renderPublicRoute = module.renderPublicRoute;
        for (const route of routes) {
          const snapshotPath = new URL(route.canonical).pathname;
          if (
            !snapshot.available &&
            (snapshotPath === "/" ||
              snapshotPath === "/jobs" ||
              [...cityPages, ...sectorPages].some((page) => page.path === snapshotPath))
          )
            continue;
          const styledBody = renderPublicRoute(
            new URL(route.canonical).pathname,
            publicJobs,
            liveJobs.find((job) => job.id === jobIdFromPath(new URL(route.canonical).pathname)) ||
              null,
            route.fileName.includes("-employer") ? "post" : "find",
          );
          if (styledBody !== null) route.prerenderBody = styledBody;
        }
      } finally {
        await ssrServer.close();
      }
      fs.mkdirSync(path.join(distDir, "og/jobs"), { recursive: true });
      for (const job of liveJobs)
        fs.writeFileSync(
          path.join(distDir, "og/jobs", `${encodeURIComponent(job.id)}.png`),
          fs.readFileSync(path.join(distDir, "job-share-logo.png")),
        );
      const htaccessFile = path.join(distDir, ".htaccess");
      if (fs.existsSync(htaccessFile)) {
        const redirects = liveJobs
          .map((job) => {
            const id = encodeURIComponent(job.id).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const canonical = jobPath(job);
            return `RewriteCond %{QUERY_STRING} (^|&)job=${id}(&|$) [NC]\n  RewriteRule ^jobs(?:\\.html)?/?$ ${canonical} [R=302,L,NE,QSD]\n\n  RewriteCond %{REQUEST_URI} !^${canonical}/?$ [NC]\n  RewriteRule ^jobs/[^/]+--${id}/?$ ${canonical} [R=302,L,NE,QSD]`;
          })
          .join("\n\n  ");
        fs.writeFileSync(
          htaccessFile,
          fs
            .readFileSync(htaccessFile, "utf8")
            .replace(
              "RewriteBase /",
              `RewriteBase /\n\n  # Job-specific previews for existing query-string share links.\n  ${redirects}`,
            ),
        );
      }
      const listingRouteFiles = new Set([
        "index.html",
        "jobs.html",
        "dashboard.html",
        ...[...cityPages, ...sectorPages].map((p) => `${p.path.slice(1)}.html`),
      ]);
      for (const route of routes) {
        const html = renderRouteHtml({
          lang,
          baseHead,
          scripts,
          title: route.title,
          ogTitle: route.ogTitle,
          ogImage: route.ogImage,
          description: route.description,
          robots: route.robots,
          canonical: route.canonical,
          schemas: route.schemas || resolveRouteSeo(new URL(route.canonical).pathname).schema,
          prerenderBody: route.prerenderBody,
          publicJobs: listingRouteFiles.has(route.fileName) ? publicJobs : [],
          publicJob:
            liveJobs.find((job) => job.id === jobIdFromPath(new URL(route.canonical).pathname)) ||
            null,
        });
        fs.mkdirSync(path.dirname(path.join(distDir, route.fileName)), { recursive: true });
        fs.writeFileSync(path.join(distDir, route.fileName), html, "utf8");
      }

      for (const dirRoute of ["jobs", "blog"]) {
        const srcHtml = path.join(distDir, `${dirRoute}.html`);
        const destDir = path.join(distDir, dirRoute);
        if (fs.existsSync(srcHtml)) {
          fs.mkdirSync(destDir, { recursive: true });
          fs.copyFileSync(srcHtml, path.join(destDir, "index.html"));
        }
      }

      await buildSsr({
        root: import.meta.dirname,
        configFile: false,
        plugins: [react()],
        logLevel: "warn",
        build: {
          ssr: path.resolve(import.meta.dirname, "src/prerender.tsx"),
          copyPublicDir: false,
          outDir: path.join(distDir, "server"),
          emptyOutDir: true,
          rollupOptions: { output: { entryFileNames: "prerender.mjs" } },
        },
      });
      const notFoundHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Page Not Found | HRwala.net</title>
    <meta name="description" content="The page you are looking for does not exist on HRwala.net." />
    <meta name="robots" content="noindex, nofollow" />
    <link rel="icon" href="/favicon.png" />
    <style>
      body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#f4f8ff;color:#161f2e;font-family:system-ui,-apple-system,sans-serif}
      .card{max-width:460px;width:100%;padding:36px 28px;border-radius:20px;background:#fff;border:1px solid #d7e3f2;text-align:center;box-shadow:0 12px 32px rgba(1,68,171,.08)}
      h1{margin:0 0 10px;color:#0144ab;font-size:28px}
      p{margin:0 0 22px;color:#576780;font-size:15px;line-height:1.6}
      .actions{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
      a{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:0 18px;border-radius:10px;font-weight:700;font-size:14px;text-decoration:none}
      .primary{background:#0144ab;color:#fff}
      .secondary{border:1px solid #cbd7e7;color:#0144ab;background:#fff}
    </style>
  </head>
  <body>
    <main class="card">
      <h1>404 — Page Not Found</h1>
      <p>The page you requested does not exist on HRwala.net.</p>
      <div class="actions">
        <a class="primary" href="/">Go to Job Portal</a>
        <a class="secondary" href="/discover">Explore HRwala</a>
      </div>
    </main>
  </body>
</html>
`;
      fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf8");
    },
  };
}
