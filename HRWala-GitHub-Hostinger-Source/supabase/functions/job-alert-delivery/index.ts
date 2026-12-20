import { deliverStatusEmails } from "../_shared/status-email-delivery.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { normalizeAlertRule, matchesAlert } from "../_shared/job-matching.ts";
const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
Deno.serve(async (req) => {
  const key = Deno.env.get("ALERT_CRON_SECRET");
  if (!key || req.headers.get("x-alert-cron-secret") !== key)
    return new Response("Unauthorized", { status: 401 });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const config = {
    email: Deno.env.get("ALERT_EMAIL_WEBHOOK_URL"),
    whatsapp: Deno.env.get("ALERT_WHATSAPP_WEBHOOK_URL"),
  };
  if (!config.email && !config.whatsapp)
    return Response.json(
      { configured: false, sent: 0, reason: "Delivery providers are not configured." },
      { status: 503 },
    );
  let sent = 0,
    failed = 0;
  try {
    const statusEmails = await deliverStatusEmails(admin, config.email);
    const jobs: Record<string, unknown>[] = [];
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await admin
        .from("hrwala_jobs")
        .select("id,payload,created_at")
        .eq("status", "Open")
        .gte("created_at", new Date(Date.now() - 8 * 86400000).toISOString())
        .order("created_at")
        .order("id")
        .range(offset, offset + 499);
      if (error) throw error;
      jobs.push(...(data || []));
      if (!data || data.length < 500) break;
    }
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Karachi",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    for (let offset = 0; ; offset += 200) {
      const { data: prefs, error } = await admin
        .from("hrwala_alert_preferences")
        .select("id,rule,updated_at")
        .order("id")
        .range(offset, offset + 199);
      if (error) throw error;
      for (const pref of prefs || []) {
        const rule = normalizeAlertRule(pref.rule);
        if (!rule.enabled) continue;
        const {
          data: { user },
          error: userError,
        } = await admin.auth.admin.getUserById(pref.id);
        if (userError || !user?.email_confirmed_at) continue;
        for (const channel of ["email", "whatsapp"] as const) {
          const endpoint = config[channel];
          if (!rule[channel] || !endpoint || !endpoint.startsWith("https://")) continue;
          if (channel === "whatsapp" && !/^\+[1-9]\d{7,14}$/.test(rule.phone)) continue;
          // A channel's cadence is measured from its last successful delivery.
          const { data: last } = await admin
            .from("hrwala_alert_deliveries")
            .select("sent_at")
            .eq("user_id", pref.id)
            .eq("channel", channel)
            .eq("status", "sent")
            .order("sent_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          const cadence = rule.frequency === "Weekly" ? 7 * 86400000 : 86400000;
          if (last?.sent_at && Date.now() - Date.parse(last.sent_at) < cadence) continue;
          for (const row of jobs) {
            const job = row.payload as Record<string, unknown>;
            if (String(job.timeline || "9999") < today || !matchesAlert(job, rule)) continue;
            const { data: claimed, error: claimError } = await admin.rpc("hrwala_claim_job_alert", {
              target: pref.id,
              job: String(row.id),
              delivery_channel: channel,
            });
            if (claimError) throw claimError;
            if (!claimed) continue;
            let success = false;
            try {
              const response = await fetch(endpoint, {
                method: "POST",
                redirect: "error",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${Deno.env.get("ALERT_DELIVERY_TOKEN") || ""}`,
                  "Idempotency-Key": `${pref.id}:${row.id}:${channel}`,
                },
                body: JSON.stringify({
                  channel,
                  to: channel === "email" ? user.email : rule.phone,
                  template: "hrwala_job_alert",
                  job: {
                    id: row.id,
                    title: job.jobTitle,
                    company: job.companyName,
                    location: job.location,
                    salary: job.salaryRange,
                    url: `https://www.hrwala.net/jobs?job=${encodeURIComponent(String(row.id))}`,
                  },
                }),
                signal: AbortSignal.timeout(15000),
              });
              success = response.ok;
            } catch {
              success = false;
            }
            const { error: updateError } = await admin
              .from("hrwala_alert_deliveries")
              .update({
                status: success ? "sent" : "failed",
                sent_at: success ? new Date().toISOString() : null,
              })
              .eq("user_id", pref.id)
              .eq("job_id", row.id)
              .eq("channel", channel);
            if (updateError) throw updateError;
            if (success) sent++;
            else failed++;
          }
        }
      }
      if (!prefs || prefs.length < 200) break;
    }
    return Response.json({ sent, failed, statusEmails });
  } catch {
    return Response.json(
      { error: "Job alert delivery could not finish.", sent, failed },
      { status: 500 },
    );
  }
});
