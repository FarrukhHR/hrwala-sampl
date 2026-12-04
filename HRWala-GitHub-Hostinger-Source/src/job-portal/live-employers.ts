import { supabase } from "../supabase";
import { loadProfilePhoto, profilePhotoUrl, storeProfilePhoto } from "./profile-photo";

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
    .from("hrwala_employer_logos")
    .select("id,company_name,logo_data");
  if (error) return [];
  return (data || [])
    .map(row => ({
      id: row.id,
      companyName: String(row.company_name || ""),
      email: "",
      logoUrl: String(row.logo_data || ""),
    }))
    .filter(profile => profile.companyName);
}

export async function resolveEmployerLogo(
  userId: string,
  applicationId: string,
  employerId: string,
  companyName: string,
): Promise<string> {
  try {
    const cacheKey = `conversation-logo:${userId}:${applicationId}`;
    const cached = await loadProfilePhoto(cacheKey).catch(() => undefined);
    if (cached) {
      const cachedUrl = await profilePhotoUrl(cached).catch(() => "");
      if (cachedUrl) return cachedUrl;
    }

    const directory = await listEmployerProfiles();
    const normalizedName = companyName.trim().toLowerCase();
    const remoteLogo =
      directory.find(profile => profile.id === employerId && profile.logoUrl)?.logoUrl ||
      (normalizedName
        ? directory.find(
            profile =>
              Boolean(profile.logoUrl) &&
              profile.companyName.trim().toLowerCase() === normalizedName,
          )?.logoUrl || ""
        : "");
    if (remoteLogo) {
      void fetch(remoteLogo)
        .then(response => response.blob())
        .then(blob =>
          storeProfilePhoto(cacheKey, new File([blob], "employer-logo", { type: blob.type })),
        )
        .catch(() => {});
      return remoteLogo;
    }

    const employerDraft = JSON.parse(localStorage.getItem("hrwala-employer-draft") || "{}");
    const employerEmail =
      typeof employerDraft?.email === "string" ? employerDraft.email.toLowerCase() : "";
    const employerName =
      typeof employerDraft?.companyName === "string"
        ? employerDraft.companyName.trim().toLowerCase()
        : "";
    if (employerName && employerName === normalizedName) {
      const logoBlob = await loadProfilePhoto(`employer-logo:${employerEmail || "default"}`).catch(
        () => undefined,
      );
      if (logoBlob) return await profilePhotoUrl(logoBlob).catch(() => "");
    }
  } catch {
    // Fallback gracefully to initials when no logo can be loaded.
  }
  return "";
}
