import { supabase } from "../supabase";
import { loadProfilePhoto, profilePhotoUrl } from "./profile-photo";
import { ageFromBirthDate, displayBirthDate, formatCNIC, formatPhone } from "./personal-details";

export type ProfileRow = string[];

export type CandidateDirectoryRecord = {
  id: string;
  fullName: string;
  email: string;
  contact: string;
  city: string;
  gender: string;
  dob: string;
  age: string;
  cnic: string;
  photoUrl: string;
  videoUrl?: string;
  headline: string;
  sector: string;
  experienceYears: string;
  educationLevel: string;
  academics: ProfileRow[];
  certifications: ProfileRow[];
  professions: ProfileRow[];
  experiences: ProfileRow[];
  expertise: ProfileRow[];
  skills: ProfileRow[];
  updatedAt: string;
};

const LOCAL_DIRECTORY_KEY = "hrwala-candidate-directory";
export const CANDIDATES_EVENT = "hrwala-candidates-updated";

function parseRows(value: unknown): ProfileRow[] {
  if (Array.isArray(value)) {
    return value.filter((row): row is ProfileRow => Array.isArray(row));
  }
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed)
        ? parsed.filter((row): row is ProfileRow => Array.isArray(row))
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

function cleanRows(rows: ProfileRow[]): ProfileRow[] {
  return rows.filter((row) => row.some((cell) => (cell || "").trim().length > 0));
}

export function buildCandidateRecord(
  id: string,
  payload: Record<string, unknown>,
  photoUrl = "",
  updatedAt = new Date().toISOString(),
): CandidateDirectoryRecord | null {
  if (String(payload.profileComplete || "") !== "true") return null;
  const fullName = String(payload.fullName || "").trim();
  if (!fullName) return null;

  const academics = cleanRows(parseRows(payload.academics));
  const certifications = cleanRows(parseRows(payload.certifications));
  const professions = cleanRows(parseRows(payload.professionEntries));
  const experiences = cleanRows(parseRows(payload.experiences));
  const expertise = cleanRows(parseRows(payload.expertiseEntries));
  const skills = cleanRows(parseRows(payload.skillEntries));

  const dob = String(payload.dob || "").trim();
  const headline =
    experiences[0]?.[0]?.trim() ||
    professions[0]?.[0]?.trim() ||
    academics[0]?.[1]?.trim() ||
    "Candidate";
  const sector = professions[0]?.[1]?.trim() || "";
  const experienceYears =
    professions[0]?.[2]?.trim() ||
    experiences[0]?.[5]?.trim() ||
    "";
  const educationLevel = academics[0]?.[0]?.trim() || "";

  return {
    id,
    fullName,
    email: String(payload.email || "").trim(),
    contact: formatPhone(String(payload.contact || "").trim()),
    city: String(payload.city || "").trim(),
    gender: String(payload.gender || "").trim(),
    dob: displayBirthDate(dob),
    age: ageFromBirthDate(dob),
    cnic: formatCNIC(String(payload.cnic || "").trim()),
    photoUrl: photoUrl || String(payload.photoUrl || "").trim(),
    videoUrl: String(payload.videoUrl || "").trim() || undefined,
    headline,
    sector,
    experienceYears,
    educationLevel,
    academics,
    certifications,
    professions,
    experiences,
    expertise,
    skills,
    updatedAt,
  };
}

function readLocalDirectory(): CandidateDirectoryRecord[] {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_DIRECTORY_KEY) || "[]");
    const list = Array.isArray(raw) ? (raw as CandidateDirectoryRecord[]) : [];
    const currentDraft = JSON.parse(localStorage.getItem("hrwala-candidate-draft") || "{}");
    const draftRecord =
      currentDraft && typeof currentDraft === "object"
        ? buildCandidateRecord(
            String(currentDraft.email || "local-candidate"),
            currentDraft as Record<string, unknown>,
            String(currentDraft.photoUrl || ""),
          )
        : null;
    if (draftRecord) {
      const filtered = list.filter(
        (item) => item.id !== draftRecord.id && item.email.toLowerCase() !== draftRecord.email.toLowerCase(),
      );
      return [draftRecord, ...filtered];
    }
    return list;
  } catch {
    return [];
  }
}

function saveLocalDirectoryEntry(record: CandidateDirectoryRecord) {
  try {
    const current = readLocalDirectory().filter(
      (item) => item.id !== record.id && item.email.toLowerCase() !== record.email.toLowerCase(),
    );
    localStorage.setItem(LOCAL_DIRECTORY_KEY, JSON.stringify([record, ...current].slice(0, 100)));
  } catch {
    // Ignore localStorage quota issues when storing fallback directory entries.
  }
}

// ON CONFLICT upsert also requests UPDATE permission for the primary key.
// Keep ownership immutable and only update the columns granted by our migration.
async function saveOwnCandidateProfile(id: string, payload: Record<string,string>, photo: string | null) {
  const changes = { payload, photo_data: photo, updated_at: new Date().toISOString() };
  const inserted = await supabase.from("hrwala_candidate_profiles").insert({ id, ...changes });
  if (inserted.error?.code !== "23505") return inserted.error;
  const updated = await supabase.from("hrwala_candidate_profiles").update(changes).eq("id", id);
  return updated.error;
}

export async function syncCandidateProfileToDirectory(
  payload: Record<string, string>,
  photoUrl = "",
): Promise<void> {
  if (payload.profileComplete !== "true") return;
  const now = new Date().toISOString();
  const {
    data: { user },
  } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
  const recordId = user?.id || payload.email || "local-candidate";
  const built = buildCandidateRecord(recordId, payload, photoUrl, now);
  if (built) saveLocalDirectoryEntry(built);

  if (!user || user.email?.toLowerCase() !== payload.email?.toLowerCase()) throw new Error("Please sign in to save your profile.");
  const error = await saveOwnCandidateProfile(user.id, payload, photoUrl || null);
  if (error) throw new Error("Your profile could not be saved online. Please try again so it is available on your other devices.");
  window.dispatchEvent(new CustomEvent(CANDIDATES_EVENT));
}

export async function listCandidateDirectory(signal?: AbortSignal): Promise<CandidateDirectoryRecord[]> {
  const localRecords = readLocalDirectory();
  const remoteRecords: CandidateDirectoryRecord[] = [];
  try {
    for (let offset = 0; ; offset += 500) {
      let query = supabase
        .from("hrwala_candidate_profiles")
        .select("id, payload, photo_data, updated_at")
        .order("updated_at", { ascending: false })
        .range(offset, offset + 499);
      if (signal) query = query.abortSignal(signal);
      const { data, error } = await query;
      if (error) throw error;
      for (const row of data || []) {
        const record = buildCandidateRecord(
          String(row.id),
          (row.payload || {}) as Record<string, unknown>,
          typeof row.photo_data === "string" ? row.photo_data : "",
          String(row.updated_at || ""),
        );
        if (record) remoteRecords.push(record);
      }
      if (!data || data.length < 500) break;
    }
  } catch {
    // Table may not be migrated yet; continue to fallback sources below.
  }

  // Fallback: merge candidate profile snapshots from applications visible to the signed-in employer.
  try {
    let appQuery = supabase
      .from("hrwala_job_applications")
      .select("candidate_id, payload, created_at")
      .order("created_at", { ascending: false })
      .range(0, 499);
    if (signal) appQuery = appQuery.abortSignal(signal);
    const { data: appRows } = await appQuery;
    const seenIds = new Set(remoteRecords.map((r) => r.email.toLowerCase() || r.id));
    for (const row of appRows || []) {
      const p = (row.payload || {}) as Record<string, unknown>;
      const profile = (p.profile || {}) as Record<string, unknown>;
      const draft = (profile.draft || {}) as Record<string, unknown>;
      const mergedPayload: Record<string, unknown> = {
        ...draft,
        fullName: draft.fullName || p.candidateName || "",
        email: draft.email || p.candidateEmail || "",
        city: draft.city || p.candidateCity || "",
        academics: profile.academics || draft.academics || [],
        certifications: profile.certifications || draft.certifications || [],
        professionEntries: profile.professions || draft.professionEntries || [],
        experiences: profile.experiences || draft.experiences || [],
        expertiseEntries: profile.expertise || draft.expertiseEntries || [],
        skillEntries: profile.skills || draft.skillEntries || [],
        profileComplete: "true",
      };
      const photo = String(profile.photoUrl || p.avatarUrl || "");
      const rec = buildCandidateRecord(
        String(row.candidate_id || mergedPayload.email || ""),
        mergedPayload,
        photo,
        String(row.created_at || ""),
      );
      if (rec) {
        const key = rec.email.toLowerCase() || rec.id;
        if (!seenIds.has(key)) {
          seenIds.add(key);
          remoteRecords.push(rec);
        }
      }
    }
  } catch {
    // Ignore if applications cannot be queried.
  }

  const seen = new Set(remoteRecords.map((r) => r.email.toLowerCase() || r.id));
  for (const local of localRecords) {
    const key = local.email.toLowerCase() || local.id;
    if (!seen.has(key)) remoteRecords.push(local);
  }
  return remoteRecords;
}

/** Restore an account profile, including legacy profiles saved with job applications. */
export async function loadOwnCandidateProfile(userId: string) {
  const { data, error } = await supabase.from("hrwala_candidate_profiles")
    .select("payload, photo_data").eq("id", userId).maybeSingle();
  if (error) throw new Error("Your saved profile could not be loaded. Please retry before creating a new profile.");
  const existing = data as { payload: Record<string,string>; photo_data: string | null } | null;
  if (String(existing?.payload?.profileComplete) === "true") {
    return { ...existing!, payload: { ...existing!.payload, profileComplete: "true" } };
  }

  // Preserve a newer completed profile on the original device before considering older applications.
  const { data: { session } } = await supabase.auth.getSession();
  let cached: Record<string,string> = {};
  try { cached = JSON.parse(localStorage.getItem("hrwala-candidate-draft") || "{}"); } catch { /* No local profile. */ }
  if (session?.user.id === userId && cached?.profileComplete === "true" &&
      cached.email?.toLowerCase() === session.user.email?.toLowerCase()) {
    const photo = await loadProfilePhoto(cached.email);
    const photoData = photo ? await profilePhotoUrl(photo) : "";
    await syncCandidateProfileToDirectory(cached, photoData);
    return { payload: cached, photo_data: photoData || null };
  }

  // Before profile sync existed, profile applications already stored the original draft.
  // Restrict recovery to this authenticated account; never search another user's email.
  for (let offset = 0; ; offset += 50) {
    const { data: applications, error: applicationError } = await supabase.from("hrwala_job_applications")
      .select("payload").eq("candidate_id", userId).eq("kind", "profile")
      .order("created_at", { ascending: false }).range(offset, offset + 49);
    if (applicationError) throw new Error("Unable to check your existing profile. Please try again.");
    for (const application of applications || []) {
      const snapshot = application.payload?.profile;
      const draft = snapshot?.draft;
      if (!draft || String(draft.profileComplete) !== "true" || !draft.fullName) continue;
      const payload = { ...draft, profileComplete: "true" } as Record<string,string>;
      const photo = typeof snapshot.photoUrl === "string" && !snapshot.photoUrl.startsWith("blob:") ? snapshot.photoUrl : null;
      const saveError = await saveOwnCandidateProfile(userId, payload, photo);
      if (saveError) throw new Error("Your existing profile was found but could not be restored. Please try again.");
      return { payload, photo_data: photo };
    }
    if (!applications || applications.length < 50) break;
  }
  return existing;
}
