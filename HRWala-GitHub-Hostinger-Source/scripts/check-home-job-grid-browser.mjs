import assert from "node:assert/strict";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
const fixtureRoot=path.resolve("tmp/job-grid-fixture"),dir=path.resolve("tmp/pdfs");
await mkdir(fixtureRoot,{recursive:true});await mkdir(dir,{recursive:true});
const chrome=["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
await writeFile(path.join(fixtureRoot,"index.html"),'<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module" src="/main.jsx"></script>');
await writeFile(path.join(fixtureRoot,"main.jsx"),`
import React from 'react';import{createRoot}from'react-dom/client';import Card from '../../src/job-portal/PublicJobCard';import Flip from '../../src/job-portal/FlipPanel';import Collections from '../../src/job-portal/HomeCandidatePanels';import '../../src/job-portal/job-portal.css';
const jobs=Array.from({length:6},(_,index)=>({id:String(index),title:['Female Sales Intern','Female Marketing Intern','Executive Assistant to CEO (Female)'][index%3],company:'A Long Company Name International',city:'Pakistan ? Islamabad',featured:false,sector:'Marketing',role:'Marketing',type:index%2?'Contract':'Internship',experience:'1?2 years',record:{jobTitle:'Female Sales Intern',salaryRange:'PKR 15,000 ? 20,000 / month',salaryPeriod:'Monthly',salaryCurrency:'PKR',gender:'Female',jobType:'Internship',location:'Islamabad'}}));
createRoot(document.getElementById('root')).render(<div className="jp-page jp-home-page" style={{maxWidth:'100%'}}><div className="jp-job-panels">{['jp-top-jobs','jp-featured-jobs'].map((id)=><section className="jp-job-panel" id={id} key={id}><h2>Jobs</h2><div className="jp-job-grid">{jobs.map(job=><Flip key={job.id} contentKey={job.id}><Card job={{...job,featured:id==='jp-featured-jobs'}} onOpen={()=>{}}/></Flip>)}</div></section>)}</div><Collections jobs={jobs} onOpenJob={()=>{}} rotation={{top:0,featured:0}} onRotationPause={()=>{}}/></div>);
`);
const{build}=await import('vite');const{default:react}=await import('@vitejs/plugin-react');
await build({root:fixtureRoot,configFile:false,publicDir:false,plugins:[react()],build:{outDir:'dist'}});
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
await new Promise((resolve) => server.listen(5210, "127.0.0.1", resolve));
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
      "http://127.0.0.1:5210/",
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
  await call("Page.navigate", { url: "http://127.0.0.1:5210/" });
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
  for(let i=0;i<80;i++){if(await evaluate('document.querySelectorAll(".jp-job-grid,.jp-home-job-collection-grid").length===4'))break;await sleep(100);}
  await call("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await sleep(100);
  const layout=await evaluate(`Array.from(document.querySelectorAll('.jp-job-grid,.jp-home-job-collection-grid')).map(grid=>({columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,rects:Array.from(grid.children).slice(0,3).map(card=>{const r=card.getBoundingClientRect();return {width:r.width,top:r.top,height:r.height}})}))`);
  assert.equal(layout.length,4);
  for(const grid of layout){assert.equal(grid.columns,3);assert(grid.rects.length>=3);assert(grid.rects.every(r=>Math.abs(r.top-grid.rects[0].top)<1));assert(grid.rects.every(r=>Math.abs(r.width-grid.rects[0].width)<1));assert(grid.rects.every(r=>Math.abs(r.height-136)<1));}
  await call("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(100);
  assert(await evaluate(`Array.from(document.querySelectorAll('.jp-job-grid,.jp-home-job-collection-grid')).every(grid=>getComputedStyle(grid).gridTemplateColumns.split(' ').length===1)`));
  console.log('PASS browser: Top Jobs, Featured Jobs, Women and Internship cards have 3 equal desktop columns, equal compact heights and 1 mobile column.');
} finally {
  socket?.close();
  browser?.kill();
  server.close();
  if (fixtureRoot === path.resolve("tmp/job-grid-fixture"))
    await rm(fixtureRoot, { recursive: true, force: true });
}
