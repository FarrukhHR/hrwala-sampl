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

export type ActivityEmailPreferences = { application_updates: boolean; message_updates: boolean };
export async function loadActivityEmailPreferences(): Promise<ActivityEmailPreferences | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in to manage notifications.");
  const { data, error } = await supabase
    .from("hrwala_notification_preferences")
    .select("application_updates,message_updates")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw new Error("Email preferences could not be loaded.");
  return data
    ? {
        application_updates: data.application_updates !== false,
        message_updates: data.message_updates !== false,
      }
    : null;
}
export async function saveActivityEmailPreferences(patch: Partial<ActivityEmailPreferences>) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in to manage notifications.");
  const { error } = await supabase
    .from("hrwala_notification_preferences")
    .upsert({ id: user.id, ...patch });
  if (error) throw new Error("Email preferences could not be saved.");
}
