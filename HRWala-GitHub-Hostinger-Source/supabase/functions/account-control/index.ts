import { createClient } from "npm:@supabase/supabase-js@2";
const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
const origins = new Set(["https://hrwala.net", "https://www.hrwala.net", "http://localhost:8443", "http://localhost:5173"]);
const hash = async (value: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))))
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("");
Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": origins.has(origin) ? origin : "https://hrwala.net",
    "Access-Control-Allow-Headers": "authorization,apikey,content-type,x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers });
  if (origin && !origins.has(origin)) return reply({ error: "Origin not allowed" }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  try {
    const token = (req.headers.get("authorization") || "").replace(/^Bearer /i, "");
    const {
      data: { user },
      error,
    } = await admin.auth.getUser(token);
    if (error || !user?.email_confirmed_at)
      return reply({ error: "Please sign in to your verified account." }, 401);
    const body = await req.json();
    const { data: role, error: roleError } = await admin.rpc("hrwala_control_role", {
      target: user.id,
    });
    if (roleError || !["candidate", "employer"].includes(role))
      return reply({ error: "Your account role could not be verified." }, 403);
    if (body.action === "delete") {
      if (body.confirm !== "DELETE") return reply({ error: "Confirm account deletion." }, 400);
      if (!user.last_sign_in_at || Date.now() - Date.parse(user.last_sign_in_at) > 15 * 60 * 1000)
        return reply({ error: "Sign out and sign in again before deleting your account." }, 403);
      const { data: objects, error: listError } = await admin.rpc("hrwala_owned_storage", {
        target: user.id,
      });
      if (listError) throw Error("Account files could not be checked. Please retry.");
      for (const bucket of new Set(
        (objects || []).map((item: { bucket_id: string }) => item.bucket_id),
      )) {
        const names = (objects || [])
          .filter((item: { bucket_id: string }) => item.bucket_id === bucket)
          .map((item: { name: string }) => item.name);
        for (let i = 0; i < names.length; i += 100) {
          const { error } = await admin.storage
            .from(String(bucket))
            .remove(names.slice(i, i + 100));
          if (error) throw Error("Account files could not be removed. Please retry.");
        }
      }
      const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
      if (deleteError) throw Error("Account deletion failed. Please retry or contact support.");
      return reply({ deleted: true });
    }
    const { data: link, error: linkError } = await admin
      .from("hrwala_account_links")
      .select("candidate_id,employer_id")
      .eq(role === "candidate" ? "candidate_id" : "employer_id", user.id)
      .maybeSingle();
    if (linkError) throw Error("Linked accounts could not be loaded.");
    if (body.action === "status") return reply({ linked: !!link });
    if (body.action === "prepare") {
      if (link) return reply({ linked: true });
      const value = crypto.randomUUID() + crypto.randomUUID();
      const { error } = await admin
        .from("hrwala_account_link_tickets")
        .insert({ token_hash: await hash(value), source_id: user.id });
      if (error) throw Error("Account linking could not be started.");
      return reply({ ticket: value });
    }
    if (body.action === "complete") {
      if (typeof body.ticket !== "string" || body.ticket.length > 100)
        return reply({ error: "Invalid linking request" }, 400);
      const { error } = await admin.rpc("hrwala_complete_account_link", {
        ticket_hash: await hash(body.ticket),
        target: user.id,
      });
      if (error)
        throw Error(
          "Unable to link accounts. Use a different email for the opposite role, and start again if the request expired.",
        );
      return reply({ linked: true });
    }
    if (body.action === "switch") {
      if (!link) return reply({ linked: false });
      const target = role === "candidate" ? link.employer_id : link.candidate_id;
      const {
        data: { user: other },
        error,
      } = await admin.auth.admin.getUserById(target);
      if (error || !other?.email || !other.email_confirmed_at)
        throw Error("Your linked account is unavailable.");
      const { data: targetRole, error: targetRoleError } = await admin.rpc("hrwala_control_role", {
        target,
      });
      if (targetRoleError || !targetRole || targetRole === role)
        throw Error("Your linked account role could not be verified.");
      if (other.factors?.some((f) => f.status === "verified"))
        return reply(
          { error: "Sign in to your linked account to complete its two-factor authentication." },
          403,
        );
      const generated = await admin.auth.admin.generateLink({
        type: "magiclink",
        email: other.email,
      });
      if (generated.error || generated.data.user.id !== target)
        throw Error("The linked account could not be opened.");
      return reply({ token_hash: generated.data.properties.hashed_token, role: targetRole });
    }
    return reply({ error: "Unknown account action" }, 400);
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : "Request failed" }, 400);
  }
});
