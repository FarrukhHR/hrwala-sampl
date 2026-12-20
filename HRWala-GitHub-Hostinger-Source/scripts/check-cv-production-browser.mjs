import { build } from "vite";
import { createServer } from "node:http";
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
const fixture = `<!doctype html><html><head><meta charset="utf-8"></head><body><script type="module">
import {readCvText} from '/src/job-portal/cv-text.ts';
try{const bytes=Uint8Array.from(atob('${pdfBase64}'),char=>char.charCodeAt(0));const progress=[];const text=await readCvText(new File([bytes],'sample.pdf'),message=>progress.push(message));window.pdfResult={text,progress};}catch(error){window.fixtureError=String(error.stack||error);}
</script></body></html>`;
const entry = path.join(dir, "cv-production-entry.html"),
  outDir = path.join(dir, "cv-production-build");
await writeFile(entry, fixture);
await build({
  configFile: false,
  root: process.cwd(),
  publicDir: false,
  logLevel: "warn",
  build: { outDir, emptyOutDir: true, rollupOptions: { input: entry } },
});
const httpServer = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, "http://localhost").pathname;
    const file = path.resolve(
      outDir,
      "." + (pathname === "/" ? "/tmp/pdfs/cv-production-entry.html" : pathname),
    );
    if (!file.startsWith(outDir + path.sep)) {
      res.writeHead(404);
      res.end();
      return;
    }
    const data = await readFile(file);
    res.setHeader("Content-Type", /\.(?:js|mjs)$/.test(file) ? "text/javascript" : "text/html");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; worker-src 'self' blob:; connect-src 'self'",
    );
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((resolve) => httpServer.listen(0, "127.0.0.1", resolve));
const baseUrl = "http://127.0.0.1:" + httpServer.address().port;
const server = {
  kill() {
    httpServer.closeAllConnections();
    httpServer.close();
  },
};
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
      baseUrl + "/",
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
    if (await evaluate("!!window.pdfResult")) break;
    await sleep(250);
  }
  const result = await evaluate("window.pdfResult");
  assert.ok(result, "Production PDF scan timed out");
  assert.ok(result.text.includes("Software Engineer"));
  assert.ok(result.progress.some((message) => /Loading PDF reader.*KB/.test(message)));
  assert.ok(result.progress.some((message) => message.includes("Reading PDF page 1")));
  console.log(
    "PASS production browser PDF scan: compatible engine, downloaded Blob worker, page text extraction and strict production-style CSP.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.kill();
}
