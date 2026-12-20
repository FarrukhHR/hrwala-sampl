// Read-only checks. Never print private records, tokens, or user identifiers.
import assert from "node:assert/strict";
const api = process.env.VITE_SUPABASE_URL || "https://tuoefnaaroqhguyuwson.supabase.co";
const key =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_o8mNxrNvN4GtAHpSoSTrOA_X9gNe0Y_";
let failures = 0;
async function check(name, run) {
  try {
    await run();
    console.log(`PASS ${name}`);
  } catch (error) {
    failures++;
    console.log(`FAIL ${name}: ${error.message}`);
  }
}
const headers = { apikey: key };
for (const table of [
  "hrwala_candidate_profiles",
  "hrwala_employer_profiles",
  "hrwala_job_applications",
  "hrwala_messages",
  "hrwala_employee_contacts",
  "hrwala_employer_logo_cards",
  "hrwala_support_admins",
  "hrwala_support_tickets",
  "hrwala_support_messages",
  "hrwala_feedback",
  "hrwala_direct_threads",
  "hrwala_direct_messages",
]) {
  await check(`Anonymous access blocked: ${table}`, async () => {
    const response = await fetch(`${api}/rest/v1/${table}?select=*&limit=1`, {
      headers,
      signal: AbortSignal.timeout(10000),
    });
    if (![200, 401, 403].includes(response.status)) {
      const error = await response.json().catch(() => ({}));
      throw new Error(
        `Unexpected API status ${response.status} (${error.code || "unknown"}); verify migration/deployment`,
      );
    }
    if (response.ok)
      assert.deepEqual(await response.json(), [], "Private records accessible anonymously");
  });
}
await check("Public directory excludes private identity/contact data", async () => {
  const response = await fetch(`${api}/rest/v1/hrwala_employee_directory?select=payload&limit=1`, {
    headers,
  });
  assert.equal(response.status, 200);
  for (const row of await response.json()) {
    for (const field of ["email", "contact", "dob", "cnic"])
      assert.ok(!row.payload[field], `Directory exposes ${field}`);
  }
});
await check("Public jobs remain readable", async () => {
  const response = await fetch(`${api}/rest/v1/hrwala_jobs?select=id&status=eq.Open&limit=1`, {
    headers,
  });
  assert.equal(response.status, 200);
});
await check("Application CV bucket is private", async () => {
  const response = await fetch(
    `${api}/storage/v1/object/public/hrwala-application-cvs/security-probe.pdf`,
    { headers },
  );
  assert.ok(!response.ok, "Public bucket URL unexpectedly succeeded");
  const body = await response.json();
  // A private bucket is invisible to the public-object endpoint; an arbitrary
  // missing file in a public bucket returns a different error.
  assert.match(`${body.message || body.error || ""}`, /bucket.*not found/i);
});
for (const route of ["/signup", "/login"])
  await check(`Live security headers ${route}`, async () => {
    const response = await fetch(`https://hrwala.net${route}`, {
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.ok(response.headers.get("strict-transport-security"));
    assert.ok(response.headers.get("content-security-policy")?.includes("object-src 'none'"));
  });
for (const route of ["/.env", "/.git/config", "/server/prerender.mjs"])
  await check(`Live private path blocked ${route}`, async () => {
    const response = await fetch(`https://hrwala.net${route}`, {
      method: "HEAD",
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
    });
    assert.ok([400, 403, 404].includes(response.status), `Unexpected status ${response.status}`);
  });
console.log(
  `Live security checks: ${failures} failed. Authenticated cross-account RLS and dashboard settings require privileged verification separately.`,
);
process.exitCode = failures ? 1 : 0;
