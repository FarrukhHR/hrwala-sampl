import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { createServer } from "node:http";
import { build } from "vite";
import react from "@vitejs/plugin-react";
const { chromium } =
  await import("file:///C:/Users/MST/AppData/Local/Temp/hrwala-browser-check/node_modules/playwright/index.mjs");
const root = path.resolve("tmp/dropdown-full-list");
await mkdir(root, { recursive: true });
await writeFile(
  path.join(root, "index.html"),
  '<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module" src="/main.tsx"></script>',
);
await writeFile(
  path.join(root, "main.tsx"),
  `import React,{useState} from 'react';import{createRoot}from'react-dom/client';import CountrySelect from '../../src/job-portal/CountrySelect';import CitySelect from '../../src/job-portal/CitySelect';import SearchableSelect from '../../src/job-portal/SearchableSelect';function App(){const[country,C]=useState('Pakistan'),[city,S]=useState('Lahore'),[gender,G]=useState('Male'),[phone,P]=useState('+92');return <main style={{maxWidth:480,padding:16,display:'grid',gap:28}}><CountrySelect value={country} onChange={C}/><CitySelect value={city} onChange={S}/><SearchableSelect label="Gender" value={gender} onChange={G} options={['Female','Male','Prefer not to say']} allowCustom={false}/><SearchableSelect label="Phone code" value={phone} onChange={P} options={[{label:'Pakistan +92',value:'+92'},{label:'United Kingdom +44',value:'+44'}]} selectionLabel={v=>v} allowCustom={false} portalMenu/><output data-testid="values">{country}|{city}|{gender}|{phone}</output></main>}createRoot(document.getElementById('root')).render(<App/>);`,
);
await build({
  root,
  configFile: false,
  publicDir: false,
  plugins: [react()],
  logLevel: "error",
  build: { outDir: "dist" },
});
const out = path.join(root, "dist");
const server = createServer(async (req, res) => {
  try {
    const name = new URL(req.url, "http://localhost").pathname;
    const file = path.join(out, name === "/" ? "index.html" : name);
    res.setHeader(
      "Content-Type",
      file.endsWith(".js")
        ? "text/javascript"
        : file.endsWith(".css")
          ? "text/css"
          : file.endsWith(".svg")
            ? "image/svg+xml"
            : "text/html",
    );
    let data;
    try {
      data = await readFile(file);
    } catch {
      data = await readFile(path.join(process.cwd(), "public", name));
    }
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const width of [1100, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto("http://127.0.0.1:" + server.address().port);
    const countries = page.locator(".searchable-select-menu .searchable-select-list button");
    const country = page.getByRole("textbox", { name: "Country", exact: true });
    await country.click();
    const count = await countries.count();
    assert.ok(count > 200);
    assert.equal(await countries.first().innerText(), "Pakistan");
    assert.equal(await country.inputValue(), "Pakistan");
    assert.ok((await countries.locator("img.location-country-flag").count()) > 200);
    const selectedFlag = page.locator(".searchable-select-leading img").first();
    await selectedFlag.evaluate((img) => img.decode());
    assert.ok(await selectedFlag.evaluate((img) => img.naturalWidth > 0));
    await country.fill("U");
    assert.ok((await countries.allTextContents()).every((t) => t.trim().startsWith("U")));
    await country.press("Escape");
    await country.click();
    assert.equal(await countries.count(), count);
    await page.getByRole("button", { name: "United Kingdom", exact: true }).click();
    await page.getByRole("button", { name: "Open Country", exact: true }).click();
    assert.equal(await countries.count(), count);
    await country.press("Escape");
    await country.press("ArrowDown");
    assert.equal(await countries.count(), count);
    await country.press("Escape");
    const city = page.getByRole("combobox", { name: "City or Remote" });
    await city.click();
    assert.equal(
      await page.locator('.jp-city-icon .location-landmark[title*="Minar-e-Pakistan"]').count(),
      1,
    );
    assert.ok((await page.getByRole("option").count()) > 100);
    await city.fill("L");
    assert.ok(
      (await page.locator("[data-option-index]").allTextContents()).every((t) =>
        t.trim().startsWith("L"),
      ),
    );
    await page
      .locator("[data-option-index]")
      .filter({ hasText: /^Lahore/ })
      .click();
    await city.click();
    assert.ok((await page.getByRole("option").count()) > 100);
    await city.press("Escape");
    await page.getByRole("button", { name: "Open city options" }).click();
    assert.ok((await page.getByRole("option").count()) > 100);
    await city.press("Escape");
    await page.getByRole("textbox", { name: "Gender", exact: true }).click();
    assert.equal(await countries.count(), 3);
    await page.getByRole("button", { name: "Female", exact: true }).click();
    await page.getByRole("button", { name: "Open Gender" }).click();
    assert.equal(await countries.count(), 3);
    await page.getByRole("textbox", { name: "Gender", exact: true }).press("Escape");
    await page.getByRole("button", { name: "Open Phone code" }).click();
    assert.equal(await countries.count(), 2);
    await page.getByRole("textbox", { name: "Phone code", exact: true }).fill("44");
    assert.equal(await countries.count(), 1);
    await page.getByRole("textbox", { name: "Phone code", exact: true }).press("Escape");
    await page.getByRole("button", { name: "Open Phone code" }).click();
    assert.equal(await countries.count(), 2);
    await page.getByRole("textbox", { name: "Phone code", exact: true }).press("Escape");
    assert.equal(await page.getByTestId("values").innerText(), "United Kingdom|Lahore|Female|+92");
    await page.screenshot({ path: `tmp/location-fields-${width}.png` });
    console.log(
      "PASS " +
        width +
        "px: full lists on focus/click/arrow/keyboard reopen; typed prefix search; Pakistan first; selections preserved; numeric phone-code portal list.",
    );
    await page.close();
  }
} finally {
  await browser.close();
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
}
