import path from "node:path";
import { build, loadConfigFromFile } from "vite";
import assert from "node:assert/strict";
const loaded = await loadConfigFromFile({ command: "build", mode: "production" });
const config = loaded.config;
config.plugins = (config.plugins || [])
  .flat(Infinity)
  .filter((plugin) => plugin && plugin.name !== "hrwala-seo-prerender");
const result = await build({
  ...config,
  configFile: false,
  logLevel: "warn",
  build: { ...config.build, outDir: path.resolve("tmp/pdfs/network-build"), emptyOutDir: true },
});
const chunks = (Array.isArray(result) ? result : [result])
  .flatMap((result) => result.output || [])
  .filter((chunk) => chunk.type === "chunk");
const auth = chunks.find((chunk) => chunk.name === "PortalLoginPage");
assert.ok(auth, "Login chunk is built");
assert.ok(
  !Object.keys(auth.modules).some(
    (name) =>
      /cv-profile-parser|cv-executive-profile|cv-extra-sections|pdfjs-dist/.test(name) &&
      !/[?&]url(?:&|$)/.test(name),
  ),
  "Heavy CV modules must stay out of the initial login chunk",
);
console.log(
  "PASS isolated production build: login chunk " +
    Buffer.byteLength(auth.code) +
    " bytes; PDF engine and CV parsers loaded separately. No tracked dist or sitemap output changed.",
);
