import assert from "node:assert/strict";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
const fixtureRoot = path.resolve("tmp/roomi-banner-fixture"),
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
export const supabase={auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:(callback)=>{notify=callback;return {data:{subscription:{unsubscribe(){}}}}}},from:()=>({maybeSingle:async()=>({data:{payload:window.aiProfile||{}},error:null}),select(){return this},eq(){return this},order(){return this},limit:async()=>{await new Promise(resolve=>setTimeout(resolve,window.historyDelay||0));return {data:[],error:null}}}),functions:{invoke:async(name,options)=>{window.lastAIRequest={name,body:options.body};return window.aiFail ? {data:null,error:{context:new Response(JSON.stringify({error:'Message limit reached.'}),{status:429})}} : {data:{reply:'A clear CV summary for your design career.',related_jobs:[],...(!window.signedIn?{quota:{used:++guestCount,remaining:4-guestCount}}:{})},error:null}}}};
`,
);
await writeFile(
  path.join(fixtureRoot, "index.html"),
  '<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module" src="/main.jsx"></script>',
);
await writeFile(
  path.join(fixtureRoot, "main.jsx"),
  `import React from 'react';import{createRoot}from'react-dom/client';import AIChatbot from './AIChatbot';import '../../src/job-portal/job-portal.css';createRoot(document.getElementById('root')).render(<><div className="jp-page jp-home-page"><main><section className="jp-hero" style={{height:528,minHeight:528}}><div className="jp-hero-copy"><h1>Find a Job</h1><h1>That Opens New Doors</h1><p>Your next career opportunity</p><div className="jp-search"><input placeholder="Search jobs"/><div>City</div><button>Search</button></div></div><div className="jp-hero-portrait jp-roomi-banner"><div className="jp-roomi-art"><img className="jp-roomi-idle" src="/images/hrwala-ai-assistant.png"/><img className="jp-roomi-listening" src="/images/roomi-listening.png"/></div><button className="jp-roomi-talk" onClick={()=>window.dispatchEvent(new CustomEvent('hrwala-open-ai'))}>Talk to Roomi</button></div><div id="roomi-banner-chat"/></section></main></div><AIChatbot/></>);`,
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
  await call("Emulation.setDeviceMetricsOverride", {width:1440,height:900,deviceScaleFactor:1,mobile:false});
  for(let i=0;i<80;i++){ if(await evaluate('!!document.querySelector(".roomi-embedded")'))break; await sleep(100); }
  assert.equal(await evaluate('!!document.querySelector(".hrwala-ai-launch")'),false);
  const before=await evaluate('document.querySelector(".jp-roomi-banner").getBoundingClientRect().width');
  const searchBefore=await evaluate('document.querySelector(".jp-search").getBoundingClientRect().width');
  await evaluate('document.querySelector(".jp-roomi-talk").click()');
  await sleep(550);
  const bounds=await evaluate(`(() => { const chat=document.querySelector('.hrwala-ai-chat').getBoundingClientRect(); const copy=document.querySelector('.jp-search').getBoundingClientRect(); const banner=document.querySelector('.jp-roomi-banner').getBoundingClientRect(); return {chatLeft:chat.left,chatRight:chat.right,copyRight:copy.right,bannerRight:banner.right,bannerWidth:banner.width,pose:getComputedStyle(document.querySelector('.jp-roomi-listening')).opacity,idle:getComputedStyle(document.querySelector('.jp-roomi-idle')).opacity};})()`);
  assert.equal(bounds.bannerWidth,before);
  assert.equal(await evaluate('document.querySelector(".jp-search").getBoundingClientRect().width'),searchBefore);
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".jp-hero-copy")).transform'),'none');
  assert.equal(bounds.pose,'1');assert.equal(bounds.idle,'0');
  assert(bounds.chatLeft>=bounds.copyRight-1,JSON.stringify(bounds));
  assert(bounds.chatRight<bounds.bannerRight,JSON.stringify(bounds));
  const screen=await call('Page.captureScreenshot',{format:'png'});
  await writeFile(path.resolve('tmp/roomi-banner-desktop.png'),Buffer.from(screen.result.data,'base64'));
  await evaluate('document.querySelector(".hrwala-ai-chat header button").click()');await sleep(550);
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".jp-roomi-idle")).opacity'),'1');
  assert.equal(await evaluate('!!document.querySelector(".hrwala-ai-chat")'),false);
  await call("Emulation.setDeviceMetricsOverride", {width:390,height:844,deviceScaleFactor:1,mobile:true});
  await evaluate(`document.querySelector('.jp-hero').style.height='auto'; document.querySelector('.jp-hero').style.minHeight='0'; document.querySelector('.jp-roomi-talk').click()`);
  await sleep(550);
  const mobile=await evaluate(`(() => { const chat=document.querySelector('.hrwala-ai-chat').getBoundingClientRect(); const art=document.querySelector('.jp-roomi-art').getBoundingClientRect(); const hero=document.querySelector('.jp-hero').getBoundingClientRect();return {left:chat.left,right:chat.right,top:chat.top,artBottom:art.bottom,bottom:chat.bottom,heroBottom:hero.bottom};})()`);
  assert(mobile.left>=0 && mobile.right<=390,JSON.stringify(mobile));
  assert(mobile.top>=mobile.artBottom && mobile.bottom<=mobile.heroBottom,JSON.stringify(mobile));
  console.log('PASS Roomi banner: center chat, no search overlap, original content size, unchanged character size, crossed-arms crossfade, close restoration and mobile stacking.');
} finally {
  socket?.close();
  browser?.kill();
  server.close();
  if (fixtureRoot === path.resolve("tmp/roomi-banner-fixture"))
    await rm(fixtureRoot, { recursive: true, force: true });
}
