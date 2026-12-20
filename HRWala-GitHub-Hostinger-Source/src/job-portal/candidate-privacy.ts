import { supabase } from "../supabase";

export type CandidatePrivacy = { visibility: "applications" | "all"; showPhone: boolean };
export async function loadCandidatePrivacy(): Promise<CandidatePrivacy> {
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw new Error("Please sign in again to manage privacy.");
  const { data, error } = await supabase
    .from("hrwala_candidate_privacy")
    .select("visibility,show_phone")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (error) throw new Error("Your privacy settings could not be loaded. Please try again.");
  return {
    visibility: data?.visibility === "applications" ? "applications" : "all",
    showPhone: data?.show_phone === true,
  };
}
export async function saveCandidatePrivacy(settings: CandidatePrivacy): Promise<void> {
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw new Error("Please sign in again to manage privacy.");
  const changes = { visibility: settings.visibility, show_phone: settings.showPhone };
  const inserted = await supabase
    .from("hrwala_candidate_privacy")
    .insert({ id: auth.user.id, ...changes });
  if (!inserted.error) return;
  if (inserted.error.code !== "23505")
    throw new Error("Privacy settings could not be saved. Please try again.");
  const updated = await supabase
    .from("hrwala_candidate_privacy")
    .update(changes)
    .eq("id", auth.user.id)
    .select("id");
  if (updated.error || !updated.data?.length)
    throw new Error("Privacy settings could not be saved. Please try again.");
}
