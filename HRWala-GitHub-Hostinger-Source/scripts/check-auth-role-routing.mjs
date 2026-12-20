import assert from "node:assert/strict";
import vm from "node:vm";
import fs from "node:fs";
import ts from "typescript";
const store = new Map();
const storage = {
  getItem: (key) => store.get(key) || null,
  setItem: (key, value) => store.set(key, value),
  removeItem: (key) => store.delete(key),
};
let signouts = 0,
  updates = 0,
  rows = { candidate: null, employer: null },
  lookupError = null,
  intent = null;
const supabase = {
  auth: {
    signOut: async () => {
      signouts++;
    },
    updateUser: async () => {
      updates++;
      return { error: null };
    },
  },
  from: (table) => ({
    select: () => ({
      eq: () => ({
        maybeSingle: async () => ({
          data: rows[table.includes("candidate") ? "candidate" : "employer"],
          error: lookupError,
        }),
      }),
    }),
  }),
};
const code = ts.transpileModule(fs.readFileSync("src/job-portal/auth-role.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const exports = {};
vm.runInNewContext(code, {
  exports,
  localStorage: storage,
  sessionStorage: storage,
  window: { dispatchEvent() {} },
  CustomEvent: class {},
  require: (name) =>
    name === "../supabase"
      ? { supabase }
      : name === "./auth-intent"
        ? {
            readOAuthIntent: () => intent,
            clearOAuthIntent: () => {
              intent = null;
            },
          }
        : { validateRoleEmailSync: () => ({ ok: true }) },
});
const existing = {
  id: "user",
  email: "user@example.test",
  user_metadata: { portal_role: "employer" },
};
let result = await exports.verifyDashboardSessionRole(existing, "candidate");
assert.equal(result.redirectTo, "/employer-dashboard");
assert.equal(signouts, 0);
intent = { role: "candidate", createdAt: Date.now() };
result = await exports.verifyDashboardSessionRole({ ...existing, user_metadata: {} }, "candidate");
assert.equal(result.ok, true);
assert.equal(updates, 1);
assert.equal(signouts, 0);
lookupError = { message: "Network unavailable" };
result = await exports.verifyDashboardSessionRole({ ...existing, user_metadata: {} }, "candidate");
assert.equal(result.ok, false);
assert.equal(signouts, 0);
assert.ok(result.redirectTo.includes("/login"));
lookupError = null;
intent = null;
result = await exports.verifyDashboardSessionRole({ ...existing, user_metadata: {} }, "candidate");
assert.equal(result.redirectTo, "/select-profile");
assert.equal(signouts, 0);
console.log(
  "PASS role routing: existing users go to their own dashboard; Google onboarding claims the selected role; temporary lookups never globally sign users out.",
);
