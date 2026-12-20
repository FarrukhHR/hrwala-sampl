import assert from "node:assert/strict";
import { request } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
process.env.NODE_ENV = "test";
const { server } = await import("../server.mjs");
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
const send = (path, method = "GET", headers = {}) =>
  new Promise((resolve, reject) => {
    const req = request({ hostname: "127.0.0.1", port, path, method, headers }, (response) => {
      const chunks = [];
      response.on("data", (data) => chunks.push(data));
      response.on("end", () =>
        resolve({
          status: response.statusCode,
          headers: response.headers,
          body: Buffer.concat(chunks).toString(),
        }),
      );
    });
    req.on("error", reject);
    req.end();
  });
try {
  const signup = await send("/signup");
  assert.equal(signup.status, 200);
  assert.ok(signup.body.includes("portal-auth-captcha"));
  assert.ok(!signup.body.includes("Upload CV *"));
  assert.equal(signup.headers["x-content-type-options"], "nosniff");
  assert.equal(signup.headers["x-frame-options"], "SAMEORIGIN");
  assert.ok(signup.headers["strict-transport-security"]);
  const csp = signup.headers["content-security-policy"];
  assert.ok(csp.includes("default-src 'self'"));
  assert.ok(csp.includes("worker-src 'self' blob:"));
  assert.ok(!csp.includes("unsafe-eval"));
  const scriptPolicy = csp.split(";").find((part) => part.trim().startsWith("script-src"));
  assert.ok(scriptPolicy.includes("https://challenges.cloudflare.com"));
  assert.ok(!scriptPolicy.includes("unsafe-inline"));
  const htaccess = readFileSync(new URL("../public/.htaccess", import.meta.url), "utf8");
  assert.equal(/Header always set Content-Security-Policy "([^"]+)"/.exec(htaccess)[1], csp);
  for (const path of [
    "/.env",
    "/.git/config",
    "/server",
    "/server/prerender.mjs",
    "/assets/source.js.map",
    "/..%2f..%2f.env",
    "/%00",
    "/%zz",
  ]) {
    assert.ok([400, 403, 404].includes((await send(path)).status), `Private path allowed: ${path}`);
  }
  assert.equal((await send("/signup", "POST")).status, 405);
  assert.equal((await send("/missing-route")).status, 404);
  assert.equal((await send("/signup", "HEAD")).body, "");
  const redirected = await send("/signup", "GET", { "x-forwarded-proto": "http" });
  assert.equal(redirected.status, 301);
  assert.equal(redirected.headers.location, "https://www.hrwala.net/signup");
  const worker = readdirSync(new URL("../dist/assets", import.meta.url)).find(
    (name) =>
      /^pdf\.worker.*\.js$/.test(name) &&
      readFileSync(new URL(`../dist/assets/${name}`, import.meta.url)).length > 100000,
  );
  assert.ok(worker);
  assert.equal(
    (await send(`/assets/${worker}`, "HEAD")).headers["content-type"],
    "text/javascript; charset=utf-8",
  );
  const workerModule = await import(new URL(`../dist/assets/${worker}`, import.meta.url));
  assert.equal(typeof workerModule.WorkerMessageHandler, "function");
  console.log(
    "Server security checks passed: headers/CSP parity, CAPTCHA/PDF compatibility, blocked private files/traversal, methods, HTTPS redirect and HEAD handling.",
  );
} finally {
  await new Promise((resolve) => server.close(resolve));
}
