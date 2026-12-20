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
const fixture = `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="fixture"></div><script type="module">
import RefreshRuntime from '/@react-refresh'; RefreshRuntime.injectIntoGlobalHook(window); window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true;
const React=await import('react');const {createRoot}=await import('react-dom/client');const {flushSync}=await import('react-dom');const {default:Guided}=await import('/src/job-portal/GuidedJobFields.tsx');
function Fixture(){const [ready,setReady]=React.useState(false);const [title,setTitle]=React.useState('');window.setTestTitle=setTitle;return React.createElement('form',{},React.createElement(Guided,{complete:false,onReady:setReady},React.createElement('label',{className:'ejp-field'},React.createElement('span',{},'Job Title'),React.createElement('input',{name:'jobTitle',required:true,value:title,onChange:event=>setTitle(event.target.value)})),React.createElement('label',{className:'ejp-field'},React.createElement('span',{},'Certification'),React.createElement('input',{name:'certification'})),React.createElement('div',{className:'ejp-field ejp-span-full'},React.createElement('textarea',{name:'roleSpecs',required:true}))),ready&&React.createElement('button',{type:'submit'},'Review job'));}
flushSync(()=>createRoot(document.getElementById('fixture')).render(React.createElement(Fixture)));window.guidedLoaded=true;
</script></body></html>`;
await writeFile(path.join(dir, "guided-job-fixture.html"), fixture);
const server = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "5191", "--strictPort"],
  { windowsHide: true, stdio: "ignore" },
);
let browser;
let socket;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
try {
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch("http://127.0.0.1:5191/tmp/pdfs/guided-job-fixture.html")).ok) break;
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
      "http://127.0.0.1:5191/tmp/pdfs/guided-job-fixture.html",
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
  for (let i = 0; i < 240; i++) {
    if (await evaluate("!!window.guidedLoaded")) break;
    await sleep(250);
  }
  assert.equal(await evaluate("!!window.guidedLoaded"), true, "Fixture did not load");
  assert.equal(await evaluate('document.querySelector("h3").textContent'), "Enter Job Title");
  assert.equal(await evaluate('!!document.querySelector("[name=certification]")'), false);
  await evaluate('document.querySelector(".ejp-guided-actions .ejp-primary-btn").click()');
  await sleep(50);
  assert.equal(
    await evaluate('document.querySelector("h3").textContent'),
    "Enter Job Title",
    "Required title must block progression",
  );
  await evaluate('window.setTestTitle("HR Manager")');
  await sleep(100);
  await evaluate('document.querySelector(".ejp-guided-actions .ejp-primary-btn").click()');
  await sleep(100);
  assert.equal(await evaluate('document.querySelector("h3").textContent'), "Enter Certification");
  const sizes = await evaluate(
    'Array.from(document.querySelectorAll(".ejp-guided-actions button")).map(button=>({width:button.getBoundingClientRect().width,height:button.getBoundingClientRect().height}))',
  );
  assert.equal(sizes[0].width, sizes[1].width);
  assert.equal(sizes[0].height, sizes[1].height);
  assert.equal(
    await evaluate('document.querySelector(".ejp-completed-fields [name=jobTitle]").value'),
    "HR Manager",
  );
  await evaluate('document.querySelector(".ejp-guided-actions .ejp-primary-btn").click()');
  await sleep(100);
  assert.equal(await evaluate('!!document.querySelector(".ejp-guided-stage")'), false);
  assert.equal(await evaluate('!!document.querySelector("[name=roleSpecs]")'), true);
  assert.equal(
    await evaluate(
      'Array.from(document.querySelectorAll("button")).some(b=>b.textContent==="Review job")',
    ),
    true,
  );
  await writeFile(
    path.join(dir, "guided-job.png"),
    Buffer.from((await call("Page.captureScreenshot", { format: "png" })).result.data, "base64"),
  );
  console.log(
    "PASS browser guided job flow: first-field isolation, required validation, completed fields, optional skip and final editor/review reveal.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.kill();
}
