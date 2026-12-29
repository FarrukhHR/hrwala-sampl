import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const compile = (text) =>
  ts.transpileModule(text, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
const url = (text) =>
  "data:text/javascript;base64," + Buffer.from(compile(text)).toString("base64");
const personalUrl = url(
  readFileSync("src/job-portal/personal-details.ts", "utf8")
    .replaceAll('"libphonenumber-js"', JSON.stringify(import.meta.resolve("libphonenumber-js")))
    .replace(/^import .*pakistan-cities.*$/m, "const pakistanCities=[];"),
);
const personal = await import(personalUrl);
assert.equal(personal.formatWhatsAppNumber("0300 1234567"), "+923001234567");
assert.equal(personal.formatWhatsAppNumber("00923001234567"), "+923001234567");
assert.equal(personal.formatWhatsAppNumber("+44 7700 900123"), "+447700900123");
assert.ok(personal.isValidWhatsAppNumber("03001234567"));
assert.ok(!personal.isValidWhatsAppNumber(""));
assert.ok(!personal.isValidWhatsAppNumber("1234"));
assert.equal(
  personal.formatWhatsAppNumber(
    personal.normalizePersonalDetails({ whatsapp: "0300 1234567" }).whatsapp,
  ),
  "+923001234567",
);
const matchingUrl = url(readFileSync("supabase/functions/_shared/job-matching.ts", "utf8"));
let owner = "account-one",
  saved;
globalThis.window = new EventTarget();
globalThis.mockSupabase = {
  auth: {
    async getUser() {
      return { data: { user: { id: owner } } };
    },
  },
  from(table) {
    let id;
    return {
      select() {
        return this;
      },
      eq(key, value) {
        assert.equal(key, "id");
        id = value;
        return this;
      },
      async maybeSingle() {
        assert.equal(id, owner);
        return {
          data:
            table === "hrwala_alert_preferences"
              ? { rule: { phone: "+447700900123", whatsapp: false, enabled: false } }
              : {
                  payload: { whatsapp: owner === "account-one" ? "03001234567" : "+447700900456" },
                },
          error: null,
        };
      },
      async upsert(value) {
        saved = value;
        return { error: null };
      },
    };
  },
};
let source = readFileSync("src/job-portal/alert-preferences.ts", "utf8");
source = source
  .replace('"./personal-details"', JSON.stringify(personalUrl))
  .replace('import { supabase } from "../supabase";', "const supabase=globalThis.mockSupabase;")
  .replace('"../../supabase/functions/_shared/job-matching"', JSON.stringify(matchingUrl));
const { loadAlertRule, syncProfileWhatsAppToAlerts } = await import(url(source));
const rule = await loadAlertRule();
assert.equal(rule.phone, "+923001234567");
assert.equal(rule.whatsapp, false);
await syncProfileWhatsAppToAlerts("03001234567");
assert.equal(saved.id, owner);
assert.equal(saved.rule.phone, "+923001234567");
assert.equal(saved.rule.whatsapp, false);
assert.equal(saved.rule.enabled, false);
owner = "account-two";
assert.equal((await loadAlertRule()).phone, "+447700900456");
console.log(
  "WhatsApp checks passed: required number validation, country-code formatting, cloud profile autofill, saved alert destination, unchanged opt-in and account isolation.",
);
