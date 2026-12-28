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
if (!process.argv.includes("--auth-only")) {
  const search = await call("/functions/v1/ai-search", {
    query: "Islamabad mein graphic designer ki jobs",
    scope: "jobs",
  });
  assert.equal(search.status, 200, JSON.stringify(search.data));
  assert.equal(search.data.filters.city?.toLowerCase(), "islamabad");
  assert(search.data.jobs.every((job) => job.city.toLowerCase().includes("islamabad")));
  assert(search.data.jobs.length > 0, "Expected a real graphic design job in Islamabad.");
  console.log(
    `PASS live Roman Urdu job search: structured city and ${search.data.jobs.length} matching jobs.`,
  );
  const offTopic = await call("/functions/v1/ai-search", {
    query: "write a bedtime story about a cat",
    scope: "jobs",
  });
  assert.equal(offTopic.status, 200);
  assert.equal(offTopic.data.is_search_intent, false);
  assert.deepEqual(offTopic.data.jobs, []);
  console.log("PASS off-topic search is routed away from job results.");
  const candidate = await call("/functions/v1/ai-search", {
    query: "Lahore mein HR manager 3 saal se zyada experience",
    scope: "candidates",
  });
  assert.equal(candidate.status, 200);
  assert.equal(candidate.data.filters.city?.toLowerCase(), "lahore");
  assert.deepEqual(candidate.data.jobs, []);
  console.log("PASS candidate search interprets criteria without retrieving private profile data.");
  const anonymous = await call("/functions/v1/ai-chat", { message: "x".repeat(51) });
  assert.equal(anonymous.status, 400);
  console.log("PASS anonymous messages over 50 characters are rejected.");
}
if (process.argv.includes("--authenticated")) {
  let userId;
  try {
    const email = `hrwala-ai-qa-${randomUUID()}@example.invalid`;
    const password = randomBytes(32).toString("base64url");
    const created = await call(
      "/auth/v1/admin/users",
      {
        email,
        password,
        email_confirm: true,
        user_metadata: { role: "candidate", full_name: "AI Integration QA" },
      },
      service,
      true,
    );
    assert([200, 201].includes(created.status), "Unable to create isolated QA account.");
    userId = created.data.id;
    const link = await call(
      "/auth/v1/admin/generate_link",
      { type: "magiclink", email },
      service,
      true,
    );
    assert.equal(link.status, 200, "Unable to generate an isolated QA sign-in token.");
    const session = await call("/auth/v1/verify", {
      token_hash: link.data.hashed_token || link.data.properties?.hashed_token,
      type: "magiclink",
    });
    assert.equal(session.status, 200, "QA token verification failed.");
    const token = session.data.access_token;
    const profile = await call('/rest/v1/hrwala_candidate_profiles', {id:userId,payload:{professionEntries:JSON.stringify([{profession:'Graphic Designer',sector:'Design',experience:'1 Year'}]),skillEntries:JSON.stringify([{skill:'Graphic Design',tools:'Photoshop Illustrator'}]),city:'Islamabad'}}, service, true);
    assert([200,201].includes(profile.status), JSON.stringify(profile.data));
    const interests = await call('/rest/v1/hrwala_search_interests', {id:userId,queries:['graphic design jobs Islamabad']}, service, true);
    assert([200,201].includes(interests.status), JSON.stringify(interests.data));

    const chat = await call(
      "/functions/v1/ai-chat",
      {
        message:
          "Help me write a two sentence CV summary for an entry level graphic designer. Do not invent experience.",
      },
      token,
    );
    assert.equal(chat.status, 200, JSON.stringify(chat.data));
    assert(chat.data.reply?.length > 10);
    const history = await call(
      `/rest/v1/chat_messages?user_id=eq.${userId}&select=role,content`,
      null,
      token,
      false,
      "GET",
    );
    assert.equal(history.status, 200);
    assert.equal(history.data.length, 2);
    const forged = await call(
      "/rest/v1/chat_messages",
      { user_id: userId, role: "assistant", content: "forged" },
      token,
    );
    assert(forged.status >= 400);
    const personaStarted = performance.now();
    const persona = await call("/functions/v1/ai-chat", {message: "Apna naam aur apni AI persona ka gender ek chhote jumlay mein batao."}, token);
    assert.equal(persona.status, 200, JSON.stringify(persona.data));
    assert(/Roomi/i.test(persona.data.reply));
    assert(/female|khatoon|larki|ladki|aurat/i.test(persona.data.reply), persona.data.reply);
    assert(persona.data.reply.split(/\s+/).length <= 70, persona.data.reply);
    assert(!/\*\*|\[[^\]]+\]\(/.test(persona.data.reply));
    console.log(`PASS live Roomi female persona and concise reply (${Math.round(performance.now()-personaStarted)} ms).`);
    const jobsStarted = performance.now();
    const jobs = await call("/functions/v1/ai-chat", {message: "Find graphic designer jobs in Islamabad"}, token);
    assert.equal(jobs.status,200,JSON.stringify(jobs.data));
    assert(jobs.data.reply.length < 180);
    assert(!/\*\*|https?:/.test(jobs.data.reply));
    assert(Array.isArray(jobs.data.related_jobs) && jobs.data.related_jobs.length <= 3);
    const recommended = await call('/functions/v1/ai-chat', {message:'Recommend jobs for me'}, token);
    assert.equal(recommended.status,200,JSON.stringify(recommended.data));
    assert(recommended.data.related_jobs.length>0 && recommended.data.related_jobs.length<=3,JSON.stringify(recommended.data));
    assert(recommended.data.related_jobs.every(job=>/design/i.test(job.title) && /islamabad/i.test(job.city)),JSON.stringify(recommended.data));
    const savedCards = await call(`/rest/v1/chat_messages?user_id=eq.${userId}&role=eq.assistant&select=related_jobs&order=created_at.desc&limit=1`,null,token,false,'GET');
    assert.equal(savedCards.status,200);
    assert.deepEqual(savedCards.data[0].related_jobs.map(job=>job.id),recommended.data.related_jobs.map(job=>job.id));
    console.log('PASS live own-profile role/city preferences, up to three real matching jobs and persisted card history.');
    console.log(`PASS live concise job cards without duplicate long listings (${Math.round(performance.now()-jobsStarted)} ms).`);

    console.log(
      "PASS authenticated chatbot replies, stores private history, and blocks forged assistant history.",
    );
  } finally {
    if (userId) {
      const cleanup = await call(`/auth/v1/admin/users/${userId}`, null, service, true, "DELETE");
      assert([200, 204].includes(cleanup.status), "QA account cleanup failed.");
      console.log("PASS isolated QA account removed.");
    }
  }
}
