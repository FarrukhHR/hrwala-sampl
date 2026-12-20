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
let postSource = await readFile("src/job-portal/EmployerJobPost.tsx", "utf8");
postSource = postSource
  .replace(
    'import { JobSessionExpiredError } from "./live-jobs";',
    "class JobSessionExpiredError extends Error {}",
  )
  .replaceAll('from "./', 'from "../../src/job-portal/')
  .replace(
    'import "./employer-job-post.css"',
    'import "../../src/job-portal/employer-job-post.css"',
  );
await writeFile(path.join(fixtureRoot, "Post.tsx"), postSource);
await writeFile(
  path.join(fixtureRoot, "index.html"),
  '<div id="root"></div><script type="module" src="/main.jsx"></script>',
);
await writeFile(
  path.join(fixtureRoot, "main.jsx"),
  `import React from 'react';import {createRoot} from 'react-dom/client';import Post from './Post';
class Boundary extends React.Component{state={error:null};static getDerivedStateFromError(error){window.formError=String(error.stack);return {error}}render(){return this.state.error?<div id="error">{String(this.state.error)}</div>:this.props.children}}
const legacy={id:'legacy-job',jobTitle:'Graphic Designer',companyName:'Example',location:'Lahore',industry:'Real Estate',jobType:'Part-time',postedAt:'2026-12-01T00:00:00Z',status:'Closed',salaryRange:'PKR 40,000 / month',roleSpecs:'Create design assets for the company.'};
const full={...legacy,id:'full-job',experienceYears:'1-2 years',education:'Bachelor',benefits:'Medical, Bonus',salaryRange:'PKR 40,000 - 60,000 / month',jobLevel:'Associate',certification:'Design',skills:'Adobe',technicalSkills:'Illustrator',country:'Pakistan',reportingTo:'Manager',vacancies:'2',ageRange:'Open to all ages',maritalStatus:'Any',licenseRegistration:'',timeline:'2029-12-31',viewedApplicants:4,newApplicants:2};window.fullJob=full;
function Fixture(){const [job,setJob]=React.useState(null);window.openFull=()=>setJob(full);return <Boundary><button id="edit" onClick={()=>setJob(legacy)}>Edit legacy job</button><Post key={job?.id||'new'} editJob={job} ownerEmail="employer@example.com" companyName="Example" sectorOptions={['Real Estate']} jobs={[]} onViewAllJobs={()=>{}} onJobPosted={async record=>{window.savedRecord=record}}/></Boundary>};createRoot(document.getElementById('root')).render(<Fixture/>);`,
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
    if (await evaluate('!!document.querySelector("#edit")')) break;
    await sleep(100);
  }
  await evaluate('document.querySelector("#edit").click()');
  await sleep(300);
  assert.equal(await evaluate("window.formError"), undefined, "Legacy edit crashed");
  assert.equal(
    await evaluate('document.querySelector("[name=jobTitle]").value'),
    "Graphic Designer",
  );
  assert.equal(await evaluate('document.querySelector("[name=country]").value'), "Pakistan");
  assert.equal(await evaluate('document.querySelector("[name=experienceYears]").value'), "");
  assert.equal(await evaluate('document.querySelector("[name=salaryMinimum]").value'), "40,000");
  assert.equal(
    await evaluate('!!document.querySelector(".ejp-guided-stage")'),
    false,
    "Edit should show every field",
  );
  await evaluate("window.openFull()");
  await sleep(250);
  assert.equal(await evaluate("window.formError"), undefined);
  for (const field of [
    "jobTitle",
    "experienceYears",
    "education",
    "benefits",
    "jobLevel",
    "certification",
    "skills",
    "technicalSkills",
    "country",
    "location",
    "industry",
    "jobType",
    "reportingTo",
    "vacancies",
    "ageRange",
    "maritalStatus",
    "timeline",
    "roleSpecs",
  ]) {
    assert.equal(
      await evaluate(`document.querySelector('[name="${field}"]').value`),
      await evaluate(`window.fullJob['${field}']`),
      "Prefill " + field,
    );
  }
  assert.equal(await evaluate('document.querySelector("[name=salaryMinimum]").value'), "40,000");
  assert.equal(await evaluate('document.querySelector("[name=salaryMaximum]").value'), "60,000");
  await evaluate('document.querySelector("form").requestSubmit()');
  await sleep(200);
  assert.equal(
    await evaluate('!!document.querySelector(".ejp-preview-actions")'),
    true,
    "Preview missing",
  );
  await evaluate('document.querySelector(".ejp-preview-actions .ejp-primary-btn").click()');
  await sleep(200);
  const saved = await evaluate("window.savedRecord");
  assert.ok(saved, "Update callback missing");
  assert.equal(saved.id, "full-job");
  assert.equal(saved.status, "Closed");
  assert.equal(saved.postedAt, "2026-12-01T00:00:00Z");
  assert.equal(saved.viewedApplicants, 4);
  assert.equal(saved.newApplicants, 2);
  assert.equal(saved.technicalSkills, "Illustrator");
  assert.equal(saved.roleSpecs, "Create design assets for the company.");
  console.log(
    "PASS actual edit form: legacy missing fields, all saved field prefills, salary bounds, full form, preview and update preserving job identity/status/counts.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.closeAllConnections();
  server.close();
}
