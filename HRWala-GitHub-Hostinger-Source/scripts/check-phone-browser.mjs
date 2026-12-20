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
const fixture = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="fixture" class="candidate-dashboard" style="max-width:550px;margin:40px auto"></div><script type="module">
import RefreshRuntime from '/@react-refresh';RefreshRuntime.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true;
try{const React=await import('react');const {createRoot}=await import('react-dom/client');const {flushSync}=await import('react-dom');await import('/src/job-portal/candidate-dashboard.css');const {default:Phone}=await import('/src/job-portal/InternationalPhoneInput.tsx');
function Fixture(){const [value,setValue]=React.useState('+92 323 4591047');const [country,setCountry]=React.useState('PK');return React.createElement('label',{className:'dashboard-field'},React.createElement('span',{},'Contact #'),React.createElement('input',{name:'comparisonField',value:'Name',readOnly:true}),React.createElement(Phone,{name:'contact',value,country,onChange:(value,country)=>{setValue(value);setCountry(country);}}),React.createElement('output',{id:'saved'},value));}
flushSync(()=>createRoot(document.getElementById('fixture')).render(React.createElement(Fixture)));window.guidedLoaded=true;
}catch(error){window.fixtureError=String(error.stack||error);}
</script></body></html>`;
await writeFile(path.join(dir, "phone-fixture.html"), fixture);
const server = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "5195", "--strictPort"],
  { windowsHide: true, stdio: "ignore" },
);
let browser;
let socket;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
try {
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch("http://127.0.0.1:5195/tmp/pdfs/phone-fixture.html")).ok) break;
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
      "http://127.0.0.1:5195/tmp/pdfs/phone-fixture.html",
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
  assert.equal(await evaluate("!!window.guidedLoaded"), true);
  assert.equal(await evaluate('document.querySelector("[name=contact]").value'), "323 4591047");
  assert.equal(await evaluate('document.querySelector("[name=contact-country]").value'), "+92");
  assert.equal(
    await evaluate('getComputedStyle(document.querySelector("[name=contact]")).borderWidth'),
    "0px",
  );
  assert.equal(
    await evaluate(
      'document.querySelector(".international-phone-flag").complete && document.querySelector(".international-phone-flag").naturalWidth>0',
    ),
    true,
  );
  const heights = await evaluate(
    '({phone:document.querySelector(".international-phone-field").getBoundingClientRect().height,regular:document.querySelector("[name=comparisonField]").getBoundingClientRect().height})',
  );
  assert.equal(heights.phone, heights.regular);
  await evaluate('document.querySelector(".searchable-select-toggle").click()');
  await sleep(250);
  assert.equal(await evaluate("document.activeElement.name"), "contact-country");
  await call("Input.insertText", { text: "P" });
  await sleep(150);
  assert.equal(
    await evaluate(
      'Array.from(document.querySelectorAll(".searchable-select-list button")).every(b=>b.textContent.trim().startsWith("P"))',
    ),
    true,
  );
  assert.equal(
    await evaluate(
      'Array.from(document.querySelectorAll(".searchable-select-list button")).some(b=>b.textContent.includes("Pakistan"))',
    ),
    true,
  );
  await evaluate(
    'Array.from(document.querySelectorAll(".searchable-select-list button")).find(b=>b.textContent.includes("Pakistan")).click()',
  );
  await sleep(100);
  assert.equal(await evaluate('document.querySelector("[name=contact-country]").value'), "+92");
  await evaluate('document.querySelector(".searchable-select-toggle").click()');
  await sleep(100);
  await call("Input.insertText", { text: "I" });
  await sleep(150);
  assert.equal(
    await evaluate(
      'Array.from(document.querySelectorAll(".searchable-select-list button")).every(b=>b.textContent.trim().startsWith("I"))',
    ),
    true,
  );
  assert.equal(
    await evaluate(
      'Array.from(document.querySelectorAll(".searchable-select-list button")).some(b=>b.textContent.includes("India"))',
    ),
    true,
  );
  assert.equal(
    await evaluate(
      'document.querySelector(".searchable-select-menu").getBoundingClientRect().width>=280',
    ),
    true,
  );
  await evaluate(
    'document.querySelector("[name=contact-country]").focus();document.querySelector("[name=contact-country]").select()',
  );
  await call("Input.insertText", { text: "44" });
  await sleep(150);
  assert.equal(
    await evaluate(
      'Array.from(document.querySelectorAll(".searchable-select-list button")).some(b=>b.textContent.includes("United Kingdom"))',
    ),
    true,
  );
  await evaluate(
    'Array.from(document.querySelectorAll(".searchable-select-list button")).find(b=>b.textContent.includes("United Kingdom")).click()',
  );
  await sleep(150);
  assert.equal(await evaluate('document.querySelector("[name=contact-country]").value'), "+44");
  assert.ok(
    (await evaluate('document.querySelector(".international-phone-flag").src')).endsWith("/GB.svg"),
  );
  await call("Emulation.setDeviceMetricsOverride", {
    width: 360,
    height: 800,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await sleep(150);
  const mobileHeights = await evaluate(
    '({phone:document.querySelector(".international-phone-field").getBoundingClientRect().height,regular:document.querySelector("[name=comparisonField]").getBoundingClientRect().height})',
  );
  assert.equal(mobileHeights.phone, mobileHeights.regular);
  assert.equal(
    await evaluate(
      'document.querySelector(".international-phone-field").scrollWidth<=document.querySelector(".international-phone-field").clientWidth',
    ),
    true,
  );
  await writeFile(
    path.join(dir, "international-phone.png"),
    Buffer.from((await call("Page.captureScreenshot", { format: "png" })).result.data, "base64"),
  );
  console.log(
    "PASS browser phone layout: SVG flag, separate calling code, single border, country/code search, country switching and mobile fit.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.kill();
}
