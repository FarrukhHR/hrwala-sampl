import { createClient } from "@supabase/supabase-js";

const EMBEDDING_MODEL = "text-embedding-3-small";
const EMBEDDING_DIMENSIONS = 1536;
const MAX_INPUT_CHARS = 8000;
const BATCH_SIZE = Math.min(Math.max(Number(process.env.INDEX_BATCH_SIZE) || 50, 1), 100);

const OPENAI_API_KEY = process.env.OPENAI_API_KEY?.trim();
const SUPABASE_URL = process.env.SUPABASE_URL?.trim();
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

const missing = [
  !OPENAI_API_KEY && "OPENAI_API_KEY",
  !SUPABASE_URL && "SUPABASE_URL",
  !SUPABASE_SERVICE_ROLE_KEY && "SUPABASE_SERVICE_ROLE_KEY",
].filter(Boolean);

if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(", ")}`);
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function cleanText(value) {
  return typeof value === "string"
    ? value
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";
}

function buildEmbeddingText(payload) {
  const p = payload && typeof payload === "object" ? payload : {};
  // Exclude demographic/protected keys (gender, ageRange, maritalStatus).
  const lines = [
    ["Job Title", cleanText(p.jobTitle)],
    ["Company", cleanText(p.companyName)],
    ["Industry", cleanText(p.industry)],
    ["City", cleanText(p.location)],
    ["Country", cleanText(p.country) || "Pakistan"],
    ["Work Mode", cleanText(p.workMode)],
    ["Job Type", cleanText(p.jobType)],
    ["Job Level", cleanText(p.jobLevel)],
    ["Experience", cleanText(p.experienceYears)],
    ["Salary", cleanText(p.salaryRange)],
    ["Skills", cleanText(p.skills)],
    ["Technical Skills", cleanText(p.technicalSkills)],
    ["Education", cleanText(p.education)],
    ["Certification", cleanText(p.certification)],
    ["Benefits", cleanText(p.benefits)],
    ["Description", cleanText(p.roleSpecs)],
  ]
    .filter(([, value]) => Boolean(value))
    .map(([label, value]) => `${label}: ${value}`);

  return (lines.join("\n") || "Job listing").slice(0, MAX_INPUT_CHARS);
}

async function fetchEmbeddings(inputs) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        input: inputs,
      }),
    });

    if (response.ok) {
      const json = await response.json();
      const sorted = [...(json.data ?? [])].sort((a, b) => a.index - b.index);
      if (sorted.length !== inputs.length) {
        throw new Error(`Expected ${inputs.length} embeddings, got ${sorted.length}.`);
      }
      return sorted.map((item) => {
        const vector = item.embedding;
        if (!Array.isArray(vector) || vector.length !== EMBEDDING_DIMENSIONS) {
          throw new Error("Unexpected embedding vector dimensions.");
        }
        return vector;
      });
    }

    const bodyText = await response.text().catch(() => "");
    lastError = new Error(`OpenAI embeddings error (${response.status}): ${bodyText.slice(0, 300)}`);
    if (attempt === 0 && (response.status === 429 || response.status >= 500)) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      continue;
    }
    throw lastError;
  }
  throw lastError;
}

async function main() {
  let totalIndexed = 0;
  let batchNumber = 0;

  while (true) {
    const { data: rows, error } = await supabase
      .from("hrwala_jobs")
      .select("id, payload")
      .is("embedding", null)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .limit(BATCH_SIZE);

    if (error) {
      throw new Error(`Failed to fetch jobs: ${error.message}`);
    }
    if (!rows || rows.length === 0) {
      break;
    }

    batchNumber += 1;
    const inputs = rows.map((row) => buildEmbeddingText(row.payload));
    const embeddings = await fetchEmbeddings(inputs);

    for (let i = 0; i < rows.length; i++) {
      const vectorLiteral = `[${embeddings[i].join(",")}]`;
      const { error: updateError } = await supabase
        .from("hrwala_jobs")
        .update({ embedding: vectorLiteral })
        .eq("id", rows[i].id);

      if (updateError) {
        throw new Error(`Failed to update job ${rows[i].id}: ${updateError.message}`);
      }
    }

    totalIndexed += rows.length;
    console.log(`Batch ${batchNumber}: indexed ${rows.length} jobs (total: ${totalIndexed})`);
  }

  console.log(`Done. Total jobs indexed: ${totalIndexed}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
