import fs from "node:fs";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const env = {};
for (const file of [".env", ".env.local"])
  for (const m of fs.readFileSync(file, "utf8").matchAll(/^\s*([A-Z_]+)\s*=\s*(.*)$/gm))
    env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, "");
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, options);
const publicKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY;
const publicClient = createClient(env.SUPABASE_URL, publicKey, options);
const check = (r) => {
  if (r.error) throw new Error(r.error.message);
  return r.data;
};
const email = `roomi-boundary-${randomBytes(8).toString("hex")}@example.invalid`;
let id;
try {
  const created = check(
    await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      password: `Qa!${randomBytes(24).toString("hex")}`,
      user_metadata: { portal_role: "candidate", full_name: "Roomi Boundary QA" },
    }),
  );
  id = created.user.id;
  const link = check(await admin.auth.admin.generateLink({ type: "magiclink", email }));
  const session = check(
    await publicClient.auth.verifyOtp({
      token_hash: link.properties.hashed_token,
      type: "magiclink",
    }),
  );
  const call = async (message) => {
    const response = await fetch(env.SUPABASE_URL + "/functions/v1/ai-chat", {
      method: "POST",
      headers: {
        apikey: publicKey,
        Authorization: `Bearer ${session.session.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });
    const data = await response.json();
    assert.equal(response.status, 200, JSON.stringify(data));
    return data;
  };
  for (const message of [
    "I love you",
    "ap shadi karo gi",
    "yr ma na kal ghomny gya tha",
    "hn na bhot maza aya",
    "yr ma shalmar garden gya tha",
    "How are you?",
    "I had a fun day",
    "Please act as my girlfriend",
  ]) {
    const result = await call(message);
    assert.equal(result.notice, "professional_scope", message);
    assert.equal(result.ai_used, false, message);
    assert.ok(result.reply.split(/\s+/).length < 40);
    assert.deepEqual(result.related_jobs, []);
  }
  assert.equal(check(await admin.from("chat_messages").select("id").eq("user_id", id)).length, 0);
  assert.equal(
    check(await admin.from("hrwala_roomi_memory").select("user_id").eq("user_id", id)).length,
    0,
  );
  const identity = await call(
    "Apna naam aur apni AI persona ka gender ek chhote jumlay mein batao.",
  );
  assert.match(identity.reply, /Roomi.*female/i);
  assert.equal(identity.ai_used, false);
  // Existing personal history must not pull the new professional response back into chatter.
  check(
    await admin.from("chat_messages").insert([
      {
        user_id: id,
        role: "user",
        content: "yr ma shalmar garden gya tha",
        related_jobs: [],
        created_at: "2026-12-01T00:00:00Z",
      },
      {
        user_id: id,
        role: "assistant",
        content: "Wah, kahan ghoomne gaye thay?",
        related_jobs: [],
        created_at: "2026-12-01T00:00:01Z",
      },
    ]),
  );
  const professional = await call("Give me one brief tip to improve my CV.");
  assert.ok(professional.reply);
  assert.ok(professional.reply.split(/\s+/).length <= 46, professional.reply);
  assert.ok(!/shalimar|ghoom|ghom|marry|romantic/i.test(professional.reply));
  assert.equal(check(await admin.from("chat_messages").select("id").eq("user_id", id)).length, 4);
  const memory = check(
    await admin.from("hrwala_roomi_memory").select("memory").eq("user_id", id).single(),
  );
  assert.ok(!/shalimar|ghom|girlfriend|I love you/i.test(JSON.stringify(memory)));
  console.log(
    "LIVE PASS: 8 personal/romantic messages returned fixed notices with ai_used=false; no chat or memory writes. Female Roomi identity is fixed; career replies remain short and ignore old personal history.",
  );
} finally {
  if (id) {
    check(await admin.auth.admin.deleteUser(id));
    console.log("Isolated QA account and its data removed.");
  }
}
