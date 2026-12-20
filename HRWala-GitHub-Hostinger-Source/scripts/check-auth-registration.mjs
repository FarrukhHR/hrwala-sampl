// Exercise the real auth form handlers with mocked Supabase; no accounts/emails created.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const policySource = readFileSync(
  new URL("../src/job-portal/password-policy.ts", import.meta.url),
  "utf8",
);
const policy = await import(
  `data:text/javascript;base64,${Buffer.from(ts.transpileModule(policySource, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText).toString("base64")}`
);
for (const password of ["Ab1!xy", "Test9$Long", "Zz000@word", "Aa1€bc"])
  assert.equal(policy.validNewPassword(password), true);
for (const password of ["abcdef1!", "ABCDEF1!", "Abcdefgh!", "Abcdefg1", "Aa1!"])
  assert.equal(policy.validNewPassword(password), false);
let source = readFileSync(
  new URL("../src/job-portal/PortalLoginPage.tsx", import.meta.url),
  "utf8",
);
const ast = ts.createSourceFile(
  "auth.tsx",
  source,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
const component = ast.statements.find(
  (node) => ts.isFunctionDeclaration(node) && node.name?.text === "PortalLoginPage",
);
const render = component.body.statements.findLast(ts.isReturnStatement);
source = source.slice(0, render.getStart(ast)) + "return { createProfile, login };\n}";
const code = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.ReactJSX,
  },
}).outputText;
const records = new Map();
const storage = {
  getItem: (key) => records.get(key) || null,
  setItem: (key, value) => records.set(key, value),
  removeItem: (key) => records.delete(key),
};
let signupCalls = 0,
  loginCalls = 0,
  signouts = 0,
  messages = [],
  response,
  destination = "";
const freshUser = {
  email: "returning@example.com",
  user_metadata: { portal_role: "candidate", full_name: "Fresh Name" },
  identities: [{ id: "new-user" }],
  email_confirmed_at: null,
};
const supabase = {
  auth: {
    signUp: async () => {
      signupCalls++;
      return response;
    },
    signInWithPassword: async () => {
      loginCalls++;
      return response;
    },
    signOut: async () => {
      signouts++;
    },
    updateUser: async () => ({}),
  },
};
const authRoles = {
  readRememberedLogin: () => ({ email: "returning@example.com", remember: true }),
  getRegisteredAccountRole: () => "employer", // Stale browser history must not block candidate signup/login.
  resolveUserRole: (user) => user?.user_metadata?.portal_role,
  registerAccountRole() {},
  saveRememberedLogin() {},
  consumePendingAuthError: () => "",
  getOppositeRoleError: () => "Wrong account role",
};
const exports = {};
vm.runInNewContext(code, {
  exports,
  localStorage: storage,
  sessionStorage: storage,
  URLSearchParams,
  window: {
    location: { search: "", origin: "https://example.test" },
    dispatchEvent() {},
    scrollTo() {},
  },
  history: {
    pushState(_state, _title, path) {
      destination = path;
    },
  },
  CustomEvent: class {},
  PopStateEvent: class {},
  FormData: class {
    constructor(fields) {
      this.fields = fields;
    }
    get(key) {
      return this.fields[key];
    }
  },
  require: (name) =>
    name === "react"
      ? {
          useEffect() {},
          useRef: (value) => ({
            current: value && typeof value === "object" ? { ...value, cvFetched: "true" } : value,
          }),
          useState: (initial) => {
            let value = typeof initial === "function" ? initial() : initial;
            if (value === null) value = { name: "test.pdf" };
            return [
              value,
              (next) => {
                value = typeof next === "function" ? next(value) : next;
                if (typeof value === "string") messages.push(value);
              },
            ];
          },
        }
      : name === "../supabase"
        ? { supabase }
        : name === "./admin-api"
          ? { redirectPlatformAdmin: async () => false }
          : name === "./account-controls"
            ? { completePendingAccountLink: async () => {} }
            : name === "./auth-role"
              ? authRoles
              : name === "./AuthCaptcha"
                ? { captchaEnabled: false }
                : name === "./email-validation"
                  ? { validateRoleEmail: async () => ({ ok: true }) }
                  : name === "./password-policy"
                    ? policy
                    : name === "./cv-profile-parser"
                      ? { mergeCvDraft: (draft, extracted) => ({ ...extracted, ...draft }) }
                      : name === "./candidate-cv-storage"
                        ? { saveCandidateCvs: async () => {} }
                        : {},
});
const event = {
  preventDefault() {},
  currentTarget: {
    email: "returning@example.com",
    name: "Fresh Name",
    password: "Mock-Pass123!",
    confirmPassword: "Mock-Pass123!",
  },
};
const staleDraft = JSON.stringify({
  email: "returning@example.com",
  fullName: "Deleted account",
  city: "Old City",
  profileComplete: "true",
});
records.set("hrwala-candidate-draft", staleDraft);
records.set("hrwala-account-roles", JSON.stringify({ "returning@example.com": "employer" }));
response = { data: { user: freshUser, session: null }, error: null };
await exports.default({ initialMode: "signup", initialIntent: "find" }).createProfile(event);
assert.equal(signupCalls, 1);
assert.deepEqual(JSON.parse(records.get("hrwala-candidate-draft")), {
  fullName: "Fresh Name",
  email: "returning@example.com",
  cvFetched: "true",
});
assert.equal(records.get("hrwala-pending-verification:candidate"), "returning@example.com");
records.set("hrwala-candidate-draft", staleDraft);
messages = [];
response = { data: { user: { ...freshUser, identities: [] }, session: null }, error: null };
await exports.default({ initialMode: "signup", initialIntent: "find" }).createProfile(event);
assert.equal(records.get("hrwala-candidate-draft"), staleDraft);
assert.ok(messages.includes("Account already exists with this email. Please log in."));
response = { data: { user: { ...freshUser, email_confirmed_at: "2026-01-01" } }, error: null };
await exports.default({ initialMode: "login", initialIntent: "find" }).login(event);
assert.equal(loginCalls, 1);
assert.equal(signouts, 0);
response = {
  data: { user: { ...freshUser, user_metadata: { portal_role: "employer" } } },
  error: null,
};
await exports.default({ initialMode: "login", initialIntent: "find" }).login(event);
assert.equal(signouts, 0);
assert.equal(destination, "/employer-dashboard");
assert.equal(records.get("hrwala-portal-role"), "employer");
console.log(
  "Auth registration checks passed: stale role cache cannot block signup/login; new signup resets deleted-account draft; server duplicates stay blocked and role mismatches route to the correct dashboard without logout.",
);
