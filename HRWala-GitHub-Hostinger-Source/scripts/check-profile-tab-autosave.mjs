import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const source = readFileSync("src/job-portal/CandidateDashboard.tsx", "utf8");
const ast = ts.createSourceFile(
  "dashboard.tsx",
  source,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
const selected = [];
function visit(n) {
  if (ts.isFunctionDeclaration(n) && ["updateStep", "selectStep"].includes(n.name?.text))
    selected.push(n.getText(ast));
  ts.forEachChild(n, visit);
}
visit(ast);
assert.equal(selected.length, 2);
const code = ts.transpileModule(selected.join("\n"), {
  compilerOptions: { target: ts.ScriptTarget.ES2022 },
}).outputText;
function setup(overrides = {}) {
  const state = {
    step: 0,
    steps: ["Personal", "Experience", "Academics", "Certification", "Skills", "CV"],
    draft: { email: "test@example.invalid", fullName: "Draft" },
    photoBusy: false,
    videoBusy: false,
    photoUrl: "",
    pendingPhotoFile: null,
    photoSourceFile: null,
    profileSaveInFlight: { current: false },
    isEditingProfile: false,
    academics: [],
    certifications: [],
    experiences: [],
    expertiseEntries: [],
    skillEntries: [],
    professionEntries: [],
    savedProfile: {},
    normalizePersonalDetails: (x) => x,
    cityError: () => "Incomplete city",
    validateStepData: () => null,
    indicateStepError: (step, message) => (state.notice = message),
    setSaveNotice: (x) => (state.notice = x),
    setStep: (x) => (state.step = x),
    setPhotoNotice: () => {},
    setSaving: (x) => (state.saving = x),
    setPhotoBusy: () => {},
    setSavedProfile: (x) => (state.savedProfile = x),
    setDraft: (x) => (state.draft = x),
    syncCandidateProfileToDirectory: async (x) => {
      state.cloud = x;
    },
    syncProfileWhatsAppToAlerts: async () => {},
    sessionStorage: { setItem: (k, v) => (state.session = v) },
    localStorage: { setItem: (k, v) => (state.cached = JSON.parse(v)) },
    window: { scrollTo: () => {} },
    ...overrides,
  };
  const api = new Function("env", `with(env){${code};return {selectStep,updateStep}}`)(state);
  return { state, ...api };
}
let blocked = setup({ validateStepData: () => "Please enter a valid WhatsApp number." });
await blocked.selectStep(4);
assert.equal(blocked.state.step, 0);
assert.equal(blocked.state.cloud, undefined);
assert.equal(blocked.state.notice, "Please enter a valid WhatsApp number.");
let h = setup();
await h.selectStep(4);
assert.equal(h.state.step, 4);
assert.equal(h.state.cloud.fullName, "Draft");
assert.notEqual(h.state.cloud.profileComplete, "true");
assert.equal(h.state.session, "4");
h.state.draft.fullName = "Edited skills";
await h.selectStep(1);
assert.equal(h.state.step, 1);
assert.equal(h.state.cloud.fullName, "Edited skills");
h = setup({ step: 5, isEditingProfile: true });
await h.selectStep(0);
assert.notEqual(h.state.cloud.profileComplete, "true");
assert.equal(h.state.step, 0);
h = setup({ draft: { email: "test@example.invalid", profileComplete: "true" } });
await h.selectStep(3);
assert.equal(h.state.cloud.profileComplete, "true");
h = setup({
  syncCandidateProfileToDirectory: async () => {
    throw Error("Offline");
  },
});
await h.selectStep(2);
assert.equal(h.state.step, 0);
assert.equal(h.state.notice, "Offline");
assert.equal(h.state.profileSaveInFlight.current, false);
assert.ok(h.state.cached);
let release;
const pending = new Promise((r) => (release = r));
let calls = 0;
h = setup({
  syncCandidateProfileToDirectory: async () => {
    calls++;
    await pending;
  },
});
const first = h.selectStep(4);
await Promise.resolve();
await h.selectStep(2);
assert.equal(calls, 1);
assert.equal(h.state.step, 0);
release();
await first;
assert.equal(h.state.step, 4);
h = setup();
await h.updateStep();
assert.equal(h.state.step, 0);
assert.equal(h.state.notice, "Incomplete city");
assert.equal(h.state.cloud, undefined);
assert.ok(!source.includes("disabled={stepLocked}"));
console.log(
  "PASS: required fields block tab changes; valid current sections autosave on forward/back tabs, completion stays explicit, failed saves retain step/draft, concurrent saves blocked, submit validation retained.",
);
