import assert from "node:assert/strict";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
const fixtureRoot = path.resolve("tmp/management-directory-fixture"),
  dir = path.resolve("tmp/pdfs");
await mkdir(fixtureRoot, { recursive: true });
await mkdir(dir, { recursive: true });
const chrome = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
let source = await readFile("src/job-portal/ManagementDashboard.tsx", "utf8");
const names = source
  .match(/import\s*\{([^{}]+)\}\s*from\s*"\.\/management-api"/)[1]
  .split(",")
  .map((v) => v.trim())
  .filter((v) => v && !v.startsWith("type "));
let mock = `const accounts=Array.from({length:4},(_,i)=>({id:String(i),email:'managed'+i+'@example.invalid',name:'Managed '+i,type:i===0?'candidate':'company',createdAt:'2026-12-25'}));\n`;
for (const name of names) {
  if (name === "MANAGER_EMAIL") mock += `export const ${name}='manager@example.invalid';\n`;
  else if (name.endsWith("Error")) mock += `export class ${name} extends Error{};\n`;
  else if (name === "isManagementSessionActive") mock += `export const ${name}=()=>true;\n`;
  else if (name === "readManagedAccounts") mock += `export const ${name}=()=>accounts;\n`;
  else if (name === "syncManagedAccountsFromServer")
    mock += `export const ${name}=async()=>({accounts,synced:true});\n`;
  else if (name === "fetchPortalUsersDirectory")
    mock += `export const ${name}=()=>new Promise(resolve=>{window.resolveDirectory=()=>resolve({source:'portal',stats:{total:287,companies:28,candidates:259},users:[{id:'portal-user',name:'Portal user',email:'portal@example.invalid',type:'candidate',city:'Lahore',createdAt:'2026-12-25'}]})});\n`;
  else mock += `export const ${name}=()=>undefined;\n`;
}
await writeFile(path.join(fixtureRoot, "mock-management-api.js"), mock);
source = source
  .replaceAll('from "./', 'from "../../src/job-portal/')
  .replaceAll('import "./', 'import "../../src/job-portal/')
  .replaceAll('import("./', 'import("../../src/job-portal/')
  .replace('from "../SiteHeader"', 'from "./mock-header"');
await writeFile(path.join(fixtureRoot, "Dashboard.tsx"), source);
await writeFile(
  path.join(fixtureRoot, "mock-header.jsx"),
  "export default function Header(){return <header/>}",
);
await writeFile(
  path.join(fixtureRoot, "index.html"),
  '<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module" src="/main.jsx"></script>',
);
await writeFile(
  path.join(fixtureRoot, "main.jsx"),
  `import React from 'react';import{createRoot}from'react-dom/client';import Dashboard from './Dashboard';history.replaceState({},'', '/?tab=total-users');localStorage.setItem('hrwala-management-session-v1',JSON.stringify({active:true,signedInAt:'qa-session'}));createRoot(document.getElementById('root')).render(<Dashboard/>);`,
);
const { build } = await import("vite");
const { default: react } = await import("@vitejs/plugin-react");
await build({
  root: fixtureRoot,
  configFile: false,
  publicDir: false,
  plugins: [
    react(),
    {
      name: "management-fixture",
      enforce: "pre",
      resolveId(id) {
        if (id.endsWith("/management-api")) return path.join(fixtureRoot, "mock-management-api.js");
        if (id.endsWith("/cv-text")) return "\0cv-stub";
        if (id.endsWith("/AuthCaptcha")) return "\0captcha-stub";
      },
      load(id) {
        if (id === "\0cv-stub") return 'export const readCvText=async()=>"";';
        if (id === "\0captcha-stub")
          return "export const captchaEnabled=()=>false;export default function Captcha(){return null;}";
      },
    },
  ],
  build: { outDir: "dist" },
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
await new Promise((resolve) => server.listen(5211, "127.0.0.1", resolve));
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
      "http://127.0.0.1:5211/",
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
  await call("Page.navigate", { url: "http://127.0.0.1:5211/" });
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
    if (await evaluate('!!document.querySelector(".mgmt-user-filter-grid")')) break;
    await sleep(100);
  }
  assert.equal(
    await evaluate('document.querySelector(".mgmt-total-pill").textContent'),
    "Live Portal Directory",
  );
  assert.deepEqual(
    await evaluate(
      'Array.from(document.querySelectorAll(".mgmt-user-filter-card strong")).map(node=>node.textContent)',
    ),
    ["\u2014", "\u2014", "\u2014"],
  );
  assert.equal(
    await evaluate('document.querySelector(".mgmt-user-count-pill").textContent'),
    "Loading users...",
  );
  await evaluate("window.resolveDirectory()");
  await sleep(150);
  assert.deepEqual(
    await evaluate(
      'Array.from(document.querySelectorAll(".mgmt-user-filter-card strong")).map(node=>node.textContent)',
    ),
    ["287", "28", "259"],
  );
  const cached = await evaluate(
    'JSON.parse(sessionStorage.getItem("hrwala-management-directory-summary-v1"))',
  );
  assert(!JSON.stringify(cached).includes("@"));
  assert(!cached.users);
  await call("Page.reload");
  await sleep(350);
  assert.deepEqual(
    await evaluate(
      'Array.from(document.querySelectorAll(".mgmt-user-filter-card strong")).map(node=>node.textContent)',
    ),
    ["287", "28", "259"],
  );
  assert.equal(
    await evaluate('document.querySelector(".mgmt-total-pill").textContent'),
    "Live Portal Directory",
  );
  await evaluate("window.resolveDirectory()");
  await sleep(100);
  await evaluate('document.querySelector(".mgmt-head-actions button").click()');
  await sleep(100);
  assert.deepEqual(
    await evaluate(
      'Array.from(document.querySelectorAll(".mgmt-user-filter-card strong")).map(node=>node.textContent)',
    ),
    ["287", "28", "259"],
  );
  assert(await evaluate('!!document.querySelector(".mgmt-user-row")'));
  await evaluate(
    'const cached=JSON.parse(sessionStorage.getItem("hrwala-management-directory-summary-v1"));cached.owner="another-session";sessionStorage.setItem("hrwala-management-directory-summary-v1",JSON.stringify(cached))',
  );
  await call("Page.reload");
  await sleep(350);
  assert.deepEqual(
    await evaluate(
      'Array.from(document.querySelectorAll(".mgmt-user-filter-card strong")).map(node=>node.textContent)',
    ),
    ["\u2014", "\u2014", "\u2014"],
  );
  console.log(
    "PASS directory browser: no 4/3/1 managed count flash, verified totals survive reload and refresh, no personal details cached.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.close();
  if (fixtureRoot === path.resolve("tmp/management-directory-fixture"))
    await rm(fixtureRoot, { recursive: true, force: true });
}
