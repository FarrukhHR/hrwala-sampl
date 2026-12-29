import { formatWhatsAppNumber, isValidWhatsAppNumber } from "./personal-details";
import { supabase } from "../supabase";
import {
  defaultAlertRule,
  normalizeAlertRule,
  type AlertRule,
} from "../../supabase/functions/_shared/job-matching";
export { defaultAlertRule, normalizeAlertRule, type AlertRule };
export async function loadAlertRule(): Promise<AlertRule> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in to manage job alerts.");
  const { data, error } = await supabase
    .from("hrwala_alert_preferences")
    .select("rule")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw new Error("Alert preferences could not be loaded. Please retry.");
  const rule = normalizeAlertRule(data?.rule);
  const { data: profile } = await supabase
    .from("hrwala_candidate_profiles")
    .select("payload")
    .eq("id", user.id)
    .maybeSingle();
  const number = String(profile?.payload?.whatsapp || "");
  return isValidWhatsAppNumber(number) ? { ...rule, phone: formatWhatsAppNumber(number) } : rule;
}
export async function saveAlertRule(rule: AlertRule) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in to save alerts.");
  if (
    rule.enabled &&
    !rule.profileBased &&
    ![rule.keywords, rule.city, rule.country, rule.jobType, rule.minSalary, rule.maxSalary].some(
      Boolean,
    )
  )
    throw new Error("Choose a role, location or another targeting field.");
  if (rule.whatsapp && !/^\+[1-9]\d{7,14}$/.test(rule.phone))
    throw new Error("Enter a WhatsApp number with country code, for example +923001234567.");
  if (rule.minSalary && rule.maxSalary && Number(rule.minSalary) > Number(rule.maxSalary))
    throw new Error("Maximum salary must be at least the minimum.");
  const { error } = await supabase
    .from("hrwala_alert_preferences")
    .upsert({ id: user.id, rule, updated_at: new Date().toISOString() });
  if (error) throw new Error("Alert preferences could not be saved. Please retry.");
  window.dispatchEvent(new Event("hrwala-alert-preferences-updated"));
}

/** Keep delivery's stored destination in sync without enabling WhatsApp alerts. */
export async function syncProfileWhatsAppToAlerts(number: string) {
  if (!isValidWhatsAppNumber(number)) throw new Error("Enter a valid WhatsApp number.");
  const rule = await loadAlertRule();
  await saveAlertRule({ ...rule, phone: formatWhatsAppNumber(number) });
}
