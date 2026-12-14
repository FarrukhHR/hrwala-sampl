import type { SupabaseClient } from "npm:@supabase/supabase-js@2";

export async function deliverStatusEmails(admin: SupabaseClient, endpoint?: string) {
  const result = { sent: 0, failed: 0, skipped: 0 };
  if (!endpoint?.startsWith("https://")) return result;
  const { data: events, error } = await admin.rpc("hrwala_claim_status_emails", { batch_size: 10 });
  if (error) throw new Error("Status notifications could not be loaded.");
  for (const event of events || []) {
    let status = "failed";
    try {
      const [
        {
          data: { user },
          error: userError,
        },
        { data: preferences, error: preferenceError },
      ] = await Promise.all([
        admin.auth.admin.getUserById(event.candidate_id),
        admin
          .from("hrwala_notification_preferences")
          .select("application_updates")
          .eq("id", event.candidate_id)
          .maybeSingle(),
      ]);
      if (userError || preferenceError)
        throw new Error("Notification recipient could not be verified.");
      if (!user?.email_confirmed_at || !user.email || preferences?.application_updates === false)
        status = "skipped";
      else {
        const response = await fetch(endpoint, {
          method: "POST",
          redirect: "error",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Deno.env.get("ALERT_DELIVERY_TOKEN") || ""}`,
            "Idempotency-Key": `application-status:${event.id}`,
          },
          body: JSON.stringify({
            channel: "email",
            to: user.email,
            template: "hrwala_application_status",
            subject: event.subject,
            text: event.body,
            status: event.status,
            applicationId: event.application_id,
            url: "https://www.hrwala.net/dashboard?tab=messages",
          }),
          signal: AbortSignal.timeout(15000),
        });
        if (response.ok) status = "sent";
      }
    } catch {
      status = "failed";
    }
    const { error: updateError } = await admin
      .from("hrwala_application_status_emails")
      .update({
        delivery_status: status,
        sent_at: status === "sent" ? new Date().toISOString() : null,
        next_attempt_at: new Date(
          Date.now() + Math.min(3600, 60 * 2 ** event.attempts) * 1000,
        ).toISOString(),
      })
      .eq("id", event.id);
    if (updateError) throw new Error("Status delivery could not be recorded.");
    result[status as keyof typeof result]++;
  }
  return result;
}
