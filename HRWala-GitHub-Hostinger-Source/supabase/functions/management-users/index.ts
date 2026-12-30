import { createClient } from "npm:@supabase/supabase-js@2";

const MANAGER_EMAIL = "farrukhchohdary@gmail.com";
const MANAGER_CRED_HASH = "97e2598ab2c09ecd232d6c1bf9557ac13fa91f79bec7eb7fe0b669cd3faed175";
const MAX_USERS = 5000;

const ALLOWED_ORIGINS = new Set([
  "https://hrwala.net",
  "https://www.hrwala.net",
  "http://localhost:5173",
  "http://localhost:8443",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:8443",
]);

const service = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

function base64urlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64urlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const mod = padded.length % 4;
  const full = mod ? padded + "=".repeat(4 - mod) : padded;
  const binary = atob(full);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function verifyManagerBearerToken(authHeader: string): Promise<boolean> {
  const match = /^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(authHeader.trim());
  if (!match) return false;
  const [encoded, sig] = match[1].split(".");
  try {
    const tokenKeyBytes = new Uint8Array(
      await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(`hrwala-mgmt-token-key:${MANAGER_CRED_HASH}`),
      ),
    );
    const hmacKey = await crypto.subtle.importKey(
      "raw",
      tokenKeyBytes,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const expectedBytes = new Uint8Array(
      await crypto.subtle.sign("HMAC", hmacKey, new TextEncoder().encode(encoded)),
    );
    const expectedSig = base64urlEncode(expectedBytes);
    if (!safeEqual(sig, expectedSig)) return false;

    const claims = JSON.parse(new TextDecoder().decode(base64urlDecode(encoded)));
    const sub = String(claims?.sub || "")
      .trim()
      .toLowerCase();
    const exp = Number(claims?.exp || 0);
    return sub === MANAGER_EMAIL && exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin) ? origin : "https://www.hrwala.net",
    "Access-Control-Allow-Headers": "authorization,apikey,content-type,x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers });

  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return reply({ ok: false, error: "Origin not allowed." }, 403);
  }
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply({ ok: false, error: "Method not allowed." }, 405);

  const authorized = await verifyManagerBearerToken(req.headers.get("authorization") || "");
  if (!authorized) {
    return reply({ ok: false, error: "Session expired. Please log in again." }, 401);
  }

  try {
    const collected: Array<{
      id: string;
      name: string;
      email: string;
      type: "company" | "candidate";
      city: string;
      createdAt: string;
      jobsPosted?: number;
      openJobs?: number;
    }> = [];

    let rpcFailed = false;
    for (let offset = 0; offset < MAX_USERS; offset += 100) {
      const { data, error } = await service.rpc("hrwala_admin_user_page", {
        search_text: "",
        role_filter: "all",
        page_offset: offset,
        page_size: 100,
      });
      if (error) {
        rpcFailed = true;
        collected.length = 0;
        break;
      }
      const rows = Array.isArray(data?.users) ? data.users : [];
      for (const row of rows) {
        const role = String(row?.role || "");
        if (role !== "employer" && role !== "candidate") continue;
        const email = String(row?.email || "")
          .trim()
          .toLowerCase();
        if (!email) continue;
        collected.push({
          id: String(row?.id || email),
          name: String(row?.name || email).trim() || email,
          email,
          type: role === "employer" ? "company" : "candidate",
          city: String(row?.city || "").trim(),
          createdAt: String(row?.created_at || ""),
        });
      }
      if (rows.length < 100) break;
    }

    if (rpcFailed) {
      const [empRes, candRes] = await Promise.all([
        service.from("hrwala_employer_profiles").select("id, payload"),
        service.from("hrwala_candidate_profiles").select("id, payload"),
      ]);
      const empMap = new Map<string, Record<string, unknown>>();
      const candMap = new Map<string, Record<string, unknown>>();
      for (const row of empRes.data || []) {
        empMap.set(String(row.id), (row.payload || {}) as Record<string, unknown>);
      }
      for (const row of candRes.data || []) {
        candMap.set(String(row.id), (row.payload || {}) as Record<string, unknown>);
      }

      const excludedEmails = new Set(["adminhrwala@gmail.com", MANAGER_EMAIL]);
      for (let page = 1; page <= 5; page += 1) {
        const { data: listData, error: listError } = await service.auth.admin.listUsers({
          page,
          perPage: 1000,
        });
        if (listError) {
          return reply(
            { ok: false, error: "Could not load portal user directory from database." },
            503,
          );
        }
        const users = listData?.users || [];
        for (const u of users) {
          if ((u as { deleted_at?: string | null }).deleted_at) continue;
          const email = String(u.email || "")
            .trim()
            .toLowerCase();
          if (!email || excludedEmails.has(email)) continue;

          const emp = empMap.get(u.id);
          const cand = candMap.get(u.id);
          const meta = (u.user_metadata || {}) as Record<string, unknown>;
          const metaRole = String(meta.portal_role || "");

          let role: "employer" | "candidate" | "" = "";
          if (emp && !cand) role = "employer";
          else if (cand && !emp) role = "candidate";
          else if (metaRole === "employer" || metaRole === "candidate") role = metaRole;
          else if (emp) role = "employer";
          else if (cand) role = "candidate";
          if (!role) continue;

          const name =
            role === "employer"
              ? String(emp?.companyName || meta.company_name || meta.full_name || email).trim()
              : String(cand?.fullName || meta.full_name || meta.name || email).trim();
          const city = String(role === "employer" ? emp?.city || "" : cand?.city || "").trim();

          collected.push({
            id: u.id,
            name: name || email,
            email,
            type: role === "employer" ? "company" : "candidate",
            city,
            createdAt: String(u.created_at || ""),
          });
        }
        if (users.length < 1000) break;
      }

      collected.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    }

    const jobCountsByEmployer = new Map<string, { total: number; open: number }>();
    let totalJobs = 0;
    for (let offset = 0; ; offset += 1000) {
      const { data: jobRows, error: jobsError } = await service
        .from("hrwala_jobs")
        .select("id, employer_id, status")
        .order("id")
        .range(offset, offset + 999);
      if (jobsError || !Array.isArray(jobRows)) {
        return reply({ ok: false, error: "Job counts could not be loaded. Please refresh." }, 503);
      }
      for (const job of jobRows) {
        totalJobs += 1;
        const empId = String(job?.employer_id || "");
        if (!empId) continue;
        const entry = jobCountsByEmployer.get(empId) || { total: 0, open: 0 };
        entry.total += 1;
        if (String(job?.status || "") === "Open") entry.open += 1;
        jobCountsByEmployer.set(empId, entry);
      }
      if (jobRows.length < 1000) break;
    }

    let companies = 0;
    let candidates = 0;
    for (const user of collected) {
      if (user.type === "company") {
        companies += 1;
        const stats = jobCountsByEmployer.get(user.id) || { total: 0, open: 0 };
        user.jobsPosted = stats.total;
        user.openJobs = stats.open;
      } else {
        candidates += 1;
      }
    }

    return reply({
      ok: true,
      stats: {
        total: companies + candidates,
        companies,
        candidates,
        totalJobs,
      },
      users: collected,
    });
  } catch {
    return reply({ ok: false, error: "Unexpected error loading portal users." }, 500);
  }
});
