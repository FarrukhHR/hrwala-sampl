import {jsPDF} from 'jspdf';
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {spawn} from 'node:child_process';
import path from 'node:path';
const dir=path.resolve('tmp/pdfs');await mkdir(dir,{recursive:true});
const chrome=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
assert.ok(chrome,'Chrome or Edge is required for this export integration check.');
const pdf=new jsPDF();pdf.text('Example Candidate - Software Engineer with five years of experience.',15,20);const pdfBase64=Buffer.from(pdf.output('arraybuffer')).toString('base64');
const fixture=`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="fixture"></div><script type="module">
import RefreshRuntime from '/@react-refresh'; RefreshRuntime.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true;
try{
const React=await import('react');const {createRoot}=await import('react-dom/client');const {default:Jobs}=await import('/src/job-portal/EmployerJobs.tsx');
await import('/src/job-portal/functional-controls.css');
document.body.style.cssText='margin:0;padding:24px;font-family:Arial;background:#f0f5ff';
document.querySelector('#fixture').style.cssText='background:white;padding:28px;border-radius:20px';
const job={id:'example',jobTitle:'Graphic Designer',companyName:'Management Consultant',industry:'Real Estate',country:'Pakistan',location:'Lahore',jobType:'Part-time',timeline:'2026-12-31',status:'Closed'};
createRoot(document.getElementById('fixture')).render(React.createElement(Jobs,{jobs:[job],applications:[{jobId:'example',status:'Viewed'}],onPostJob(){},onEditJob(){},onViewJob(){},onSelectJob(){},onChangeStatus(){},onSearchCandidates(){}}));
window.guidedLoaded=true;
}catch(error){window.fixtureError=String(error.stack||error);}
</script></body></html>`;
await writeFile(path.join(dir,'auth-network-fixture.html'),fixture);
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5194','--strictPort'],{windowsHide:true,stdio:'ignore'});
let browser;let socket;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
try{
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:5194/tmp/pdfs/auth-network-fixture.html')).ok)break}catch{}await sleep(250)}
 const profileDir=path.join(dir,'chrome-profile-'+Date.now());
 browser=spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profileDir,'http://127.0.0.1:5194/tmp/pdfs/auth-network-fixture.html'],{windowsHide:true,stdio:'ignore'});
 let port;
 for(let i=0;i<100;i++){try{port=(await readFile(path.join(profileDir,'DevToolsActivePort'),'utf8')).split('\n')[0];break}catch{}await sleep(200)}
 assert.ok(port,'Headless browser did not start');
 const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 const tab=tabs.find(tab=>tab.type==='page');socket=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject});
 let id=0;const pending=new Map();socket.onmessage=event=>{const data=JSON.parse(event.data);if(data.id){pending.get(data.id)?.(data);pending.delete(data.id)}};
 const call=(method,params={})=>new Promise(resolve=>{const next=++id;pending.set(next,resolve);socket.send(JSON.stringify({id:next,method,params}))});
 const evaluate=async expression=>{const result=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.result?.exceptionDetails)throw Error(JSON.stringify(result.result.exceptionDetails));return result.result?.result?.value;};
 for(let i=0;i<480;i++){const error=await evaluate('window.fixtureError');assert.ok(!error,error);if(await evaluate('!!window.guidedLoaded'))break;await sleep(250);}
 assert.equal(await evaluate('!!window.guidedLoaded'),true,'Fixture did not load');
 await sleep(800);
 for(const width of [1440,1024,768,390]){
  await call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});await sleep(150);
  assert.equal(await evaluate('document.documentElement.scrollWidth>innerWidth'),false,'Overflow at '+width);
  assert.equal(await evaluate('document.querySelector(".ejobs-action-cell").getBoundingClientRect().right<=innerWidth'),true,'Actions clipped at '+width);
  if(width===1440){const shot=await call('Page.captureScreenshot',{format:'png'});await writeFile(path.join(dir,'employer-jobs-desktop.png'),Buffer.from(shot.result.data,'base64'));}
 }
 await evaluate('document.querySelector(".ejobs-status-pill").click()');await sleep(100);
 assert.equal(await evaluate('!!document.querySelector(".ejobs-status-menu")'),true);
 console.log('PASS Jobs Posted: no overflow at 1440, 1024, 768 and 390px; status dropdown opens.');
}finally{socket?.close();browser?.kill();server.kill()}
