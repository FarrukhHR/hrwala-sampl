import { supabase } from "../supabase";
import {
  loadProfilePhoto,
  profilePhotoUrl,
  storeProfilePhoto,
  dataUrlToFile,
} from "./profile-photo";
import type { EmployerProfileData } from "./EmployerProfile";

export type AppliedCompanyProfile = {
  profile: EmployerProfileData;
  logoUrl: string;
  bannerUrl: string;
};

export type AppliedCompanyFallback = {
  companyName?: string;
  city?: string;
  sector?: string;
};

export async function loadAppliedCompanyProfile(
  jobId: string,
  fallback?: AppliedCompanyFallback,
): Promise<AppliedCompanyProfile> {
  const { data, error } = await supabase.rpc("hrwala_applied_company_profile", { p_job_id: jobId });
  const rpcData = !error && data ? (data as AppliedCompanyProfile) : null;

  if (rpcData?.profile?.companyName) {
    let logoUrl = rpcData.logoUrl || "";
    if (!logoUrl) {
      const directory = await listEmployerProfiles().catch(() => []);
      const targetName = rpcData.profile.companyName.trim().toLowerCase();
      logoUrl =
        directory.find(
          (entry) => entry.logoUrl && entry.companyName.trim().toLowerCase() === targetName,
        )?.logoUrl || "";
    }
    return {
      profile: rpcData.profile,
      logoUrl,
      bannerUrl: rpcData.bannerUrl || "",
    };
  }

  const fallbackName = (fallback?.companyName || "").trim();
  if (fallbackName) {
    const directory = await listEmployerProfiles().catch(() => []);
    const targetName = fallbackName.toLowerCase();
    const logoUrl =
      directory.find(
        (entry) => entry.logoUrl && entry.companyName.trim().toLowerCase() === targetName,
      )?.logoUrl || "";

    return {
      profile: {
        companyName: fallbackName,
        contact: "",
        email: "",
        city: (fallback?.city || "").trim(),
        ntn: "",
        sector: (fallback?.sector || "").trim(),
        address: "",
        website: "",
        overview: "",
      },
      logoUrl,
      bannerUrl: "",
    };
  }

  throw new Error(
    "Company profile is unavailable. You can view it after applying for this company's job.",
  );
}

export type EmployerDirectoryRecord = {
  id: string;
  companyName: string;
  email: string;
  logoUrl: string;
};

async function requireAuthenticatedEmployerUser() {
  let result = await supabase.auth.getUser();
  if (result.data.user && !result.error) return result.data.user;
  if (result.error && (!result.error.status || result.error.status >= 500)) {
    throw new Error("Unable to verify your login. Please check your connection and try again.");
  }
  const { data } = await supabase.auth.getSession();
  if (data.session?.refresh_token) {
    const refreshed = await supabase.auth.refreshSession();
    if (refreshed.data.user && !refreshed.error) return refreshed.data.user;
    if (refreshed.data.session) {
      result = await supabase.auth.getUser();
      if (result.data.user && !result.error) return result.data.user;
    }
  }
  if (data.session?.user) return data.session.user;
  throw new Error("Please sign in to save your company profile.");
}

async function optimizeImageDataUrl(
  dataUrl: string,
  maxWidth: number,
  maxHeight: number,
): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith("data:image/") || dataUrl.length <= 450_000) {
    return dataUrl;
  }
  if (typeof document === "undefined" || typeof Image === "undefined") {
    return dataUrl;
  }
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Image decode failed"));
      img.src = dataUrl;
    });
    const naturalW = img.naturalWidth || maxWidth;
    const naturalH = img.naturalHeight || maxHeight;
    const scale = Math.min(1, maxWidth / naturalW, maxHeight / naturalH);
    const targetW = Math.max(1, Math.round(naturalW * scale));
    const targetH = Math.max(1, Math.round(naturalH * scale));
    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return dataUrl;
    ctx.drawImage(img, 0, 0, targetW, targetH);
    const webp = canvas.toDataURL("image/webp", 0.86);
    if (webp.startsWith("data:image/webp") && webp.length < dataUrl.length) {
      return webp;
    }
    const isPng = /^data:image\/png/i.test(dataUrl);
    const fallback = isPng ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.86);
    return fallback.length < dataUrl.length ? fallback : dataUrl;
  } catch {
    return dataUrl;
  }
}

async function resolveLocalEmployerBanner(
  payloadEmail: string,
  accountEmail: string,
): Promise<string> {
  const keys = Array.from(
    new Set(
      [payloadEmail, accountEmail]
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)
        .map((email) => `employer-banner:${email}`),
    ),
  );
  for (const key of keys) {
    const blob = await loadProfilePhoto(key).catch(() => undefined);
    if (blob) {
      const url = await profilePhotoUrl(blob).catch(() => "");
      if (url) return url;
    }
  }
  return "";
}

async function resolveLocalEmployerLogo(
  payloadEmail: string,
  accountEmail: string,
): Promise<string> {
  const keys = Array.from(
    new Set(
      [payloadEmail, accountEmail]
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)
        .map((email) => `employer-logo:${email}`),
    ),
  );
  for (const key of keys) {
    const blob = await loadProfilePhoto(key).catch(() => undefined);
    if (blob) {
      const url = await profilePhotoUrl(blob).catch(() => "");
      if (url) return url;
    }
  }
  return "";
}

function hasEmployerProfileFields(payload?: Record<string, unknown> | null): boolean {
  if (!payload || typeof payload !== "object") return false;
  if (String(payload.profileComplete || "") === "true") return true;
  const company = String(payload.companyName || "").trim();
  if (!company) return false;
  return ["contact", "city", "sector", "address", "website", "overview"].some(
    (key) => String(payload[key] || "").trim().length > 0,
  );
}

export async function syncEmployerProfile(
  payload: Record<string, string>,
  logoUrl = "",
  explicitBannerUrl = "",
): Promise<void> {
  const user = await requireAuthenticatedEmployerUser();
  const accountEmail = (user.email || "").trim();

  // Ensure account_roles trigger has registered 'employer' before restrictive RLS checks run.
  if (!user.user_metadata?.portal_role) {
    await supabase.auth.updateUser({ data: { portal_role: "employer" } }).catch(() => {});
  }

  const rawBanner =
    explicitBannerUrl ||
    payload.bannerUrl ||
    (await resolveLocalEmployerBanner(payload.email || "", accountEmail));
  const rawLogo = logoUrl || (await resolveLocalEmployerLogo(payload.email || "", accountEmail));

  const [compactLogo, compactBanner] = await Promise.all([
    optimizeImageDataUrl(rawLogo, 800, 800),
    optimizeImageDataUrl(rawBanner, 2034, 254),
  ]);

  const changes = {
    payload: {
      ...payload,
      email: (payload.email || accountEmail).trim(),
      ...(accountEmail ? { accountEmail } : {}),
      bannerUrl: compactBanner,
    },
    logo_data: compactLogo || null,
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
    if (updated.error) {
      throw new Error(
        "Your company profile could not be saved online. Please try again so it is available on your other devices.",
      );
    }
  } else if (inserted.error) {
    throw new Error(
      "Your company profile could not be saved online. Please try again so it is available on your other devices.",
    );
  }
}

export async function loadOwnEmployerProfile(userId: string): Promise<{
  payload: Record<string, string>;
  logo_data: string | null;
} | null> {
  const { data, error } = await supabase
    .from("hrwala_employer_profiles")
    .select("payload, logo_data")
    .eq("id", userId)
    .maybeSingle();
  if (error) {
    throw new Error(
      "Your saved company profile could not be loaded. Please check your connection and retry.",
    );
  }

  const existing = data as { payload: Record<string, unknown>; logo_data: string | null } | null;
  if (existing && hasEmployerProfileFields(existing.payload)) {
    const normalizedPayload: Record<string, string> = {};
    for (const [key, val] of Object.entries(existing.payload)) {
      if (val !== null && val !== undefined) {
        normalizedPayload[key] = typeof val === "string" ? val : String(val);
      }
    }
    const isComplete =
      String(existing.payload.profileComplete || "") === "true" ||
      ["companyName", "contact", "city", "sector", "address", "website", "overview"].every(
        (key) => String(existing.payload[key] || "").trim().length > 0,
      );
    if (isComplete) {
      normalizedPayload.profileComplete = "true";
    }
    return {
      payload: normalizedPayload,
      logo_data: existing.logo_data || null,
    };
  }

  // Backfill a completed profile cached on the original device so other devices immediately receive it.
  const {
    data: { session },
  } = await supabase.auth.getSession().catch(() => ({ data: { session: null } }));
  let cached: Record<string, string> = {};
  try {
    const parsed = JSON.parse(localStorage.getItem("hrwala-employer-draft") || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      cached = parsed as Record<string, string>;
    }
  } catch {
    // Ignore malformed local cache
  }
  const authEmail = (session?.user?.email || "").trim().toLowerCase();
  const cachedOwner = (cached.accountEmail || cached.email || "").trim().toLowerCase();
  const sameAccountOnOriginalDevice =
    session?.user?.id === userId &&
    String(cached.profileComplete || "") === "true" &&
    Boolean(authEmail) &&
    (cachedOwner === authEmail ||
      (!cached.accountEmail &&
        localStorage.getItem("hrwala-portal-role") === "employer" &&
        Boolean(cached.companyName)));

  if (sameAccountOnOriginalDevice) {
    const [logoData, bannerData] = await Promise.all([
      resolveLocalEmployerLogo(cached.email || "", authEmail),
      resolveLocalEmployerBanner(cached.email || "", authEmail),
    ]);
    const syncedPayload = {
      ...cached,
      accountEmail: authEmail,
      profileComplete: "true",
      ...(bannerData ? { bannerUrl: bannerData } : {}),
    };
    await syncEmployerProfile(syncedPayload, logoData, bannerData).catch(() => {});
    return {
      payload: syncedPayload,
      logo_data: logoData || null,
    };
  }

  // Legacy fallback: recover known company details from any job already published by this employer account.
  const { data: postedJobs } = await supabase
    .from("hrwala_jobs")
    .select("payload")
    .eq("employer_id", userId)
    .order("created_at", { ascending: false })
    .limit(1);
  const latestJob = postedJobs?.[0]?.payload as Record<string, unknown> | undefined;
  if (latestJob && typeof latestJob.companyName === "string" && latestJob.companyName.trim()) {
    const directory = await listEmployerProfiles().catch(() => []);
    const matchedLogo =
      directory.find((item) => item.id === userId && item.logoUrl)?.logoUrl ||
      directory.find(
        (item) =>
          item.logoUrl &&
          item.companyName.trim().toLowerCase() ===
            latestJob.companyName!.toString().trim().toLowerCase(),
      )?.logoUrl ||
      null;
    return {
      payload: {
        companyName: String(latestJob.companyName || "").trim(),
        country: String(latestJob.country || "").trim(),
        city: String(latestJob.location || "").trim(),
        sector: String(latestJob.industry || "").trim(),
        email: session?.user?.email || "",
        ...(authEmail ? { accountEmail: authEmail } : {}),
      },
      logo_data: matchedLogo,
    };
  }

  if (existing?.payload) {
    const partial: Record<string, string> = {};
    for (const [key, val] of Object.entries(existing.payload)) {
      if (typeof val === "string") partial[key] = val;
    }
    return { payload: partial, logo_data: existing.logo_data || null };
  }

  return null;
}

export async function listEmployerProfiles(): Promise<EmployerDirectoryRecord[]> {
  const { data, error } = await supabase
    .from("hrwala_employer_logos")
    .select("id,company_name,logo_data");
  if (error) return [];
  return (data || [])
    .map((row) => ({
      id: row.id,
      companyName: String(row.company_name || ""),
      email: "",
      logoUrl: String(row.logo_data || ""),
    }))
    .filter((profile) => profile.companyName);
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
      directory.find((profile) => profile.id === employerId && profile.logoUrl)?.logoUrl ||
      (normalizedName
        ? directory.find(
            (profile) =>
              Boolean(profile.logoUrl) &&
              profile.companyName.trim().toLowerCase() === normalizedName,
          )?.logoUrl || ""
        : "");
    if (remoteLogo) {
      if (remoteLogo.startsWith("data:")) {
        const logoFile = dataUrlToFile(remoteLogo, "employer-logo");
        if (logoFile) void storeProfilePhoto(cacheKey, logoFile).catch(() => {});
      } else {
        void fetch(remoteLogo)
          .then((response) => response.blob())
          .then((blob) =>
            storeProfilePhoto(cacheKey, new File([blob], "employer-logo", { type: blob.type })),
          )
          .catch(() => {});
      }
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
