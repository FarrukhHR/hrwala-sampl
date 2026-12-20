import assert from "node:assert/strict";
import { mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
const dir = path.resolve("tmp/pdfs");
const fixtureRoot = path.resolve("tmp/admin-fixture");
await mkdir(fixtureRoot, { recursive: true });
const chrome = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
let source = await readFile("src/job-portal/AdminDashboard.tsx", "utf8");
source = source
  .replace("from '../supabase'", "from './mock'")
  .replace("from './admin-api'", "from './mock'")
  .replace(
    "import AuthCaptcha,{captchaEnabled} from './AuthCaptcha';",
    "const captchaEnabled=false;const AuthCaptcha=()=>null;",
  )
  .replace("from './AdminUserPanel'", "from '../../src/job-portal/AdminUserPanel'")
  .replace("from '../SiteHeader'", "from '../../src/SiteHeader'")
  .replace("from './DashboardNavIcon'", "from '../../src/job-portal/DashboardNavIcon'")
  .replace(
    "import './candidate-dashboard.css'",
    "import '../../src/job-portal/candidate-dashboard.css'",
  )
  .replace("import './admin-dashboard.css'", "import '../../src/job-portal/admin-dashboard.css'");
await writeFile(path.join(fixtureRoot, "Admin.tsx"), source);
await writeFile(
  path.join(fixtureRoot, "mock.ts"),
  `export const supabase={auth:{getUser:async()=>({data:{user:{id:'admin'}}}),getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>{}}};export async function checkPlatformAdmin(){return true};const users=[{id:'one',name:'Example Employee',email:'employee@example.test',role:'candidate',created_at:'2026-12-01',profile_complete:true},{id:'two',name:'Example Company',email:'company@example.test',role:'employer',created_at:'2026-12-02',profile_complete:true}];export async function adminRequest(action,args){if(window.failAdmin)throw Error("Admin service unavailable for test");if(action==='detail')return {account:{email:'employee@example.test',id:args.target,user_metadata:{full_name:'Example Employee'},created_at:'2026-12-01'},candidate:{payload:{fullName:'Example Employee',contact:'123'},updated_at:'2026-12-01'},employer:null,files:[]};return {stats:{total:2,employees:1,employers:1,unassigned:0},count:2,users:users.filter(u=>(args.role==='all'||u.role===args.role)&&(!args.search||u.name.toLowerCase().includes(args.search.toLowerCase())))};}`,
);
await writeFile(
  path.join(fixtureRoot, "index.html"),
  '<div id="root"></div><script type="module" src="/main.jsx"></script>',
);
await writeFile(
  path.join(fixtureRoot, "main.jsx"),
  `import './fixture.css';import '../../src/mobile-top.css';import React from 'react';import {createRoot} from 'react-dom/client';import Admin from './Admin';createRoot(document.getElementById('root')).render(<Admin/>);`,
);
await writeFile(
  path.join(fixtureRoot, "fixture.css"),
  '@import "../../src/index.css";\n@source "../../src";',
);
const { build } = await import("vite");
const { default: react } = await import("@vitejs/plugin-react");
const { default: tailwind } = await import("@tailwindcss/vite");
await build({
  root: fixtureRoot,
  configFile: false,
  plugins: [
    tailwind(),
    react(),
    {
      name: "mock-panel-api",
      resolveId(id, importer) {
        if (
          (id === "./admin-api" && importer?.includes("AdminUserPanel")) ||
          (id === "./supabase" && importer?.endsWith("/SiteHeader.tsx"))
        )
          return path.join(fixtureRoot, "mock.ts");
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
  for (let i = 0; i < 100; i++) {
    if (await evaluate('document.querySelectorAll("tbody tr").length===2')) break;
    await sleep(100);
  }
  assert.equal(await evaluate('document.querySelectorAll("tbody tr").length'), 2);
  await call("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await sleep(150);
  assert.ok(
    await evaluate('!!document.querySelector(".dashboard-shared-header .design-header-logo")'),
  );
  assert.equal(
    await evaluate('document.querySelector(".admin-sidebar h1").textContent'),
    "Admin Dashboard",
  );
  assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"), true);
  await evaluate('window.failAdmin=true;document.querySelector("main>header button").click()');
  await sleep(500);
  assert.ok(
    await evaluate(
      'document.querySelector("[role=alert]").textContent.includes("Accounts could not be loaded")',
    ),
  );
  await evaluate('window.failAdmin=false;document.querySelector("[role=alert] button").click()');
  await sleep(500);
  assert.equal(await evaluate('!!document.querySelector("[role=alert]")'), false);
  const overviewShot = await call("Page.captureScreenshot", { format: "png" });
  await writeFile(
    path.join(dir, "admin-overview-check.png"),
    Buffer.from(overviewShot.result.data, "base64"),
  );

  await evaluate(
    'Array.from(document.querySelectorAll("aside nav button")).find(b=>b.textContent==="Employers").click()',
  );
  await sleep(500);
  assert.equal(await evaluate('document.querySelectorAll("tbody tr").length'), 1);
  assert.equal(
    await evaluate('document.querySelector(".admin-user-name").textContent'),
    "Example Company",
  );
  await evaluate(
    'Array.from(document.querySelectorAll("aside nav button")).find(b=>b.textContent==="Employees").click()',
  );
  await sleep(500);
  await evaluate('document.querySelector(".admin-user-name").click()');
  await sleep(500);
  assert.ok(
    await evaluate(
      'document.querySelector(".admin-user-panel").textContent.includes("Example Employee")',
    ),
  );
  await evaluate(
    'Array.from(document.querySelectorAll(".admin-tabs button")).find(b=>b.textContent==="Edit details").click()',
  );
  await sleep(150);
  assert.ok(await evaluate('!!document.querySelector(".admin-fields input")'));
  const shot = await call("Page.captureScreenshot", { format: "png" });
  await writeFile(
    path.join(dir, "admin-dashboard-check.png"),
    Buffer.from(shot.result.data, "base64"),
  );
  await call("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await sleep(150);
  assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"), true);
  console.log(
    "PASS admin browser: counts, employer/employee filters, account detail, canonical preview and nested editor render.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.close();
  await rm(fixtureRoot, { recursive: true, force: true });
}
