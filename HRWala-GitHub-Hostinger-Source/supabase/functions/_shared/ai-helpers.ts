import { corsHeaders } from "npm:@supabase/supabase-js@^2/cors";
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@^2";
import OpenAI from "npm:openai";

export { corsHeaders };

export const EMBEDDING_MODEL = "text-embedding-3-small";
export const EMBEDDING_DIMENSIONS = 1536;
export const RESPONSES_MODEL = Deno.env.get("SEARCH_AI_MODEL") || "gpt-6-luna";
export const CHAT_MODEL = Deno.env.get("CHAT_AI_MODEL") || RESPONSES_MODEL;

let openaiClient: OpenAI | null = null;

export function getOpenAI(): OpenAI {
  if (!openaiClient) {
    const apiKey = Deno.env.get("OPENAI_API_KEY")?.trim();
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not configured.");
    }
    openaiClient = new OpenAI({ apiKey, timeout: 25000, maxRetries: 1 });
  }
  return openaiClient;
}

export function jsonResponse(body: unknown, status = 200, extraHeaders?: HeadersInit): Response {
  const headers = new Headers(corsHeaders);
  headers.set("Content-Type", "application/json");
  headers.set("Cache-Control", "no-store");
  if (extraHeaders) {
    new Headers(extraHeaders).forEach((value, key) => headers.set(key, value));
  }
  return new Response(JSON.stringify(body), { status, headers });
}

export function getSupabaseUrl(): string {
  const url = Deno.env.get("SUPABASE_URL")?.trim();
  if (!url) {
    throw new Error("SUPABASE_URL is not configured.");
  }
  return url;
}

export function getSupabasePublicKey(): string {
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")?.trim();
  if (anonKey) return anonKey;

  const publishableKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY")?.trim();
  if (publishableKey) return publishableKey;

  const publishableKeys = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS")?.trim();
  if (publishableKeys) {
    const first = publishableKeys
      .split(/[\s,]+/)
      .map((item) => item.trim())
      .find(Boolean);
    if (first) return first;
  }

  throw new Error(
    "Missing SUPABASE_ANON_KEY, SUPABASE_PUBLISHABLE_KEY, or SUPABASE_PUBLISHABLE_KEYS.",
  );
}

export function createSupabaseClient(accessToken?: string): SupabaseClient {
  return createClient(getSupabaseUrl(), getSupabasePublicKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(accessToken ? { global: { headers: { Authorization: `Bearer ${accessToken}` } } } : {}),
  });
}

export function getBearerToken(req: Request): string | null {
  const header = req.headers.get("authorization") ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();
  return token || null;
}

export async function createEmbedding(input: string): Promise<string> {
  const trimmed = input.trim().slice(0, 8000);
  if (!trimmed) {
    throw new Error("Embedding input cannot be empty.");
  }
  const response = await getOpenAI().embeddings.create({
    model: EMBEDDING_MODEL,
    input: trimmed,
  });
  const vector = response.data[0]?.embedding;
  if (!Array.isArray(vector) || vector.length !== EMBEDDING_DIMENSIONS) {
    throw new Error("Unexpected embedding vector dimensions.");
  }
  return `[${vector.join(",")}]`;
}

export type HybridJobRow = {
  id: string;
  employer_id: string;
  payload: Record<string, unknown> | null;
  status: string;
  featured: boolean;
  created_at: string;
  rrf_score: number;
};

export type JobSummary = {
  id: string;
  title: string;
  company: string;
  city: string;
  country: string;
  work_mode: string;
  job_type: string;
  experience_years: string;
  salary_range: string;
  skills: string;
  industry: string;
  featured: boolean;
  created_at: string;
  rrf_score: number;
  url: string;
};

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function inferWorkMode(payload: Record<string, unknown>): string {
  const explicit = str(payload.workMode);
  if (explicit) return explicit;
  const jobType = str(payload.jobType);
  const location = str(payload.location);
  if (/remote/i.test(jobType) || location.toLowerCase() === "remote") return "Remote";
  if (/hybrid/i.test(jobType)) return "Hybrid";
  return "On-site";
}

export function summarizeJob(row: HybridJobRow): JobSummary {
  const p = row.payload ?? {};
  const skills = [str(p.skills), str(p.technicalSkills)].filter(Boolean).join(", ");
  return {
    id: row.id,
    title: str(p.jobTitle),
    company: str(p.companyName),
    city: str(p.location),
    country: str(p.country) || "Pakistan",
    work_mode: inferWorkMode(p),
    job_type: str(p.jobType),
    experience_years: str(p.experienceYears),
    salary_range: str(p.salaryRange),
    skills,
    industry: str(p.industry),
    featured: Boolean(row.featured),
    created_at: row.created_at,
    rrf_score: Number(row.rrf_score ?? 0),
    url: `https://www.hrwala.net/jobs?job=${encodeURIComponent(row.id)}`,
  };
}

export function createAdminClient(): SupabaseClient {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!key) throw new Error("Server credentials missing.");
  return createClient(getSupabaseUrl(), key, { auth: { persistSession: false } });
}
export async function claimAIRequest(
  req: Request,
  scope: "search" | "chat" | "cv",
  userId?: string,
): Promise<boolean> {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("cf-connecting-ip") ||
    "unknown";
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(userId || ip));
  const key = Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
  const { data, error } = await createAdminClient().rpc("hrwala_claim_ai_request", {
    request_key: key,
    request_scope: scope,
  });
  if (error) throw new Error("AI rate limit service is unavailable.");
  return data === true;
}

export async function guestChatKey(req: Request): Promise<string> {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("cf-connecting-ip") ||
    "unknown";
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode("guest-chat:" + ip),
  );
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
export type GuestChatQuota = { allowed: boolean; used: number; remaining: number };
export async function claimGuestChat(key: string): Promise<GuestChatQuota> {
  const { data, error } = await createAdminClient().rpc("hrwala_claim_ai_guest_chat", {
    guest_key: key,
  });
  if (error || !data) throw new Error("Guest chat limit service is unavailable.");
  return data as GuestChatQuota;
}
export async function releaseGuestChat(key: string): Promise<void> {
  const { error } = await createAdminClient().rpc("hrwala_release_ai_guest_chat", {
    guest_key: key,
  });
  if (error) console.error("Guest chat request could not be released.");
}
