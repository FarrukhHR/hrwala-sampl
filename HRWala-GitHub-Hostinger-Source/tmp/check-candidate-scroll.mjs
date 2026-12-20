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
  (await readFile("src/job-portal/employer-candidates.css", "utf8"));
const row = (i) =>
  `<article class="ecand-row"><div class="ecand-select-person"><input class="ecand-row-checkbox" type="checkbox"><div class="ecand-person-details"><button class="ecand-avatar-button"><span class="ecand-initials">HC</span></button><div class="ecand-person-text"><div class="ecand-name-row"><button class="ecand-name-button"><strong>Hammad</strong></button><button class="ecand-download-icon ecand-person-download" aria-label="Download Hammad profile">?</button></div><small>Lahore</small><span class="ecand-person-meta"><small class="ecand-submission-kind">Profile</small><small class="ecand-new-badge">Seen</small></span></div></div></div><div>Graphic Designer</div><div class="ecand-status-cell">Shortlisted</div></article>`;
const fixture = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;padding:0}${css}</style><div class="employer-dashboard" data-dashboard-section="candidates" style="container-type:inline-size"><header style="height:8.194444vw"></header><main class="dashboard-shell"><aside class="dashboard-sidebar">My Dashboard</aside><div class="dashboard-content-transition"><div class="dashboard-content-panel is-active"><section class="employer-candidates"><div class="employer-candidates-layout"><div class="ecand-main"><header class="ecand-head"><div class="ecand-head-text"><h2>All Candidates</h2></div></header><div class="ecand-col-head"><span>Candidate</span><span>Applied for</span><span>Status</span></div><div class="ecand-list">${Array.from({ length: 40 }, (_, i) => row(i)).join("")}</div></div><aside class="ecand-filters"><h3>ATS Filters</h3><div class="ecand-filter-grid">${Array.from({ length: 10 }, () => '<label class="ecand-filter-field"><span>Filter</span><input placeholder="Any"></label>').join("")}</div></aside></div></section></div></div></main></div>`;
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
  await sleep(700);
  await evaluate("document.fonts.ready");
  for (const width of [1440, 1280]) {
    await call("Emulation.setDeviceMetricsOverride", {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await sleep(100);
    const before = await evaluate(
      '({head:document.querySelector(".ecand-head").getBoundingClientRect().top,bar:document.querySelector(".ecand-col-head").getBoundingClientRect().top,filter:document.querySelector(".ecand-filters").getBoundingClientRect().top,row:document.querySelector(".ecand-row").getBoundingClientRect().top})',
    );
    await evaluate('document.querySelector(".ecand-list").scrollTop=400');
    await sleep(100);
    const after = await evaluate(
      '({head:document.querySelector(".ecand-head").getBoundingClientRect().top,bar:document.querySelector(".ecand-col-head").getBoundingClientRect().top,filter:document.querySelector(".ecand-filters").getBoundingClientRect().top,row:document.querySelector(".ecand-row").getBoundingClientRect().top})',
    );
    assert.equal(before.head, after.head);
    assert.equal(before.bar, after.bar);
    assert.equal(before.filter, after.filter);
    assert.ok(after.row < before.row - 300);
    await evaluate('document.querySelector(".ecand-list").scrollTop=0');
    await sleep(50);
    assert.equal(
      await evaluate('document.querySelector(".ecand-initials").getBoundingClientRect().width'),
      80,
    );
    assert.equal(
      await evaluate('getComputedStyle(document.querySelector(".ecand-row-checkbox")).opacity'),
      "0",
    );
    assert.ok(
      await evaluate(
        'Math.abs(document.querySelector(".dashboard-sidebar").getBoundingClientRect().top-document.querySelector(".dashboard-shell").getBoundingClientRect().top-parseFloat(getComputedStyle(document.querySelector(".dashboard-shell")).paddingTop))<2',
      ),
      "Sidebar moved down",
    );
    assert.equal(
      await evaluate(
        'getComputedStyle(document.querySelector(".ecand-submission-kind")).backgroundColor',
      ),
      "rgba(0, 0, 0, 0)",
    );
    assert.ok(
      await evaluate(
        'document.querySelector(".ecand-person-download").getBoundingClientRect().left>=document.querySelector(".ecand-name-button").getBoundingClientRect().right',
      ),
      "Download should follow name",
    );
    const pos = await evaluate(
      '({x:document.querySelector(".ecand-row").getBoundingClientRect().left+40,y:document.querySelector(".ecand-row").getBoundingClientRect().top+35})',
    );
    await call("Input.dispatchMouseEvent", { type: "mouseMoved", ...pos });
    await sleep(200);
    assert.equal(
      await evaluate('getComputedStyle(document.querySelector(".ecand-row-checkbox")).opacity'),
      "1",
    );
    assert.ok(
      await evaluate(
        'document.querySelector(".ecand-row-checkbox").getBoundingClientRect().right+10<=document.querySelector(".ecand-initials").getBoundingClientRect().left',
      ),
    );
    await call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 });
    await sleep(200);
  }
  console.log(
    "PASS candidates: only rows scroll at 1440/1280px; heading, blue bar and ATS fixed; top-aligned sidebar, 80px portrait, name/download alignment, plain Profile label and non-overlapping hover checkbox.",
  );
} finally {
  socket?.close();
  browser?.kill();
  server.closeAllConnections();
  server.close();
}
