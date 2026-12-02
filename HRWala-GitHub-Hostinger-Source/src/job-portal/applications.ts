import type { PostedJobRecord } from "./EmployerJobPost";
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
  id: string;
  jobId: string;
  jobTitle: string;
  jobCategory: string;
  companyName: string;
  jobLocation: string;
  appliedDate: string;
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

function formatProfileMonth(value: string) {
  if (!/^\d{4}-\d{2}$/.test(value)) return "";
  const [year, month] = value.split("-").map(Number);
  if (month < 1 || month > 12) return "";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

function experiencePeriod(from: string, to: string) {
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
    return parsed.filter(
      (entry): entry is Record<string, string> => Boolean(entry && typeof entry === "object"),
    );
  } catch {
    return [];
  }
}

function inferEducationLevel(academics: string[][]): string {
  const joined = academics.map(row => row[0] || "").join(" ").toLowerCase();
  if (/phd|doctor|postdoc/.test(joined)) return "PhD";
  if (/master|ms\b|m\.s|mba|ma\b|msc|mphil|mcom|med|llm|mcs/.test(joined)) return "Master's";
  if (/bachelor|bs\b|b\.s|ba\b|bsc|bba|bcom|be\b|beng|llb|mbbs|pharm/.test(joined)) return "Bachelor's";
  if (/intermediate|hssc|a levels|fsc|fa\b|ics|icom|diploma|dae/.test(joined)) return "Intermediate";
  if (/matric|ssc|o levels/.test(joined)) return "Matric";
  return "";
}

function parseExperienceYears(professions: string[][], experiencesRaw: Array<Record<string, string>>): number {
  const text = professions.map(row => row[2] || "").join(" ");
  const yearMatch = /(\d+(?:\.\d+)?)\s*year/i.exec(text);
  if (yearMatch) return Number(yearMatch[1]) || 0;
  let totalMonths = 0;
  for (const exp of experiencesRaw) {
    if (/^\d{4}-\d{2}$/.test(exp.from || "") && /^\d{4}-\d{2}$/.test(exp.to || "") && exp.to >= exp.from) {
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
    ? academicsRaw.map(row => [
        row.degree || "",
        row.fieldOfStudy || "",
        row.institution || "",
        row.completionTo || row.completionFrom || row.completionYear || "",
      ])
    : draft.degree || draft.fieldOfStudy || draft.institution
      ? [[draft.degree || "", draft.fieldOfStudy || "", draft.institution || "", draft.graduationYear || ""]]
      : [];

  const certRaw = safeParseArray(draft.certifications);
  const certifications = certRaw.map(row => [
    row.degree || "",
    row.fieldOfStudy || "",
    row.institution || "",
    row.completionTo || row.completionFrom || row.completionYear || "",
  ]);

  const profRaw = safeParseArray(draft.professionEntries);
  const professions = profRaw.length
    ? profRaw
        .filter(row => Object.values(row).some(val => typeof val === "string" && val.trim()))
        .map(row => [row.profession || "", row.sector || "", row.experience || ""])
    : draft.profession
      ? [[draft.profession, "", ""]]
      : [];

  const expRaw = safeParseArray(draft.experiences);
  const experiences = expRaw.length
    ? expRaw
        .filter(row => Object.values(row).some(val => typeof val === "string" && val.trim()))
        .map(row => [
          row.designation || "",
          row.organization || "",
          row.city || "",
          formatProfileMonth(row.from || ""),
          formatProfileMonth(row.to || ""),
          experiencePeriod(row.from || "", row.to || ""),
        ])
    : draft.role || draft.company
      ? [[draft.role || "", draft.company || "", "", "", "", ""]]
      : [];

  const expertiseRaw = safeParseArray(draft.expertiseEntries);
  const expertise = expertiseRaw.length
    ? expertiseRaw.map(row => [row.responsibility || "", row.details || ""])
    : draft.expertise
      ? [[draft.expertise, ""]]
      : [];

  const skillRaw = safeParseArray(draft.skillEntries);
  const skills = skillRaw.length
    ? skillRaw.map(row => [row.skill || "", row.tools || "", row.level || "", row.practiced || ""])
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

function createSeedApplications(): JobApplication[] {
  const self = buildSelfCandidateSnapshot();
  return [
    {
      id: "app-ayesha-khan",
      jobId: "seed-web-development",
      jobTitle: "Web Development",
      jobCategory: "Information Technology",
      companyName: "Hoverizon",
      jobLocation: "Lahore",
      appliedDate: "18 Nov 2026",
      status: "Hired",
      candidateSource: "sample",
      candidateName: "Ayesha Khan",
      candidateEmail: "ayesha.khan@example.com",
      candidateCity: "Lahore",
      candidateHeadline: "Web design",
      avatarUrl: "/assets/portal-account/candidate-ayesha.png",
      profile: {
        draft: {
          fullName: "Ayesha Khan",
          email: "ayesha.khan@example.com",
          contact: "0321 4489120",
          gender: "Female",
          cnic: "35202-4918273-4",
          dob: "1998-05-14",
          city: "Lahore",
        },
        photoUrl: "/assets/portal-account/candidate-ayesha.png",
        academics: [["BS", "Computer Science", "FAST National University", "2020"]],
        certifications: [["Google UX Design", "Product Design", "Coursera", "2022"]],
        professions: [["Web Designer & Frontend Developer", "Information Technology", "4 Years"]],
        experiences: [
          ["Frontend Web Designer", "Systems Studio", "Lahore", "Mar 2022", "Nov 2026", "4 years, 8 months"],
          ["Junior UI Developer", "PixelCraft", "Lahore", "Jul 2020", "Feb 2022", "1 year, 7 months"],
        ],
        expertise: [
          ["Responsive Web Design", "Built accessible marketing sites and SaaS web portals in React and CSS."],
        ],
        skills: [
          ["Web Design & UI", "Figma, React, TypeScript, CSS", "Expert", "4 years"],
          ["Office Productivity", "MS Office, Notion", "Advanced", "4 years"],
        ],
        sector: "Information Technology",
        experienceYears: 4,
        educationLevel: "Bachelor's",
        license: "No license required",
      },
    },
    {
      id: "app-sana-ali",
      jobId: "seed-talent-acquisition",
      jobTitle: "Talent Acquisition Specialist",
      jobCategory: "Recruitment",
      companyName: "Hoverizon",
      jobLocation: "Karachi",
      appliedDate: "16 Nov 2026",
      status: "Viewed",
      candidateSource: "sample",
      candidateName: "Sana Ali",
      candidateEmail: "sana.ali@example.com",
      candidateCity: "Karachi",
      candidateHeadline: "Recruitment",
      profile: {
        draft: {
          fullName: "Sana Ali",
          email: "sana.ali@example.com",
          contact: "0300 8124590",
          gender: "Female",
          cnic: "42101-7382910-2",
          dob: "1996-09-22",
          city: "Karachi",
        },
        photoUrl: "",
        academics: [
          ["MBA", "Human Resource Management", "IBA Karachi", "2021"],
          ["BBA", "Business Administration", "University of Karachi", "2019"],
        ],
        certifications: [["SHRM-CP", "Human Resources", "SHRM", "2023"]],
        professions: [["Talent Acquisition Specialist", "Recruitment", "3 Years"]],
        experiences: [
          ["Talent Acquisition Specialist", "NorthStar Tech", "Karachi", "Jan 2023", "Nov 2026", "3 years, 10 months"],
        ],
        expertise: [
          ["Full-Cycle Hiring", "Managed technical sourcing, structured interviews, and offer closures across engineering and product roles."],
        ],
        skills: [
          ["Recruitment & Sourcing", "LinkedIn Recruiter, HRIS, ATS", "Expert", "3 years"],
          ["Reporting", "MS Office, Excel", "Advanced", "4 years"],
        ],
        sector: "Recruitment",
        experienceYears: 3,
        educationLevel: "Master's",
        license: "No license required",
      },
    },
    {
      id: "app-hamza-raza",
      jobId: "seed-payroll-officer",
      jobTitle: "Payroll Officer",
      jobCategory: "Finance",
      companyName: "Hoverizon",
      jobLocation: "Lahore",
      appliedDate: "14 Nov 2026",
      status: "Shortlisted",
      candidateSource: "sample",
      candidateName: "Hamza Raza",
      candidateEmail: "hamza.raza@example.com",
      candidateCity: "Lahore",
      candidateHeadline: "Payroll",
      profile: {
        draft: {
          fullName: "Hamza Raza",
          email: "hamza.raza@example.com",
          contact: "0333 9451120",
          gender: "Male",
          cnic: "35201-6642189-5",
          dob: "1994-11-08",
          city: "Lahore",
        },
        photoUrl: "",
        academics: [["BCom", "Accounting & Finance", "University of the Punjab", "2018"]],
        certifications: [["PIPFA", "Public Finance & Accounting", "PIPFA", "2020"]],
        professions: [["Payroll & Compensation Officer", "Finance", "5 Years"]],
        experiences: [
          ["Payroll Officer", "Crescent Group", "Lahore", "Jun 2021", "Nov 2026", "5 years, 5 months"],
        ],
        expertise: [
          ["Payroll & Tax Compliance", "Processed monthly payroll for 450+ staff, EOBI/PESSI filings, and annual salary audits."],
        ],
        skills: [
          ["Payroll Administration", "Payroll Software, SAP, Excel", "Expert", "5 years"],
          ["Documentation", "MS Office", "Advanced", "5 years"],
        ],
        sector: "Finance",
        experienceYears: 5,
        educationLevel: "Bachelor's",
        license: "Driving License",
      },
    },
    {
      id: "app-mariam-shah",
      jobId: "seed-hr-coordinator",
      jobTitle: "HR Coordinator",
      jobCategory: "Services",
      companyName: "Hoverizon",
      jobLocation: "Islamabad",
      appliedDate: "12 Nov 2026",
      status: "Interviewed",
      candidateSource: "sample",
      candidateName: "Mariam Shah",
      candidateEmail: "mariam.shah@example.com",
      candidateCity: "Islamabad",
      candidateHeadline: "HR operations",
      profile: {
        draft: {
          fullName: "Mariam Shah",
          email: "mariam.shah@example.com",
          contact: "0345 7710293",
          gender: "Female",
          cnic: "61101-8392014-6",
          dob: "1999-02-19",
          city: "Islamabad",
        },
        photoUrl: "",
        academics: [["BBA", "Human Resources", "NUST", "2022"]],
        certifications: [["CIPD Level 3", "People Practice", "CIPD", "2024"]],
        professions: [["HR Coordinator", "Services", "2 Years"]],
        experiences: [
          ["HR Coordinator", "Capital Consulting", "Islamabad", "Feb 2024", "Nov 2026", "2 years, 9 months"],
        ],
        expertise: [
          ["Employee Onboarding", "Coordinated joining documentation, attendance tracking, and engagement surveys."],
        ],
        skills: [
          ["HR Operations", "HRIS, Onboarding, Leave Management", "Advanced", "2 years"],
          ["General Office", "MS Office, Google Workspace", "Advanced", "3 years"],
        ],
        sector: "Services",
        experienceYears: 2,
        educationLevel: "Bachelor's",
        license: "No license required",
      },
    },
    {
      id: "app-self-graphic-designer",
      jobId: "seed-graphic-designer",
      jobTitle: "Graphic Designer",
      jobCategory: "Design",
      companyName: "Studio North",
      jobLocation: "Lahore",
      appliedDate: "18 Nov 2026",
      status: "Applied",
      candidateSource: "self",
      candidateName: self.name,
      candidateEmail: self.email,
      candidateCity: self.city,
      candidateHeadline: self.headline,
      profile: self.snapshot,
    },
    {
      id: "app-self-brand-designer",
      jobId: "seed-brand-designer",
      jobTitle: "Brand Designer",
      jobCategory: "Marketing & Advertising",
      companyName: "Atlas Creative",
      jobLocation: "Karachi",
      appliedDate: "18 Nov 2026",
      status: "Viewed",
      candidateSource: "self",
      candidateName: self.name,
      candidateEmail: self.email,
      candidateCity: self.city,
      candidateHeadline: self.headline,
      profile: self.snapshot,
    },
    {
      id: "app-self-visual-designer",
      jobId: "seed-visual-designer",
      jobTitle: "Visual Designer",
      jobCategory: "Design",
      companyName: "Forma Studio",
      jobLocation: "Remote",
      appliedDate: "18 Nov 2026",
      status: "Shortlisted",
      candidateSource: "self",
      candidateName: self.name,
      candidateEmail: self.email,
      candidateCity: self.city,
      candidateHeadline: self.headline,
      profile: self.snapshot,
    },
  ];
}

function hydrateSelfApplications(apps: JobApplication[]): JobApplication[] {
  const self = buildSelfCandidateSnapshot();
  return apps.map(app => {
    if (app.candidateSource !== "self") return app;
    return {
      ...app,
      candidateName: self.name,
      candidateEmail: self.email,
      candidateCity: self.city,
      candidateHeadline: self.headline,
      profile: self.snapshot,
    };
  });
}

function normalizeStatus(raw: unknown): ApplicationStatus {
  if (typeof raw === "string" && (APPLICATION_STATUSES as readonly string[]).includes(raw)) {
    return raw as ApplicationStatus;
  }
  return "Applied";
}

export function readApplications(): JobApplication[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedApplications();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.length) {
      const seeded = createSeedApplications();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const valid = parsed
      .filter((item): item is JobApplication => Boolean(item && typeof item === "object" && typeof item.id === "string"))
      .map(item => ({
        ...item,
        status: normalizeStatus(item.status),
      }));
    return hydrateSelfApplications(valid);
  } catch {
    return createSeedApplications();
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

export function updateApplicationStatus(applicationId: string, status: ApplicationStatus): JobApplication[] {
  const current = readApplications();
  const next = current.map(app => (app.id === applicationId ? { ...app, status } : app));
  writeApplications(next);
  return next;
}

export function applyAsSelfToJob(job: PostedJobRecord): JobApplication[] {
  const current = readApplications();
  const alreadyApplied = current.some(
    app =>
      app.candidateSource === "self" &&
      (app.jobId === job.id || app.jobTitle.trim().toLowerCase() === job.jobTitle.trim().toLowerCase()),
  );
  if (alreadyApplied) return current;

  const self = buildSelfCandidateSnapshot();
  const todayFormatted = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());

  const newApp: JobApplication = {
    id: `app-self-${job.id}-${Date.now()}`,
    jobId: job.id,
    jobTitle: job.jobTitle,
    jobCategory: job.industry || "General",
    companyName: job.companyName || "HRwala Employer",
    jobLocation: job.location || "Lahore",
    appliedDate: todayFormatted,
    status: "Applied",
    candidateSource: "self",
    candidateName: self.name,
    candidateEmail: self.email,
    candidateCity: self.city,
    candidateHeadline: self.headline,
    profile: self.snapshot,
  };

  const next = [newApp, ...current];
  writeApplications(next);
  return next;
}

export function subscribeApplications(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === STORAGE_KEY || event.key === CANDIDATE_DRAFT_KEY) {
      listener();
    }
  };
  window.addEventListener("hrwala-applications-updated", listener);
  window.addEventListener("hrwala-profile-updated", listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("hrwala-applications-updated", listener);
    window.removeEventListener("hrwala-profile-updated", listener);
    window.removeEventListener("storage", onStorage);
  };
}
