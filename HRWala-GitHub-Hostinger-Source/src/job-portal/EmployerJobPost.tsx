import GuidedJobFields from "./GuidedJobFields";
import { countries as countryOptions } from "./countries";
import {
  formatSalary,
  salaryPeriodOptions,
  salaryPeriodFromValue,
  salaryIsOptional,
  salaryLabel,
} from "./job-format";
import ResponsibilitiesEditor, { RichResponsibilities } from "./ResponsibilitiesEditor";
import ThemeDatePicker from "./ThemeDatePicker";
import { flushSync } from "react-dom";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import "./employer-job-post.css";
import SearchableSelect from "./SearchableSelect";
import { JobSessionExpiredError } from "./live-jobs";
import { localToday, profileCities } from "./personal-details";
import { jobTypeLabel } from "./job-format";

export type JobPostDraft = {
  jobTitle: string;
  experienceYears: string;
  education: string;
  benefits: string;
  salaryRange: string;
  salaryPeriod?: string;
  salaryCurrency?: string;
  gender?: string;
  jobLevel: string;
  certification: string;
  skills: string;
  technicalSkills: string;
  country: string;
  location: string;
  industry: string;
  jobType: string;
  workMode: string;
  customFields: { name: string; value: string }[];
  reportingTo: string;
  vacancies: string;
  ageRange: string;
  maritalStatus?: string;
  licenseRegistration: string;
  timeline: string;
  roleSpecs: string;
};

export type PostedJobRecord = JobPostDraft & {
  id: string;
  postedAt: string;
  companyName: string;
  status: "Open" | "Closed";
  viewedApplicants?: number;
  newApplicants?: number;
};

export function customFieldCategory(name: string): "compensation" | "requirements" | "details" {
  if (/salary|pay|bonus|benefit|allowance|insurance|compensation|stipend/i.test(name))
    return "compensation";
  if (
    /skill|experience|education|degree|certificate|qualification|license|eligib|requirement|language/i.test(
      name,
    )
  )
    return "requirements";
  return "details";
}

const COMMON_FIELD_WORDS = [
  "Allowance",
  "Allowances",
  "Availability",
  "Background",
  "Benefit",
  "Benefits",
  "Bonus",
  "Category",
  "Certificate",
  "Certificates",
  "Certification",
  "Certifications",
  "Clearance",
  "Commission",
  "Communication",
  "Company",
  "Compensation",
  "Contract",
  "Country",
  "Currency",
  "Days",
  "Deadline",
  "Degree",
  "Department",
  "Dependents",
  "Designation",
  "Detail",
  "Details",
  "Division",
  "Document",
  "Documents",
  "Driving",
  "Duration",
  "Duty",
  "Education",
  "Eligibility",
  "Email",
  "Employee",
  "Employment",
  "End",
  "English",
  "Environment",
  "Equipment",
  "Evaluation",
  "Experience",
  "Expertise",
  "Facility",
  "Facilities",
  "Field",
  "Flexible",
  "Fuel",
  "Gender",
  "Grade",
  "Graduate",
  "Health",
  "Holiday",
  "Holidays",
  "Hours",
  "Housing",
  "Incentive",
  "Incentives",
  "Industry",
  "Information",
  "Insurance",
  "Internship",
  "Interview",
  "Joining",
  "Knowledge",
  "Language",
  "Languages",
  "Leave",
  "Leaves",
  "Level",
  "License",
  "Location",
  "Management",
  "Manager",
  "Mandatory",
  "Marital",
  "Maximum",
  "Medical",
  "Minimum",
  "Mobile",
  "Mobility",
  "Mode",
  "Month",
  "Monthly",
  "Nationality",
  "Night",
  "Notice",
  "Number",
  "Office",
  "Overtime",
  "Package",
  "Passport",
  "Pay",
  "Payment",
  "Pension",
  "Performance",
  "Period",
  "Permanent",
  "Permission",
  "Permit",
  "Phone",
  "Placement",
  "Policy",
  "Portfolio",
  "Position",
  "Preference",
  "Preferred",
  "Probation",
  "Process",
  "Project",
  "Province",
  "Qualification",
  "Qualifications",
  "Quota",
  "Range",
  "Rate",
  "Reference",
  "References",
  "Region",
  "Registration",
  "Relocation",
  "Remote",
  "Renewal",
  "Report",
  "Reporting",
  "Requirement",
  "Requirements",
  "Residence",
  "Residency",
  "Responsibilities",
  "Responsibility",
  "Retirement",
  "Role",
  "Rotation",
  "Salary",
  "Schedule",
  "Screening",
  "Season",
  "Section",
  "Sector",
  "Security",
  "Seniority",
  "Service",
  "Shift",
  "Shifts",
  "Site",
  "Skill",
  "Skills",
  "Software",
  "Special",
  "Specialization",
  "Specification",
  "Specifications",
  "Sponsorship",
  "Standard",
  "Start",
  "State",
  "Status",
  "Stipend",
  "Structure",
  "Subject",
  "Summary",
  "Supervisor",
  "Support",
  "System",
  "Target",
  "Targets",
  "Tax",
  "Team",
  "Technical",
  "Technology",
  "Temporary",
  "Tenure",
  "Term",
  "Terms",
  "Territory",
  "Test",
  "Testing",
  "Time",
  "Timeline",
  "Timing",
  "Timings",
  "Title",
  "Tool",
  "Tools",
  "Total",
  "Track",
  "Training",
  "Transfer",
  "Transport",
  "Transportation",
  "Travel",
  "Trial",
  "Type",
  "Uniform",
  "Unit",
  "University",
  "Urdu",
  "Vacancies",
  "Vacancy",
  "Vehicle",
  "Verification",
  "Visa",
  "Weekend",
  "Weekends",
  "Weekly",
  "Weight",
  "Welfare",
  "Work",
  "Working",
  "Workplace",
  "Year",
  "Yearly",
  "Years",
] as const;

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[a.length][b.length];
}

function autoCorrectFieldWord(rawWord: string): string {
  const corrections: Record<string, string> = {
    experiance: "Experience",
    expirience: "Experience",
    expereince: "Experience",
    exprience: "Experience",
    requirment: "Requirement",
    requirments: "Requirements",
    requiremnt: "Requirement",
    requiremnts: "Requirements",
    benifit: "Benefit",
    benifits: "Benefits",
    beneifts: "Benefits",
    qualifcation: "Qualification",
    qualifcations: "Qualifications",
    qualifactions: "Qualifications",
    certifcation: "Certification",
    certifcations: "Certifications",
    certifcate: "Certificate",
    salery: "Salary",
    sallary: "Salary",
    langauge: "Language",
    langauges: "Languages",
    languge: "Language",
    availibility: "Availability",
    avalability: "Availability",
    availablity: "Availability",
    responsiblities: "Responsibilities",
    responsiblity: "Responsibility",
    insurence: "Insurance",
    insuarance: "Insurance",
    allownce: "Allowance",
    allowence: "Allowance",
    alowance: "Allowance",
    accomodation: "Accommodation",
    acommodation: "Accommodation",
    commision: "Commission",
    comission: "Commission",
    departmant: "Department",
    deparment: "Department",
    desgination: "Designation",
    designaton: "Designation",
    educaton: "Education",
    eduction: "Education",
    eligibilty: "Eligibility",
    eligiblity: "Eligibility",
    employement: "Employment",
    enviroment: "Environment",
    interveiw: "Interview",
    locaton: "Location",
    loaction: "Location",
    managment: "Management",
    mananger: "Manager",
    maritial: "Marital",
    martital: "Marital",
    nationalty: "Nationality",
    nationlity: "Nationality",
    notic: "Notice",
    notcie: "Notice",
    overitme: "Overtime",
    permenant: "Permanent",
    permanant: "Permanent",
    prefrence: "Preference",
    prefered: "Preferred",
    probaton: "Probation",
    porbation: "Probation",
    referance: "Reference",
    refrence: "Reference",
    relocaton: "Relocation",
    reportng: "Reporting",
    residency: "Residency",
    scedule: "Schedule",
    shedule: "Schedule",
    seniorty: "Seniority",
    shfit: "Shift",
    shfits: "Shifts",
    spcialization: "Specialization",
    specializaton: "Specialization",
    stipnd: "Stipend",
    superviser: "Supervisor",
    tecnical: "Technical",
    techincal: "Technical",
    timimg: "Timing",
    timimgs: "Timings",
    timming: "Timing",
    timmings: "Timings",
    traning: "Training",
    trainning: "Training",
    transporation: "Transportation",
    tranport: "Transport",
    travell: "Travel",
    vacency: "Vacancy",
    vacencies: "Vacancies",
    vehical: "Vehicle",
  };
  const acronyms = new Set([
    "hr",
    "it",
    "cv",
    "seo",
    "ats",
    "url",
    "id",
    "cnic",
    "ntn",
    "pkr",
    "usd",
    "kpi",
    "noc",
  ]);
  const smallWords = new Set(["of", "to", "in", "on", "at", "by", "for", "or", "and", "per"]);
  const key = rawWord.toLowerCase();
  if (corrections[key]) return corrections[key];
  if (acronyms.has(key)) return key.toUpperCase();
  if (smallWords.has(key)) return key;

  const exact = COMMON_FIELD_WORDS.find((candidate) => candidate.toLowerCase() === key);
  if (exact) return exact;

  if (key.length >= 4 && /^[a-z]+$/.test(key)) {
    const maxDist = key.length >= 7 ? 2 : 1;
    let bestWord = "";
    let bestDist = maxDist + 1;
    for (const candidate of COMMON_FIELD_WORDS) {
      const target = candidate.toLowerCase();
      if (target[0] !== key[0]) continue;
      const dist = editDistance(key, target);
      if (dist < bestDist) {
        bestDist = dist;
        bestWord = candidate;
        if (dist === 1) break;
      }
    }
    if (bestWord) return bestWord;
  }

  return key.charAt(0).toUpperCase() + key.slice(1);
}

function normalizeCustomFieldName(name: string): string {
  const cleaned = name.trim().replace(/\s+/g, " ");
  if (!cleaned) return "";
  return cleaned
    .split(" ")
    .map((word, idx) => {
      const corrected = autoCorrectFieldWord(word);
      return idx === 0 ? corrected.charAt(0).toUpperCase() + corrected.slice(1) : corrected;
    })
    .join(" ");
}

type Props = {
  ownerEmail: string;
  editJob?: PostedJobRecord | null;
  jobs?: PostedJobRecord[];
  companyName: string;
  defaultCity?: string;
  defaultSector?: string;
  sectorOptions: readonly string[];
  onViewAllJobs: () => void;
  onJobPosted: (job: PostedJobRecord) => Promise<void>;
};

const STORAGE_KEY = "hrwala-employer-jobs";

export function formatJobDeadline(isoDate: string) {
  const clean = (isoDate || "").trim();
  if (!clean) return "Not specified";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean);
  if (!match) return clean;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return clean;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function normalizePostedJob(raw: unknown): PostedJobRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  const str = (key: keyof JobPostDraft | "id" | "postedAt" | "companyName") =>
    typeof item[key] === "string" ? (item[key] as string) : "";
  const jobTitle = str("jobTitle").trim();
  if (!jobTitle) return null;
  const rawStatus = typeof item.status === "string" ? item.status : "Open";
  const status: "Open" | "Closed" = rawStatus === "Closed" ? "Closed" : "Open";
  const viewed =
    typeof item.viewedApplicants === "number" && Number.isFinite(item.viewedApplicants)
      ? item.viewedApplicants
      : 0;
  const fresh =
    typeof item.newApplicants === "number" && Number.isFinite(item.newApplicants)
      ? item.newApplicants
      : 0;
  return {
    jobTitle,
    experienceYears: str("experienceYears"),
    education: str("education"),
    benefits: str("benefits"),
    salaryRange: str("salaryRange"),
    salaryPeriod: str("salaryPeriod") || salaryPeriodFromValue(str("salaryRange")),
    salaryCurrency: str("salaryCurrency") || str("salaryRange").match(/^[A-Z]{3}\b/)?.[0] || "",
    gender: str("gender"),
    jobLevel: str("jobLevel"),
    certification: str("certification"),
    skills: str("skills"),
    technicalSkills: str("technicalSkills"),
    country: str("country") || "Pakistan",
    location: str("location"),
    industry: str("industry"),
    jobType: jobTypeLabel(str("jobType")),
    workMode:
      str("workMode") ||
      (str("jobType").toLowerCase().includes("remote")
        ? "Remote"
        : str("jobType").toLowerCase().includes("hybrid")
          ? "Hybrid"
          : "On-site"),
    customFields: Array.isArray(item.customFields)
      ? item.customFields
          .filter(
            (field): field is { name: string; value: string } =>
              typeof field?.name === "string" && typeof field?.value === "string",
          )
          .map((field) => ({ name: field.name, value: field.value }))
      : [],
    reportingTo: str("reportingTo"),
    vacancies: str("vacancies"),
    ageRange: str("ageRange"),
    maritalStatus: str("maritalStatus"),
    licenseRegistration: str("licenseRegistration"),
    timeline: str("timeline"),
    roleSpecs: str("roleSpecs"),
    id: str("id") || `job-${Date.now()}`,
    postedAt: str("postedAt") || new Date().toISOString(),
    companyName: str("companyName"),
    status,
    viewedApplicants: viewed,
    newApplicants: fresh,
  };
}

export function readEmployerJobs(): PostedJobRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizePostedJob).filter((item): item is PostedJobRecord => item !== null);
  } catch {
    return [];
  }
}

export function writeEmployerJobs(jobs: PostedJobRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    window.dispatchEvent(new CustomEvent("hrwala-jobs-updated"));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

const emptyJobDraft: JobPostDraft = {
  jobTitle: "",
  experienceYears: "",
  education: "",
  benefits: "",
  salaryRange: "",
  salaryPeriod: "",
  salaryCurrency: "",
  gender: "",
  jobLevel: "",
  certification: "",
  skills: "",
  technicalSkills: "",
  country: "",
  location: "",
  industry: "",
  jobType: "",
  workMode: "",
  customFields: [],
  reportingTo: "",
  vacancies: "",
  ageRange: "",
  maritalStatus: "",
  licenseRegistration: "",
  timeline: "",
  roleSpecs: "",
};

const jobLevelOptions = [
  "Intern",
  "Entry Level",
  "Associate",
  "Mid-Senior",
  "Manager",
  "Senior Manager",
  "Department Head",
  "Director",
  "Executive / C-Level",
] as const;
const experienceOptions = [
  "No experience required",
  "Less than 1 year",
  "1–2 years",
  "3–5 years",
  "6–10 years",
  "10+ years",
];
const educationOptions = [
  "No formal education required",
  "Matric / O Levels",
  "Intermediate / A Levels",
  "Diploma / Certification",
  "Bachelor’s degree",
  "Master’s degree",
  "MPhil / MS",
  "Doctorate / PhD",
];
const reportingOptions = [
  "Team Lead",
  "Department Manager",
  "Department Head",
  "Director",
  "CEO / Managing Director",
];
const formatSalaryAmount = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 12);
  return digits ? Number(digits).toLocaleString("en-US") : "";
};
const normalizeList = (value: string) =>
  value
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .join(", ");

const jobTypeOptions = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
  "Temporary",
  "Freelance",
  "Apprenticeship",
  "Volunteer",
] as const;

const ageRangeOptions = [
  "No age restriction",
  "16\u201317 years",
  "18\u201320 years",
  "21\u201325 years",
  "26\u201330 years",
  "31\u201335 years",
  "36\u201340 years",
  "41\u201345 years",
  "46\u201350 years",
  "51\u201355 years",
  "56\u201360 years",
  "61\u201365 years",
  "66\u201370 years",
  "71+ years",
  "18+ years",
  "21+ years",
  "25+ years",
  "30+ years",
  "35+ years",
  "40+ years",
  "45+ years",
  "50+ years",
  "55+ years",
  "60+ years",
] as const;

function formatLocation(loc: string, country = "Pakistan") {
  const clean = loc.trim();
  if (clean.toLowerCase() === "remote") return `${country || "Pakistan"} · Remote`;
  if (!clean) return country || "Not specified";
  return `${country || "Pakistan"} · ${clean}`;
}

function formatVacancies(val: string) {
  const clean = val.trim();
  const parsed = Number.parseInt(clean, 10);
  if (Number.isFinite(parsed) && parsed > 0) {
    return `${parsed} ${parsed === 1 ? "position" : "positions"}`;
  }
  return clean || "1 position";
}

function formatTimeline(isoDate: string) {
  const formatted = formatJobDeadline(isoDate);
  return formatted === "Not specified" ? formatted : `Apply by ${formatted}`;
}

function parseBenefits(raw: string) {
  return raw
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}
function mergeBenefits(current: string, incoming: string) {
  const items = parseBenefits(current);
  for (const item of parseBenefits(incoming)) {
    if (!items.some((existing) => existing.toLowerCase() === item.toLowerCase())) items.push(item);
  }
  return items.join(", ");
}

function CommaTagInput({
  name,
  label,
  value,
  placeholder,
  addMorePlaceholder = "Add another...",
  required = false,
  onChange,
}: {
  name: string;
  label: string;
  value: string;
  placeholder: string;
  addMorePlaceholder?: string;
  required?: boolean;
  onChange: (next: string) => void;
}) {
  const items = parseBenefits(value);
  const [entry, setEntry] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function commit(raw = entry) {
    const trimmed = raw.trim();
    if (!trimmed) {
      flushSync(() => setEntry(""));
      return;
    }
    flushSync(() => {
      onChange(mergeBenefits(value, trimmed));
      setEntry("");
    });
  }

  return (
    <div
      className="ejp-benefits-input"
      onClick={() => inputRef.current?.focus()}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing || !["ArrowLeft", "ArrowRight"].includes(event.key))
          return;
        const buttons = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(".ejp-benefit-tag-remove"),
        );
        const target = event.target;
        if (target === inputRef.current) {
          if (
            event.key !== "ArrowLeft" ||
            inputRef.current.selectionStart !== 0 ||
            inputRef.current.selectionEnd !== 0 ||
            !buttons.length
          )
            return;
          event.preventDefault();
          buttons[buttons.length - 1].focus();
        } else {
          const index = buttons.indexOf(target as HTMLElement);
          if (index < 0) return;
          event.preventDefault();
          const next = event.key === "ArrowLeft" ? index - 1 : index + 1;
          if (next >= buttons.length) inputRef.current?.focus();
          else buttons[Math.max(0, next)].focus();
        }
      }}
    >
      {items.map((item) => (
        <span className="ejp-benefit-tag" key={item}>
          <span>{item}</span>
          <span
            role="button"
            className="ejp-benefit-tag-remove"
            tabIndex={0}
            aria-label={`Remove ${item}`}
            onMouseDown={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onChange(items.filter((existing) => existing !== item).join(", "));
              inputRef.current?.focus();
            }}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" ||
                event.key === " " ||
                event.key === "Backspace" ||
                event.key === "Delete"
              ) {
                event.preventDefault();
                event.stopPropagation();
                onChange(items.filter((existing) => existing !== item).join(", "));
                inputRef.current?.focus();
              }
            }}
          >
            ×
          </span>
        </span>
      ))}
      <input
        ref={inputRef}
        type="text"
        name={`${name}Entry`}
        data-tag-entry="true"
        aria-label={label}
        required={required && items.length === 0 && !entry.trim()}
        value={entry}
        placeholder={items.length ? addMorePlaceholder : placeholder}
        onChange={(event) => {
          const next = event.target.value;
          if (!(event.nativeEvent as InputEvent).isComposing && /,$/.test(next)) {
            commit(next);
          } else if (!(event.nativeEvent as InputEvent).isComposing && next.includes(",")) {
            const parts = next.split(",");
            const tail = parts.pop() ?? "";
            onChange(mergeBenefits(value, parts.join(",")));
            setEntry(tail.trimStart());
          } else {
            setEntry(next);
          }
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === ",") {
            event.preventDefault();
            event.stopPropagation();
            commit(entry);
            return;
          }
          if (event.key === "Enter" && entry.trim()) {
            event.preventDefault();
            event.stopPropagation();
            commit(entry);
            return;
          }
          if (
            event.key === "Backspace" &&
            items.length > 0 &&
            (!entry ||
              (event.currentTarget.selectionStart === 0 && event.currentTarget.selectionEnd === 0))
          ) {
            event.preventDefault();
            onChange(items.slice(0, -1).join(", "));
          }
        }}
        onBlur={() => {
          if (entry.trim()) commit(entry);
        }}
      />
      <input type="hidden" name={name} value={value} />
    </div>
  );
}

function trimDraft(rawDraft: Partial<JobPostDraft>): JobPostDraft {
  // Stored jobs can predate newer fields; never call string helpers on missing data.
  const draft = Object.fromEntries(
    Object.entries(emptyJobDraft).map(([key, fallback]) => {
      const value = rawDraft[key as keyof JobPostDraft];
      return [
        key,
        typeof value === "string" ? value : typeof value === "number" ? String(value) : fallback,
      ];
    }),
  ) as JobPostDraft;
  draft.customFields = Array.isArray(rawDraft.customFields)
    ? rawDraft.customFields
        .filter(
          (field) => field && typeof field.name === "string" && typeof field.value === "string",
        )
        .map((field) => ({ name: normalizeCustomFieldName(field.name), value: field.value.trim() }))
        .filter((field) => field.name || field.value)
    : [];
  return {
    jobTitle: draft.jobTitle.trim(),
    experienceYears: draft.experienceYears.trim(),
    education: draft.education.trim(),
    benefits: normalizeList(draft.benefits),
    salaryRange: draft.salaryRange.trim(),
    salaryPeriod: draft.salaryPeriod?.trim() || salaryPeriodFromValue(draft.salaryRange),
    salaryCurrency:
      draft.salaryCurrency?.trim() || draft.salaryRange.match(/^[A-Z]{3}\b/)?.[0] || "",
    gender: draft.gender?.trim() || "",
    jobLevel: draft.jobLevel.trim(),
    certification: draft.certification.trim(),
    skills: normalizeList(draft.skills),
    technicalSkills: normalizeList(draft.technicalSkills),
    country: draft.country.trim(),
    location: draft.location.trim(),
    industry: draft.industry.trim(),
    jobType: draft.jobType.trim(),
    workMode: draft.workMode.trim(),
    customFields: draft.customFields,
    reportingTo: draft.reportingTo.trim(),
    vacancies: draft.vacancies.trim(),
    ageRange: draft.ageRange.trim(),
    maritalStatus: (draft.maritalStatus || "").trim(),
    licenseRegistration: draft.licenseRegistration.trim(),
    timeline: draft.timeline.trim(),
    roleSpecs: draft.roleSpecs.trim(),
  };
}

export default function EmployerJobPost({
  ownerEmail,
  editJob,
  jobs = [],
  companyName,
  defaultCity,
  defaultSector,
  sectorOptions,
  onViewAllJobs,
  onJobPosted,
}: Props) {
  const [guidedReady, setGuidedReady] = useState(!!editJob);
  const [guidedComplete, setGuidedComplete] = useState(!!editJob);
  const [formResetNonce, setFormResetNonce] = useState(0);
  const [cloneSource, setCloneSource] = useState("");
  const [step, setStep] = useState<"form" | "preview" | "success">("form");
  const draftKey = `hrwala-job-draft:${ownerEmail.toLowerCase()}`;
  // New posts never restore another post or an earlier clone automatically.
  const [draft, setDraft] = useState<JobPostDraft>(() => trimDraft(editJob || emptyJobDraft));
  const [addingCustomField, setAddingCustomField] = useState(false);
  const [customFieldNameDraft, setCustomFieldNameDraft] = useState("");
  const customNameInputRef = useRef<HTMLInputElement>(null);
  const [focusCustomIndex, setFocusCustomIndex] = useState<number | null>(null);
  const customValueRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (addingCustomField) {
      customNameInputRef.current?.focus();
    }
  }, [addingCustomField]);

  useEffect(() => {
    if (focusCustomIndex !== null) {
      customValueRefs.current[focusCustomIndex]?.focus();
      setFocusCustomIndex(null);
    }
  }, [focusCustomIndex, draft.customFields.length]);

  function commitCustomFieldName(rawName = customFieldNameDraft) {
    const normalized = normalizeCustomFieldName(rawName);
    if (!normalized) {
      setAddingCustomField(false);
      setCustomFieldNameDraft("");
      return;
    }
    setDraft((current) => {
      const existingIdx = current.customFields.findIndex(
        (item) => item.name.toLowerCase() === normalized.toLowerCase(),
      );
      if (existingIdx >= 0) {
        setFocusCustomIndex(existingIdx);
        return current;
      }
      const next = [...current.customFields, { name: normalized, value: "" }];
      setFocusCustomIndex(next.length - 1);
      return { ...current, customFields: next };
    });
    setCustomFieldNameDraft("");
    setAddingCustomField(false);
  }
  const [benefitInput, setBenefitInput] = useState("");
  const benefits = parseBenefits(draft.benefits);
  function applyJob(job: PostedJobRecord) {
    setGuidedComplete(true);
    setGuidedReady(true);
    const next = trimDraft(job);
    setDraft(next);
    setSalaryMinimum(next.salaryRange.split("/")[0].match(/[\d,]+/g)?.[0] || "");
    setSalaryMaximum(next.salaryRange.split("/")[0].match(/[\d,]+/g)?.[1] || "");
    setCloneSource(job.id);
    setStep("form");
  }
  useEffect(() => {
    if (editJob) applyJob(editJob);
  }, [editJob?.id]);

  function addBenefits(value: string) {
    setDraft((current) => ({ ...current, benefits: mergeBenefits(current.benefits, value) }));
    setBenefitInput("");
  }
  const [salaryMinimum, setSalaryMinimum] = useState(
    () => draft.salaryRange.split("/")[0].match(/[\d,]+/g)?.[0] || "",
  );
  const [salaryMaximum, setSalaryMaximum] = useState(
    () => draft.salaryRange.split("/")[0].match(/[\d,]+/g)?.[1] || "",
  );
  const salaryOptional = salaryIsOptional(draft.jobType);
  const salaryError =
    salaryMinimum &&
    salaryMaximum &&
    Number(salaryMinimum.replace(/,/g, "")) > Number(salaryMaximum.replace(/,/g, ""))
      ? "Maximum salary must be greater than or equal to minimum salary."
      : "";
  const [lastPosted, setLastPosted] = useState<PostedJobRecord | null>(null);

  const locationOptions = useMemo(() => {
    const base = [...profileCities, "Remote"];
    const extra = defaultCity?.trim();
    if (extra && !base.includes(extra)) base.unshift(extra);
    return base;
  }, [defaultCity]);

  const industryOptions = useMemo(() => {
    const base = [...sectorOptions];
    if (!base.includes("IT Services")) base.unshift("IT Services");
    const extra = defaultSector?.trim();
    if (extra && !base.includes(extra)) base.unshift(extra);
    return base;
  }, [sectorOptions, defaultSector]);

  function updateField<K extends keyof JobPostDraft>(key: K, value: JobPostDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  const pakistanSelected = draft.country.trim().toLowerCase() === "pakistan";

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.country.trim()) {
      event.currentTarget.querySelector<HTMLSelectElement>('[name="country"]')?.focus();
      return;
    }
    if (salaryError) {
      event.currentTarget.querySelector<HTMLInputElement>('[name="salaryMaximum"]')?.focus();
      return;
    }
    setDraft((current) =>
      trimDraft({ ...current, benefits: mergeBenefits(current.benefits, benefitInput) }),
    );
    setBenefitInput("");
    setGuidedComplete(true);
    setStep("preview");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBack() {
    setStep("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);
  async function handlePost() {
    if (posting) return;
    setPosting(true);
    setPostError("");
    setNeedsLogin(false);
    try {
      const clean = trimDraft(draft);
      const record: PostedJobRecord = {
        ...clean,
        id:
          editJob?.id ||
          (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `job-${Date.now()}`),
        postedAt: editJob?.postedAt || new Date().toISOString(),
        companyName: companyName.trim() || "HRwala Employer",
        status: editJob?.status || "Open",
        viewedApplicants: editJob?.viewedApplicants ?? 0,
        newApplicants: editJob?.newApplicants ?? 0,
      };
      await onJobPosted(record);
      sessionStorage.removeItem(draftKey);
      setLastPosted(record);
      setStep("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setNeedsLogin(error instanceof JobSessionExpiredError);
      setPostError(error instanceof Error ? error.message : "Unable to publish your job.");
    } finally {
      setPosting(false);
    }
  }

  function handleClearForm() {
    sessionStorage.removeItem(draftKey);
    setCloneSource("");
    setGuidedComplete(false);
    setGuidedReady(false);
    setDraft(emptyJobDraft);
    setBenefitInput("");
    setAddingCustomField(false);
    setCustomFieldNameDraft("");
    setSalaryMinimum("");
    setSalaryMaximum("");
    setPostError("");
    setNeedsLogin(false);
    setFormResetNonce((current) => current + 1);
    setStep("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handlePostAnother() {
    handleClearForm();
  }

  function handleViewAllJobs() {
    setCloneSource("");
    setGuidedComplete(false);
    setGuidedReady(false);
    setDraft(emptyJobDraft);
    setBenefitInput("");
    setSalaryMinimum("");
    setSalaryMaximum("");
    setFormResetNonce((current) => current + 1);
    setStep("form");
    onViewAllJobs();
  }

  if (step === "preview") {
    const benefitItems = parseBenefits(draft.benefits);
    const metaLine = [
      draft.industry,
      formatLocation(draft.location, draft.country),
      jobTypeLabel(draft.jobType),
    ]
      .filter(Boolean)
      .join("  ·  ");

    return (
      <section key="preview" className="employer-job-post is-preview" aria-label="Job Preview">
        <header className="ejp-preview-head">
          <h2>{draft.jobTitle}</h2>
          {companyName.trim() && <p className="ejp-preview-company">{companyName.trim()}</p>}
          <p className="ejp-preview-meta">{metaLine}</p>
        </header>

        <section className="ejp-preview-section" aria-label="Role overview">
          <h3>Role overview</h3>
          <dl className="ejp-detail-grid">
            <div className="ejp-detail-item">
              <dt>Job Level</dt>
              <dd>{draft.jobLevel || "Not specified"}</dd>
            </div>
            <div className="ejp-detail-item">
              <dt>Reporting to</dt>
              <dd>{draft.reportingTo.trim() || "Not specified"}</dd>
            </div>
            <div className="ejp-detail-item">
              <dt>Industry</dt>
              <dd>{draft.industry || "Not specified"}</dd>
            </div>
            <div className="ejp-detail-item">
              <dt>Vacancies</dt>
              <dd>{formatVacancies(draft.vacancies)}</dd>
            </div>
            <div className="ejp-detail-item">
              <dt>Application deadline</dt>
              <dd>{formatTimeline(draft.timeline)}</dd>
            </div>
            {draft.customFields
              .filter(
                (field) =>
                  field.name && field.value && customFieldCategory(field.name) === "details",
              )
              .map((field) => (
                <div className="ejp-detail-item" key={field.name}>
                  <dt>{field.name}</dt>
                  <dd>{field.value}</dd>
                </div>
              ))}
          </dl>
        </section>

        <section className="ejp-preview-section" aria-label="Candidate requirements">
          <h3>Candidate requirements</h3>
          <dl className="ejp-detail-grid">
            <div className="ejp-detail-item">
              <dt>Experience</dt>
              <dd>{draft.experienceYears || "Not specified"}</dd>
            </div>
            <div className="ejp-detail-item">
              <dt>Education</dt>
              <dd>{draft.education || "Not specified"}</dd>
            </div>
            <div className="ejp-detail-item">
              <dt>Certification</dt>
              <dd>{draft.certification.trim() || "Not required"}</dd>
            </div>
            <div className="ejp-detail-item">
              <dt>Skills</dt>
              <dd>{draft.skills || "Not specified"}</dd>
            </div>
            <div className="ejp-detail-item">
              <dt>Expertise</dt>
              <dd>{draft.technicalSkills.trim() || "Not specified"}</dd>
            </div>
            {draft.licenseRegistration.trim() ? (
              <div className="ejp-detail-item">
                <dt>License &amp; Registration</dt>
                <dd>{draft.licenseRegistration.trim()}</dd>
              </div>
            ) : null}
            {draft.gender && (
              <div className="ejp-detail-item">
                <dt>Gender</dt>
                <dd>{draft.gender}</dd>
              </div>
            )}
            <div className="ejp-detail-item">
              <dt>Age range</dt>
              <dd>{draft.ageRange || "Open to all ages"}</dd>
            </div>
            {draft.maritalStatus && (
              <div className="ejp-detail-item">
                <dt>Marital Status</dt>
                <dd>{draft.maritalStatus}</dd>
              </div>
            )}
            {draft.customFields
              .filter(
                (field) =>
                  field.name && field.value && customFieldCategory(field.name) === "requirements",
              )
              .map((field) => (
                <div className="ejp-detail-item" key={field.name}>
                  <dt>{field.name}</dt>
                  <dd>{field.value}</dd>
                </div>
              ))}
          </dl>
        </section>

        <section className="ejp-preview-section" aria-label="Compensation and benefits">
          <h3>Compensation and benefits</h3>
          <dl className="ejp-detail-grid">
            <div className="ejp-detail-item">
              <dt>Salary Range</dt>
              <dd>{salaryLabel(draft.salaryRange, draft.jobType) || "Not specified"}</dd>
            </div>
            {draft.customFields
              .filter(
                (field) =>
                  field.name && field.value && customFieldCategory(field.name) === "compensation",
              )
              .map((field) => (
                <div className="ejp-detail-item" key={field.name}>
                  <dt>{field.name}</dt>
                  <dd>{field.value}</dd>
                </div>
              ))}
            <div className="ejp-detail-item ejp-detail-span-2">
              <dt>Benefits</dt>
              <dd>
                {benefitItems.length > 0 ? (
                  <div className="ejp-benefit-list">
                    {benefitItems.map((item) => (
                      <span key={item} className="ejp-benefit-pill">
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  "Not specified"
                )}
              </dd>
            </div>
          </dl>
        </section>

        <section className="ejp-preview-section" aria-label="Role specifications">
          <h3>Role specifications</h3>
          <div className="ejp-specs-copy">
            <RichResponsibilities html={draft.roleSpecs} />
          </div>
        </section>

        {postError && <p role="alert">{postError}</p>}
        {needsLogin && (
          <a className="ejp-primary-btn" href="/login?intent=post&next=job-post">
            Sign in to publish
          </a>
        )}
        <div className="ejp-preview-actions">
          <button type="button" className="ejp-outline-btn" onClick={handleBack}>
            Back
          </button>
          <button
            type="button"
            className="ejp-primary-btn"
            onClick={() => void handlePost()}
            disabled={posting}
          >
            {posting ? (editJob ? "Saving..." : "Publishing...") : editJob ? "Update job" : "Post"}
          </button>
        </div>
      </section>
    );
  }

  if (step === "success") {
    const summaryLine = lastPosted
      ? [
          lastPosted.jobTitle,
          formatLocation(lastPosted.location, lastPosted.country),
          jobTypeLabel(lastPosted.jobType),
        ]
          .filter(Boolean)
          .join(" · ")
      : "";

    return (
      <section
        key="success"
        className="employer-job-post is-success"
        aria-label="Job Posted Confirmation"
      >
        <div className="ejp-success-card" role="status" aria-live="polite">
          <div className="ejp-success-icon" aria-hidden="true">
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h2>
            {editJob ? "Your job is updated successfully" : "Your job is posted successfully"}
          </h2>
          {summaryLine ? <p className="ejp-success-meta">{summaryLine}</p> : null}
          <p className="ejp-success-note">
            Candidates can now view and apply to your job listing on HRwala.
          </p>
          <div className="ejp-success-actions">
            {!editJob && (
              <button type="button" className="ejp-primary-btn" onClick={handlePostAnother}>
                Post another
              </button>
            )}
            <button type="button" className="ejp-outline-btn" onClick={handleViewAllJobs}>
              View all jobs
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section key="form" className="employer-job-post is-form" aria-label="Post a Job">
      <div className="ejp-heading-row">
        <h2>{editJob ? "Edit job" : "HRwala AI Job Post"}</h2>
        {!editJob && (
          <div className="ejp-clone-select">
            <SearchableSelect
              name="cloneJob"
              label="Clone a Job"
              value={cloneSource}
              options={jobs.map((job) => ({
                value: job.id,
                label: `${job.jobTitle}${job.location ? ` - ${job.location}` : ""} - ${job.status}`,
              }))}
              placeholder="Clone a Job"
              allowCustom={false}
              portalMenu
              disabled={!jobs.length}
              onChange={(id) => {
                const job = jobs.find((item) => item.id === id);
                if (job) applyJob(job);
              }}
            />
            {!jobs.length && <small>No jobs available to clone</small>}
          </div>
        )}
      </div>
      <form
        key={formResetNonce}
        className="ejp-form-card"
        onSubmit={handleCreate}
        onSubmitCapture={(event) => {
          if (!guidedReady) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
      >
        <GuidedJobFields
          key={formResetNonce}
          complete={guidedComplete}
          onReady={setGuidedReady}
          after={
            <>
              {draft.customFields.map((field, customIdx) =>
                field.name.trim() ? (
                  <div
                    className="ejp-field ejp-custom-field-item"
                    key={`${field.name}-${customIdx}`}
                  >
                    <div className="ejp-custom-field-head">
                      <label
                        className="ejp-custom-field-label"
                        htmlFor={`ejp-custom-val-${customIdx}`}
                      >
                        {field.name}
                      </label>
                      <button
                        type="button"
                        className="ejp-remove-custom-field"
                        aria-label={`Remove ${field.name}`}
                        title={`Remove ${field.name}`}
                        onClick={() =>
                          updateField(
                            "customFields",
                            draft.customFields.filter((_, idx) => idx !== customIdx),
                          )
                        }
                      >
                        ×
                      </button>
                    </div>
                    <input
                      id={`ejp-custom-val-${customIdx}`}
                      ref={(el) => {
                        customValueRefs.current[customIdx] = el;
                      }}
                      type="text"
                      maxLength={500}
                      spellCheck
                      autoCorrect="on"
                      placeholder={`Enter ${field.name.toLowerCase()}`}
                      value={field.value}
                      onChange={(event) =>
                        updateField(
                          "customFields",
                          draft.customFields.map((item, idx) =>
                            idx === customIdx ? { ...item, value: event.target.value } : item,
                          ),
                        )
                      }
                    />
                  </div>
                ) : null,
              )}
              <div
                className={`ejp-custom-field-slot${addingCustomField ? " is-naming" : ""}`}
                key={`slot-${draft.customFields.length}-${addingCustomField ? "input" : "btn"}`}
              >
                {!addingCustomField ? (
                  <button
                    type="button"
                    className="ejp-add-custom-field"
                    onClick={() => {
                      setCustomFieldNameDraft("");
                      setAddingCustomField(true);
                    }}
                  >
                    Add custom field
                  </button>
                ) : (
                  <input
                    ref={customNameInputRef}
                    type="text"
                    className="ejp-custom-name-input"
                    maxLength={60}
                    spellCheck
                    autoCorrect="on"
                    autoCapitalize="words"
                    aria-label="Enter custom field name"
                    placeholder="Enter custom field name"
                    value={customFieldNameDraft}
                    onChange={(event) => setCustomFieldNameDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.nativeEvent.isComposing) return;
                      if (event.key === "Enter") {
                        event.preventDefault();
                        event.stopPropagation();
                        if (customFieldNameDraft.trim()) {
                          commitCustomFieldName(customFieldNameDraft);
                        }
                      } else if (event.key === "Escape") {
                        event.preventDefault();
                        setCustomFieldNameDraft("");
                        setAddingCustomField(false);
                      }
                    }}
                    onBlur={() => {
                      if (customFieldNameDraft.trim()) {
                        commitCustomFieldName(customFieldNameDraft);
                      } else {
                        setAddingCustomField(false);
                      }
                    }}
                  />
                )}
              </div>
            </>
          }
        >
          <label className="ejp-field">
            <span>Job Title</span>
            <input
              type="text"
              name="jobTitle"
              value={draft.jobTitle}
              placeholder="Enter the job title"
              required
              onChange={(event) => updateField("jobTitle", event.target.value)}
            />
          </label>

          <label className="ejp-field">
            <span>Experience Required</span>
            <SearchableSelect
              portalMenu
              name="experienceYears"
              label="Experience Required"
              value={draft.experienceYears}
              options={experienceOptions}
              placeholder="Select or type required experience"
              required
              customLabel="experience"
              onChange={(value) => updateField("experienceYears", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Education</span>
            <SearchableSelect
              portalMenu
              name="education"
              label="Education"
              value={draft.education}
              options={educationOptions}
              placeholder="Select or type minimum qualification"
              required
              customLabel="qualification"
              onChange={(value) => updateField("education", value)}
            />
          </label>

          <fieldset className="ejp-field ejp-span-2 ejp-benefits-field">
            <legend>Benefits</legend>
            <div
              className="ejp-benefits-input"
              onClick={() => document.getElementById("ejp-benefit-entry")?.focus()}
            >
              {benefits.map((benefit) => (
                <span className="ejp-benefit-tag" key={benefit}>
                  <span>{benefit}</span>
                  <span
                    role="button"
                    className="ejp-benefit-tag-remove"
                    tabIndex={0}
                    aria-label={`Remove ${benefit}`}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                    }}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setDraft((current) => ({
                        ...current,
                        benefits: parseBenefits(current.benefits)
                          .filter((item) => item !== benefit)
                          .join(", "),
                      }));
                      document.getElementById("ejp-benefit-entry")?.focus();
                    }}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" ||
                        event.key === " " ||
                        event.key === "Backspace" ||
                        event.key === "Delete"
                      ) {
                        event.preventDefault();
                        event.stopPropagation();
                        setDraft((current) => ({
                          ...current,
                          benefits: parseBenefits(current.benefits)
                            .filter((item) => item !== benefit)
                            .join(", "),
                        }));
                        document.getElementById("ejp-benefit-entry")?.focus();
                      }
                    }}
                  >
                    ×
                  </span>
                </span>
              ))}
              <input
                id="ejp-benefit-entry"
                type="text"
                name="benefitEntry"
                aria-label="Add a benefit"
                aria-describedby="ejp-benefit-help"
                value={benefitInput}
                placeholder={
                  benefits.length ? "Add another benefit" : "Type a benefit and press comma (,)"
                }
                onChange={(event) => {
                  const value = event.target.value;
                  if (!(event.nativeEvent as InputEvent).isComposing && /,$/.test(value)) {
                    addBenefits(value);
                  } else if (
                    !(event.nativeEvent as InputEvent).isComposing &&
                    value.includes(",")
                  ) {
                    const parts = value.split(",");
                    const tail = parts.pop() ?? "";
                    addBenefits(parts.join(","));
                    setBenefitInput(tail.trimStart());
                  } else {
                    setBenefitInput(value);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing) return;
                  if (event.key === "," || event.key === "Enter") {
                    event.preventDefault();
                    addBenefits(benefitInput);
                    return;
                  }
                  if (
                    event.key === "Backspace" &&
                    benefits.length > 0 &&
                    (!benefitInput ||
                      (event.currentTarget.selectionStart === 0 &&
                        event.currentTarget.selectionEnd === 0))
                  ) {
                    event.preventDefault();
                    setDraft((current) => ({
                      ...current,
                      benefits: parseBenefits(current.benefits).slice(0, -1).join(", "),
                    }));
                  }
                }}
                onBlur={() => {
                  if (benefitInput.trim()) addBenefits(benefitInput);
                }}
              />
              <input type="hidden" name="benefits" value={draft.benefits} />
            </div>
            <small id="ejp-benefit-help" className="ejp-benefit-help">
              Comma (,) or Enter to add a benefit
            </small>
          </fieldset>

          <label className="ejp-field">
            <span>Job Type</span>
            <SearchableSelect
              portalMenu
              name="jobType"
              label="Job Type"
              value={draft.jobType}
              options={jobTypeOptions}
              placeholder="Select or type job type"
              required
              customLabel="job type"
              onChange={(value) => updateField("jobType", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Work Mode</span>
            <SearchableSelect
              portalMenu
              name="workMode"
              label="Work Mode"
              value={draft.workMode}
              options={["On-site", "Hybrid", "Remote"]}
              placeholder="Select work mode"
              required
              onChange={(value) => updateField("workMode", value)}
            />
          </label>

          <fieldset
            className="ejp-field ejp-salary-field"
            data-guided-title={salaryOptional ? "Salary Range (optional)" : "Salary Range"}
          >
            <legend>Salary Range{salaryOptional ? " (optional)" : ""}</legend>
            <div className="ejp-salary-inputs">
              <input
                type="text"
                name="salaryMinimum"
                inputMode="numeric"
                pattern="[1-9][0-9,]*"
                title="Enter a salary greater than zero."
                value={salaryMinimum}
                placeholder="Minimum"
                aria-label="Minimum salary"
                required={!salaryOptional && !salaryMaximum}
                onChange={(event) => {
                  const value = formatSalaryAmount(event.target.value);
                  setSalaryMinimum(value);
                  updateField(
                    "salaryRange",
                    formatSalary(value, salaryMaximum, draft.salaryPeriod, draft.salaryCurrency),
                  );
                }}
              />
              <input
                type="text"
                name="salaryMaximum"
                inputMode="numeric"
                pattern="[1-9][0-9,]*"
                title="Enter a salary greater than zero."
                value={salaryMaximum}
                placeholder="Maximum"
                aria-label="Maximum salary"
                aria-invalid={!!salaryError}
                aria-describedby={salaryError ? "ejp-salary-error" : undefined}
                required={!salaryOptional && !salaryMinimum}
                onChange={(event) => {
                  const value = formatSalaryAmount(event.target.value);
                  setSalaryMaximum(value);
                  updateField(
                    "salaryRange",
                    formatSalary(salaryMinimum, value, draft.salaryPeriod, draft.salaryCurrency),
                  );
                }}
              />
            </div>
            {salaryError && (
              <small className="ejp-field-error" id="ejp-salary-error" role="alert">
                {salaryError}
              </small>
            )}
          </fieldset>

          <label className="ejp-field">
            <span>Salary Currency</span>
            <SearchableSelect
              portalMenu
              name="salaryCurrency"
              label="Salary Currency"
              value={draft.salaryCurrency || ""}
              options={["PKR", "USD", "EUR", "GBP", "AED", "SAR"]}
              placeholder="Select currency"
              allowCustom={false}
              required={!!(salaryMinimum || salaryMaximum)}
              onChange={(value) =>
                setDraft((current) => ({
                  ...current,
                  salaryCurrency: value,
                  salaryRange: formatSalary(
                    salaryMinimum,
                    salaryMaximum,
                    current.salaryPeriod,
                    value,
                  ),
                }))
              }
            />
          </label>
          <label className="ejp-field">
            <span>Salary Period</span>
            <SearchableSelect
              portalMenu
              name="salaryPeriod"
              label="Salary Period"
              value={draft.salaryPeriod || ""}
              options={salaryPeriodOptions}
              placeholder="Select pay period"
              allowCustom={false}
              onChange={(value) =>
                setDraft((current) => ({
                  ...current,
                  salaryPeriod: value,
                  salaryRange: formatSalary(
                    salaryMinimum,
                    salaryMaximum,
                    value,
                    current.salaryCurrency,
                  ),
                }))
              }
            />
          </label>

          <label className="ejp-field">
            <span>Job Level</span>
            <SearchableSelect
              portalMenu
              name="jobLevel"
              label="Job Level"
              value={draft.jobLevel}
              options={jobLevelOptions}
              placeholder="Select or type job level"
              required
              customLabel="job level"
              onChange={(value) => updateField("jobLevel", value)}
            />
          </label>

          <div className="ejp-field" data-guided-title="Certification">
            <span>Certification</span>
            <CommaTagInput
              name="certification"
              label="Certification"
              value={draft.certification}
              placeholder="Certifications, separated by commas"
              addMorePlaceholder="Add another certification"
              onChange={(value) => updateField("certification", value)}
            />
          </div>

          <div className="ejp-field" data-guided-title="Skills">
            <span>Skills</span>
            <CommaTagInput
              name="skills"
              label="Skills"
              value={draft.skills}
              placeholder="Skills, separated by commas"
              addMorePlaceholder="Add another skill"
              required
              onChange={(value) => updateField("skills", value)}
            />
          </div>

          <div className="ejp-field" data-guided-title="Expertise">
            <span>Expertise</span>
            <CommaTagInput
              name="technicalSkills"
              label="Expertise"
              value={draft.technicalSkills}
              placeholder="Expertise, separated by commas"
              addMorePlaceholder="Add another expertise"
              onChange={(value) => updateField("technicalSkills", value)}
            />
          </div>

          <label className="ejp-field">
            <span>Country</span>
            <SearchableSelect
              portalMenu
              name="country"
              label="Country"
              value={draft.country}
              options={countryOptions}
              placeholder="Select or type country"
              required
              autoComplete="country-name"
              customLabel="country"
              onChange={(country) => {
                setDraft((current) => ({
                  ...current,
                  country,
                  location: current.location,
                }));
              }}
            />
          </label>

          <label className="ejp-field">
            <span>City</span>
            <SearchableSelect
              portalMenu
              name="location"
              label="City"
              value={draft.location}
              options={locationOptions}
              placeholder="Search or type city"
              required={pakistanSelected}

              customLabel="city"
              onChange={(value) => updateField("location", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Industry</span>
            <SearchableSelect
              portalMenu
              name="industry"
              label="Industry"
              value={draft.industry}
              options={industryOptions}
              placeholder="Select or type industry"
              required
              customLabel="industry"
              onChange={(value) => updateField("industry", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Reporting to</span>
            <SearchableSelect
              portalMenu
              name="reportingTo"
              label="Reporting to"
              value={draft.reportingTo}
              options={reportingOptions}
              placeholder="Supervisor's role"
              allowEmptyOption="Not specified"
              customLabel="supervisor's role"
              onChange={(value) => updateField("reportingTo", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Vacancies</span>
            <input
              type="number"
              name="vacancies"
              inputMode="numeric"
              step={1}
              min={1}
              max={999}
              value={draft.vacancies}
              placeholder="Enter number of openings"
              required
              onChange={(event) => updateField("vacancies", event.target.value)}
            />
          </label>

          <label className="ejp-field">
            <span>Age range</span>
            <SearchableSelect
              portalMenu
              name="ageRange"
              label="Age range"
              value={draft.ageRange}
              options={ageRangeOptions}
              placeholder="Select or type age range"
              customLabel="age range"
              onChange={(value) => updateField("ageRange", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Gender</span>
            <SearchableSelect
              portalMenu
              name="gender"
              label="Gender"
              value={draft.gender || ""}
              options={["Any gender", "Male", "Female", "Other"]}
              placeholder="Select gender"
              allowEmptyOption="Not specified"
              allowCustom={false}
              onChange={(value) => updateField("gender", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Marital Status</span>
            <SearchableSelect
              portalMenu
              name="maritalStatus"
              label="Marital Status"
              value={draft.maritalStatus || ""}
              options={["Any marital status", "Divorced", "Married", "Single", "Widowed"]}
              placeholder="Select marital status"
              allowEmptyOption="Not specified"
              customLabel="marital status"
              onChange={(value) => updateField("maritalStatus", value)}
            />
          </label>
          <label className="ejp-field">
            <span>Application Deadline</span>
            <ThemeDatePicker
              name="timeline"
              label="Application Deadline"
              min={localToday()}
              value={draft.timeline}
              required
              onChange={(value) => updateField("timeline", value)}
            />
          </label>

          <div className="ejp-field ejp-span-full">
            <ResponsibilitiesEditor
              name="roleSpecs"
              label="Role Description"
              guidance=""
              value={draft.roleSpecs}
              maxChars={5000}
              required
              placeholder="Describe the role, key responsibilities and requirements."
              onChange={(value) => updateField("roleSpecs", value)}
            />
          </div>
        </GuidedJobFields>

        {guidedReady && (
          <div className="ejp-form-actions">
            <button type="button" className="ejp-outline-btn" onClick={handleClearForm}>
              Clear
            </button>
            <button type="submit" className="ejp-primary-btn">
              {editJob ? "Review changes" : "Create"}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
