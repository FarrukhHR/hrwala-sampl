import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { normalizeAlertRule, matchesAlert } from "./job-matching.ts";
import { profileJobMatch, type Row } from "./profile-job-matching.ts";
export async function processProfileJobAlerts(admin: SupabaseClient) {
  const result = { profiles: 0, queuedJobs: 0, failed: 0 };
  const { data: work, error } = await admin.rpc("hrwala_claim_profile_matches", { batch_size: 10 });
  if (error) throw new Error("Profile matching work unavailable");
  let jobs: { id: string; payload: Row }[] | null = null;
  for (const task of work || []) {
    let success = false,
      nextDue: string | null = null;
    try {
      const [{ data: profile, error: pError }, { data: pref, error: rError }] = await Promise.all([
        admin
          .from("hrwala_candidate_profiles")
          .select("payload")
          .eq("id", task.user_id)
          .maybeSingle(),
        admin.from("hrwala_alert_preferences").select("rule").eq("id", task.user_id).maybeSingle(),
      ]);
      if (pError || rError) throw new Error("Profile alert data unavailable");
      const rule = normalizeAlertRule(pref?.rule);
      if (profile && rule.enabled && rule.email) {
        if (rule.frequency !== "Instant") {
          const { data: last, error: lastError } = await admin
            .from("hrwala_alert_deliveries")
            .select("sent_at")
            .eq("user_id", task.user_id)
            .eq("channel", "email")
            .eq("status", "sent")
            .order("sent_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (lastError) throw new Error("Alert cadence unavailable");
          const due =
            Date.parse(last?.sent_at || "") + (rule.frequency === "Weekly" ? 7 : 1) * 86400000;
          if (due > Date.now()) nextDue = new Date(due).toISOString();
        }
        if (!nextDue) {
          if (!jobs) {
            jobs = [];
            for (let offset = 0; ; offset += 500) {
              const { data, error } = await admin
                .from("hrwala_jobs")
                .select("id,payload")
                .eq("status", "Open")
                .order("id")
                .range(offset, offset + 499);
              if (error) throw new Error("Open jobs unavailable");
              jobs.push(...(data || []));
              if (!data || data.length < 500) break;
            }
          }
          const [{ data: applications, error: aError }, { data: sent, error: dError }] =
            await Promise.all([
              admin
                .from("hrwala_job_applications")
                .select("job_id")
                .eq("candidate_id", task.user_id),
              admin
                .from("hrwala_alert_deliveries")
                .select("job_id,status,activity_id,attempt_at")
                .eq("user_id", task.user_id)
                .eq("channel", "email"),
            ]);
          if (aError || dError) throw new Error("Alert exclusions unavailable");
          const excluded = new Set([
            ...(applications || []).map((a) => a.job_id),
            ...(sent || [])
              .filter(
                (d) =>
                  d.status === "sent" ||
                  d.activity_id ||
                  (d.status === "pending" && Date.parse(d.attempt_at) > Date.now() - 1200000),
              )
              .map((d) => d.job_id),
          ]);
          const matches = jobs
            .filter((j) => !excluded.has(j.id) && matchesAlert(j.payload, rule))
            .map((j) => ({
              id: j.id,
              ...(rule.profileBased
                ? profileJobMatch(profile.payload, j.payload)
                : {
                    eligible: true,
                    score: 0,
                    matchedSkills: [],
                    experienceMonths: 0,
                    requiredMonths: 0,
                  }),
            }))
            .filter((m) => m.eligible)
            .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
            .slice(0, 3);
          if (matches.length) {
            const { data: queued, error: qError } = await admin.rpc("hrwala_queue_profile_jobs", {
              target: task.user_id,
              job_matches: matches,
            });
            if (qError) throw new Error("Profile alert queue failed");
            result.queuedJobs += Number(queued || 0);
          }
        }
      }
      success = true;
      result.profiles++;
    } catch {
      result.failed++;
    }
    const { error: finishError } = await admin.rpc("hrwala_finish_profile_match", {
      target: task.user_id,
      version: task.claimed_revision,
      success,
      next_due: nextDue,
    });
    if (finishError) throw new Error("Matching result could not be saved");
  }
  return result;
}
export async function refreshProfileJobAlert(
  admin: SupabaseClient,
  event: { recipient_id: string; context: Record<string, string> },
) {
  const [
    { data: profile, error: pError },
    { data: pref, error: rError },
    { data: applied, error: aError },
  ] = await Promise.all([
    admin
      .from("hrwala_candidate_profiles")
      .select("payload")
      .eq("id", event.recipient_id)
      .maybeSingle(),
    admin
      .from("hrwala_alert_preferences")
      .select("rule")
      .eq("id", event.recipient_id)
      .maybeSingle(),
    admin.from("hrwala_job_applications").select("job_id").eq("candidate_id", event.recipient_id),
  ]);
  if (pError || rError || aError) throw new Error("Alert revalidation unavailable");
  const rule = normalizeAlertRule(pref?.rule);
  if (!profile || !rule.enabled || !rule.email) return null;
  let original: Row[] = [];
  try {
    const rows = JSON.parse(event.context.jobs || "[]");
    if (Array.isArray(rows)) original = rows.slice(0, 3);
  } catch {
    return null;
  }
  const ids = original.map((j) => j.id).filter((id): id is string => typeof id === "string");
  if (!ids.length) return null;
  const { data: jobs, error } = await admin
    .from("hrwala_jobs")
    .select("id,payload")
    .in("id", ids)
    .eq("status", "Open");
  if (error) throw new Error("Current jobs unavailable");
  const available = (jobs || []).filter(
    (j) =>
      !(applied || []).some((a) => a.job_id === j.id) &&
      matchesAlert(j.payload, rule) &&
      (!rule.profileBased || profileJobMatch(profile.payload, j.payload).eligible),
  );
  const keep = original.filter((j) => available.some((row) => row.id === j.id));
  return keep.length ? { ...event.context, jobs: JSON.stringify(keep) } : null;
}
