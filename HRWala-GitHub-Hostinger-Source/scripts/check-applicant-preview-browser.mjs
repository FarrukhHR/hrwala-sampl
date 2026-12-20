import assert from "node:assert/strict";
import { mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
const dir = path.resolve("tmp/pdfs");
const fixtureRoot = path.resolve("tmp/preview-fixture");
await mkdir(fixtureRoot, { recursive: true });
const chrome = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
let source = await readFile("src/job-portal/EmployerCandidates.tsx", "utf8");
source = source
  .replaceAll('import("./', 'import("../../src/job-portal/')
  .replaceAll('from "./', 'from "../../src/job-portal/')
  .replace(
    'import "./employer-candidates.css"',
    'import "../../src/job-portal/employer-candidates.css"',
  );
await writeFile(path.join(fixtureRoot, "Candidates.tsx"), source);
await writeFile(
  path.join(fixtureRoot, "index.html"),
  '<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module" src="/main.jsx"></script>',
);
await writeFile(
  path.join(fixtureRoot, "main.jsx"),
  `import React from 'react';import {createRoot} from 'react-dom/client';import Candidates from './Candidates';import {profilePdf} from '../../src/job-portal/profile-downloads';import '../../src/job-portal/candidate-dashboard.css';const section={id:'exec',title:'Executive Profile',fields:[{id:'body',label:'Details',value:'Experienced professional leading teams and delivering projects.',multiline:true}]};const profile={draft:{fullName:'Example Applicant',contact:'+923001234567',email:'person@example.test',country:'Pakistan',city:'Lahore',cvSections:JSON.stringify([section])},photoUrl:'',academics:[['MBA','Business','Example University','2020']],certifications:[],professions:[],experiences:[['Manager','Example Company','Lahore','Jan 2020','Present','6 years','<p>Led projects</p>','Pakistan']],expertise:[],skills:[['Leadership','','Expert','6 years','Example Company']],sector:'Services',educationLevel:'MBA',experienceYears:6,license:''};window.makeLongPdf=async()=>{const blob=await profilePdf({...profile,experiences:Array.from({length:30},(_,i)=>['Manager '+i,'Example Company','Lahore','Jan 2020','Present','6 years','<p>'+('Led projects across multiple departments. '.repeat(20))+'</p>','Pakistan'])});return {bytes:blob.size,pages:((await blob.text()).match(/\\/Type \\/Page\\b/g)||[]).length}};const apps=[{id:'app',jobId:'job',jobTitle:'Manager',jobCategory:'Services',candidateName:'Example Applicant',candidateCity:'Lahore',candidateEmail:'person@example.test',candidateHeadline:'Manager',candidateSource:'self',remote:true,status:'Viewed',profile}];URL.createObjectURL=(original=>function(blob){window.downloadBlob=blob;return original.call(this,blob)})(URL.createObjectURL);createRoot(document.getElementById('root')).render(<Candidates applications={apps} onChangeStatus={()=>{}} onClearJobFilter={()=>{}} onSelectJobFilter={()=>{}}/>);`,
);
const { build } = await import("vite");
const { default: react } = await import("@vitejs/plugin-react");
await build({
  configFile: false,
  root: fixtureRoot,
  plugins: [
    react(),
    {
      name: "mock-authorized-video",
      enforce: "pre",
      resolveId(id) {
        if (id.endsWith("/application-video")) return "\0video";
        if (id.endsWith("/messages")) return "\0messages";
      },
      load(id) {
        if (id === "\0video")
          return 'export async function loadApplicationVideo(){return "data:video/mp4;base64,AAAA"}';
        if (id === "\0messages") return "export async function sendMessage(){}";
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
    if (await evaluate('!!document.querySelector(".ecand-name-button")')) break;
    await sleep(100);
  }
  await call("Emulation.setDeviceMetricsOverride", {
    width: 1917,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await evaluate('document.querySelector(".ecand-name-button").click()');
  await sleep(300);
  assert.equal(
    await evaluate('document.querySelector(".ecand-modal-dialog").getBoundingClientRect().width'),
    1184,
  );
  assert.equal(await evaluate('!!document.querySelector(".ecand-modal-header")'), false);
  for (let i = 0; i < 30; i++) {
    if (await evaluate('!!document.querySelector(".candidate-profile-header-video video")')) break;
    await sleep(100);
  }
  assert.equal(
    await evaluate('!!document.querySelector(".candidate-profile-header-video video")'),
    true,
    await evaluate('document.querySelector(".ecand-modal-body").innerHTML.slice(0,3000)'),
  );
  assert.equal(
    await evaluate('document.querySelector(".ecand-modal-close").textContent.trim()'),
    "",
  );
  assert.ok(
    await evaluate(
      `!!document.querySelector('.candidate-profile-quick-actions [aria-label="Message candidate"]')`,
    ),
  );
  for (const width of [360, 390, 430]) {
    await call("Emulation.setDeviceMetricsOverride", {
      width,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    const layout = await evaluate(
      `(()=>{const card=document.querySelector('.candidate-profile-card');const contact=card.querySelector('.candidate-profile-contact');const photo=card.querySelector('.candidate-profile-photo,.candidate-profile-initials');return {overflow:card.scrollWidth>card.clientWidth+1,contactWidth:contact.getBoundingClientRect().width,photoWidth:photo.getBoundingClientRect().width,nameSize:getComputedStyle(card.querySelector('h1')).fontSize}})()`,
    );
    assert.equal(layout.overflow, false, JSON.stringify({ width, ...layout }));
    assert.ok(layout.contactWidth > width * 0.65, JSON.stringify({ width, ...layout }));
    assert.equal(layout.photoWidth, 68);
    assert.equal(layout.nameSize, "22px");
  }
  const mobileShot = await call("Page.captureScreenshot", { format: "png" });
  await writeFile(
    path.join(dir, "candidate-preview-mobile.png"),
    Buffer.from(mobileShot.result.data, "base64"),
  );
  await call("Emulation.setDeviceMetricsOverride", {
    width: 1917,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await evaluate('document.querySelector(".candidate-profile-quick-actions button").click()');
  for (let i = 0; i < 120; i++) {
    if (
      await evaluate(
        '!!window.downloadBlob || !!document.querySelector(".candidate-profile-card>[role=alert]")',
      )
    )
      break;
    await sleep(250);
  }
  const error = await evaluate(
    'document.querySelector(".candidate-profile-card>[role=alert]")?.textContent',
  );
  assert.ok(!error, error);
  assert.equal(await evaluate("window.downloadBlob?.type"), "application/pdf");
  assert.ok(await evaluate("window.downloadBlob.size>1000"));
  const longPdf = await evaluate("window.makeLongPdf()");
  assert.ok(longPdf.bytes > 1000);
  assert.ok(longPdf.pages >= 2, JSON.stringify(longPdf));
  const shot = await call("Page.captureScreenshot", { format: "png" });
  await writeFile(
    path.join(dir, "candidate-preview-check.png"),
    Buffer.from(shot.result.data, "base64"),
  );
  console.log(
    "PASS applicant preview: original width, video, integrated controls, plain close, actual PDF generated and downloaded.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.close();
  if (fixtureRoot === path.resolve("tmp/preview-fixture"))
    await rm(fixtureRoot, { recursive: true, force: true });
}
