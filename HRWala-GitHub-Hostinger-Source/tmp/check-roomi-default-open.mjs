import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const {chromium}=await import('file:///C:/Users/MST/AppData/Local/Temp/hrwala-browser-check/node_modules/playwright/index.mjs');
const root=path.resolve('dist');
const server=createServer(async(req,res)=>{try{let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(name==='/')name='/index.html';let file=path.join(root,name);let data;try{data=await readFile(file)}catch{file=path.join(root,name+'.html');data=await readFile(file)}res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':file.endsWith('.png')?'image/png':'application/octet-stream');res.end(data)}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(15000);const url='http://127.0.0.1:'+server.address().port;
try{
await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('#roomi-banner-chat .hrwala-ai-chat').waitFor();
assert.equal(await page.evaluate(()=>window.scrollY),0);assert.equal(await page.locator('.hrwala-ai-launch').count(),0);
await page.locator('.hrwala-ai-chat header button').click();await page.locator('.hrwala-ai-chat').waitFor({state:'detached'});await page.waitForTimeout(400);assert.equal(await page.locator('.hrwala-ai-chat').count(),0);
await page.locator('.jp-roomi-talk').click();await page.locator('#roomi-banner-chat .hrwala-ai-chat').waitFor();
await page.locator('.hrwala-ai-chat textarea').fill('Test draft');await page.evaluate(()=>window.scrollTo(0,1200));await page.locator('.hrwala-ai-launch').waitFor();await page.waitForTimeout(600);assert.equal(await page.locator('.hrwala-ai-chat textarea').inputValue(),'Test draft');
await page.goto(url+'/login',{waitUntil:'domcontentloaded'});await page.locator('.hrwala-ai-launch').waitFor();assert.equal(await page.locator('.hrwala-ai-chat').count(),0);
await page.setViewportSize({width:390,height:844});await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('#roomi-banner-chat .hrwala-ai-chat').waitFor();assert.equal(await page.evaluate(()=>window.scrollY),0);
console.log('PASS: desktop/mobile landing auto-open without page jump; close stays closed; Talk to Roomi reopens; scrolling preserves draft; other pages remain closed.');
}finally{await browser.close();await new Promise(r=>server.close(r))}
