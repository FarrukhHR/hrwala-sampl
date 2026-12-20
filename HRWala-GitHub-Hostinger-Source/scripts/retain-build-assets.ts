import fs from "node:fs/promises";
import path from "node:path";
import type { Plugin } from "vite";
const hashed = /^assets\/[^/]+-[A-Za-z0-9_-]{8,}\.(?:js|mjs|css|woff2?|ttf|png|jpe?g|webp|svg)$/;
/** Keep one previous generation of immutable assets for already-open browser tabs. */
export function retainBuildAssets(): Plugin {
  let outDir = "",
    previous = new Map<string, Buffer>();
  return {
    name: "hrwala-retain-build-assets",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async buildStart() {
      previous = new Map();
      let names: string[] = [];
      try {
        const saved = JSON.parse(
          await fs.readFile(path.join(outDir, "assets/.build-assets.json"), "utf8"),
        );
        names = Array.isArray(saved) ? saved : [];
      } catch {
        try {
          names = (await fs.readdir(path.join(outDir, "assets"))).map((name) => "assets/" + name);
        } catch {}
      }
      for (const name of names.filter((name) => typeof name === "string" && hashed.test(name))) {
        try {
          previous.set(name, await fs.readFile(path.join(outDir, name)));
        } catch {}
      }
    },
    generateBundle(_options, bundle) {
      const current = Object.keys(bundle).filter((name) => hashed.test(name));
      for (const [name, source] of previous)
        if (!bundle[name]) this.emitFile({ type: "asset", fileName: name, source });
      this.emitFile({
        type: "asset",
        fileName: "assets/.build-assets.json",
        source: JSON.stringify(current),
      });
    },
  };
}
