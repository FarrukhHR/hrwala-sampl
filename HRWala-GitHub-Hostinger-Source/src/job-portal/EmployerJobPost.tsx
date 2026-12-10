import ProgressiveJobFields from "./ProgressiveJobFields";
import { createPortal } from "react-dom";
import ThemeDatePicker from "./ThemeDatePicker";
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
  jobLevel: string;
  certification: string;
  skills: string;
  technicalSkills: string;
  country: string;
  location: string;
  industry: string;
  jobType: string;
  reportingTo: string;
  vacancies: string;
  ageRange: string;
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
  const clean = isoDate.trim();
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
  const viewed = typeof item.viewedApplicants === "number" && Number.isFinite(item.viewedApplicants) ? item.viewedApplicants : 0;
  const fresh = typeof item.newApplicants === "number" && Number.isFinite(item.newApplicants) ? item.newApplicants : 0;
  return {
    jobTitle,
    experienceYears: str("experienceYears"),
    education: str("education"),
    benefits: str("benefits"),
    salaryRange: str("salaryRange"),
    jobLevel: str("jobLevel"),
    certification: str("certification"),
    skills: str("skills"),
    technicalSkills: str("technicalSkills"),
    country: str("country") || "Pakistan",
    location: str("location"),
    industry: str("industry"),
    jobType: jobTypeLabel(str("jobType")),
    reportingTo: str("reportingTo"),
    vacancies: str("vacancies"),
    ageRange: str("ageRange"),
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
  jobLevel: "",
  certification: "",
  skills: "",
  technicalSkills: "",
  country: "Pakistan",
  location: "",
  industry: "",
  jobType: "",
  reportingTo: "",
  vacancies: "",
  ageRange: "",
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
const experienceOptions = ['No experience required', 'Less than 1 year', '1–2 years', '3–5 years', '6–10 years', '10+ years'];
const educationOptions = ['No formal education required', 'Matric / O Levels', 'Intermediate / A Levels', 'Diploma / Certification', 'Bachelor’s degree', 'Master’s degree', 'MPhil / MS', 'Doctorate / PhD'];
const reportingOptions = ['Team Lead', 'Department Manager', 'Department Head', 'Director', 'CEO / Managing Director'];
const formatSalaryAmount = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 12);
  return digits ? Number(digits).toLocaleString('en-US') : '';
};
const normalizeList = (value: string) => value.split(/[,\n]+/).map(item => item.trim()).filter(Boolean).join(', ');

const jobTypeOptions = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
] as const;
const countryOptions = [
  "Afghanistan", "Algeria", "Argentina", "Australia", "Austria", "Bahrain",
  "Bangladesh", "Belgium", "Brazil", "Canada", "China", "Denmark", "Egypt",
  "Finland", "France", "Germany", "Greece", "Hong Kong", "India", "Indonesia",
  "Iran", "Iraq", "Ireland", "Italy", "Japan", "Jordan", "Kuwait", "Malaysia",
  "Mexico", "Netherlands", "New Zealand", "Nigeria", "Norway", "Oman",
  "Pakistan", "Poland", "Portugal", "Qatar", "Romania", "Saudi Arabia",
  "Singapore", "South Africa", "South Korea", "Spain", "Sri Lanka", "Sweden",
  "Switzerland", "Türkiye", "United Arab Emirates", "United Kingdom",
] as const;

const ageRangeOptions = [
  "Open to all ages",
  "18–25 years",
  "22–30 years",
  "25–35 years",
  "30–45 years",
  "35–50 years",
  "40+ years",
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
    .map(item => item.trim())
    .filter(Boolean);
}
function mergeBenefits(current: string, incoming: string) {
  const items = parseBenefits(current);
  for (const item of parseBenefits(incoming)) {
    if (!items.some(existing => existing.toLowerCase() === item.toLowerCase())) items.push(item);
  }
  return items.join(', ');
}

function trimDraft(draft: JobPostDraft): JobPostDraft {
  return {
    jobTitle: draft.jobTitle.trim(),
    experienceYears: draft.experienceYears.trim(),
    education: draft.education.trim(),
    benefits: normalizeList(draft.benefits),
    salaryRange: draft.salaryRange.trim(),
    jobLevel: draft.jobLevel.trim(),
    certification: draft.certification.trim(),
    skills: normalizeList(draft.skills),
    technicalSkills: normalizeList(draft.technicalSkills),
    country: draft.country.trim(),
    location: draft.location.trim(),
    industry: draft.industry.trim(),
    jobType: draft.jobType.trim(),
    reportingTo: draft.reportingTo.trim(),
    vacancies: draft.vacancies.trim(),
    ageRange: draft.ageRange.trim(),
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
  const cloneDialog=useRef<HTMLElement>(null);
  const [cloneOpen, setCloneOpen] = useState(false);
  const [formVersion,setFormVersion]=useState(0);
  const [expanded, setExpanded] = useState(!!editJob);
  const [detailsComplete, setDetailsComplete] = useState(!!editJob);
  const [step, setStep] = useState<"form" | "preview" | "success">("form");
  const draftKey = `hrwala-job-draft:${ownerEmail.toLowerCase()}`;
  const [draft, setDraft] = useState<JobPostDraft>(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(draftKey) || "{}");
      return {
        ...emptyJobDraft,
        ...stored,
        jobType: jobTypeLabel(stored.jobType),
        country: typeof stored.country === "string" ? stored.country : "Pakistan",
      };
    }
    catch { return emptyJobDraft; }
  });
  useEffect(() => {
    try { sessionStorage.setItem(draftKey, JSON.stringify(draft)); } catch { /* Storage may be unavailable. */ }
  }, [draft, draftKey]);
  const [benefitInput, setBenefitInput] = useState('');
  const benefits = parseBenefits(draft.benefits);
  function useJob(job: PostedJobRecord) {
    const next = trimDraft(job);setDraft(next);setSalaryMinimum(next.salaryRange.match(/[\d,]+/g)?.[0] || "");setSalaryMaximum(next.salaryRange.match(/[\d,]+/g)?.[1] || "");setExpanded(true);setDetailsComplete(true);setCloneOpen(false);setStep("form");
  }
  useEffect(()=>{if(editJob)useJob(editJob);},[editJob?.id]);
  useEffect(()=>{if(!cloneOpen)return;const overflow=document.body.style.overflow;document.body.style.overflow="hidden";const previous=document.activeElement as HTMLElement;cloneDialog.current?.querySelector<HTMLButtonElement>("button")?.focus();const key=(event:KeyboardEvent)=>{if(event.key==="Escape")setCloneOpen(false);if(event.key==="Tab"){const items=Array.from(cloneDialog.current?.querySelectorAll<HTMLButtonElement>("button")||[]);const first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}};document.addEventListener("keydown",key);return()=>{document.body.style.overflow=overflow;document.removeEventListener("keydown",key);previous?.focus();};},[cloneOpen]);
  function addBenefits(value: string) {
    setDraft(current => ({ ...current, benefits: mergeBenefits(current.benefits, value) }));
    setBenefitInput('');
  }
  const [salaryMinimum, setSalaryMinimum] = useState(() => draft.salaryRange.match(/[\d,]+/g)?.[0] || '');
  const [salaryMaximum, setSalaryMaximum] = useState(() => draft.salaryRange.match(/[\d,]+/g)?.[1] || '');
  const salaryError = salaryMinimum && salaryMaximum && Number(salaryMinimum.replace(/,/g, '')) > Number(salaryMaximum.replace(/,/g, ''))
    ? 'Maximum salary must be greater than or equal to minimum salary.' : '';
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
    setDraft(current => ({ ...current, [key]: value }));
  }
  const pakistanSelected = draft.country.trim().toLowerCase() === "pakistan";

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!expanded && !detailsComplete) { event.currentTarget.querySelector<HTMLButtonElement>(".ejp-next-field")?.click(); return; }
    if (!draft.country.trim()) {
      event.currentTarget.querySelector<HTMLSelectElement>('[name="country"]')?.focus();
      return;
    }
    if (salaryError) {
      event.currentTarget.querySelector<HTMLInputElement>('[name="salaryMaximum"]')?.focus();
      return;
    }
    setDraft(current => trimDraft({ ...current, benefits: mergeBenefits(current.benefits, benefitInput) }));
    setBenefitInput('');
    setStep("preview");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBack() {
    setStep("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState('');
  const [needsLogin, setNeedsLogin] = useState(false);
  async function handlePost() {
    if (posting) return;
    setPosting(true); setPostError(''); setNeedsLogin(false);
    try {
    const clean = trimDraft(draft);
    const record: PostedJobRecord = {
      ...clean,
      id: editJob?.id || (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `job-${Date.now()}`),
      postedAt: editJob?.postedAt || new Date().toISOString(),
      companyName: companyName.trim() || "HRwala Employer",
      status: editJob?.status || "Open",
      viewedApplicants: 0,
      newApplicants: 0,
    };
    await onJobPosted(record);
    sessionStorage.removeItem(draftKey);
    setLastPosted(record);
    setStep("success");
    window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) { setNeedsLogin(error instanceof JobSessionExpiredError); setPostError(error instanceof Error ? error.message : 'Unable to publish your job.'); }
    finally { setPosting(false); }
  }

  function handlePostAnother() {
    setExpanded(false);setDetailsComplete(false);setFormVersion(value=>value+1);
    setDraft(emptyJobDraft);
    setBenefitInput('');
    setSalaryMinimum(''); setSalaryMaximum('');
    setStep("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleViewAllJobs() {
    setDraft(emptyJobDraft);
    setBenefitInput('');
    setSalaryMinimum(''); setSalaryMaximum('');
    setStep("form");
    onViewAllJobs();
  }

  if (step === "preview") {
    const benefitItems = parseBenefits(draft.benefits);
    const metaLine = [draft.industry, formatLocation(draft.location, draft.country), jobTypeLabel(draft.jobType)]
      .filter(Boolean)
      .join("  ·  ");

    return (
      <section key="preview" className="employer-job-post is-preview" aria-label="Job Preview">
        <header className="ejp-preview-head">
          <h2>{draft.jobTitle}</h2>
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
              <dt>Timeline</dt>
              <dd>{formatTimeline(draft.timeline)}</dd>
            </div>
          </dl>
        </section>

        <section className="ejp-preview-section" aria-label="Candidate requirements">
          <h3>Candidate requirements</h3>
          <dl className="ejp-detail-grid">
            <div className="ejp-detail-item">
              <dt>Experience Years</dt>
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
              <dt>Technical Skills</dt>
              <dd>{draft.technicalSkills.trim() || "Not specified"}</dd>
            </div>
            {draft.licenseRegistration.trim() ? (
              <div className="ejp-detail-item">
                <dt>License &amp; Registration</dt>
                <dd>{draft.licenseRegistration.trim()}</dd>
              </div>
            ) : null}
            <div className="ejp-detail-item">
              <dt>Age range</dt>
              <dd>{draft.ageRange || "Open to all ages"}</dd>
            </div>
          </dl>
        </section>

        <section className="ejp-preview-section" aria-label="Compensation and benefits">
          <h3>Compensation and benefits</h3>
          <dl className="ejp-detail-grid">
            <div className="ejp-detail-item">
              <dt>Salary Range</dt>
              <dd>{draft.salaryRange || "Not specified"}</dd>
            </div>
            <div className="ejp-detail-item ejp-detail-span-2">
              <dt>Benefits</dt>
              <dd>
                {benefitItems.length > 0 ? (
                  <div className="ejp-benefit-list">
                    {benefitItems.map(item => (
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
          <p className="ejp-specs-copy">{draft.roleSpecs}</p>
        </section>

        {postError && <p role="alert">{postError}</p>}
        {needsLogin && <a className="ejp-primary-btn" href="/login?intent=post&next=job-post">Sign in to publish</a>}
        <div className="ejp-preview-actions">
          <button type="button" className="ejp-outline-btn" onClick={handleBack}>
            Back
          </button>
          <button type="button" className="ejp-primary-btn" onClick={() => void handlePost()} disabled={posting}>
            {posting ? "Publishing..." : "Post"}
          </button>
        </div>
      </section>
    );
  }

  if (step === "success") {
    const summaryLine = lastPosted
      ? [lastPosted.jobTitle, formatLocation(lastPosted.location, lastPosted.country), jobTypeLabel(lastPosted.jobType)]
          .filter(Boolean)
          .join(" · ")
      : "";

    return (
      <section key="success" className="employer-job-post is-success" aria-label="Job Posted Confirmation">
        <div className="ejp-success-card" role="status" aria-live="polite">
          <div className="ejp-success-icon" aria-hidden="true">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h2>{editJob ? "Your job is updated successfully" : "Your job is posted successfully"}</h2>
          {summaryLine ? <p className="ejp-success-meta">{summaryLine}</p> : null}
          <p className="ejp-success-note">
            Candidates can now view and apply to your job listing on HRwala.
          </p>
          <div className="ejp-success-actions">
            {!editJob && <button type="button" className="ejp-primary-btn" onClick={handlePostAnother}>
              Post another
            </button>}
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
      <div className="ejp-heading-row"><h2>{editJob ? "Edit job" : "HRwala GPT Job Post"}</h2>{!editJob && <button type="button" className="ejp-clone-btn" onClick={()=>setCloneOpen(true)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M15 8V4H4v11h4"/></svg> Clone</button>}</div>
      {cloneOpen && createPortal(<div className="hr-dialog-backdrop" onClick={event=>{if(event.target===event.currentTarget)setCloneOpen(false);}}><section ref={cloneDialog} className="hr-slide-dialog" role="dialog" aria-modal="true" aria-label="Clone a posted job"><header><h2>Clone a posted job</h2><button type="button" autoFocus onClick={()=>setCloneOpen(false)} aria-label="Close clone jobs">&times;</button></header><p>Choose a job to copy its fields into your new post.</p>{jobs.length ? jobs.map(job=><button type="button" className="clone-job-option" key={job.id} onClick={()=>useJob(job)}><strong>{job.jobTitle}</strong><span>{job.location} ? {job.status}</span></button>) : <p>No posted jobs to clone yet.</p>}</section></div>,document.body)}
      <form className="ejp-form-card" onSubmit={handleCreate}>
        <ProgressiveJobFields key={formVersion} expanded={expanded} onComplete={()=>setDetailsComplete(true)}>
          <label className="ejp-field">
            <span>Job Title</span>
            <input
              type="text"
              name="jobTitle"
              value={draft.jobTitle}
              placeholder="Enter the job title"
              required
              onChange={event => updateField("jobTitle", event.target.value)}
            />
          </label>

          <label className="ejp-field">
            <span>Experience Required</span>
            <SearchableSelect
              name="experienceYears"
              label="Experience Required"
              value={draft.experienceYears}
              options={experienceOptions}
              placeholder="Select or type required experience"
              required
              customLabel="experience"
              onChange={value => updateField("experienceYears", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Education</span>
            <SearchableSelect
              name="education"
              label="Education"
              value={draft.education}
              options={educationOptions}
              placeholder="Select or type minimum qualification"
              required
              customLabel="qualification"
              onChange={value => updateField("education", value)}
            />
          </label>

          <fieldset className="ejp-field ejp-span-2 ejp-benefits-field">
            <legend>Benefits</legend>
            <div className="ejp-benefits-input" onClick={() => document.getElementById('ejp-benefit-entry')?.focus()}>
              {benefits.map(benefit => <span className="ejp-benefit-tag" key={benefit}>
                <span>{benefit}</span>
                <span
                  role="button"
                  className="ejp-benefit-tag-remove"
                  tabIndex={0}
                  aria-label={`Remove ${benefit}`}
                  onMouseDown={event => {
                    event.preventDefault();
                    event.stopPropagation();
                  }}
                  onClick={event => {
                    event.preventDefault();
                    event.stopPropagation();
                    setDraft(current => ({ ...current, benefits: parseBenefits(current.benefits).filter(item => item !== benefit).join(', ') }));
                    document.getElementById('ejp-benefit-entry')?.focus();
                  }}
                  onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Backspace' || event.key === 'Delete') {
                      event.preventDefault();
                      event.stopPropagation();
                      setDraft(current => ({ ...current, benefits: parseBenefits(current.benefits).filter(item => item !== benefit).join(', ') }));
                      document.getElementById('ejp-benefit-entry')?.focus();
                    }
                  }}
                >×</span>
              </span>)}
              <input id="ejp-benefit-entry" type="text" name="benefitEntry" aria-label="Add a benefit" aria-describedby="ejp-benefit-help" value={benefitInput} placeholder={benefits.length ? 'Add another benefit' : 'Type a benefit and press comma (,)'} onChange={event => {
                const value = event.target.value;
                if (!(event.nativeEvent as InputEvent).isComposing && /,$/.test(value)) {
                  addBenefits(value);
                } else if (!(event.nativeEvent as InputEvent).isComposing && value.includes(',')) {
                  const parts = value.split(',');
                  const tail = parts.pop() ?? '';
                  addBenefits(parts.join(','));
                  setBenefitInput(tail.trimStart());
                } else {
                  setBenefitInput(value);
                }
              }} onKeyDown={event => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === ',' || event.key === 'Enter') {
                  event.preventDefault(); addBenefits(benefitInput);
                  return;
                }
                if (
                  event.key === 'Backspace' &&
                  benefits.length > 0 &&
                  (!benefitInput || (event.currentTarget.selectionStart === 0 && event.currentTarget.selectionEnd === 0))
                ) {
                  event.preventDefault();
                  setDraft(current => ({ ...current, benefits: parseBenefits(current.benefits).slice(0, -1).join(', ') }));
                }
              }} onBlur={() => { if (benefitInput.trim()) addBenefits(benefitInput); }} />
              <input type="hidden" name="benefits" value={draft.benefits} />
            </div>
            <small id="ejp-benefit-help" className="ejp-benefit-help">Comma (,) or Enter to add a benefit</small>
          </fieldset>

          <fieldset className="ejp-field ejp-salary-field">
            <legend>Salary Range (PKR / month)</legend>
            <div className="ejp-salary-inputs">
              <input type="text" name="salaryMinimum" inputMode="numeric" pattern="[1-9][0-9,]*" title="Enter a monthly salary greater than zero." value={salaryMinimum} placeholder="Minimum" aria-label="Minimum monthly salary (PKR)" required onChange={event => {
                const value = formatSalaryAmount(event.target.value);
                setSalaryMinimum(value);
                updateField('salaryRange', value && salaryMaximum ? `PKR ${value} – ${salaryMaximum} / month` : '');
              }} />
              <input type="text" name="salaryMaximum" inputMode="numeric" pattern="[1-9][0-9,]*" title="Enter a monthly salary greater than zero." value={salaryMaximum} placeholder="Maximum" aria-label="Maximum monthly salary (PKR)" aria-invalid={!!salaryError} aria-describedby={salaryError ? 'ejp-salary-error' : undefined} required onChange={event => {
                const value = formatSalaryAmount(event.target.value);
                setSalaryMaximum(value);
                updateField('salaryRange', salaryMinimum && value ? `PKR ${salaryMinimum} – ${value} / month` : '');
              }} />
            </div>
            {salaryError && <small className="ejp-field-error" id="ejp-salary-error" role="alert">{salaryError}</small>}
          </fieldset>

          <label className="ejp-field">
            <span>Job Level</span>
            <SearchableSelect
              name="jobLevel"
              label="Job Level"
              value={draft.jobLevel}
              options={jobLevelOptions}
              placeholder="Select or type job level"
              required
              customLabel="job level"
              onChange={value => updateField("jobLevel", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Certification</span>
            <input
              type="text"
              name="certification"
              value={draft.certification}
              placeholder="Certifications"
              onChange={event => updateField("certification", event.target.value)}
            />
          </label>

          <label className="ejp-field">
            <span>Skills</span>
            <input
              type="text"
              name="skills"
              value={draft.skills}
              placeholder="Skills, separated by commas"
              required
              onChange={event => updateField("skills", event.target.value)}
            />
          </label>

          <label className="ejp-field">
            <span>Technical Skills</span>
            <input
              type="text"
              name="technicalSkills"
              value={draft.technicalSkills}
              placeholder="Tools / technologies"
              onChange={event => updateField("technicalSkills", event.target.value)}
            />
          </label>

          <label className="ejp-field">
            <span>Country</span>
            <SearchableSelect
              name="country"
              label="Country"
              value={draft.country}
              options={countryOptions}
              placeholder="Select or type country"
              required
              autoComplete="country-name"
              customLabel="country"
              onChange={country => {
                setDraft(current => ({
                  ...current,
                  country,
                  location:
                    country.trim().toLowerCase() === "pakistan" || !country.trim()
                      ? current.location
                      : "",
                }));
              }}
            />
          </label>

          <label className="ejp-field">
            <span>City</span>
            <SearchableSelect
              name="location"
              label="City"
              value={draft.location}
              options={locationOptions}
              placeholder={draft.country.trim() && !pakistanSelected ? "City not required" : "Select or type city"}
              required={pakistanSelected}
              disabled={!!draft.country.trim() && !pakistanSelected}
              customLabel="city"
              onChange={value => updateField("location", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Industry</span>
            <SearchableSelect
              name="industry"
              label="Industry"
              value={draft.industry}
              options={industryOptions}
              placeholder="Select or type industry"
              required
              customLabel="industry"
              onChange={value => updateField("industry", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Job Type</span>
            <SearchableSelect
              name="jobType"
              label="Job Type"
              value={draft.jobType}
              options={jobTypeOptions}
              placeholder="Select or type job type"
              required
              customLabel="job type"
              onChange={value => updateField("jobType", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Reporting to</span>
            <SearchableSelect
              name="reportingTo"
              label="Reporting to"
              value={draft.reportingTo}
              options={reportingOptions}
              placeholder="Supervisor's role"
              allowEmptyOption="Not specified"
              customLabel="supervisor's role"
              onChange={value => updateField("reportingTo", value)}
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
              onChange={event => updateField("vacancies", event.target.value)}
            />
          </label>

          <label className="ejp-field">
            <span>Age range</span>
            <SearchableSelect
              name="ageRange"
              label="Age range"
              value={draft.ageRange}
              options={ageRangeOptions}
              placeholder="Select or type age range"
              customLabel="age range"
              onChange={value => updateField("ageRange", value)}
            />
          </label>

          <label className="ejp-field">
            <span>Application Deadline</span>
            <ThemeDatePicker name="timeline" label="Application Deadline" min={localToday()}
              value={draft.timeline} required onChange={value => updateField("timeline", value)} />
          </label>

          <label className="ejp-field ejp-span-full">
            <span>Role Description</span>
            <div className="ejp-textarea-wrap">
              <textarea
                name="roleSpecs"
                maxLength={5000}
                value={draft.roleSpecs}
                placeholder="Describe the role, key responsibilities and requirements."
                required
                onChange={event => updateField("roleSpecs", event.target.value)}
              />
              <span className="ejp-char-count" aria-live="polite">
                {draft.roleSpecs.length}/5000
              </span>
            </div>
          </label>
        </ProgressiveJobFields>

        <div className="ejp-form-actions" hidden={!expanded && !detailsComplete}>
          <button type="submit" className="ejp-primary-btn">
            &#43; Review job
          </button>
        </div>
      </form>
    </section>
  );
}
