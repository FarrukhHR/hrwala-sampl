import assert from "node:assert/strict";
import http from "node:http";
import path from "node:path";
import { readFile, stat, mkdir } from "node:fs/promises";
import { chromium } from "../work/home-motion-check/node_modules/playwright/index.mjs";
const dist = path.resolve("dist");
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
};
const server = http.createServer(async (req, res) => {
  try {
    let file = path.resolve(
      dist,
      "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname),
    );
    if (!file.startsWith(dist + path.sep) && file !== dist) {
      res.writeHead(403).end();
      return;
    }
    try {
      if (!(await stat(file)).isFile()) file = path.join(dist, "index.html");
    } catch {
      file = path.join(dist, "index.html");
    }
    res.setHeader("Content-Type", mime[path.extname(file)] || "application/octet-stream");
    res.end(await readFile(file));
  } catch {
    res.writeHead(500).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const browser = await chromium.launch({ headless: true, channel: "chrome" });
try {
  assert.ok(
    (await readFile("dist/index.html", "utf8")).includes("jp-home-page"),
    "Build must finish prerendering before this check",
  );
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1440, height: 720 },
    { width: 390, height: 844 },
  ]) {
    const page = await browser.newPage({ viewport });
    let release = false;
    const pending = [];
    await page.route("**/assets/*.js", (route) => (release ? route.continue() : pending.push(route)));
    await page.route("https://*.supabase.co/**", (route) => route.fulfill({ json: [] }));
    await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "commit" });
    await page.locator(".jp-hero").waitFor();
    await page.waitForFunction(() =>
      [...document.styleSheets].some((s) => s.href?.includes("/assets/")),
    );
    await page.evaluate(() => document.fonts.ready);
    const before = await page.locator(".jp-hero").boundingBox();
    release = true;
    await Promise.all(pending.map((route) => route.continue()));
    await page.waitForFunction(
      () => !document.getElementById("root").hasAttribute("data-prerender"),
    );
    await page.waitForTimeout(1600);
    const after = await page.locator(".jp-hero").boundingBox();
    assert.ok(
      Math.abs(before.height - after.height) < 2,
      `${viewport.width}x${viewport.height}: hero height changed ${before.height} to ${after.height}`,
    );
    assert.ok(
      Math.abs(before.y - after.y) < 2,
      `${viewport.width}: hero moved ${before.y} to ${after.y}`,
    );
    assert.ok(
      Math.abs(before.width - after.width) < 2,
      `${viewport.width}: hero width changed ${before.width} to ${after.width}`,
    );
    console.log(
      `First paint passed ${viewport.width}x${viewport.height}: hero ${before.height.toFixed(2)} -> ${after.height.toFixed(2)}px, same width and position.`,
    );
    await page.close();
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
