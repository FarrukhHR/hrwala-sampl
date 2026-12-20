import { createClient } from "npm:@supabase/supabase-js@2";
const service = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
const origins = new Set([
  "https://hrwala.net",
  "https://www.hrwala.net",
  "http://localhost:8443",
  "http://localhost:5173",
  "http://127.0.0.1:8443",
  "http://127.0.0.1:5173",
]);
const uuid = (value: unknown) =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
class HttpError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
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
    } = await service.auth.getUser(token);
    if (
      error ||
      !user?.email_confirmed_at ||
      (user.banned_until && Date.parse(user.banned_until) > Date.now())
    )
      throw new HttpError("Sign in to your admin account.", 401);
    const { data: membership, error: membershipError } = await service
      .from("hrwala_platform_admins")
      .select("user_id,email")
      .eq("user_id", user.id)
      .maybeSingle();
    if (
      membershipError ||
      !membership ||
      membership.email.toLowerCase() !== user.email?.toLowerCase()
    )
      throw new HttpError("Admin access required.", 403);
    const raw = await req.text();
    if (raw.length > 1100000) throw new HttpError("Request too large.", 413);
    const body = JSON.parse(raw || "{}");
    const action = body.action;
    const audit = async (action: string, target: string | null = null) => {
      const { error } = await service
        .from("hrwala_admin_audit")
        .insert({ actor_id: user.id, target_id: target, action });
      if (error) throw new HttpError("The admin action could not be recorded.", 503);
    };
    if (action === "users") {
      const role = ["all", "employer", "candidate", "unassigned", "admin"].includes(body.role)
        ? body.role
        : "all";
      const { data, error } = await service.rpc("hrwala_admin_user_page", {
        search_text: String(body.search || "").slice(0, 150),
        role_filter: role,
        page_offset: Math.max(0, Math.min(10000000, Number(body.offset) || 0)),
        page_size: 30,
      });
      if (error)
        throw new HttpError(
          "Admin database setup is unavailable. Apply the platform-admin migration.",
          503,
        );
      return reply(data);
    }
    if (action === "audit") {
      const { data, error } = await service
        .from("hrwala_admin_audit")
        .select("id,actor_id,target_id,action,created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw new HttpError("Audit history could not be loaded.", 503);
      return reply({ entries: data });
    }
    if (action === "end_session") {
      if (!uuid(body.sessionKey)) throw new HttpError("Invalid session.");
      const { error } = await service.rpc("hrwala_admin_end_session", {
        actor: user.id,
        session_key: body.sessionKey,
      });
      if (error) throw new HttpError("Session could not be ended.", 503);
      return reply({ ended: true });
    }
    if (!uuid(body.target)) throw new HttpError("Choose a valid account.");
    const {
      data: { user: target },
      error: targetError,
    } = await service.auth.admin.getUserById(body.target);
    if (targetError || !target) throw new HttpError("Account not found.", 404);
    if (action === "detail") {
      const [candidate, employer, media, applications] = await Promise.all([
        service.from("hrwala_candidate_profiles").select("*").eq("id", target.id).maybeSingle(),
        service.from("hrwala_employer_profiles").select("*").eq("id", target.id).maybeSingle(),
        service
          .from("hrwala_account_media")
          .select("*")
          .eq("user_id", target.id)
          .eq("deleted", false),
        service
          .from("hrwala_job_applications")
          .select("id,cv_path,created_at")
          .eq("candidate_id", target.id)
          .not("cv_path", "is", null),
      ]);
      if (candidate.error || employer.error || media.error || applications.error)
        throw new HttpError(
          "Account details could not be loaded. Retry after checking database setup.",
          503,
        );
      const paths = [
        ...(media.data || [])
          .filter((row) => row.path)
          .map((row) => ({
            name: row.file_name,
            kind: row.kind,
            path: row.path,
            bucket: "hrwala-account-media",
          })),
        ...(applications.data || []).map((row) => ({
          name: "Submitted CV",
          kind: "cv",
          path: row.cv_path,
          bucket: "hrwala-application-cvs",
        })),
      ];
      const files = await Promise.all(
        paths.map(async (file) => {
          if (!file.path.startsWith(target.id + "/")) return null;
          const signed = await service.storage.from(file.bucket).createSignedUrl(file.path, 900);
          return { ...file, url: signed.data?.signedUrl || "", available: !signed.error };
        }),
      );
      await audit("view_account", target.id);
      return reply({
        account: {
          id: target.id,
          email: target.email,
          created_at: target.created_at,
          last_sign_in_at: target.last_sign_in_at,
          email_confirmed_at: target.email_confirmed_at,
          user_metadata: target.user_metadata,
        },
        candidate: candidate.data,
        employer: employer.data,
        files: files.filter(Boolean),
      });
    }
    if (action === "save_profile") {
      if (
        !["candidate", "employer"].includes(body.role) ||
        !body.payload ||
        typeof body.payload !== "object" ||
        Array.isArray(body.payload)
      )
        throw new HttpError("Invalid profile data.");
      const { data, error } = await service.rpc("hrwala_admin_save_profile", {
        actor: user.id,
        target: target.id,
        kind: body.role,
        patch: body.payload,
        expected_updated_at: body.updatedAt || null,
      });
      if (error)
        throw new HttpError(
          error.message.includes("changed since")
            ? "This profile changed after you opened it. Refresh before saving."
            : "Profile could not be saved.",
          409,
        );
      return reply(data);
    }
    if (action === "start_session") {
      if (!uuid(body.sessionKey)) throw new HttpError("Invalid session request.");
      if (target.id === user.id) throw new HttpError("Your admin dashboard is already open.");
      if (!target.email_confirmed_at || !target.email)
        throw new HttpError(
          "The user must verify their email before their dashboard can be opened.",
        );
      if (target.factors?.some((f) => f.status === "verified"))
        throw new HttpError(
          "This account uses two-factor authentication. Use the admin profile editor instead.",
          403,
        );
      const { data: role, error: roleError } = await service.rpc("hrwala_control_role", {
        target: target.id,
      });
      if (roleError || !["candidate", "employer"].includes(role))
        throw new HttpError("This account does not have a candidate or employer dashboard.");
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      const { error: sessionError } = await service.from("hrwala_admin_sessions").insert({
        id: body.sessionKey,
        actor_id: user.id,
        target_id: target.id,
        expires_at: expiresAt,
      });
      if (sessionError) throw new HttpError("Dashboard session could not be started.", 503);
      await audit("start_dashboard_session", target.id);
      const generated = await service.auth.admin.generateLink({
        type: "magiclink",
        email: target.email,
      });
      if (generated.error || generated.data.user.id !== target.id)
        throw new HttpError("Dashboard session could not be created.", 503);
      return reply({
        tokenHash: generated.data.properties.hashed_token,
        role,
        target: target.id,
        expiresAt,
      });
    }
    if (action === "confirm_session") {
      if (
        !uuid(body.sessionKey) ||
        typeof body.targetToken !== "string" ||
        body.targetToken.length > 10000
      )
        throw new HttpError("Invalid dashboard session.");
      const { data: entry, error: entryError } = await service
        .from("hrwala_admin_sessions")
        .select("*")
        .eq("id", body.sessionKey)
        .eq("actor_id", user.id)
        .eq("target_id", target.id)
        .is("ended_at", null)
        .single();
      if (entryError || !entry || Date.parse(entry.expires_at) < Date.now())
        throw new HttpError("Dashboard session expired.", 403);
      const verified = await service.auth.getUser(body.targetToken);
      if (verified.error || verified.data.user.id !== target.id)
        throw new HttpError("Dashboard identity mismatch.", 403);
      const claims = JSON.parse(
        new TextDecoder().decode(
          Uint8Array.from(
            atob(body.targetToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
            (c) => c.charCodeAt(0),
          ),
        ),
      );
      if (!uuid(claims.session_id)) throw new HttpError("Invalid dashboard session.");
      const { error } = await service
        .from("hrwala_admin_sessions")
        .update({ session_id: claims.session_id })
        .eq("id", entry.id)
        .is("session_id", null);
      if (error) throw new HttpError("Session could not be recorded.", 503);
      return reply({ confirmed: true });
    }
    throw new HttpError("Unknown admin action.");
  } catch (error) {
    return reply(
      {
        error:
          error instanceof HttpError ? error.message : "Admin request failed. Please try again.",
      },
      error instanceof HttpError ? error.status : 500,
    );
  }
});
