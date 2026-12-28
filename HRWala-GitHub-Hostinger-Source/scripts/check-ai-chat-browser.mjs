import assert from "node:assert/strict";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
const fixtureRoot = path.resolve("tmp/ai-chat-fixture"),
  dir = path.resolve("tmp/pdfs");
await mkdir(fixtureRoot, { recursive: true });
await mkdir(dir, { recursive: true });
const chrome = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
assert(chrome, "Chrome or Edge is required");
let source = await readFile("src/job-portal/AIChatbot.tsx", "utf8");
source = source
  .replace('from "./roomi-name"', 'from "../../src/job-portal/roomi-name"')
  .replace('from "./RoomiJobCards"', 'from "../../src/job-portal/RoomiJobCards"')
  .replace('from "./RoomiMessage"', 'from "../../src/job-portal/RoomiMessage"')
  .replace('from "../supabase"', 'from "./mock-supabase"')
  .replace('import "./ai-chatbot.css"', 'import "../../src/job-portal/ai-chatbot.css"');
await writeFile(path.join(fixtureRoot, "AIChatbot.tsx"), source);
await writeFile(
  path.join(fixtureRoot, "mock-supabase.js"),
  `
let notify;
let guestCount=0;
window.qaSignIn=()=>{window.signedIn=true;notify('SIGNED_IN',{user:{id:'qa-user'}})};
export const supabase={auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:(callback)=>{notify=callback;return {data:{subscription:{unsubscribe(){}}}}}},from:()=>({maybeSingle:async()=>({data:{payload:window.aiProfile||{}},error:null}),select(){return this},eq(){return this},order(){return this},limit:async()=>{await new Promise(resolve=>setTimeout(resolve,window.historyDelay||0));return {data:window.aiHistory||[],error:null}}}),functions:{invoke:async(name,options)=>{window.lastAIRequest={name,body:options.body};return window.aiFail ? {data:null,error:{context:new Response(JSON.stringify({error:'Message limit reached.'}),{status:429})}} : {data:{reply:'**Designer**: [View job](https://www.hrwala.net/jobs?job=qa)',related_jobs:window.aiJobs||[],...(!window.signedIn?{quota:{used:++guestCount,remaining:4-guestCount}}:{})},error:null}}}};
`,
);
await writeFile(
  path.join(fixtureRoot, "index.html"),
  '<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module" src="/main.jsx"></script>',
);
await writeFile(
  path.join(fixtureRoot, "main.jsx"),
  `import React from 'react';import{createRoot}from'react-dom/client';import AIChatbot from './AIChatbot';createRoot(document.getElementById('root')).render(<AIChatbot/>);`,
);
const { build } = await import("vite");
const { default: react } = await import("@vitejs/plugin-react");
await build({
  root: fixtureRoot,
  configFile: false,
  publicDir: false,
  plugins: [react()],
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
await new Promise((resolve) => server.listen(5209, "127.0.0.1", resolve));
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
      "http://127.0.0.1:5209/",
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
  await call("Page.navigate", { url: "http://127.0.0.1:5209/" });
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
    if (await evaluate('!!document.querySelector(".hrwala-ai-launch")')) break;
    await sleep(100);
  }
  assert(await evaluate('!!document.querySelector(".hrwala-ai-launch")'));
  await evaluate('document.querySelector(".hrwala-ai-launch").click()');
  await sleep(100);
  assert.equal(await evaluate('document.querySelector(".hrwala-ai-chat textarea").maxLength'), 50);
  assert.equal(
    await evaluate('document.querySelector(".hrwala-ai-chat textarea").disabled'),
    false,
  );
  await evaluate(`window.dispatchEvent(new CustomEvent('hrwala-open-ai',{detail:'x'.repeat(70)}))`);
  await sleep(100);
  assert.equal(
    await evaluate('document.querySelector(".hrwala-ai-chat textarea").value.length'),
    50,
  );
  for (let count = 0; count < 4; count++) {
    await evaluate(`window.dispatchEvent(new CustomEvent('hrwala-open-ai',{detail:'Hello'}))`);
    await sleep(60);
    await evaluate('document.querySelector(".hrwala-ai-chat form button").click()');
    await sleep(100);
  }
  assert.equal(await evaluate('document.querySelector(".hrwala-ai-chat textarea").disabled'), true);
  assert.equal(await evaluate('localStorage.getItem("hrwala-ai-guest-messages-used")'), "4");
  assert.equal(
    await evaluate('document.querySelectorAll(".hrwala-ai-message.assistant").length'),
    4,
  );
  await call("Page.reload");
  await sleep(350);
  await evaluate('document.querySelector(".hrwala-ai-launch").click()');
  await sleep(100);
  assert.equal(await evaluate('document.querySelector(".hrwala-ai-chat textarea").disabled'), true);
  await evaluate("window.aiProfile={fullName:'Ayesha Demo Candidate'}; window.historyDelay=350; window.qaSignIn()");
  await sleep(80);
  assert(await evaluate('!!document.querySelector(".roomi-history-loading")'));
  assert.equal(await evaluate('!!document.querySelector(".roomi-welcome")'), false);
  assert.equal(await evaluate('document.querySelector(".hrwala-ai-chat textarea").disabled'), true);
  await sleep(400);
  assert.equal(await evaluate('!!document.querySelector(".roomi-history-loading")'), false);
  assert(await evaluate('!!document.querySelector(".roomi-welcome")'));
  assert.equal(await evaluate('document.querySelector(".roomi-welcome h3").textContent'), 'Hi, Ayesha.');

  assert(await evaluate('(() => { const area=document.querySelector(".hrwala-ai-messages"); return area.scrollHeight <= area.clientHeight + 1; })()'), "Welcome suggestions should fit without scrolling");
  assert.equal(await evaluate('!!document.querySelector(".roomi-ai-badge, .hrwala-ai-guest-note")'), false);

  assert.equal(await evaluate('document.querySelector(".roomi-header-identity small").textContent'), "Online");
  assert.equal(await evaluate('document.querySelector(".roomi-header-mark img").getAttribute("src")'), "/images/roomi-profile-blue-blazer.png");
  assert.equal(
    await evaluate('document.querySelector(".hrwala-ai-chat textarea").maxLength'),
    2000,
  );
  await evaluate(`window.aiJobs=Array.from({length:4},(_,i)=>({id:'job-'+i,title:'Designer '+i,company:'Example Studio',city:'Lahore',work_mode:'On-site',job_type:'Full-time',salary_range:'PKR 40,000 / month'}))`);
  await evaluate(
    `window.dispatchEvent(new CustomEvent('hrwala-open-ai',{detail:'Improve my CV'}))`,
  );
  await sleep(100);
  assert.equal(
    await evaluate('document.querySelector(".hrwala-ai-chat textarea").value'),
    "Improve my CV",
  );
  await evaluate('document.querySelector(".hrwala-ai-chat form button").click()');
  await sleep(200);
  assert.equal(await evaluate("window.lastAIRequest.name"), "ai-chat");
  assert.equal(await evaluate('document.querySelectorAll(".roomi-job-card").length'), 3);
  assert.equal(await evaluate('document.querySelector(".roomi-view-all").getAttribute("href")'), '/jobs');
  assert.equal(await evaluate('document.querySelector(".roomi-job-card").getAttribute("href")'), '/jobs?job=job-0');

  assert.equal(await evaluate('document.querySelector(".roomi-message-content strong").textContent'), 'Designer');
  assert.equal(await evaluate('document.querySelector(".roomi-message-content a").getAttribute("href")'), 'https://www.hrwala.net/jobs?job=qa');
  assert.equal(await evaluate('document.querySelector(".roomi-message-content").textContent.includes("**")'), false);

  assert.equal(
    await evaluate('document.querySelectorAll(".hrwala-ai-message.assistant").length'),
    1,
  );
  await call("Emulation.setDeviceMetricsOverride", {
    width: 360,
    height: 740,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await sleep(150);
  assert(
    await evaluate(
      'document.querySelector(".hrwala-ai-chat").getBoundingClientRect().right <= innerWidth',
    ),
  );
  assert(
    await evaluate('document.querySelector(".hrwala-ai-chat").getBoundingClientRect().top >= 0'),
  );
  await evaluate(
    `window.aiFail=true;window.dispatchEvent(new CustomEvent('hrwala-open-ai',{detail:'Another message'}))`,
  );
  await sleep(100);
  await evaluate('document.querySelector(".hrwala-ai-chat form button").click()');
  await sleep(150);
  assert.equal(
    await evaluate('document.querySelector(".hrwala-ai-error").textContent'),
    "Message limit reached.",
  );
  assert.equal(
    await evaluate('document.querySelector(".hrwala-ai-chat header strong").textContent'),
    "Roomi",
  );
  assert.equal(
    await evaluate('getComputedStyle(document.querySelector(".hrwala-ai-launch img")).opacity'),
    "0",
  );
  assert(
    await evaluate(
      'document.querySelector(".hrwala-ai-chat").getBoundingClientRect().width <= 340',
    ),
  );
  await evaluate('document.querySelector(".hrwala-ai-chat header button").click()');
  await sleep(50);
  assert(
    await evaluate('document.querySelector(".hrwala-ai-widget").classList.contains("is-closing")'),
  );
  assert.equal(
    await evaluate('document.querySelector(".hrwala-ai-chat").getAttribute("aria-hidden")'),
    "true",
  );
  await sleep(300);
  assert.equal(await evaluate('!!document.querySelector(".hrwala-ai-chat")'), false);
  await evaluate(
    `(() => { const host=document.createElement('div'); host.id='roomi-banner-chat'; host.style.cssText='position:relative;width:400px;height:440px'; document.body.append(host); })()`,
  );
  await sleep(150);
  assert.equal(await evaluate('!!document.querySelector(".hrwala-ai-launch")'), false);
  await evaluate(`window.dispatchEvent(new CustomEvent('hrwala-open-ai'))`);
  await sleep(300);
  assert(
    await evaluate(
      '!!document.querySelector("#roomi-banner-chat .roomi-embedded .hrwala-ai-chat")',
    ),
  );
  assert.equal(await evaluate('!!document.querySelector(".hrwala-ai-character-count")'), false);
  assert.equal(await evaluate('!!document.querySelector(".hrwala-ai-intro")'), false);
  await evaluate('document.querySelector(".hrwala-ai-chat header button").click()');
  await sleep(300);
  assert.equal(await evaluate('!!document.querySelector(".hrwala-ai-chat")'), false);
  await evaluate('document.getElementById("roomi-banner-chat").remove()');
  await sleep(100);
  assert(await evaluate('!!document.querySelector(".hrwala-ai-launch")'));
  await evaluate(`window.aiHistory=[{role:'assistant',content:'Here are matching jobs.',related_jobs:window.aiJobs.slice(0,3)}]; window.qaSignIn(); document.querySelector('.hrwala-ai-launch').click()`);
  await sleep(500);
  assert.equal(await evaluate('document.querySelectorAll(".roomi-job-card").length'),3);
  assert.equal(await evaluate('document.querySelector(".roomi-view-all").getAttribute("href")'),'/jobs');
  console.log(
    "PASS chatbot browser: 4-message guest cap, 50-character limit, refresh persistence, signed-in limits, send/reply, mobile fit, Roomi identity, compact panel, mascot transition, animated closing, embedded banner chat, hidden counter, profile portrait, stable history, three job cards, View all jobs and restored card history.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.close();
  if (fixtureRoot === path.resolve("tmp/ai-chat-fixture"))
    await rm(fixtureRoot, { recursive: true, force: true });
}
