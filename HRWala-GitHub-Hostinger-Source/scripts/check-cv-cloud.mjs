import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
let local = new Map(),
  rows = [],
  objects = new Map(),
  verified = false,
  uploads = 0,
  fail = false;
globalThis.indexedDB = {
  open: () => {
    const request = {
      result: {
        close() {},
        transaction() {
          const tx = {
            objectStore: () => ({
              get(key) {
                const get = { transaction: tx };
                queueMicrotask(() => {
                  get.result = local.get(key);
                  get.onsuccess?.();
                  tx.oncomplete?.();
                });
                return get;
              },
              put(value, key) {
                local.set(key, value);
                queueMicrotask(() => tx.oncomplete?.());
              },
            }),
          };
          return tx;
        },
      },
    };
    queueMicrotask(() => request.onsuccess?.());
    return request;
  },
};
const cloud = {
  mediaAccount: async (owner, allow) => {
    if (owner !== "owner@example.com") throw Error("Wrong account");
    if (!verified) {
      if (allow) return null;
      throw Error("Sign in");
    }
    return { id: "owner" };
  },
  listMedia: async (id, kind) => rows.filter((row) => row.user_id === id && row.kind === kind),
  saveMedia: async (row) => {
    rows = rows.filter(
      (old) =>
        !(
          old.user_id === row.user_id &&
          old.kind === row.kind &&
          old.object_key === row.object_key
        ),
    );
    rows.push({ ...row });
  },
  uploadMedia: async (id, kind, key, file) => {
    if (fail) throw Error("Cloud upload failed");
    uploads++;
    const row = {
      user_id: id,
      kind,
      object_key: key,
      path: "object-" + uploads,
      file_name: file.name,
      deleted: false,
    };
    objects.set(row.path, file);
    await cloud.saveMedia(row);
    return row;
  },
  downloadMedia: async (row) => objects.get(row.path),
  deleteMedia: async (row) => cloud.saveMedia({ ...row, deleted: true }),
};
const source = readFileSync(
  new URL("../src/job-portal/candidate-cv-storage.ts", import.meta.url),
  "utf8",
);
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const exports = {};
new Function("require", "exports", compiled)(() => cloud, exports);
const file = new File(["cv contents"], "cv.pdf", { type: "application/pdf", lastModified: 123 });
await exports.saveCandidateCvs("owner@example.com", [file]);
assert.equal(rows.length, 0);
verified = true;
assert.equal((await exports.readCandidateCvs("owner@example.com"))[0].name, "cv.pdf");
assert.equal(uploads, 1);
local = new Map();
assert.equal((await exports.readCandidateCvs("owner@example.com")).length, 1);
assert.equal(uploads, 1);
await exports.saveCandidateCvs("owner@example.com", []);
local.set("owner@example.com", [file]);
assert.equal((await exports.readCandidateCvs("owner@example.com")).length, 0);
assert.equal(uploads, 1);
fail = true;
await assert.rejects(exports.saveCandidateCvs("owner@example.com", [file]), /Cloud upload failed/);
fail = false;
rows = [];
local = new Map();
assert.equal((await exports.readCandidateCvs("owner@example.com")).length, 0);
assert.equal(rows.length, 0);
local.set("owner@example.com", [file]);
assert.equal((await exports.readCandidateCvs("owner@example.com")).length, 1);
assert.equal(uploads, 2);
await assert.rejects(exports.readCandidateCvs("other@example.com"), /Wrong account/);
console.log(
  "Cloud CV tests passed: pre-verification staging, account migration, new-device loading, no stale-file resurrection, upload errors, empty-device-first migration and owner isolation.",
);
