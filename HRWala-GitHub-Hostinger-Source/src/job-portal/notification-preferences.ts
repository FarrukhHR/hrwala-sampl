import { supabase } from "../supabase";
export async function loadApplicationEmailPreference() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in to manage notifications.");
  const { data, error } = await supabase
    .from("hrwala_notification_preferences")
    .select("application_updates")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw new Error("Application email preferences could not be loaded.");
  return data ? data.application_updates !== false : null;
}
export async function saveApplicationEmailPreference(enabled: boolean) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in to manage notifications.");
  const { error } = await supabase
    .from("hrwala_notification_preferences")
    .upsert({ id: user.id, application_updates: enabled });
  if (error) throw new Error("Application email preferences could not be saved.");
}
