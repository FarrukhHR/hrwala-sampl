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
const css =
  (await readFile("src/job-portal/candidate-dashboard.css", "utf8")) +
  (await readFile("src/job-portal/employer-dashboard.css", "utf8")) +
  (await readFile("src/job-portal/employer-jobs.css", "utf8"));
const font = (await readFile("src/job-portal/candidate-dashboard.css", "utf8"))
  .split("\n")
  .slice(0, 3)
  .join("\n");
const row = (title, date, viewed, applied, count) =>
  `<article class="ejobs-row"><div class="ejobs-title-cell"><button class="ejobs-title-btn"><h3>${title}</h3></button></div><div class="ejobs-cell ejobs-cell-deadline" data-label="Deadline">${date}</div>${[
    ["Applied", applied],
    ["New", count],
  ]
    .map(
      ([label, n]) =>
        `<div class="ejobs-cell ejobs-cell-count" data-label="${label}"><button class="ejobs-count-btn">${n}</button></div>`,
    )
    .join(
      "",
    )}<div class="ejobs-action-cell"><div class="ejobs-status-wrap"><button class="ejobs-status-pill is-open">Action <img class="ejobs-status-caret" src="/assets/portal-account/employer-status-caret.svg"></button></div></div></article>`;
const fixture = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;padding:32px;background:#eff5fd}main{padding:28px;background:white;border-radius:20px}${font}${css}</style><div class="employer-dashboard" data-dashboard-section="jobs" style="container-type:inline-size"><main class="dashboard-shell"><aside class="dashboard-sidebar">My Dashboard</aside><div class="dashboard-content-transition"><div class="dashboard-content-panel is-active"><section class="employer-jobs"><header class="ejobs-head"><h2>Jobs Posted</h2><div class="ejobs-head-actions"><button class="ejobs-search-btn">Search Candidates</button><button class="ejobs-post-btn">Post a job</button></div></header><div class="ejobs-table-wrap"><div class="ejobs-col-head">${["Job title", "Deadline", "Applied", "New", "Action"].map((label, i) => `<span class="${i > 1 ? "ejobs-col-count" : ""}">${label}</span>`).join("")}</div><div class="ejobs-list">${row("Graphic Designer", "31 Dec 2026", 1, 1, 0)}${row("Manager Business Development", "04 Jan 2027", 8, 12, 4)}</div></div></section></div></div></main></div>`;
const { createServer } = await import("node:http");
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/") {
      res.setHeader("Content-Type", "text/html");
      res.end(fixture);
      return;
    }
    const file = path.join(process.cwd(), "public", url.pathname);
    res.setHeader("Content-Type", file.endsWith(".svg") ? "image/svg+xml" : "font/ttf");
    res.end(await readFile(file));
  } catch {
    res.statusCode = 404;
    res.end();
  }
});
await new Promise((resolve) => server.listen(5198, "127.0.0.1", resolve));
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
      "http://127.0.0.1:5198/",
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
  await call("Page.navigate", { url: "http://127.0.0.1:5198/" });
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
  await sleep(500);
  await evaluate("document.fonts.ready");
  for (const width of [1440, 1024]) {
    await call("Emulation.setDeviceMetricsOverride", {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await sleep(100);
    const jobs = await evaluate(
      '({height:document.querySelector(".dashboard-shell").getBoundingClientRect().height,bottom:document.querySelector(".dashboard-shell").getBoundingClientRect().bottom,panel:document.querySelector(".dashboard-content-transition").getBoundingClientRect().bottom})',
    );
    const inset = await evaluate(
      'parseFloat(getComputedStyle(document.querySelector(".dashboard-shell")).paddingBottom)',
    );
    assert.ok(Math.abs(jobs.bottom - jobs.panel - inset) < 2, "Jobs panel bottom inset");
    const panelHeight = await evaluate(
      'document.querySelector(".dashboard-content-transition").getBoundingClientRect().height',
    );
    assert.equal(panelHeight, 540, "Jobs panel should use compact 540px baseline");
    assert.ok(jobs.height < 636, "Excess Jobs height remains");
  }
  console.log(
    "PASS dashboard height: Jobs panel uses 540px baseline at 1440/1024px, retains the responsive bottom inset and avoids excess shell height.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.closeAllConnections();
  server.close();
}
