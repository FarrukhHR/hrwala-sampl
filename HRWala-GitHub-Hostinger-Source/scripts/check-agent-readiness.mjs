import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
process.env.NODE_ENV = "test";
const { server } = await import("../server.mjs");
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const nativeFetch = globalThis.fetch;
// Isolate job API traffic; local server requests still exercise real HTTP.
globalThis.fetch = (url, options) =>
  String(url).includes("/rest/v1/hrwala_jobs?")
    ? Promise.resolve(new Response("[]", { headers: { "Content-Type": "application/json" } }))
    : nativeFetch(url, options);
const get = (path, options) => fetch(base + path, options);
const call = async (method, params, extra = {}) => {
  const response = await get("/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      ...extra,
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  return { response, data: response.status === 200 ? await response.json() : null };
};
try {
  const markdown = await get("/", { headers: { Accept: "text/markdown" } });
  assert.equal(markdown.status, 200);
  assert.match(markdown.headers.get("content-type"), /^text\/markdown/);
  assert.match(markdown.headers.get("vary"), /Accept/);
  assert.match(markdown.headers.get("link"), /llms.txt/);
  assert.match(await markdown.text(), /9B-Commerical, Bahria Town, Lahore/);
  const html = await get("/", { headers: { Accept: "text/markdown;q=0, text/html" } });
  assert.match(html.headers.get("content-type"), /^text\/html/);
  const liveSitemap = await (await get("/sitemap.xml")).text();
  assert.equal(
    (liveSitemap.match(/<url>/g) || []).length,
    (liveSitemap.match(/<lastmod>/g) || []).length,
  );
  assert.ok(!liveSitemap.includes("undefined"));
  const head = await get("/", { method: "HEAD", headers: { Accept: "text/markdown" } });
  assert.equal(await head.text(), "");
  const robots = await (await get("/robots.txt")).text();
  assert.match(robots, /Content-Signal: search=yes, ai-train=no/);
  const cardResponse = await get("/.well-known/mcp/server-card.json");
  assert.equal(cardResponse.status, 200);
  assert.equal(cardResponse.headers.get("access-control-allow-origin"), "*");
  const card = await cardResponse.json();
  assert.equal(card.transport.endpoint, "https://www.hrwala.net/mcp");
  const init = await call("initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "test", version: "1" },
  });
  assert.deepEqual(init.data.result.capabilities, card.capabilities);
  const list = await call("resources/list");
  const resource = await call("resources/read", { uri: list.data.result.resources[0].uri });
  assert.equal(resource.data.result.contents[0].text, await (await get("/llms.txt")).text());
  assert.equal(
    (await call("resources/read", { uri: "file:///etc/passwd" })).data.error.code,
    -32602,
  );
  assert.equal((await call("tools/call", { name: "delete_account" })).data.error.code, -32601);
  assert.equal(
    (await call("ping", {}, { Origin: "https://untrusted.example" })).response.status,
    403,
  );
  assert.equal((await get("/mcp")).status, 405);
  assert.equal((await get("/mcp.php")).status, 404);
  for (const file of ["index.html", "discover.html"]) {
    const html = await readFile(new URL("../dist/" + file, import.meta.url), "utf8");
    assert.match(html, /9B-Commerical/);
    assert.match(html, /sameAs/);
    assert.match(html, /"@type":"Service"/);
  }
  const sitemap = await readFile(new URL("../dist/sitemap.xml", import.meta.url), "utf8");
  assert.ok((sitemap.match(/<url>/g) || []).length > 10);
  assert.equal((sitemap.match(/<url>/g) || []).length, (sitemap.match(/<lastmod>/g) || []).length);
  assert.ok(!sitemap.includes("undefined"));
  // Exercise registration and execution against both current and legacy API hosts.
  const source = await readFile(new URL("../public/webmcp.js", import.meta.url), "utf8");
  const homepage = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  assert.match(homepage.split("</head>")[0], /<script src="\/webmcp.js"><\/script>/);
  const earlyScript = await get("/webmcp.js");
  assert.equal(earlyScript.status, 200);
  assert.match(earlyScript.headers.get("content-type"), /javascript/);
  assert.equal(await earlyScript.text(), source);
  for (const host of ["document", "navigator", "unsupported"]) {
    let tool;
    const sandbox = {
      document: {},
      navigator: {},
      exports: {},
      fetch: async () => ({ ok: true, text: async () => "Public information" }),
      console,
    };
    if (host !== "unsupported")
      sandbox[host].modelContext = {
        registerTool: (value) => {
          tool = value;
        },
      };
    vm.runInNewContext(source, sandbox);
    if (host === "unsupported") assert.equal(tool, undefined);
    else {
      assert.equal(tool.name, "hrwala_public_information");
      assert.equal((await tool.execute({})).content[0].text, "Public information");
      assert.ok((await tool.execute({ secret: true })).error);
    }
  }
  let failedFetchTool;
  vm.runInNewContext(source, {
    document: {
      modelContext: {
        registerTool: (value) => {
          failedFetchTool = value;
        },
      },
    },
    navigator: {},
    console,
    fetch: async () => {
      throw new Error("offline");
    },
  });
  assert.ok((await failedFetchTool.execute({})).error);
  // An incomplete current API must not mask a usable legacy API.
  let legacyTool;
  vm.runInNewContext(source, {
    document: { modelContext: {} },
    navigator: {
      modelContext: {
        registerTool: (value) => {
          legacyTool = value;
        },
      },
    },
    console,
  });
  assert.equal(legacyTool.name, "hrwala_public_information");
  console.log(
    "Agent HTTP, schema, sitemap, MCP and WebMCP checks passed. Apache/PHP deployment requires hosted verification.",
  );
} finally {
  globalThis.fetch = nativeFetch;
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
}
