import { supabase, publicDirectoryClient } from "../supabase";
import { formatProfileMonth, experiencePeriod } from "./applications";
import { loadProfilePhoto, profilePhotoUrl } from "./profile-photo";
import {
  ageFromBirthDate,
  displayBirthDate,
  formatCNIC,
  formatInternationalPhone,
} from "./personal-details";

export type ProfileRow = string[];

export type CandidateDirectoryRecord = {
  id: string;
  fullName: string;
  email: string;
  contact: string;
  city: string;
  country?: string;
  address2?: string;
  country2?: string;
  contactCountry?: string;
  whatsapp?: string;
  whatsappCountry?: string;
  cvSections?: string;
  gender: string;
  maritalStatus?: string;
  dependents?: string;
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
  profileComplete?: boolean;
  license?: string;
  availability?: string;
};

const LOCAL_DIRECTORY_KEY = "hrwala-candidate-directory";
export const CANDIDATES_EVENT = "hrwala-candidates-updated";
const DIRECTORY_CACHE_KEY = "hrwala-employee-cards-v1";

export function readCachedEmployeeDirectory(): CandidateDirectoryRecord[] {
  try {
    const raw =
      sessionStorage.getItem(DIRECTORY_CACHE_KEY) || localStorage.getItem(DIRECTORY_CACHE_KEY);
    const cached = JSON.parse(raw || "null");
    if (!cached || !Array.isArray(cached.records)) return [];
    const online = typeof navigator === "undefined" || navigator.onLine !== false;
    if (online && Date.now() - cached.savedAt > 60 * 60 * 1000) return [];
    return cached.records.filter(
      (row: CandidateDirectoryRecord) =>
        row &&
        typeof row.id === "string" &&
        typeof row.fullName === "string" &&
        row.profileComplete === true &&
        [
          row.academics,
          row.certifications,
          row.professions,
          row.experiences,
          row.expertise,
          row.skills,
        ].every(Array.isArray),
    );
  } catch {
    return [];
  }
}

export function cacheEmployeeDirectory(records: CandidateDirectoryRecord[]) {
  try {
    // Cache public cards only; account-specific contact/identity details are refreshed online.
    const cards = records.map((row) => ({
      ...row,
      email: "",
      contact: "",
      dob: "",
      cnic: "",
      address2: "",
      country2: "",
      cvSections: undefined,
    }));
    const serialized = JSON.stringify({ savedAt: Date.now(), records: cards });
    sessionStorage.setItem(DIRECTORY_CACHE_KEY, serialized);
    try {
      const compactCards = cards.slice(0, 200).map((row) => ({
        ...row,
        photoUrl:
          row.photoUrl && row.photoUrl.startsWith("data:") && row.photoUrl.length > 35000
            ? ""
            : row.photoUrl,
      }));
      localStorage.setItem(
        DIRECTORY_CACHE_KEY,
        JSON.stringify({ savedAt: Date.now(), records: compactCards }),
      );
    } catch {
      // Ignore localStorage quota limits
    }
  } catch {
    /* Browsing continues normally if the tab's cache is full. */
  }
}

function parseRows(value: unknown, kind = ""): ProfileRow[] {
  let parsed: unknown = value;
  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.map((entry) => {
    if (Array.isArray(entry)) return entry.map((cell) => String(cell ?? ""));
    if (!entry || typeof entry !== "object") return [];
    const row = entry as Record<string, string>;
    if (kind === "academic")
      return [
        row.degree,
        row.fieldOfStudy,
        row.institution,
        row.completionYear || row.completionTo || row.completionFrom,
      ].map((cell) => String(cell || ""));
    if (kind === "profession")
      return [row.profession, row.sector, row.experience].map((cell) => String(cell || ""));
    if (kind === "experience") {
      const duration = row.period || experiencePeriod(row.from || "", row.to || "");
      return [
        row.designation,
        row.organization,
        row.city,
        formatProfileMonth(row.from || "") || row.from,
        formatProfileMonth(row.to || "") || row.to,
        duration,
        row.expertise,
        row.country,
      ].map((cell) => String(cell || ""));
    }
    if (kind === "expertise")
      return [row.responsibility, row.details].map((cell) => String(cell || ""));
    if (kind === "skill")
      return [row.skill, row.tools, row.level, row.practiced, row.company].map((cell) =>
        String(cell || ""),
      );
    return [];
  });
}

function stripMarkup(cell: string): string {
  return (cell || "")
    .replace(/\u200B/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanRows(rows: ProfileRow[]): ProfileRow[] {
  return rows.filter((row) => row.some((cell) => stripMarkup(cell || "").length > 0));
}

export function buildCandidateRecord(
  id: string,
  payload: Record<string, unknown>,
  photoUrl = "",
  updatedAt = new Date().toISOString(),
  allowIncomplete = false,
): CandidateDirectoryRecord | null {
  if (!allowIncomplete && String(payload.profileComplete || "") !== "true") return null;
  const fullName = String(payload.fullName || "").trim();
  if (!fullName) return null;

  const academics = cleanRows(parseRows(payload.academics, "academic"));
  const certifications = cleanRows(parseRows(payload.certifications, "academic"));
  const professions = cleanRows(parseRows(payload.professionEntries, "profession"));
  const experiences = cleanRows(parseRows(payload.experiences, "experience"));
  const expertise = cleanRows(parseRows(payload.expertiseEntries, "expertise"));
  const skills = cleanRows(parseRows(payload.skillEntries, "skill"));

  const dob = String(payload.dob || "").trim();
  const headline =
    experiences[0]?.[0]?.trim() ||
    professions[0]?.[0]?.trim() ||
    academics[0]?.[1]?.trim() ||
    "Candidate";
  const sector = professions[0]?.[1]?.trim() || "";
  const experienceYears = professions[0]?.[2]?.trim() || experiences[0]?.[5]?.trim() || "";
  const educationLevel = academics[0]?.[0]?.trim() || "";

  return {
    id,
    fullName,
    email: String(payload.email || "").trim(),
    contact: formatInternationalPhone(
      String(payload.contact || "").trim(),
      String(payload.contactCountry || payload.country || "PK"),
    ),
    city: String(payload.city || "").trim(),
    country: String(payload.country || "").trim(),
    address2: String(payload.address2 || "").trim(),
    country2: String(payload.country2 || "").trim(),
    contactCountry: String(payload.contactCountry || "").trim(),
    whatsapp: String(payload.whatsapp || "").trim(),
    whatsappCountry: String(payload.whatsappCountry || "").trim(),
    cvSections:
      typeof payload.cvSections === "string"
        ? payload.cvSections
        : Array.isArray(payload.cvSections)
          ? JSON.stringify(payload.cvSections)
          : undefined,
    gender: String(payload.gender || "").trim(),
    maritalStatus: String(payload.maritalStatus || "").trim() || undefined,
    dependents: String(payload.dependents ?? "").trim() || undefined,
    dob: displayBirthDate(dob),
    age: dob ? ageFromBirthDate(dob) : String(payload.age || ""),
    availability: String(payload.availability || payload.noticePeriod || "").trim(),
    license: String(payload.license || payload.licenseRegistration || ""),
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
    profileComplete: String(payload.profileComplete || "") === "true",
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
        (item) =>
          item.id !== draftRecord.id &&
          item.email.toLowerCase() !== draftRecord.email.toLowerCase(),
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
async function saveOwnCandidateProfile(
  id: string,
  payload: Record<string, string>,
  photo: string | null,
) {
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
  const now = new Date().toISOString();
  // getSession reads the locally stored (auto-refreshed) session without an extra network round trip;
  // row-level security still verifies the token on the server when saving.
  const {
    data: { session },
  } = await supabase.auth.getSession().catch(() => ({ data: { session: null } }));
  const user = session?.user ?? null;
  const recordId = user?.id || payload.email || "local-candidate";
  const built = buildCandidateRecord(recordId, payload, photoUrl, now);
  if (built) saveLocalDirectoryEntry(built);

  if (!user || user.email?.toLowerCase() !== payload.email?.toLowerCase())
    throw new Error("Please sign in to save your profile.");
  const error = await saveOwnCandidateProfile(user.id, payload, photoUrl || null);
  if (error)
    throw new Error(
      "Your profile could not be saved online. Please try again so it is available on your other devices.",
    );
  window.dispatchEvent(new CustomEvent(CANDIDATES_EVENT));
}

export async function listCandidateDirectory(
  signal?: AbortSignal,
  onPage?: (records: CandidateDirectoryRecord[]) => void,
  options: { limit?: number } = {},
): Promise<CandidateDirectoryRecord[]> {
  const records: CandidateDirectoryRecord[] = [];
  const limit = options.limit === undefined ? Infinity : Math.max(0, Math.floor(options.limit));
  for (let offset = 0; records.length < limit && !signal?.aborted;) {
    const pageSize = Math.min(offset === 0 ? 24 : 100, limit - records.length);
    let query = supabase
      .from("hrwala_employee_directory")
      .select("id,payload,photo_data,updated_at")
      .eq("payload->>profileComplete", "true")
      .order("updated_at", { ascending: false })
      .order("id")
      .range(offset, offset + pageSize - 1);
    if (signal) query = query.abortSignal(signal);
    const { data, error } = await query;
    if (error) throw new Error("Employee profiles could not be loaded. Please try again.");
    for (const row of data || []) {
      const record = buildCandidateRecord(
        String(row.id),
        row.payload || {},
        row.photo_data || "",
        row.updated_at || "",
        false,
      );
      if (record) records.push(record);
    }
    if (!signal?.aborted) onPage?.([...records]);
    if (!data || data.length < pageSize) break;
    offset += pageSize;
  }
  return records;
}

/** Load the selected candidate's current original profile; the server applies viewer privacy. */
export async function loadCandidateDirectoryProfile(
  id: string,
  signal: AbortSignal,
  publicOnly = false,
) {
  const { data, error } = await (publicOnly ? publicDirectoryClient : supabase)
    .rpc("hrwala_candidate_profile", { p_candidate_id: id })
    .abortSignal(signal);
  if (error) throw new Error("The complete profile could not be loaded. Please try again.");
  const row = data?.[0];
  if (!row) return null;
  return buildCandidateRecord(
    String(row.id),
    row.payload || {},
    row.photo_data || "",
    row.updated_at || "",
  );
}
/** Restore an account profile, including legacy profiles saved with job applications. */
export async function loadOwnCandidateProfile(userId: string) {
  const { data, error } = await supabase
    .from("hrwala_candidate_profiles")
    .select("payload, photo_data")
    .eq("id", userId)
    .maybeSingle();
  if (error)
    throw new Error(
      "Your saved profile could not be loaded. Please retry before creating a new profile.",
    );
  const existing = data as { payload: Record<string, string>; photo_data: string | null } | null;
  if (String(existing?.payload?.profileComplete) === "true") {
    return { ...existing!, payload: { ...existing!.payload, profileComplete: "true" } };
  }

  // Preserve a newer completed profile on the original device before considering older applications.
  const {
    data: { session },
  } = await supabase.auth.getSession();
  let cached: Record<string, string> = {};
  try {
    cached = JSON.parse(localStorage.getItem("hrwala-candidate-draft") || "{}");
  } catch {
    /* No local profile. */
  }
  if (
    session?.user.id === userId &&
    cached?.profileComplete === "true" &&
    cached.email?.toLowerCase() === session.user.email?.toLowerCase()
  ) {
    const photo = await loadProfilePhoto(cached.email);
    const photoData = photo ? await profilePhotoUrl(photo) : "";
    await syncCandidateProfileToDirectory(cached, photoData);
    return { payload: cached, photo_data: photoData || null };
  }

  // Before profile sync existed, profile applications already stored the original draft.
  // Restrict recovery to this authenticated account; never search another user's email.
  for (let offset = 0; ; offset += 50) {
    const { data: applications, error: applicationError } = await supabase
      .from("hrwala_job_applications")
      .select("payload")
      .eq("candidate_id", userId)
      .eq("kind", "profile")
      .order("created_at", { ascending: false })
      .range(offset, offset + 49);
    if (applicationError)
      throw new Error("Unable to check your existing profile. Please try again.");
    for (const application of applications || []) {
      const snapshot = application.payload?.profile;
      const draft = snapshot?.draft;
      if (!draft || String(draft.profileComplete) !== "true" || !draft.fullName) continue;
      const payload = { ...draft, profileComplete: "true" } as Record<string, string>;
      const photo =
        typeof snapshot.photoUrl === "string" && !snapshot.photoUrl.startsWith("blob:")
          ? snapshot.photoUrl
          : null;
      const saveError = await saveOwnCandidateProfile(userId, payload, photo);
      if (saveError)
        throw new Error(
          "Your existing profile was found but could not be restored. Please try again.",
        );
      return { payload, photo_data: photo };
    }
    if (!applications || applications.length < 50) break;
  }
  return existing;
}
