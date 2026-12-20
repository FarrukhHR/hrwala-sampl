import { jsPDF } from "jspdf";
import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
const dir = path.resolve("tmp/pdfs");
await mkdir(dir, { recursive: true });
const chrome = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
assert.ok(chrome, "Chrome or Edge is required for this export integration check.");
const pdf = new jsPDF();
pdf.text("Example Candidate - Software Engineer with five years of experience.", 15, 20);
const pdfBase64 = Buffer.from(pdf.output("arraybuffer")).toString("base64");
const fixtureRoot = path.resolve("tmp/actions");
await mkdir(fixtureRoot, { recursive: true });
let source = await readFile("src/job-portal/EmployerCandidates.tsx", "utf8");
const apps = await readFile("src/job-portal/applications.ts", "utf8");
const meta = apps.slice(
  apps.indexOf("export const APPLICATION_STATUSES"),
  apps.indexOf("export type CandidateProfileSnapshot"),
);
source = source.replace(
  /import \{\s*APPLICATION_STATUSES,[\s\S]*?\} from "\.\/applications";/,
  'import type {ApplicationStatus,JobApplication} from "./applications";' + meta,
);
source = source
  .replace(
    'import CandidateProfile from "./CandidateProfile";',
    "const CandidateProfile=({draft}:any)=><div data-open-profile>{draft.fullName}</div>;",
  )
  .replace(
    'import { applicationProfileProps } from "./application-profile";',
    "const applicationProfileProps=(app:any)=>app.profile;",
  )
  .replace(
    'import { sendMessage } from "./messages";',
    "const sendMessage=async(...args:any[])=>{};",
  )
  .replaceAll('from "./', 'from "../../src/job-portal/')
  .replace(
    'import "./employer-candidates.css"',
    'import "../../src/job-portal/employer-candidates.css"',
  );
await writeFile(path.join(fixtureRoot, "Candidates.tsx"), source);
await writeFile(
  path.join(fixtureRoot, "index.html"),
  '<div id="root"></div><script type="module" src="/main.jsx"></script>',
);
await writeFile(
  path.join(fixtureRoot, "main.jsx"),
  `import React from 'react';import {createRoot} from 'react-dom/client';import Candidates from './Candidates';import '../../src/job-portal/candidate-dashboard.css';
const apps=['Hammad','Sara'].map((name,i)=>({id:'app'+i,jobId:'job',jobTitle:'Designer',jobCategory:'Design',candidateName:name,candidateCity:'Lahore',candidateHeadline:'Designer',candidateEmail:name+'@example.com',candidateSource:'self',remote:true,status:'Viewed',profile:{draft:{fullName:name},photoUrl:'',academics:[],certifications:[],professions:[],experiences:[],expertise:[],skills:[],sector:'Design',experienceYears:2,educationLevel:'Bachelor',license:''}}));
function Fixture(){const [data,setData]=React.useState(apps);return <Candidates applications={data} onClearJobFilter={()=>{}} onSelectJobFilter={()=>window.filtered=true} onChangeStatus={(id,status)=>setData(current=>current.map(app=>app.id===id?{...app,status}:app))}/>};document.head.insertAdjacentHTML('beforeend','<style>*{box-sizing:border-box}body{margin:0;padding:24px}#root{max-width:1400px;margin:auto}</style>');createRoot(document.getElementById('root')).render(<Fixture/>);`,
);
const { build } = await import("vite");
const { default: react } = await import("@vitejs/plugin-react");
await build({
  configFile: false,
  root: fixtureRoot,
  plugins: [
    react(),
    {
      name: "mock-download",
      resolveId(id) {
        if (id.endsWith("/profile-downloads")) return "\0downloads";
      },
      load(id) {
        if (id === "\0downloads")
          return "export async function downloadApplications(){window.didDownload=true;return 0} export async function downloadApplicationCv(){window.didDownload=true}";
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
    if (await evaluate('document.querySelectorAll(".ecand-row").length===2')) break;
    await sleep(100);
  }
  assert.equal(await evaluate('document.querySelectorAll(".ecand-row").length'), 2);
  await call("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await sleep(200);
  assert.equal(
    await evaluate('getComputedStyle(document.querySelector(".ecand-initials")).width'),
    "72px",
  );
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector(".ecand-name-button strong")).fontSize',
    ),
    "18px",
  );
  assert.ok(await evaluate('!!document.querySelector(".ecand-status-cell .ecand-download-icon")'));
  assert.equal(
    await evaluate('!!document.querySelector(".ecand-name-row .ecand-download-icon")'),
    false,
  );
  await evaluate('document.querySelector(".ecand-row-checkbox").click()');
  await sleep(200);
  assert.equal(
    await evaluate('!!document.querySelector(".employer-candidates.is-selecting")'),
    true,
  );
  assert.deepEqual(
    await evaluate(
      'Array.from(document.querySelectorAll(".ecand-row-checkbox"),b=>getComputedStyle(b).opacity)',
    ),
    ["1", "1"],
  );
  await evaluate('document.querySelectorAll(".ecand-applied-cell")[1].click()');
  await sleep(100);
  assert.equal(
    await evaluate('document.querySelectorAll(".ecand-row-checkbox:checked").length'),
    2,
  );
  await evaluate('document.querySelector(".ecand-name-button").click()');
  await sleep(100);
  assert.equal(
    await evaluate('document.querySelector("[data-open-profile]").textContent'),
    "Hammad",
  );
  assert.equal(
    await evaluate('document.querySelectorAll(".ecand-row-checkbox:checked").length'),
    2,
  );
  await evaluate('document.querySelector(".ecand-modal-close").click()');
  await sleep(50);
  await evaluate('document.querySelector(".ecand-download-icon").click()');
  await sleep(200);
  assert.equal(await evaluate("window.didDownload"), true);
  assert.equal(
    await evaluate('document.querySelectorAll(".ecand-row-checkbox:checked").length'),
    2,
  );
  await evaluate('document.querySelector(".ecand-person-text>small").click()');
  await sleep(100);
  assert.equal(
    await evaluate('document.querySelectorAll(".ecand-row-checkbox:checked").length'),
    1,
  );
  await evaluate('document.querySelectorAll(".ecand-avatar-button")[1].click()');
  await sleep(100);
  assert.equal(
    await evaluate('document.querySelectorAll(".ecand-row-checkbox:checked").length'),
    0,
  );
  assert.equal(await evaluate('!!document.querySelector(".is-selecting")'), false);
  await evaluate('document.querySelector(".ecand-row-checkbox").click()');
  await sleep(100);
  await evaluate(
    'document.querySelectorAll(".ecand-row")[1].dispatchEvent(new KeyboardEvent("keydown",{key:" ",bubbles:true}))',
  );
  await sleep(100);
  assert.equal(
    await evaluate('document.querySelectorAll(".ecand-row-checkbox:checked").length'),
    2,
  );
  console.log(
    "PASS actual candidates: download before status, 72px portrait/18px name, selection reveals all checkboxes, row/avatar/keyboard toggles, name opens profile, download does not select.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.closeAllConnections();
  server.close();
}
