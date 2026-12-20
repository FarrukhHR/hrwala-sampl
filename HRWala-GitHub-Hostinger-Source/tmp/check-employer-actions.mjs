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
let source = await readFile("src/job-portal/EmployerJobs.tsx", "utf8");
source = source
  .replace(
    'import { formatJobDeadline, type PostedJobRecord } from "./EmployerJobPost";',
    'import type { PostedJobRecord } from "./EmployerJobPost";const formatJobDeadline=(value:string)=>value;',
  )
  .replaceAll('from "./', 'from "../../src/job-portal/')
  .replace('import "./employer-jobs.css"', 'import "../../src/job-portal/employer-jobs.css"');
await writeFile(path.join(fixtureRoot, "Jobs.tsx"), source);
await writeFile(
  path.join(fixtureRoot, "index.html"),
  '<div id="root"></div><script type="module" src="/main.jsx"></script>',
);
await writeFile(
  path.join(fixtureRoot, "main.jsx"),
  `import React from 'react';import {createRoot} from 'react-dom/client';import Jobs from './Jobs';import '../../src/job-portal/candidate-dashboard.css';
function Fixture(){const [job,setJob]=React.useState({id:'example',jobTitle:'Graphic Designer',jobType:'Full-time',location:'Lahore',timeline:'31 Dec 2026',status:'Open'});return <Jobs jobs={[job]} applications={[]} onPostJob={()=>{}} onSearchCandidates={()=>{}} onViewJob={()=>window.didView=true} onSelectJob={()=>{}} onEditJob={()=>window.didEdit=true} onDeleteJob={async()=>{window.didDelete=true}} onChangeStatus={async(id,status)=>{await new Promise(r=>setTimeout(r,150));if(window.rejectNext){window.rejectNext=false;throw Error('Simulated save failure');}setJob(current=>({...current,status}));window.lastStatus=status;}}/>};document.head.insertAdjacentHTML('beforeend','<style>*{box-sizing:border-box}body{margin:0;padding:32px;background:#eff5fd}#root{background:#fff;padding:28px;border-radius:20px}</style>');createRoot(document.getElementById('root')).render(<Fixture/>);`,
);
const { build } = await import("vite");
const { default: react } = await import("@vitejs/plugin-react");
await build({
  configFile: false,
  root: fixtureRoot,
  plugins: [react()],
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
    if (await evaluate('!!document.querySelector(".ejobs-status-pill")')) break;
    await sleep(100);
  }
  assert.equal(
    await evaluate('!!document.querySelector(".ejobs-status-pill")'),
    true,
    "Component did not render",
  );
  for (const width of [1440, 768, 390]) {
    await call("Emulation.setDeviceMetricsOverride", {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await sleep(100);
    await evaluate('document.querySelector(".ejobs-status-pill").click()');
    await sleep(50);
    assert.equal(
      await evaluate('document.querySelector(".ejobs-status-pill").textContent.trim()'),
      "Open",
    );
    assert.deepEqual(
      await evaluate(
        'Array.from(document.querySelectorAll(".ejobs-status-option"),b=>b.textContent.trim())',
      ),
      ["Open", "Closed", "Edit", "Delete"],
    );
    assert.equal(
      await evaluate('!!document.querySelector(".ejobs-status-wrap .ejobs-status-menu")'),
      true,
    );
    assert.equal(
      await evaluate('getComputedStyle(document.querySelector(".ejobs-status-pill")).opacity'),
      "1",
    );
    assert.ok(
      await evaluate(
        'document.querySelector(".ejobs-status-menu").getBoundingClientRect().height<180',
      ),
    );

    assert.ok(
      await evaluate(
        'Math.abs(document.querySelector(".ejobs-status-menu").getBoundingClientRect().width-document.querySelector(".ejobs-status-pill").getBoundingClientRect().width)<2',
      ),
    );
    assert.ok(
      await evaluate(
        'Math.abs(document.querySelector(".ejobs-status-menu").getBoundingClientRect().top-document.querySelector(".ejobs-status-pill").getBoundingClientRect().bottom-5)<2',
      ),
      "Menu detached",
    );
    assert.equal(await evaluate("document.documentElement.scrollWidth>innerWidth"), false);
    await evaluate(
      'document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))',
    );
    await sleep(50);
  }
  await evaluate('document.querySelector(".ejobs-status-pill").click()');
  await sleep(50);
  await evaluate(
    'Array.from(document.querySelectorAll(".ejobs-status-option")).find(b=>b.textContent==="Closed").click()',
  );
  await sleep(250);
  assert.equal(await evaluate("window.lastStatus"), "Closed");
  assert.equal(
    await evaluate('document.querySelector(".ejobs-status-pill").textContent.trim()'),
    "Closed",
  );
  assert.equal(
    await evaluate('document.querySelector(".ejobs-status-pill").classList.contains("is-closed")'),
    true,
  );
  await evaluate('window.rejectNext=true;document.querySelector(".ejobs-status-pill").click()');
  await sleep(50);
  await evaluate(
    'Array.from(document.querySelectorAll(".ejobs-status-option")).find(b=>b.textContent==="Open").click()',
  );
  await sleep(250);
  assert.equal(
    await evaluate('document.querySelector(".ejobs-status-pill").textContent.trim()'),
    "Closed",
    "Failed optimistic save should restore prior status",
  );
  assert.equal(await evaluate('document.querySelector(".ejobs-status-pill").disabled'), false);
  await evaluate('document.querySelector(".ejobs-status-pill").click()');
  await sleep(50);
  await evaluate(
    'Array.from(document.querySelectorAll(".ejobs-status-option")).find(b=>b.textContent==="Open").click()',
  );
  await sleep(250);
  assert.equal(await evaluate("window.lastStatus"), "Open");
  await evaluate('document.querySelector(".ejobs-status-pill").click()');
  await sleep(50);
  await evaluate(
    'Array.from(document.querySelectorAll(".ejobs-status-option")).find(b=>b.textContent==="Edit").click()',
  );
  assert.equal(await evaluate("window.didEdit"), true);
  await evaluate('document.querySelector(".ejobs-status-pill").click()');
  await sleep(50);
  await evaluate('document.querySelector(".is-delete").click()');
  await sleep(50);
  assert.equal(await evaluate("!!window.didDelete"), false);
  await evaluate('document.querySelector(".is-delete").click()');
  await sleep(100);
  assert.equal(await evaluate("window.didDelete"), true);
  await evaluate('document.querySelector(".ejobs-status-pill").click()');
  await sleep(50);
  await evaluate('document.body.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))');
  await sleep(50);
  assert.equal(await evaluate('!!document.querySelector(".ejobs-status-menu")'), false);
  await call("Emulation.setDeviceMetricsOverride", {
    width: 1024,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await evaluate('document.querySelector(".ejobs-status-pill").click()');
  await sleep(100);
  const shot = await call("Page.captureScreenshot", { format: "png" });
  await writeFile(
    path.join(dir, "employer-action-menu.png"),
    Buffer.from(shot.result.data, "base64"),
  );
  console.log(
    "PASS actual React dropdown: attached alignment at desktop/mobile, Open/Closed saves, failure/retry, Edit, confirmed Delete, Escape and outside-click.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.closeAllConnections();
  server.close();
}
