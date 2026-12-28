import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
const calls = [];
let emailFailure = null;
let session = { user: { id: "test" } },
  failure = null;
globalThis.__recoveryMock = {
  auth: {
    resetPasswordForEmail: async (...args) => {
      calls.push(["email", ...args]);
      return { error: emailFailure };
    },
    getSession: async () => ({ data: { session }, error: null }),
    getUser: async () => ({ data: { user: { id: "test", user_metadata: {} } }, error: null }),
    verifyOtp: async (args) => {
      calls.push(["otp", args]);
      return { error: null };
    },
    exchangeCodeForSession: async () => ({
      data: { session: { user: { id: "test" } } },
      error: null,
    }),
    updateUser: async (args) => {
      calls.push(["update", args]);
      return { error: failure };
    },
  },
};
globalThis.__signout = async () => calls.push(["signout"]);
let source = fs
  .readFileSync("src/job-portal/password-recovery.ts", "utf8")
  .replace(/import .* from ["']\.\.\/supabase["'];/, "const supabase=globalThis.__recoveryMock;")
  .replace(
    /import .* from ["']\.\/auth-session["'];/,
    "const signOutCurrentAccount=globalThis.__signout;",
  )
  .replace(
    /import .* from ["']\.\/password-policy["'];/,
    fs.readFileSync("src/job-portal/password-policy.ts", "utf8").replaceAll("export ", ""),
  );
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const api = await import("data:text/javascript;base64," + Buffer.from(compiled).toString("base64"));
await api.requestPasswordReset(" test@example.com ", "https://hrwala.net", "post", "captcha");
assert.equal(calls[0][1], "test@example.com");
assert.deepEqual(calls[0][2], {
  redirectTo: "https://www.hrwala.net/reset-password?intent=post",
  captchaToken: "captcha",
});
await assert.rejects(api.requestPasswordReset("bad", "https://hrwala.net", "find"));
await api.establishRecoverySession("https://hrwala.net/reset-password#type=recovery");
await api.establishRecoverySession("https://hrwala.net/reset-password?token_hash=one-time");
assert.deepEqual(calls.find((x) => x[0] === "otp")[1], {
  token_hash: "one-time",
  type: "recovery",
});
await assert.rejects(
  api.establishRecoverySession("https://hrwala.net/reset-password#error=access_denied"),
);
session = null;
await assert.rejects(api.establishRecoverySession("https://hrwala.net/reset-password"));
await api.establishRecoverySession("https://hrwala.net/reset-password?code=code");
await assert.rejects(api.saveRecoveryPassword("weak", "weak"));
await assert.rejects(api.saveRecoveryPassword("Strong123!", "Mismatch1!"));
failure = { message: "Service unavailable" };
await assert.rejects(api.saveRecoveryPassword("Strong123!", "Strong123!"));
assert.equal(
  calls.some((x) => x[0] === "signout"),
  false,
);
failure = null;
await api.saveRecoveryPassword("Strong123!", "Strong123!");
assert.deepEqual(
  calls.slice(-2).map((x) => x[0]),
  ["update", "signout"],
);
console.log(
  "PASS: reset email redirect and CAPTCHA, session verification, recovery OTP, PKCE, expired links, password validation, failure handling and signout.",
);

assert.equal(
  api.recoveryRedirect("https://www.hrwala.net", "find"),
  "https://www.hrwala.net/reset-password?intent=find",
);
assert.equal(
  api.recoveryRedirect("http://localhost:8443", "find"),
  "http://localhost:8443/reset-password?intent=find",
);
emailFailure = { code: "over_email_send_rate_limit", message: "email rate limit exceeded" };
await assert.rejects(
  api.requestPasswordReset("person@example.invalid", "https://hrwala.net", "find", "captcha"),
  /Too many/,
);
emailFailure = { code: "captcha_failed", message: "Captcha verification failed" };
await assert.rejects(
  api.requestPasswordReset("person@example.invalid", "https://hrwala.net", "find", "captcha"),
  /security check expired/,
);
emailFailure = { code: "unexpected_failure", message: "Error sending recovery email" };
await assert.rejects(
  api.requestPasswordReset("person@example.invalid", "https://hrwala.net", "find", "captcha"),
  /email service could not send/,
);
console.log(
  "PASS canonical production redirect, preserved local redirect and actionable CAPTCHA/rate-limit/email-delivery errors.",
);
