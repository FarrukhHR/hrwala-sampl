import { processProfileJobAlerts, refreshProfileJobAlert } from "../_shared/profile-job-alerts.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { activityEmail } from "../_shared/activity-email.ts";
const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
Deno.serve(async (req) => {
  const key = Deno.env.get("ACTIVITY_CRON_SECRET");
  // Scheduler token is server-only and does not grant database access.
  if (!key || req.headers.get("x-activity-secret") !== key)
    return new Response("Unauthorized", { status: 401 });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey)
    return Response.json(
      { configured: false, error: "Email provider is not configured." },
      { status: 503 },
    );
  const body = await req.json().catch(() => ({}));
  const sender =
    Deno.env.get("ACTIVITY_FROM_EMAIL") ||
    Deno.env.get("INQUIRY_NOTIFY_FROM") ||
    "HRwala <hello@hrwala.net>";
  const senderDomain = sender.match(/@([^>\s]+)/)?.[1] || "unknown";
  if (body.providerProbe === true) {
    // Resend's documented test sink; never accepts an arbitrary test recipient.
    const mail = activityEmail({
      id: "provider-test",
      kind: "application_confirmed",
      context: {
        jobTitle: "Delivery configuration check",
        companyName: "HRwala test",
        applicationId: "test",
        jobId: "test",
      },
    });
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": "hrwala-activity-configuration-test-v1",
      },
      body: JSON.stringify({
        from:
          Deno.env.get("ACTIVITY_FROM_EMAIL") ||
          Deno.env.get("INQUIRY_NOTIFY_FROM") ||
          "HRwala <hello@hrwala.net>",
        to: ["delivered@resend.dev"],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
      signal: AbortSignal.timeout(12000),
    });
    const data = await response.json().catch(() => ({}));
    return Response.json({
      providerStatus: response.status,
      accepted: response.ok && Boolean(data.id),
      error: response.ok
        ? undefined
        : String(data.message || data.name || "provider_test_failed").slice(0, 300),
    });
  }
  if (body.diagnostic === true) {
    // Read-only provider check. Never send an email or drain the queue here.
    const response = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(10000),
    });
    const data = await response.json().catch(() => ({}));
    return Response.json({
      configured: true,
      senderDomain,
      provider: "resend",
      providerStatus: response.status,
      domains: response.ok
        ? (data.data || []).map((d: { name: string; status: string }) => ({
            name: d.name,
            status: d.status,
          }))
        : [],
      error: response.ok ? undefined : String(data.name || "provider_check_failed"),
    });
  }
  let profileMatches;
  try {
    profileMatches = await processProfileJobAlerts(admin);
  } catch {
    console.error("Profile job matching could not finish; existing activity delivery continues.");
  }
  const { data: events, error } = await admin.rpc("hrwala_claim_activity_emails", {
    batch_size: 20,
  });
  if (error) return Response.json({ error: "Queue could not be claimed." }, { status: 500 });
  const result = { accepted: 0, failed: 0, skipped: 0 };
  for (const event of events || []) {
    let status = "failed",
      lastError: string | null = null,
      providerId: string | null = null;
    try {
      const [
        {
          data: { user },
          error: userError,
        },
        { data: preferences, error: prefError },
      ] = await Promise.all([
        admin.auth.admin.getUserById(event.recipient_id),
        admin
          .from("hrwala_notification_preferences")
          .select("application_updates,message_updates")
          .eq("id", event.recipient_id)
          .maybeSingle(),
      ]);
      if (userError || prefError) throw new Error("recipient_lookup_failed");
      if (
        !user?.email ||
        !user.email_confirmed_at ||
        (user as { deleted_at?: string }).deleted_at ||
        (event.kind === "job_match"
          ? false
          : event.kind === "message"
            ? preferences?.message_updates === false
            : preferences?.application_updates === false)
      )
        status = "skipped";
      else {
        if (event.kind === "job_match") {
          const context = await refreshProfileJobAlert(admin, event);
          if (!context) status = "skipped";
          else event.context = context;
        }
        if (status !== "skipped") {
          const mail = activityEmail(event);
          // Stay below the provider's request rate even when a whole batch is ready.
          await new Promise((resolve) => setTimeout(resolve, 600));
          const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
              "Idempotency-Key": `hrwala-activity/${event.id}`,
            },
            body: JSON.stringify({
              from:
                Deno.env.get("ACTIVITY_FROM_EMAIL") ||
                Deno.env.get("INQUIRY_NOTIFY_FROM") ||
                "HRwala <hello@hrwala.net>",
              to: [user.email],
              subject: mail.subject,
              text: mail.text,
              html: mail.html,
            }),
            signal: AbortSignal.timeout(12000),
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok || !data.id)
            throw new Error(
              `provider_${response.status}_${String(data.name || "send_failed")
                .replace(/[^a-z_]/gi, "")
                .slice(0, 60)}`,
            );
          providerId = data.id;
          status = "sent";
        }
      }
    } catch (error) {
      lastError = error instanceof Error ? error.message.slice(0, 140) : "delivery_failed";
    }
    const { error: updateError } = await admin
      .from("hrwala_activity_emails")
      .update({
        delivery_status: status,
        provider_id: providerId,
        last_error: lastError,
        sent_at: status === "sent" ? new Date().toISOString() : null,
        next_attempt_at: new Date(
          Date.now() + Math.min(3600, 60 * 2 ** event.attempts) * 1000,
        ).toISOString(),
      })
      .eq("id", event.id);
    if (updateError)
      return Response.json({ error: "Delivery result could not be recorded." }, { status: 500 });
    if (event.kind === "job_match") {
      const { error: ledgerError } = await admin
        .from("hrwala_alert_deliveries")
        .update({
          status: status === "sent" ? "sent" : "failed",
          sent_at: status === "sent" ? new Date().toISOString() : null,
        })
        .eq("activity_id", event.id);
      if (ledgerError) throw new Error("Job alert delivery ledger could not be updated.");
    }
    result[status === "sent" ? "accepted" : status === "skipped" ? "skipped" : "failed"]++;
  }
  return Response.json({ ...result, profileMatches });
});
