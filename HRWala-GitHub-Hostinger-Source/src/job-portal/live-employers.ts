import { supabase } from "../supabase";

export type EmployerDirectoryRecord = {
  id: string;
  companyName: string;
  email: string;
  logoUrl: string;
};

export async function syncEmployerProfile(
  payload: Record<string, string>,
  logoUrl = "",
): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || user.email?.toLowerCase() !== payload.email?.toLowerCase()) {
    throw new Error("Please sign in to save your company profile.");
  }
  const changes = {
    payload,
    logo_data: logoUrl || null,
    updated_at: new Date().toISOString(),
  };
  const inserted = await supabase
    .from("hrwala_employer_profiles")
    .insert({ id: user.id, ...changes });
  if (inserted.error?.code === "23505") {
    const updated = await supabase
      .from("hrwala_employer_profiles")
      .update(changes)
      .eq("id", user.id);
    if (updated.error) throw new Error("Company profile could not be saved online.");
  } else if (inserted.error) {
    throw new Error("Company profile could not be saved online.");
  }
}

export async function listEmployerProfiles(): Promise<EmployerDirectoryRecord[]> {
  const { data, error } = await supabase
    .from("hrwala_employer_profiles")
    .select("id,payload,logo_data");
  if (error) return [];
  return (data || [])
    .map(row => ({
      id: row.id,
      companyName: String(row.payload?.companyName || ""),
      email: String(row.payload?.email || ""),
      logoUrl: String(row.logo_data || ""),
    }))
    .filter(profile => profile.companyName);
}
