import type { PostedJobRecord } from "./EmployerJobPost";
import { subscribeApplicationUpdates } from "./application-updates";
import { normalizePersonalDetails } from "./personal-details";
import { loadProfilePhoto, profilePhotoUrl } from "./profile-photo";

export type ApplicationStatus =
  | "Applied"
  | "Viewed"
  | "Shortlisted"
  | "Interviewed"
  | "Hired"
  | "Rejected";

export const APPLICATION_STATUSES: readonly ApplicationStatus[] = [
  "Applied",
  "Viewed",
  "Shortlisted",
  "Interviewed",
  "Hired",
  "Rejected",
];

export type ApplicationStatusMeta = {
  label: string;
  dotColor: string;
  pillBg: string;
  pillText: string;
  caretSrc?: string;
};

export const APPLICATION_STATUS_META: Record<ApplicationStatus, ApplicationStatusMeta> = {
  Applied: {
    label: "Applied",
    dotColor: "#d80006",
    pillBg: "#fde8e8",
    pillText: "#b91c1c",
  },
  Viewed: {
    label: "Viewed",
    dotColor: "#002fdb",
    pillBg: "#d2d2ff",
    pillText: "#1d5cbd",
    caretSrc: "/assets/portal-account/ats-caret-viewed.svg",
  },
  Shortlisted: {
    label: "Shortlisted",
    dotColor: "#8b0cd9",
    pillBg: "#f4e5f3",
    pillText: "#532165",
    caretSrc: "/assets/portal-account/ats-caret-shortlisted.svg",
  },
  Interviewed: {
    label: "Interviewed",
    dotColor: "#dd7738",
    pillBg: "#f4f0ed",
    pillText: "#dd7738",
    caretSrc: "/assets/portal-account/ats-caret-interview.svg",
  },
  Hired: {
    label: "Hired",
    dotColor: "#216540",
    pillBg: "#e5f4eb",
    pillText: "#216540",
    caretSrc: "/assets/portal-account/ats-caret-hired.svg",
  },
  Rejected: {
    label: "Rejected",
    dotColor: "#64748b",
    pillBg: "#edf0f4",
    pillText: "#556372",
  },
};

export type CandidateProfileSnapshot = {
  draft: Record<string, string>;
  photoUrl: string;
  videoUrl?: string;
  academics: string[][];
  certifications: string[][];
  professions: string[][];
  experiences: string[][];
  expertise: string[][];
  skills: string[][];
  sector: string;
  experienceYears: number;
  educationLevel: string;
  license: string;
};

export type JobApplication = {
  jobSnapshot?: PostedJobRecord;
  submissionKind?: "profile" | "cv";
  cvPath?: string;
  candidateId?: string;
  employerId?: string;
  remote?: boolean;
  id: string;
  jobId: string;
  jobTitle: string;
  jobCategory: string;
  companyName: string;
  jobLocation: string;
  appliedDate: string;
  appliedAt?: string;
  status: ApplicationStatus;
  candidateSource: "self" | "sample";
  candidateName: string;
  candidateEmail: string;
  candidateCity: string;
  candidateHeadline: string;
  avatarUrl?: string;
  profile: CandidateProfileSnapshot;
};

const STORAGE_KEY = "hrwala-applications";
const CANDIDATE_DRAFT_KEY = "hrwala-candidate-draft";

export function formatProfileMonth(value: string) {
  if (!/^\d{4}-\d{2}$/.test(value)) return "";
  const [year, month] = value.split("-").map(Number);
  if (month < 1 || month > 12) return "";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

export function experiencePeriod(from: string, to: string) {
  if (!/^\d{4}-\d{2}$/.test(from) || !/^\d{4}-\d{2}$/.test(to) || to < from) return "";
  const [startYear, startMonth] = from.split("-").map(Number);
  const [endYear, endMonth] = to.split("-").map(Number);
  const months = (endYear - startYear) * 12 + endMonth - startMonth;
  const years = Math.floor(months / 12);
  const remainder = months % 12;
  return [
    years ? `${years} ${years === 1 ? "year" : "years"}` : "",
    remainder || !years ? `${remainder} ${remainder === 1 ? "month" : "months"}` : "",
  ]
    .filter(Boolean)
    .join(", ");
}

function safeParseArray(raw: string | undefined): Array<Record<string, string>> {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is Record<string, string> =>
      Boolean(entry && typeof entry === "object"),
    );
  } catch {
    return [];
  }
}

function inferEducationLevel(academics: string[][]): string {
  const joined = academics
    .map((row) => row[0] || "")
    .join(" ")
    .toLowerCase();
  if (/phd|doctor|postdoc/.test(joined)) return "PhD";
  if (/master|ms\b|m\.s|mba|ma\b|msc|mphil|mcom|med|llm|mcs/.test(joined)) return "Master's";
  if (/bachelor|bs\b|b\.s|ba\b|bsc|bba|bcom|be\b|beng|llb|mbbs|pharm/.test(joined))
    return "Bachelor's";
  if (/intermediate|hssc|a levels|fsc|fa\b|ics|icom|diploma|dae/.test(joined))
    return "Intermediate";
  if (/matric|ssc|o levels/.test(joined)) return "Matric";
  return "";
}

function parseExperienceYears(
  professions: string[][],
  experiencesRaw: Array<Record<string, string>>,
): number {
  const text = professions.map((row) => row[2] || "").join(" ");
  const yearMatch = /(\d+(?:\.\d+)?)\s*year/i.exec(text);
  if (yearMatch) return Number(yearMatch[1]) || 0;
  let totalMonths = 0;
  for (const exp of experiencesRaw) {
    if (
      /^\d{4}-\d{2}$/.test(exp.from || "") &&
      /^\d{4}-\d{2}$/.test(exp.to || "") &&
      exp.to >= exp.from
    ) {
      const [sy, sm] = exp.from.split("-").map(Number);
      const [ey, em] = exp.to.split("-").map(Number);
      totalMonths += (ey - sy) * 12 + (em - sm);
    }
  }
  return Math.round((totalMonths / 12) * 10) / 10;
}

export function buildSelfCandidateSnapshot(): {
  name: string;
  email: string;
  city: string;
  headline: string;
  snapshot: CandidateProfileSnapshot;
} {
  let rawObj: Record<string, string> = {};
  try {
    const parsed = JSON.parse(localStorage.getItem(CANDIDATE_DRAFT_KEY) || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      rawObj = parsed as Record<string, string>;
    }
  } catch {
    rawObj = {};
  }

  const draft = normalizePersonalDetails(rawObj);

  const academicsRaw = safeParseArray(draft.academics);
  const academics = academicsRaw.length
    ? academicsRaw.map((row) => [
        row.degree || "",
        row.fieldOfStudy || "",
        row.institution || "",
        row.completionYear || row.completionTo || row.completionFrom || "",
      ])
    : draft.degree || draft.fieldOfStudy || draft.institution
      ? [
          [
            draft.degree || "",
            draft.fieldOfStudy || "",
            draft.institution || "",
            draft.graduationYear || "",
          ],
        ]
      : [];

  const certRaw = safeParseArray(draft.certifications);
  const certifications = certRaw.map((row) => [
    row.degree || "",
    row.fieldOfStudy || "",
    row.institution || "",
    row.completionYear || row.completionTo || row.completionFrom || "",
  ]);

  const profRaw = safeParseArray(draft.professionEntries);
  const professions = profRaw.length
    ? profRaw
        .filter((row) => Object.values(row).some((val) => typeof val === "string" && val.trim()))
        .map((row) => [row.profession || "", row.sector || "", row.experience || ""])
    : draft.profession
      ? [[draft.profession, "", ""]]
      : [];

  const expRaw = safeParseArray(draft.experiences);
  const experiences = expRaw.length
    ? expRaw
        .filter((row) => Object.values(row).some((val) => typeof val === "string" && val.trim()))
        .map((row) => [
          row.designation || "",
          row.organization || "",
          row.city || "",
          formatProfileMonth(row.from || ""),
          formatProfileMonth(row.to || ""),
          experiencePeriod(row.from || "", row.to || ""),
          row.expertise || "",
          row.country || "",
        ])
    : draft.role || draft.company
      ? [[draft.role || "", draft.company || "", "", "", "", ""]]
      : [];

  const expertiseRaw = safeParseArray(draft.expertiseEntries);
  const expertise = expertiseRaw.length
    ? expertiseRaw.map((row) => [row.responsibility || "", row.details || ""])
    : draft.expertise
      ? [[draft.expertise, ""]]
      : [];

  const skillRaw = safeParseArray(draft.skillEntries);
  const skills = skillRaw.length
    ? skillRaw.map((row) => [
        row.skill || "",
        row.tools || "",
        row.level || "",
        row.practiced || "",
        row.company || "",
      ])
    : draft.skills
      ? [[draft.skills, "", "", ""]]
      : [];

  const name = draft.fullName?.trim() || "HRwala Candidate";
  const email = draft.email?.trim() || "";
  const city = draft.city?.trim() || "Lahore";
  const headline =
    experiences[0]?.[0]?.trim() ||
    professions[0]?.[0]?.trim() ||
    skills[0]?.[0]?.trim() ||
    "Candidate";
  const sector = professions[0]?.[1]?.trim() || "Design";
  const educationLevel = inferEducationLevel(academics);
  const experienceYears = parseExperienceYears(professions, expRaw);

  return {
    name,
    email,
    city,
    headline,
    snapshot: {
      draft,
      photoUrl: "",
      academics,
      certifications,
      professions,
      experiences,
      expertise,
      skills,
      sector,
      experienceYears,
      educationLevel,
      license: "",
    },
  };
}

export async function loadSelfCandidatePhoto(): Promise<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(CANDIDATE_DRAFT_KEY) || "{}");
    const email = typeof raw?.email === "string" ? raw.email.trim() : "";
    if (!email) return "";
    const blob = await loadProfilePhoto(email);
    return blob ? await profilePhotoUrl(blob) : "";
  } catch {
    return "";
  }
}

function normalizeStatus(raw: unknown): ApplicationStatus {
  if (typeof raw === "string" && (APPLICATION_STATUSES as readonly string[]).includes(raw)) {
    return raw as ApplicationStatus;
  }
  return "Applied";
}

export function readApplications(): JobApplication[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed)
      ? parsed
          .filter(
            (item) =>
              item && item.candidateSource !== "sample" && !String(item.jobId).startsWith("seed-"),
          )
          .map((item) => ({ ...item, status: normalizeStatus(item.status) }))
      : [];
  } catch {
    return [];
  }
}

export function writeApplications(apps: JobApplication[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent("hrwala-applications-updated"));
}

export function subscribeApplications(listener: () => void): () => void {
  const unsubscribeRemote = subscribeApplicationUpdates(listener);
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === STORAGE_KEY || event.key === CANDIDATE_DRAFT_KEY) {
      listener();
    }
  };
  window.addEventListener("hrwala-applications-updated", listener);
  window.addEventListener("hrwala-profile-updated", listener);
  window.addEventListener("storage", onStorage);
  return () => {
    unsubscribeRemote();
    window.removeEventListener("hrwala-applications-updated", listener);
    window.removeEventListener("hrwala-profile-updated", listener);
    window.removeEventListener("storage", onStorage);
  };
}
