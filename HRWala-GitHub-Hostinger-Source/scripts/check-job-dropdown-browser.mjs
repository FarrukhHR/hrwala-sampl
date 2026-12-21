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
const fixture = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><script>window.addEventListener("error",e=>window.fixtureError=e.message);window.addEventListener("unhandledrejection",e=>window.fixtureError=String(e.reason));</script><div id="fixture" style="width:1000px;max-width:100%;margin:auto"></div><script type="module">
import RefreshRuntime from '/@react-refresh'; RefreshRuntime.injectIntoGlobalHook(window); window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true;
const React=await import('react');const {createRoot}=await import('react-dom/client');const {flushSync}=await import('react-dom');const {default:JobPost}=await import('/src/job-portal/EmployerJobPost.tsx');
const job={id:'clone-test',jobTitle:'HR Manager',companyName:'Example',country:'Pakistan',location:'Lahore',experienceYears:'3?5 years',education:'Bachelor degree',benefits:'Training',salaryRange:'PKR 50,000 / month',jobLevel:'Manager',certification:'',skills:'Hiring',technicalSkills:'HR',industry:'Recruitment',jobType:'Full-time',workMode:'On-site',reportingTo:'Director',vacancies:'2',ageRange:'',maritalStatus:'',licenseRegistration:'',timeline:'2027-12-31',roleSpecs:'Manage HR operations',status:'Open',postedAt:new Date().toISOString()};
sessionStorage.setItem('hrwala-job-draft:browser-test@example.test',JSON.stringify({...job,jobTitle:'Stale automatic clone'}));
flushSync(()=>createRoot(document.getElementById('fixture')).render(React.createElement(JobPost,{ownerEmail:'browser-test@example.test',companyName:'Example',jobs:[job],sectorOptions:['Recruitment'],onViewAllJobs(){},async onJobPosted(){}})));window.guidedLoaded=true;
</script></body></html>`;
await writeFile(path.join(dir, "job-dropdown-fixture.html"), fixture);
const server = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "5192", "--strictPort"],
  { windowsHide: true, stdio: "ignore" },
);
let browser;
let socket;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
try {
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch("http://127.0.0.1:5192/tmp/pdfs/job-dropdown-fixture.html")).ok) break;
    } catch {}
    await sleep(250);
  }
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
      "http://127.0.0.1:5192/tmp/pdfs/job-dropdown-fixture.html",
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
  for (let i = 0; i < 480; i++) {
    const error = await evaluate("window.fixtureError");
    assert.ok(!error, error);
    if (await evaluate("!!window.guidedLoaded")) break;
    await sleep(250);
  }
  assert.equal(await evaluate("!!window.guidedLoaded"), true, "Fixture did not load");
  assert.equal(await evaluate('document.querySelector("[name=jobTitle]").value'), "");
  assert.equal(await evaluate('document.querySelector("[name=cloneJob]").value'), "");
  assert.equal(await evaluate('!!document.querySelector("[name=cloneJob]")'), true);
  assert.equal(
    await evaluate('document.querySelector("[name=cloneJob]").placeholder'),
    "Clone a Job",
  );
  await evaluate('document.querySelector(".ejp-clone-select .searchable-select-toggle").click()');
  await sleep(300);
  assert.equal(
    await evaluate(
      'document.querySelector(".searchable-select-menu").parentElement===document.body',
    ),
    true,
  );
  assert.equal(
    await evaluate(
      'Array.from(document.querySelectorAll(".searchable-select-list button")).some(b=>b.textContent.includes("HR Manager"))',
    ),
    true,
  );
  await evaluate('document.querySelector(".searchable-select-list button").click()');
  await sleep(400);
  assert.equal(await evaluate('document.querySelector("[name=jobTitle]").value'), "HR Manager");
  assert.equal(await evaluate('!!document.querySelector("[role=dialog]")'), false);
  assert.equal(
    await evaluate('document.querySelector(".ejp-form-actions button").textContent.trim()'),
    "Create",
  );
  assert.equal(await evaluate('document.querySelector("[name=gender]").required'), false);
  assert.equal(await evaluate('document.querySelector("[name=salaryCurrency]").value'), "PKR");
  assert.equal(await evaluate('document.querySelector("[name=salaryPeriod]").value'), "Monthly");
  assert.equal(
    await evaluate(
      '!!(document.querySelector("[name=jobType]").compareDocumentPosition(document.querySelector("[name=salaryMinimum]")) & Node.DOCUMENT_POSITION_FOLLOWING)',
    ),
    true,
  );
  await evaluate('document.querySelector("[name=country]").focus()');
  await sleep(200);
  assert.equal(
    await evaluate('document.querySelector(".searchable-select-list button").textContent.trim()'),
    "Pakistan",
  );
  async function choose(name, value) {
    await evaluate(`document.querySelector('[name="${name}"]').focus()`);
    await sleep(100);
    await evaluate(
      `Array.from(document.querySelectorAll('.searchable-select-list button')).find(button => button.textContent.trim() === ${JSON.stringify(value)}).click()`,
    );
    await sleep(150);
  }
  await choose("jobType", "Internship");
  assert.equal(
    await evaluate(
      'document.querySelector("[name=salaryMinimum]").required || document.querySelector("[name=salaryMaximum]").required',
    ),
    false,
  );
  assert.equal(
    await evaluate(
      'document.querySelector("[name=salaryMinimum]").closest("fieldset").legend?.textContent || document.querySelector("[name=salaryMinimum]").closest("fieldset").querySelector("legend").textContent',
    ),
    "Salary Range (optional)",
  );
  await choose("jobType", "Contract");
  assert.equal(
    await evaluate(
      'document.querySelector("[name=salaryMinimum]").required || document.querySelector("[name=salaryMaximum]").required',
    ),
    false,
  );
  await choose("jobType", "Full-time");
  assert.equal(await evaluate('document.querySelector("[name=salaryMaximum]").required'), false);
  await choose("salaryPeriod", "None");
  assert.equal(await evaluate('document.querySelector("[name=salaryPeriod]").value'), "None");
  await choose("salaryPeriod", "Yearly");
  await evaluate('document.querySelector("[name=benefitEntry]").focus()');
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector("[name=benefitEntry]")).borderTopWidth',
    ),
    "0px",
  );
  await evaluate('document.querySelector("[name=experienceYears]").focus()');
  await sleep(300);
  assert.equal(await evaluate('!!document.querySelector(".searchable-select-menu")'), true);
  assert.equal(
    await evaluate(
      'document.querySelector(".searchable-select-menu").getBoundingClientRect().width>100',
    ),
    true,
  );
  await evaluate('document.querySelector("[name=experienceYears]").select()');
  await call("Input.insertText", { text: "Custom specialist experience" });
  await sleep(200);
  assert.equal(
    await evaluate('document.querySelector("[name=experienceYears]").value'),
    "Custom specialist experience",
  );
  await evaluate('document.querySelector("[name=jobTitle]").focus()');
  await sleep(200);
  assert.equal(
    await evaluate('document.querySelector("[name=experienceYears]").value'),
    "Custom specialist experience",
  );
  await writeFile(
    path.join(dir, "job-dropdowns.png"),
    Buffer.from((await call("Page.captureScreenshot", { format: "png" })).result.data, "base64"),
  );
  await evaluate('document.querySelector(".ejp-form-card").requestSubmit()');
  await sleep(300);
  assert.equal(await evaluate('!!document.querySelector(".is-preview")'), true);
  assert.equal(
    await evaluate(
      'Array.from(document.querySelectorAll(".ejp-detail-item")).find(item => item.querySelector("dt")?.textContent === "Salary Range").querySelector("dd").textContent.endsWith("/ year")',
    ),
    true,
  );
  assert.equal(
    await evaluate('document.querySelector(".ejp-preview-company").textContent'),
    "Example",
  );
  assert.equal(
    await evaluate('getComputedStyle(document.querySelector(".ejp-detail-item dd")).fontSize'),
    "12px",
  );
  await call("Emulation.setDeviceMetricsOverride", {
    width: 480,
    height: 900,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await sleep(150);
  assert.equal(
    await evaluate(
      'getComputedStyle(document.querySelector(".ejp-detail-grid")).gridTemplateColumns.split(" ").length',
    ),
    1,
  );
  console.log(
    "PASS actual job form and preview: cloning, searchable custom values, Create, company heading, 12px details and mobile one-column layout.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.kill();
}
