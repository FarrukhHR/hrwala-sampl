import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { request } from "node:http";
const root = process.cwd(),
  tmp = path.resolve("tmp/pdfs");
await mkdir(tmp, { recursive: true });
let source = await readFile("server.mjs", "utf8");
// The built renderer is unrelated to redirect behavior; keep all HTTP handling real.
source = source
  .replace(
    'import { renderPublicRoute } from "./dist/server/prerender.mjs";',
    'const renderPublicRoute=()=>"";',
  )
  .replace(
    '"./agent-mcp.mjs"',
    JSON.stringify(pathToFileURL(path.join(root, "agent-mcp.mjs")).href),
  )
  .replace(
    '"./dist/job-seo.mjs"',
    JSON.stringify(pathToFileURL(path.join(root, "dist/job-seo.mjs")).href),
  )
  .replace(
    'const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");',
    "const dist = " + JSON.stringify(path.join(root, "dist")) + ";",
  );
const file = path.join(tmp, "www-server-fixture.mjs");
await writeFile(file, source);
process.env.NODE_ENV = "test";
const { server } = await import(pathToFileURL(file).href + "?t=" + Date.now());
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const send = (host, url, proto = "https") =>
  new Promise((resolve, reject) => {
    const req = request(
      {
        hostname: "127.0.0.1",
        port: server.address().port,
        path: url,
        headers: { host, "x-forwarded-proto": proto },
      },
      (response) => {
        response.resume();
        response.on("end", () =>
          resolve({ status: response.statusCode, location: response.headers.location }),
        );
      },
    );
    req.on("error", reject);
    req.end();
  });
try {
  assert.deepEqual(await send("hrwala.net", "/login?intent=post"), {
    status: 301,
    location: "https://www.hrwala.net/login?intent=post",
  });
  assert.deepEqual(await send("www.hrwala.net", "/login?intent=post", "http"), {
    status: 301,
    location: "https://www.hrwala.net/login?intent=post",
  });
  assert.deepEqual(await send("hrwala.net", "/job-portal/login?intent=find"), {
    status: 301,
    location: "https://www.hrwala.net/login?intent=find",
  });
  assert.deepEqual(await send("www.hrwala.net", "/job-portal?q=HR"), {
    status: 301,
    location: "https://www.hrwala.net/?q=HR",
  });
  assert.notEqual(
    (await send("www.hrwala.net", "/login")).status,
    301,
    "The www host must not redirect to bare or loop",
  );
  const apache = await readFile("public/.htaccess", "utf8");
  assert.ok(apache.includes("RewriteCond %{HTTP_HOST} ^hrwala\\.net$ [NC]"));
  assert.ok(!apache.includes("https://hrwala.net/"));
  for (const file of [
    "src/job-portal/seo.ts",
    "src/job-portal/business-schema.ts",
    "src/job-portal/job-seo.ts",
    "public/robots.txt",
    "public/sitemap.xml",
  ])
    assert.ok(!(await readFile(file, "utf8")).includes("https://hrwala.net"), file);
  for (const file of [
    "supabase/functions/account-control/index.ts",
    "supabase/functions/search-expansion/index.ts",
  ]) {
    const text = await readFile(file, "utf8");
    assert.ok(text.includes('"https://www.hrwala.net"') && text.includes('"https://hrwala.net"'));
  }
  console.log(
    "PASS www domain: bare/HTTP redirects, preserved login paths and queries, no www loop, Apache target, canonical URLs and both backend origins.",
  );
} finally {
  server.close();
}
