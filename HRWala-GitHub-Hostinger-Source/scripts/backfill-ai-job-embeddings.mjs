import fs from "node:fs";
const root = new URL("../", import.meta.url);
const env = {};
for (const line of fs.readFileSync(new URL(".env", root), "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Z_]+)=(.*)$/);
  if (match) env[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, "");
}
const base = env.SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;
if (!base || !key || !env.OPENAI_API_KEY)
  throw new Error("Server-side .env credentials are missing.");
const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
async function checked(response) {
  if (!response.ok)
    throw new Error(
      `Request failed (${response.status}); credentials and billing should be checked.`,
    );
  return response.status === 204 ? null : response.json();
}
const jobs = await checked(
  await fetch(
    `${base}/rest/v1/hrwala_jobs?select=id,payload&status=eq.Open&embedding=is.null&limit=200`,
    { headers },
  ),
);
let saved = 0;
for (let offset = 0; offset < jobs.length; offset += 20) {
  const batch = jobs.slice(offset, offset + 20);
  const input = batch.map(({ payload: p }) =>
    [
      p.jobTitle,
      p.companyName,
      p.location,
      p.country,
      p.skills,
      p.technicalSkills,
      p.industry,
      p.workMode,
      p.jobType,
      String(p.roleSpecs || "").replace(/<[^>]+>/g, " "),
    ]
      .filter(Boolean)
      .join(". ")
      .slice(0, 8000),
  );
  const result = await checked(
    await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: "text-embedding-3-small", input }),
    }),
  );
  for (let index = 0; index < batch.length; index++) {
    const embedding = result.data.find((row) => row.index === index)?.embedding;
    if (!Array.isArray(embedding) || embedding.length !== 1536)
      throw new Error("Unexpected embedding size.");
    await checked(
      await fetch(
        `${base}/rest/v1/hrwala_jobs?id=eq.${encodeURIComponent(batch[index].id)}&embedding=is.null`,
        { method: "PATCH", headers, body: JSON.stringify({ embedding }) },
      ),
    );
    saved++;
  }
}
console.log(`AI job index ready: ${saved} missing embeddings populated.`);
