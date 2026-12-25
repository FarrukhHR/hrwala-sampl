import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
const env = {};
for (const file of [".env", ".env.local"])
  for (const m of fs
    .readFileSync(new URL(`../${file}`, import.meta.url), "utf8")
    .matchAll(/^\s*([A-Z_]+)\s*=\s*(.*)$/gm))
    env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, "");
const base = env.SUPABASE_URL,
  service = env.SUPABASE_SERVICE_ROLE_KEY,
  publicKey = env.VITE_SUPABASE_PUBLISHABLE_KEY;
const key = createHash("sha256")
  .update("isolated-guest-qa:" + randomUUID())
  .digest("hex");
async function rpc(name, admin = true) {
  const response = await fetch(base + "/rest/v1/rpc/" + name, {
    method: "POST",
    headers: {
      apikey: admin ? service : publicKey,
      ...(admin ? { Authorization: "Bearer " + service } : {}),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ guest_key: key }),
  });
  return { status: response.status, data: await response.json().catch(() => null) };
}
try {
  const claims = await Promise.all(
    Array.from({ length: 8 }, () => rpc("hrwala_claim_ai_guest_chat")),
  );
  assert(
    claims.every((c) => c.status === 200),
    "Guest limiter RPC failed.",
  );
  assert.equal(claims.filter((c) => c.data.allowed).length, 4);
  assert.equal(claims.filter((c) => !c.data.allowed).length, 4);
  const fifth = await rpc("hrwala_claim_ai_guest_chat");
  assert.equal(fifth.data.remaining, 0);
  assert.equal(fifth.data.allowed, false);
  await rpc("hrwala_release_ai_guest_chat");
  const retry = await rpc("hrwala_claim_ai_guest_chat");
  assert.equal(retry.data.allowed, true);
  assert.equal(retry.data.used, 4);
  const publicClaim = await rpc("hrwala_claim_ai_guest_chat", false);
  assert(publicClaim.status >= 400, "Guests must not invoke/reset their own quota directly.");
  const invalid = await fetch(base + "/functions/v1/ai-chat", {
    method: "POST",
    headers: { apikey: publicKey, "Content-Type": "application/json" },
    body: JSON.stringify({ message: "x".repeat(51) }),
  });
  assert.equal(invalid.status, 400);
  assert.match((await invalid.json()).error, /50/);
  console.log(
    "PASS live guest limits: only 4 concurrent claims allowed, fifth blocked, failed-request allowance releasable, direct quota access blocked, 51-character message rejected.",
  );
} finally {
  const response = await fetch(base + "/rest/v1/hrwala_ai_guest_chat_limits?key_hash=eq." + key, {
    method: "DELETE",
    headers: { apikey: service, Authorization: "Bearer " + service },
  });
  assert(response.ok, "Isolated quota QA cleanup failed.");
  console.log("PASS isolated guest quota test record removed; real guest allowances untouched.");
}
