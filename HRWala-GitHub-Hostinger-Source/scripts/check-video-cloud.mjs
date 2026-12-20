import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const source = readFileSync(new URL("../src/job-portal/profile-video.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
let rows = [],
  legacy,
  uploads = 0,
  cleared = 0,
  fail = false;
const cloud = {
  MEDIA_BUCKET: "private",
  mediaAccount: async () => ({ id: "owner" }),
  listMedia: async () => rows,
  uploadMedia: async (user, kind, key, file) => {
    if (fail) throw Error("Upload failed");
    uploads++;
    const row = {
      user_id: user,
      kind,
      object_key: key,
      path: "owner/video/remote",
      file_name: file.name,
      deleted: false,
    };
    rows = [row];
    return row;
  },
  deleteMedia: async (row) => {
    rows = [{ ...row, deleted: true }];
  },
  signedVideoUrl: async (path) => "https://storage.example/signed/" + path,
  saveMedia: async (row) => {
    rows = [row];
  },
};
const local = {
  loadProfilePhoto: async () => legacy,
  removeProfilePhotos: async () => {
    cleared++;
    legacy = undefined;
  },
};
const exports = {};
new Function("require", "exports", compiled)(
  (name) =>
    name === "./account-media"
      ? cloud
      : name === "./profile-photo"
        ? local
        : { supabase: { storage: { from: () => ({ remove: async () => ({ error: null }) }) } } },
  exports,
);
legacy = new File(["video"], "legacy.mp4", { type: "video/mp4" });
const migrated = await exports.loadProfileVideo("owner@example.com");
assert.match(migrated.url, /signed/);
assert.equal(uploads, 1);
assert.equal(cleared, 1);
const otherDevice = await exports.loadProfileVideo("owner@example.com");
assert.deepEqual(otherDevice, migrated);
assert.equal(uploads, 1);
await exports.removeProfileVideo("owner@example.com");
legacy = new File(["old"], "stale.mp4", { type: "video/mp4" });
assert.equal(await exports.loadProfileVideo("owner@example.com"), undefined);
assert.equal(uploads, 1);
fail = true;
await assert.rejects(
  exports.storeProfileVideo(
    "owner@example.com",
    new File(["new"], "new.mp4", { type: "video/mp4" }),
  ),
  /Upload failed/,
);
assert.equal(rows[0].deleted, true);
await assert.rejects(
  exports.storeProfileVideo(
    "owner@example.com",
    new File(["bad"], "bad.txt", { type: "text/plain" }),
  ),
  /video file/,
);
console.log(
  "Cloud video tests passed: legacy migration, cross-device remote loading, deletion tombstones, no false upload success and file validation.",
);
