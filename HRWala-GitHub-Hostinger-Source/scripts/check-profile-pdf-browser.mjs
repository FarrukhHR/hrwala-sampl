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
const fixture = `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="fixture" style="width:850px"></div><script type="module">
import React from 'react';import {createRoot} from 'react-dom/client';import {flushSync} from 'react-dom';
import CandidateProfile from '/src/job-portal/CandidateProfile.tsx';import {profilePdf} from '/src/job-portal/profile-downloads.tsx';import {profilePdfRegions} from '/src/job-portal/profile-pdf-pagination.ts';
const sentence='Led regional teams, improved operational standards and delivered training across multiple locations. ';
const cvSections=[{id:'summary',title:'Executive Profile',fields:[{id:'summary-text',label:'Details',value:'HR director with 20 years of experience in hospitality. Led training and operational improvements across multiple sites.',multiline:true}]},...Array.from({length:10},(_,i)=>({id:'area-'+i,title:['HR Technology, GEN-AI & Leadership','People Strategy and Structure','Capacity Building','People Performance and Success','Total Rewards','People Services'][i%6]+(i>5?' continued':''),fields:[{id:'body-'+i,label:'Details',value:i===5?'<p>'+sentence.repeat(100)+'</p>':'<ul>'+Array.from({length:6},()=>'<li>'+sentence.repeat(2)+'</li>').join('')+'</ul>',multiline:true}]}))];
const props={draft:{fullName:'PDF Layout Test',gender:'Male',cnic:'Test identity',maritalStatus:'Married',dependents:'0',cvSections:JSON.stringify(cvSections)},photoUrl:'',academics:[['M. Phil','Human Resources','Example University, Main Campus','2013'],['MBA','Business','Example Institute','2007']],certifications:[['Professional Certificate','Human Resources','Example Institute','2020']],professions:[],experiences:Array.from({length:5},(_,i)=>['HR Director '+(i+1),'Example Hospitality Company','Lahore','Jan 2020','Dec 2022','2 years']),expertise:Array.from({length:5},()=>['<p>'+sentence.repeat(5)+'</p>','']),skills:[['Training, HR Automation','','Expert','5 years','Example Company']],exportMode:true};
try{
const root=createRoot(document.getElementById('fixture'));flushSync(()=>root.render(React.createElement(CandidateProfile,props)));await document.fonts.ready;
const original=HTMLCanvasElement.prototype.toDataURL;const images=[];
HTMLCanvasElement.prototype.toDataURL=function(...args){const result=original.apply(this,args);if(args[0]==='image/jpeg')images.push({width:this.width,height:this.height});return result;};
const blob=await profilePdf(props);HTMLCanvasElement.prototype.toDataURL=original;
const base64=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(blob)});
window.pdfResult={base64,images};
}catch(error){window.pdfError=error.stack||String(error)}
</script></body></html>`;
await writeFile(path.join(dir, "profile-fixture.html"), fixture);
const server = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "5189", "--strictPort"],
  { windowsHide: true, stdio: "ignore" },
);
let browser;
let socket;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
try {
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch("http://127.0.0.1:5189/tmp/pdfs/profile-fixture.html")).ok) break;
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
      "http://127.0.0.1:5189/tmp/pdfs/profile-fixture.html",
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
  let result;
  for (let i = 0; i < 240; i++) {
    const response = await call("Runtime.evaluate", {
      expression: "window.pdfError ? {error:window.pdfError} : window.pdfResult",
      returnByValue: true,
    });
    result = response.result?.result?.value;
    if (result) break;
    await sleep(500);
  }
  assert.ok(result, "PDF export timed out");
  assert.ok(!result.error, result.error);
  await writeFile(path.join(dir, "profile-layout.pdf"), Buffer.from(result.base64, "base64"));
  assert.ok(result.images.length >= 4, "Fixture should exercise several pages");
  for (const image of result.images)
    assert.ok((image.height / image.width) * 186 <= 277.1, "Page content must fit A4 margins");
  await writeFile(path.join(dir, "profile-pages.json"), JSON.stringify(result.images));
  console.log(
    "Actual browser PDF export passed: " +
      result.images.length +
      " A4 pages with consistent margins. Saved tmp/pdfs/profile-layout.pdf",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.kill();
}
