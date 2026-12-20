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
const fixture = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="fixture"></div><script type="module">
import RefreshRuntime from '/@react-refresh'; RefreshRuntime.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true;
window.turnstile={render(container,options){window.captchaOptions=options;window.captchaRenders=(window.captchaRenders||0)+1;container.textContent='Verification widget';return String(window.captchaRenders);},remove(){window.captchaRemoved=(window.captchaRemoved||0)+1;}};
try{
const React=await import('react');const {createRoot}=await import('react-dom/client');const {flushSync}=await import('react-dom');const {default:Captcha}=await import('/src/job-portal/AuthCaptcha.tsx');
function Fixture(){const [token,setToken]=React.useState('');return React.createElement('div',{},React.createElement(Captcha,{onToken:setToken}),React.createElement('output',{id:'token'},token));}
flushSync(()=>createRoot(document.getElementById('fixture')).render(React.createElement(Fixture)));
const {readCvText}=await import('/src/job-portal/cv-text.ts');const {zipSync,strToU8}=await import('fflate');
const documentXml='<w:document xmlns:w="urn:word"><w:body><w:p><w:r><w:t>Example Candidate</w:t></w:r></w:p><w:p><w:r><w:t>Software Engineer with five years of experience.</w:t></w:r></w:p></w:body></w:document>';
const bytes=zipSync({'word/document.xml':strToU8(documentXml)});const progress=[];
window.cvText=await readCvText(new File([bytes],'sample.docx'),message=>progress.push(message));window.cvProgress=progress;
const pdfBytes=Uint8Array.from(atob('${pdfBase64}'),char=>char.charCodeAt(0));
window.pdfText=await readCvText(new File([pdfBytes],'sample.pdf'),message=>progress.push(message));
window.guidedLoaded=true;
}catch(error){window.fixtureError=String(error.stack||error);}
</script></body></html>`;
await writeFile(path.join(dir, "auth-network-fixture.html"), fixture);
const server = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "5194", "--strictPort"],
  { windowsHide: true, stdio: "ignore" },
);
let browser;
let socket;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
try {
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch("http://127.0.0.1:5194/tmp/pdfs/auth-network-fixture.html")).ok) break;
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
      "http://127.0.0.1:5194/tmp/pdfs/auth-network-fixture.html",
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
  assert.ok((await evaluate("window.cvText")).includes("Example Candidate"));
  assert.ok((await evaluate("window.pdfText")).includes("Software Engineer"));
  assert.ok(
    (await evaluate("window.cvProgress")).some((message) =>
      message.startsWith("Loading PDF reader"),
    ),
  );
  assert.ok((await evaluate("window.cvProgress")).includes("Reading your Word document..."));
  assert.equal(await evaluate("window.captchaOptions.retry"), "auto");
  await evaluate('window.captchaOptions.callback("valid-browser-token")');
  await sleep(100);
  assert.equal(
    await evaluate('document.querySelector("#token").textContent'),
    "valid-browser-token",
  );
  await evaluate('window.captchaOptions["error-callback"]()');
  await sleep(100);
  assert.equal(await evaluate('document.querySelector("#token").textContent'), "");
  assert.ok((await evaluate("document.body.textContent")).includes("Retry verification"));
  await evaluate('document.querySelector(".portal-auth-captcha button").click()');
  await sleep(100);
  assert.equal(await evaluate("window.captchaRenders"), 2);
  await evaluate('window.captchaOptions.callback("refreshed-token")');
  await sleep(100);
  assert.equal(await evaluate('document.querySelector("#token").textContent'), "refreshed-token");
  await evaluate('window.dispatchEvent(new Event("online"))');
  await sleep(100);
  assert.equal(await evaluate("window.captchaRenders"), 3);
  assert.equal(await evaluate('document.querySelector("#token").textContent'), "");
  console.log(
    "PASS browser: real DOCX and legacy PDF/Blob-worker extraction with download progress; verification retry and reconnect recovery.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.kill();
}
