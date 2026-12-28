import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
const env = {};
for (const file of [".env", ".env.local"]) {
  for (const match of fs
    .readFileSync(new URL(`../${file}`, import.meta.url), "utf8")
    .matchAll(/^\s*([A-Z_]+)\s*=\s*(.*)$/gm))
    env[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, "");
}
const base = env.SUPABASE_URL;
const publicKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY;
const service = env.SUPABASE_SERVICE_ROLE_KEY;
async function call(path, body, token, admin = false, method = "POST") {
  const r = await fetch(base + path, {
    method,
    headers: {
      apikey: admin ? service : publicKey,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await r.json().catch(() => ({}));
  return { status: r.status, data };
}

const admin = createClient(base, service, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
let userId;
try {
  const email = `password-recovery-qa-${randomUUID()}@example.invalid`;
  const created = await call(
    "/auth/v1/admin/users",
    {
      email,
      password: randomBytes(32).toString("base64url"),
      email_confirm: true,
      user_metadata: { role: "candidate", full_name: "Recovery QA" },
    },
    service,
    true,
  );
  assert([200, 201].includes(created.status));
  userId = created.data.id;
  for (const [origin, intent] of [
    ["https://hrwala.net", "find"],
    ["https://www.hrwala.net", "post"],
  ]) {
    const redirect = `${origin}/reset-password?intent=${intent}`;
    const link = await admin.auth.admin.generateLink({
      type: "recovery",
      email,
      options: { redirectTo: redirect },
    });
    assert.equal(link.error, null, link.error?.message);
    const properties = link.data.properties;
    const action = new URL(properties.action_link);
    assert.equal(action.searchParams.get("redirect_to"), redirect);
    const verified = await call("/auth/v1/verify", {
      token_hash: properties.hashed_token,
      type: "recovery",
    });
    assert.equal(verified.status, 200);
    assert.equal(verified.data.user.id, userId);
    const updated = await call(
      "/auth/v1/user",
      { password: "Recover!" + randomBytes(18).toString("base64url") },
      verified.data.access_token,
      false,
      "PUT",
    );
    assert.equal(updated.status, 200, JSON.stringify(updated.data));
    console.log(
      `PASS live recovery token, ${new URL(origin).hostname} redirect and password update (${intent}).`,
    );
  }
  console.log(
    "No email was sent: generated recovery links were verified internally. SMTP inbox delivery was not tested.",
  );
} finally {
  if (userId) {
    const result = await call(`/auth/v1/admin/users/${userId}`, null, service, true, "DELETE");
    assert([200, 204].includes(result.status));
    console.log("PASS temporary recovery account removed.");
  }
}
