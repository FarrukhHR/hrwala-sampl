import assert from "node:assert/strict";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
const fixtureRoot = path.resolve("tmp/route-fixture"),
  dir = path.resolve("tmp/pdfs");
await mkdir(fixtureRoot, { recursive: true });
const chrome = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
let source = await readFile("src/job-portal/JobPortalGate.tsx", "utf8");
source = source
  .replaceAll('from "./', 'from "../../src/job-portal/')
  .replaceAll('import("./', 'import("../../src/job-portal/')
  .replace('import "./site-overflow.css"', 'import "../../src/job-portal/site-overflow.css"');
await writeFile(path.join(fixtureRoot, "Gate.tsx"), source);
await writeFile(
  path.join(fixtureRoot, "index.html"),
  '<div id="root"></div><script type="module" src="/main.jsx"></script>',
);
await writeFile(
  path.join(fixtureRoot, "main.jsx"),
  `import React from 'react';import {createRoot} from 'react-dom/client';import Gate from './Gate';localStorage.setItem('test-auth-session','preserve-me');createRoot(document.getElementById('root')).render(<Gate><div>Discover</div></Gate>);`,
);
const { build } = await import("vite");
const { default: react } = await import("@vitejs/plugin-react");
await build({
  root: fixtureRoot,
  configFile: false,
  plugins: [
    react(),
    {
      name: "route-fixture",
      enforce: "pre",
      resolveId(id, importer) {
        if (!importer?.endsWith("/Gate.tsx")) return;
        const name = id.split("/").pop();
        if (
          [
            "JobPortalPage",
            "PortalLoginPage",
            "PublicContentPage",
            "JobDetailPage",
            "AllCandidatesPage",
            "AllJobsPage",
            "SelectProfilePage",
            "PasswordRecoveryPage",
            "CandidateDashboard",
            "EmployerDashboard",
            "AdminDashboard",
            "AdminSession",
            "SupportAdminPage",
            "supabase",
            "auth-session",
            "auth-role",
            "pwa",
            "seo",
            "public-content",
          ].includes(name)
        )
          return "\0route-" + name;
      },
      load(id) {
        if (!id.startsWith("\0route-")) return;
        const name = id.slice(7);
        if (name === "JobPortalPage")
          return 'import React from "react";export default function Good(){return React.createElement("main",{"data-working-layout":true},React.createElement("h1",null,"HRwala Job Portal"))}';
        if (name === "PortalLoginPage")
          return 'export default function Failed(){throw Error("Deliberate route render failure")};';
        if (name === "public-content") return "export const publicPages=[],cityPages=[];";
        if (name === "seo") return "export function applyRouteSeo(){}";
        if (name === "pwa") return "export function registerPortalPwa(){return ()=>{}}";
        if (name === "auth-role") return "export function resolveUserRole(){return null}";
        if (name === "auth-session")
          return "export async function getVerifiedAuthUser(){return null}export function hasStoredAuthSession(){return false}";
        if (name === "supabase")
          return 'export const authStorageKey="test-auth";export const supabase={auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})}};';
        return "export default function Empty(){return null}";
      },
    },
  ],
  logLevel: "error",
  build: { outDir: "dist", emptyOutDir: true },
});
const { createServer } = await import("node:http");
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const file = path.join(fixtureRoot, "dist", url.pathname === "/" ? "index.html" : url.pathname);
    const fallback = path.join(process.cwd(), "public", url.pathname);
    const data = await readFile(existsSync(file) ? file : fallback);
    res.setHeader(
      "Content-Type",
      file.endsWith(".html")
        ? "text/html"
        : file.endsWith(".js")
          ? "text/javascript"
          : file.endsWith(".css")
            ? "text/css"
            : file.endsWith(".svg")
              ? "image/svg+xml"
              : "font/ttf",
    );
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end();
  }
});
await new Promise((resolve) => server.listen(5198, "127.0.0.1", resolve));
let browser;
let socket;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
try {
  const profileDir = path.join(dir, "chrome-profile-" + Date.now());
  browser = spawn(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--remote-debugging-port=0",
      "--user-data-dir=" + profileDir,
      "http://127.0.0.1:5198/",
    ],
    { windowsHide: true, stdio: "ignore" },
  );
  let port;
  for (let i = 0; i < 100; i++) {
    try {
      port = (await readFile(path.join(profileDir, "DevToolsActivePort"), "utf8")).split("\n")[0];
      break;
    } catch {}
    await sleep(200);
  }
  assert.ok(port, "Headless browser did not start");
  const tabs = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
  const tab = tabs.find((tab) => tab.type === "page");
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  let id = 0;
  const pending = new Map();
  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.id) {
      pending.get(data.id)?.(data);
      pending.delete(data.id);
    }
  };
  const call = (method, params = {}) =>
    new Promise((resolve) => {
      const next = ++id;
      pending.set(next, resolve);
      socket.send(JSON.stringify({ id: next, method, params }));
    });
  await call("Page.navigate", { url: "http://127.0.0.1:5198/" });
  const evaluate = async (expression) => {
    const result = await call("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (result.result?.exceptionDetails)
      throw Error(JSON.stringify(result.result.exceptionDetails));
    return result.result?.result?.value;
  };
  for (let i = 0; i < 80; i++) {
    if (await evaluate('!!document.querySelector("[data-working-layout]")')) break;
    await sleep(100);
  }
  await sleep(100);
  await evaluate(
    'history.pushState({},"","/login");window.dispatchEvent(new PopStateEvent("popstate"))',
  );
  for (let i = 0; i < 80; i++) {
    if (await evaluate('!!document.querySelector(".route-recovery-notice")')) break;
    await sleep(100);
  }
  assert.equal(await evaluate("location.pathname"), "/");
  assert.ok(await evaluate('!!document.querySelector("[data-working-layout]")'));
  assert.equal(
    await evaluate('document.body.textContent.includes("Unable to open this page")'),
    false,
  );
  assert.equal(await evaluate('localStorage.getItem("test-auth-session")'), "preserve-me");
  assert.ok(await evaluate('!!document.querySelector(".route-recovery-notice")'));
  await evaluate('document.querySelector(".route-recovery-notice [aria-label]").click()');
  assert.equal(await evaluate('!!document.querySelector(".route-recovery-notice")'), false);
  assert.ok(await evaluate('!!document.querySelector("[data-working-layout]")'));
  console.log(
    "PASS browser route recovery: failed route returns to working layout, rejected error screen absent, session retained and notice dismissible.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.close();
  if (fixtureRoot === path.resolve("tmp/route-fixture"))
    await rm(fixtureRoot, { recursive: true, force: true });
}
