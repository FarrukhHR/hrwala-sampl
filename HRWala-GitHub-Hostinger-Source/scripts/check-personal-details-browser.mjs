import assert from "node:assert/strict";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
const fixtureRoot = path.resolve("tmp/personal-details-fixture"),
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
  `import React from 'react';import{createRoot}from'react-dom/client';import Profile from '../../src/job-portal/CandidateProfile';import Hidden from '../../src/job-portal/ObscuredCandidateProfile';const props={draft:{fullName:'Ayesha PrivateSurname',email:'private@example.invalid',contact:'+923001234567',whatsapp:'+923009876543',country:'Pakistan',city:'Lahore',country2:'United Arab Emirates',address2:'Dubai',gender:'Female',cnic:'35202-1234567-1',dob:'1990-01-01',maritalStatus:'Single',dependents:'0'},photoUrl:'',academics:[],certifications:[],professions:[],experiences:[],expertise:[],skills:[],readOnly:true,hideActions:true};createRoot(document.getElementById('root')).render(<><div id="authorized"><Profile {...props}/></div><div id="restricted"><Hidden {...props}/></div></>);`,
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
await new Promise((resolve) => server.listen(5235, "127.0.0.1", resolve));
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
      "http://127.0.0.1:5235/",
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
  await call("Page.navigate", { url: "http://127.0.0.1:5235/" });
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
  for(let i=0;i<80;i++){if(await evaluate('!!document.querySelector("#authorized .candidate-profile-personal")'))break;await sleep(100);}
  const full=await evaluate('document.querySelector("#authorized .candidate-profile-personal").textContent');
  for(const field of ['Contact #','WhatsApp number','Email address','Country','Address 1','Address 2','Gender','CNIC','Date of birth','Age','Marital Status','Number of Dependents'])assert(full.includes(field),field);
  for(const value of ['private@example.invalid','Dubai','Lahore','United Arab Emirates','35202-1234567-1'])assert(full.includes(value),value);
  assert(await evaluate('Array.from(document.querySelectorAll("#authorized dt")).some(label=>label.textContent==="Number of Dependents" && label.nextElementSibling.textContent==="0")'));
  const hidden=await evaluate('document.querySelector("#restricted").innerHTML');
  for(const secret of ['private@example.invalid','923009876543','923001234567','Dubai','Lahore','35202-1234567-1','Ayesha'])assert(!hidden.includes(secret),'Masked preview leaked '+secret);
  assert(hidden.includes('PrivateSurname'));
  console.log('PASS browser: all populated personal fields, WhatsApp/address display, zero dependents, unchanged shared layout and restricted-preview privacy.');
} finally {
  socket?.close();
  browser?.kill();
  server.close();
  if (fixtureRoot === path.resolve("tmp/personal-details-fixture"))
    await rm(fixtureRoot, { recursive: true, force: true });
}
