import { downloadApplications, downloadApplicationCv } from "./profile-downloads";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import CandidateProfile from "./CandidateProfile";
import { loadCandidateDirectoryProfile, type CandidateDirectoryRecord } from "./live-candidates";
import { candidateProfileFromRecord } from "./candidate-profile-record";
import { loadApplicationVideo } from "./application-video";
import { applicationProfileProps } from "./application-profile";
import type { CandidateProfileProps } from "./CandidateProfile";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_META,
  type ApplicationStatus,
  type JobApplication,
} from "./applications";
import { sendMessage } from "./messages";
import { evaluateMessagePolicy } from "./message-policy";
import { ageFromBirthDate, profileCities } from "./personal-details";
import "./employer-candidates.css";
import SearchableSelect from "./SearchableSelect";
import { supabase } from "../supabase";

function hasJsonArrayEntries(value?: string) {
  if (!value) return false;
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) && parsed.length > 0;
  } catch {
    return false;
  }
}

function mergeApplicationAndLiveProfile(
  appProps: CandidateProfileProps,
  liveProps: CandidateProfileProps,
): CandidateProfileProps {
  const mergedDraft: Record<string, string> = { ...appProps.draft };
  for (const [key, value] of Object.entries(liveProps.draft)) {
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (!trimmed) continue;
    if (key === "cvSections") {
      if (hasJsonArrayEntries(value)) mergedDraft[key] = value;
      continue;
    }
    mergedDraft[key] = value;
  }
  const pickRows = (liveRows: string[][], appRows: string[][]) =>
    liveRows.some((row) => row.some((cell) => cell?.trim())) ? liveRows : appRows;
  return {
    ...appProps,
    ...liveProps,
    draft: mergedDraft,
    photoUrl: liveProps.photoUrl || appProps.photoUrl,
    videoUrl: liveProps.videoUrl || appProps.videoUrl,
    academics: pickRows(liveProps.academics, appProps.academics),
    certifications: pickRows(liveProps.certifications, appProps.certifications),
    professions: pickRows(liveProps.professions, appProps.professions),
    experiences: pickRows(liveProps.experiences, appProps.experiences),
    expertise: pickRows(liveProps.expertise, appProps.expertise),
    skills: pickRows(liveProps.skills, appProps.skills),
    readOnly: true,
    hideActions: false,
  };
}

export type JobFilterSelection = {
  jobId?: string;
  jobTitle: string;
  jobCategory?: string;
  newOnly?: boolean;
  applicationIds?: string[];
};

type Props = {
  profileRequest?: JobApplication | null;
  applications: JobApplication[];
  selfPhotoUrl: string;
  selectedJob: JobFilterSelection | null;
  onClearJobFilter: () => void;
  onSelectJobFilter: (job: JobFilterSelection) => void;
  onChangeStatus: (applicationId: string, status: ApplicationStatus) => void;
};

type AtsFilters = {
  role: string;
  experienceRange: string;
  sector: string;
  city: string;
  technicalSkill: string;
  generalSkill: string;
  minEducation: string;
  certification: string;
  license: string;
  ageRange: string;
  keywords: string;
};

const emptyFilters: AtsFilters = {
  role: "",
  experienceRange: "",
  sector: "",
  city: "",
  technicalSkill: "",
  generalSkill: "",
  minEducation: "",
  certification: "",
  license: "",
  ageRange: "",
  keywords: "",
};

const educationRank: Record<string, number> = {
  Matric: 1,
  Intermediate: 2,
  "Bachelor's": 3,
  "Master's": 4,
  PhD: 5,
};

const experienceRangeOptions = ["0–2 years", "2–5 years", "5+ years"] as const;
const ageRangeOptions = [
  "Open to all ages",
  "16–18",
  "19–20",
  "21–25",
  "26–30",
  "31–35",
  "36–40",
  "41–45",
  "46–50",
  "51–55",
  "56–60",
  "61+",
] as const;
const licenseOptions = ["No license required", "Driving License"] as const;

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "HR"
  );
}

function matchesNumericRange(value: number, range: string) {
  if (!range) return true;
  if (range === "0–2 years") return value >= 0 && value <= 2;
  if (range === "2–5 years") return value > 2 && value <= 5;
  if (range === "5+ years") return value > 5;
  if (range === "Open to all ages") return true;
  if (range === "16–18") return value >= 16 && value <= 18;
  if (range === "19–20") return value >= 19 && value <= 20;
  if (range === "21–25") return value >= 21 && value <= 25;
  if (range === "26–30") return value >= 26 && value <= 30;
  if (range === "31–35") return value >= 31 && value <= 35;
  if (range === "36–40") return value >= 36 && value <= 40;
  if (range === "41–45") return value >= 41 && value <= 45;
  if (range === "46–50") return value >= 46 && value <= 50;
  if (range === "51–55") return value >= 51 && value <= 55;
  if (range === "56–60") return value >= 56 && value <= 60;
  if (range === "61+") return value >= 61;
  return true;
}

function matchesAtsFilters(
  app: JobApplication,
  filters: AtsFilters,
  selectedJob: JobFilterSelection | null,
) {
  if (selectedJob) {
    if (
      selectedJob.jobId
        ? app.jobId !== selectedJob.jobId
        : app.jobTitle.trim().toLowerCase() !== selectedJob.jobTitle.trim().toLowerCase()
    )
      return false;
    if (selectedJob.newOnly) {
      if (selectedJob.applicationIds) {
        if (!selectedJob.applicationIds.includes(app.id)) return false;
      } else if (app.status !== "Applied") return false;
    }
  }

  const q = (val: string) => val.trim().toLowerCase();
  const roleHaystack =
    `${app.jobTitle} ${app.candidateHeadline} ${app.profile.experiences.map((r) => r[0]).join(" ")} ${app.profile.professions.map((r) => r[0]).join(" ")}`.toLowerCase();
  if (filters.role && !roleHaystack.includes(q(filters.role))) return false;

  if (
    filters.experienceRange &&
    !matchesNumericRange(app.profile.experienceYears, filters.experienceRange)
  ) {
    return false;
  }

  const sectorHaystack =
    `${app.profile.sector} ${app.jobCategory} ${app.profile.professions.map((r) => r[1]).join(" ")}`.toLowerCase();
  if (filters.sector && !sectorHaystack.includes(q(filters.sector))) return false;

  if (filters.city && app.candidateCity.trim().toLowerCase() !== q(filters.city)) return false;
  const toolsText = app.profile.skills
    .map((r) => `${r[0]} ${r[1]}`)
    .join(" ")
    .toLowerCase();
  if (filters.technicalSkill && !toolsText.includes(q(filters.technicalSkill))) return false;
  if (filters.generalSkill && !toolsText.includes(q(filters.generalSkill))) return false;

  if (filters.minEducation) {
    const minRank = educationRank[filters.minEducation] || 0;
    const candidateRank = educationRank[app.profile.educationLevel] || 0;
    if (candidateRank < minRank) return false;
  }

  const certText = app.profile.certifications
    .map((r) => r.join(" "))
    .join(" ")
    .toLowerCase();
  if (filters.certification && !certText.includes(q(filters.certification))) return false;

  if (filters.license && !app.profile.license.toLowerCase().includes(q(filters.license))) {
    return false;
  }

  if (filters.ageRange) {
    const age = Number(ageFromBirthDate(app.profile.draft.dob || ""));
    if (!Number.isFinite(age) || age <= 0 || !matchesNumericRange(age, filters.ageRange))
      return false;
  }

  if (filters.keywords.trim()) {
    const kw = q(filters.keywords);
    const fullText = [
      app.candidateName,
      app.candidateCity,
      app.candidateHeadline,
      app.jobTitle,
      app.jobCategory,
      app.profile.skills.flat().join(" "),
      app.profile.expertise
        .flat()
        .map((cell) => (cell || "").replace(/<[^>]+>/g, " "))
        .join(" "),
      app.profile.experiences.flat().join(" "),
      app.profile.certifications.flat().join(" "),
    ]
      .join(" ")
      .toLowerCase();
    if (!fullText.includes(kw)) return false;
  }

  return true;
}

function StatusDropdown({
  status,
  candidateName,
  onSelect,
}: {
  status: ApplicationStatus;
  candidateName: string;
  onSelect: (nextStatus: ApplicationStatus) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const meta = APPLICATION_STATUS_META[status];

  useEffect(() => {
    if (!open) return;
    function handleOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !wrapRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function handleMove(event: Event) {
      if (event.target instanceof Node && menuRef.current?.contains(event.target)) return;
      setOpen(false);
    }
    window.addEventListener("scroll", handleMove, true);
    window.addEventListener("resize", handleMove);
    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("scroll", handleMove, true);
      window.removeEventListener("resize", handleMove);
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div className={`ecand-status-wrap${open ? " is-menu-open" : ""}`} ref={wrapRef}>
      <button
        type="button"
        className="ecand-status-pill"
        style={{ backgroundColor: meta.pillBg, color: meta.pillText }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Change application status for ${candidateName}, currently ${meta.label}`}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const height = APPLICATION_STATUSES.length * 34 + 12;
          setMenuPosition({
            left: Math.max(8, Math.min(rect.right - 160, window.innerWidth - 168)),
            top: Math.max(
              8,
              rect.bottom + 6 + height > window.innerHeight
                ? rect.top - height - 6
                : rect.bottom + 6,
            ),
          });
          setOpen((current) => !current);
        }}
      >
        <span>{meta.label}</span>
        {meta.caretSrc ? (
          <img
            src={meta.caretSrc}
            alt=""
            width={17}
            height={17}
            className="ecand-status-caret"
            aria-hidden="true"
          />
        ) : (
          <svg
            width="17"
            height="17"
            viewBox="0 0 17 17"
            fill="none"
            className="ecand-status-caret"
            aria-hidden="true"
          >
            <path
              d="M11.7088 9.93792C11.6091 10.0374 11.4741 10.0933 11.3333 10.0933C11.1926 10.0933 11.0575 10.0374 10.9579 9.93792L8.5 7.48L6.04208 9.93792C5.94138 10.0318 5.80818 10.0828 5.67055 10.0804C5.53292 10.078 5.4016 10.0222 5.30427 9.9249C5.20693 9.82756 5.15118 9.69625 5.14875 9.55862C5.14632 9.42099 5.19741 9.28779 5.29125 9.18708L8.12458 6.35375C8.22419 6.25426 8.35922 6.19838 8.5 6.19838C8.64078 6.19838 8.77581 6.25426 8.87542 6.35375L11.7088 9.18708C11.8082 9.28669 11.8641 9.42172 11.8641 9.5625C11.8641 9.70328 11.8082 9.83831 11.7088 9.93792Z"
              fill="currentColor"
              fillRule="evenodd"
              clipRule="evenodd"
            />
          </svg>
        )}
      </button>

      {open
        ? createPortal(
            <div
              ref={menuRef}
              className="ecand-status-menu"
              role="menu"
              style={{
                position: "fixed",
                top: menuPosition.top,
                left: menuPosition.left,
                right: "auto",
                width: 160,
                zIndex: 1600,
                fontFamily: "DashboardPoppins,sans-serif",
              }}
            >
              {APPLICATION_STATUSES.map((option) => {
                const optionMeta = APPLICATION_STATUS_META[option];
                return (
                  <button
                    key={option}
                    type="button"
                    role="menuitemradio"
                    aria-checked={status === option}
                    className={`ecand-status-option${status === option ? " is-selected" : ""}`}
                    onClick={() => {
                      onSelect(option);
                      setOpen(false);
                    }}
                  >
                    <span
                      className="ecand-status-dot"
                      style={{ backgroundColor: optionMeta.dotColor }}
                      aria-hidden="true"
                    />
                    <span>{optionMeta.label}</span>
                  </button>
                );
              })}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

export default function EmployerCandidates({
  profileRequest,
  applications,
  selfPhotoUrl,
  selectedJob,
  onClearJobFilter,
  onSelectJobFilter,
  onChangeStatus,
}: Props) {
  const [filters, setFilters] = useState<AtsFilters>(emptyFilters);
  useEffect(() => {
    setFilters(emptyFilters);
    setSelectedIds([]);
  }, [selectedJob?.jobId, selectedJob?.jobTitle, selectedJob?.newOnly]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [downloadBusy, setDownloadBusy] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState("");
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [messageOpen, setMessageOpen] = useState(false);
  const [profileVideo, setProfileVideo] = useState<{
    id: string;
    url?: string;
    error?: string;
  } | null>(null);
  const [videoRetry, setVideoRetry] = useState(0);
  const [originalProfile, setOriginalProfile] = useState<CandidateDirectoryRecord | null>(null);
  const [originalProfileError, setOriginalProfileError] = useState("");
  const [messageText, setMessageText] = useState("");
  const [messageBusy, setMessageBusy] = useState(false);
  const [messageStatus, setMessageStatus] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const [candidatePhotos, setCandidatePhotos] = useState<Record<string, string>>({});
  const missingPhotoIds = Array.from(
    new Set(
      applications
        .filter((app) => app.candidateId && !app.avatarUrl && !app.profile?.photoUrl)
        .map((app) => app.candidateId!),
    ),
  )
    .sort()
    .join(",");
  useEffect(() => {
    const ids = missingPhotoIds.split(",").filter(Boolean);
    if (!ids.length) return;
    const controller = new AbortController();
    const batches: string[][] = [];
    for (let index = 0; index < ids.length; index += 15) batches.push(ids.slice(index, index + 15));
    let next = 0;
    const load = async () => {
      while (next < batches.length && !controller.signal.aborted) {
        const batch = batches[next++];
        const { data, error } = await supabase
          .from("hrwala_employee_directory")
          .select("id,photo_data")
          .in("id", batch)
          .abortSignal(controller.signal);
        if (!error && data && !controller.signal.aborted) {
          const photos = Object.fromEntries(
            data.filter((row) => row.photo_data).map((row) => [row.id, String(row.photo_data)]),
          );
          setCandidatePhotos((current) => ({ ...current, ...photos }));
        }
      }
    };
    void Promise.allSettled(Array.from({ length: Math.min(3, batches.length) }, load));
    return () => controller.abort();
  }, [missingPhotoIds]);

  const activeApplication = useMemo(
    () =>
      applications.find((app) => app.id === activeProfileId) ||
      (profileRequest?.id === activeProfileId ? profileRequest : null),
    [applications, activeProfileId, profileRequest],
  );

  useEffect(() => {
    setOriginalProfile(null);
    setOriginalProfileError("");
    if (!activeApplication?.candidateId) return;
    const controller = new AbortController();
    void loadCandidateDirectoryProfile(activeApplication.candidateId, controller.signal)
      .then((profile) => {
        if (!controller.signal.aborted) setOriginalProfile(profile);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setOriginalProfileError(
            "The current profile could not be loaded. Showing the profile shared with this application.",
          );
      });
    return () => controller.abort();
  }, [activeApplication?.id, activeApplication?.candidateId]);

  useEffect(() => {
    if (!profileRequest) return;
    const application = applications.find((app) => app.id === profileRequest.id) || profileRequest;
    if (!application.id.startsWith("direct:") && application.status === "Applied")
      onChangeStatus(application.id, "Viewed");
    setActiveProfileId(application.id);
  }, [profileRequest]);

  useEffect(() => {
    if (!activeApplication) return;
    let active = true;
    const app = activeApplication;
    setProfileVideo(null);
    void loadApplicationVideo(app)
      .then((url) => {
        if (active) setProfileVideo({ id: app.id, url });
      })
      .catch((error) => {
        if (active)
          setProfileVideo({
            id: app.id,
            error: error instanceof Error ? error.message : "Video unavailable.",
          });
      });
    return () => {
      active = false;
    };
  }, [activeApplication?.id, videoRetry]);

  useEffect(() => {
    setMessageOpen(false);
    setMessageText("");
    setMessageStatus("");
  }, [activeProfileId]);

  useEffect(() => {
    if (!activeApplication) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveProfileId(null);
    }
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [activeApplication]);

  const roleOptions = useMemo(() => {
    const set = new Set<string>();
    applications.forEach((app) => {
      if (app.jobTitle.trim()) set.add(app.jobTitle.trim());
    });
    return Array.from(set);
  }, [applications]);

  const sectorFilterOptions = useMemo(() => {
    const set = new Set<string>([
      "Information Technology",
      "Recruitment",
      "Finance",
      "Services",
      "Design",
    ]);
    applications.forEach((app) => {
      if (app.profile.sector.trim()) set.add(app.profile.sector.trim());
      if (app.jobCategory.trim()) set.add(app.jobCategory.trim());
    });
    return Array.from(set);
  }, [applications]);

  const cityFilterOptions = useMemo(() => {
    const set = new Set<string>(profileCities);
    if (filters.city && !set.has(filters.city)) {
      return [filters.city, ...profileCities];
    }
    return Array.from(set);
  }, [filters.city]);

  const techSkillOptions = useMemo(() => {
    const set = new Set<string>(["Payroll", "React", "Figma", "HRIS", "SAP", "Excel"]);
    applications.forEach((app) => {
      app.profile.skills.forEach((row) => {
        (row[1] || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .forEach((tool) => set.add(tool));
      });
    });
    return Array.from(set);
  }, [applications]);

  const generalSkillOptions = useMemo(() => {
    const set = new Set<string>([
      "MS Office",
      "Recruitment",
      "Payroll Administration",
      "HR Operations",
      "Web Design & UI",
    ]);
    applications.forEach((app) => {
      app.profile.skills.forEach((row) => {
        if (row[0]?.trim()) set.add(row[0].trim());
      });
    });
    return Array.from(set);
  }, [applications]);

  const certificationOptions = useMemo(() => {
    const set = new Set<string>(["Google UX Design", "SHRM-CP", "PIPFA", "CIPD Level 3"]);
    applications.forEach((app) => {
      app.profile.certifications.forEach((row) => {
        if (row[0]?.trim()) set.add(row[0].trim());
      });
    });
    return Array.from(set);
  }, [applications]);

  const filteredApplications = useMemo(
    () => applications.filter((app) => matchesAtsFilters(app, filters, selectedJob)),
    [applications, filters, selectedJob],
  );

  function resolvePhoto(app: JobApplication) {
    if (app.remote)
      return app.avatarUrl || app.profile.photoUrl || candidatePhotos[app.candidateId || ""] || "";
    if (app.candidateSource === "self") return selfPhotoUrl || app.avatarUrl || "";
    return app.avatarUrl || app.profile.photoUrl || "";
  }

  async function downloadSelected() {
    const selected = applications.filter((app) => selectedIds.includes(app.id));
    if (!selected.length || downloadBusy) return;
    setDownloadBusy(true);
    setDownloadStatus(`Preparing 0 of ${selected.length}...`);
    try {
      const failures = await downloadApplications(
        selected,
        resolvePhoto,
        (count) => setDownloadStatus(`Preparing ${count} of ${selected.length}...`),
        true,
      );
      setDownloadStatus(
        failures
          ? `Downloaded ${selected.length - failures} files. ${failures} failed; see DOWNLOAD_ERRORS.txt in the ZIP.`
          : `Downloaded ${selected.length} files.`,
      );
    } catch (error) {
      setDownloadStatus(
        error instanceof Error ? error.message : "Download failed. Please try again.",
      );
    } finally {
      setDownloadBusy(false);
    }
  }

  function toggleCandidate(id: string) {
    if (downloadBusy) return;
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  }

  function openCandidateProfile(app: JobApplication) {
    if (app.status === "Applied") {
      onChangeStatus(app.id, "Viewed");
    }
    setActiveProfileId(app.id);
  }

  function updateFilter<K extends keyof AtsFilters>(key: K, value: AtsFilters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function clearAllFilters() {
    setFilters(emptyFilters);
    if (selectedJob) onClearJobFilter();
  }

  async function sendCandidateMessage() {
    if (!activeApplication || messageBusy) return;
    setMessageBusy(true);
    setMessageStatus("");
    try {
      const policy = evaluateMessagePolicy(messageText);
      await sendMessage(activeApplication.id, messageText);
      setMessageText("");
      if (policy.blocked) {
        setMessageStatus(
          "This message is against our policies and has been blurred for both parties. View our Privacy Policy & Terms & Conditions.",
        );
      } else {
        setMessageStatus("Message sent successfully.");
        setMessageOpen(false);
      }
    } catch (error) {
      setMessageStatus(error instanceof Error ? error.message : "Your message could not be sent.");
    } finally {
      setMessageBusy(false);
    }
  }

  return (
    <section
      className={`employer-candidates${selectedIds.length ? " is-selecting" : ""}`}
      aria-label="Candidates"
    >
      <div className="employer-candidates-layout">
        <div className="ecand-main">
          <header className="ecand-head">
            <div className="ecand-head-text">
              <h2>
                {selectedJob
                  ? `${selectedJob.jobTitle}${selectedJob.newOnly ? " · New applicants" : ""}`
                  : "All Candidates"}{" "}
                <span className="ecand-total">
                  {filteredApplications.length === applications.length
                    ? `Total: ${applications.length}`
                    : `${filteredApplications.length} of ${applications.length}`}
                </span>
              </h2>
              {selectedJob ? (
                <div className="ecand-job-filter-bar">
                  <span className="ecand-job-category-badge">
                    {selectedJob.jobCategory || "Job Opening"} · {filteredApplications.length}{" "}
                    {filteredApplications.length === 1 ? "candidate" : "candidates"}
                  </span>
                  <button type="button" className="ecand-show-all-btn" onClick={onClearJobFilter}>
                    Show all candidates
                  </button>
                </div>
              ) : null}
            </div>
          </header>

          <div className="ecand-col-head" role="row">
            <span>Candidate</span>
            <span>Applied for</span>
            <span className="ecand-col-download">Profile</span>
            <span className="ecand-col-download">CV</span>
            <span className="ecand-col-status">Status</span>
          </div>

          <div className="ecand-list" ref={listRef}>
            {filteredApplications.length === 0 ? (
              <div className="ecand-empty">
                <h3>No matching candidates</h3>
                <p>
                  {selectedJob
                    ? `No candidates have applied to ${selectedJob.jobTitle} matching these filters yet.`
                    : "Try clearing one or more ATS filters to view all applicants."}
                </p>
                <button type="button" className="ecand-reset-empty-btn" onClick={clearAllFilters}>
                  Reset filters
                </button>
              </div>
            ) : (
              filteredApplications.map((app) => {
                const photo = resolvePhoto(app);
                const initials = getInitials(app.candidateName);
                const subtitle = [app.candidateCity, app.candidateHeadline]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <article
                    key={app.id}
                    className={`ecand-row${app.status === "Applied" ? " is-new" : " is-seen"}${selectedIds.includes(app.id) ? " is-selected" : ""}`}
                    tabIndex={selectedIds.length > 0 ? 0 : undefined}
                    aria-label={`${app.candidateName}, ${app.jobTitle}`}
                    onClick={(event) => {
                      if (!selectedIds.length || downloadBusy) return;
                      if (
                        event.target instanceof Element &&
                        event.target.closest('button,input,a,select,textarea,[role="menu"]')
                      )
                        return;
                      toggleCandidate(app.id);
                    }}
                    onKeyDown={(event) => {
                      if (
                        event.target === event.currentTarget &&
                        selectedIds.length > 0 &&
                        (event.key === " " || event.key === "Enter")
                      ) {
                        event.preventDefault();
                        toggleCandidate(app.id);
                      }
                    }}
                  >
                    <div className="ecand-select-person">
                      <input
                        className="ecand-row-checkbox"
                        type="checkbox"
                        aria-label={`Select ${app.candidateName} for ${app.jobTitle}`}
                        disabled={downloadBusy}
                        checked={selectedIds.includes(app.id)}
                        onChange={(event) =>
                          setSelectedIds((current) =>
                            event.target.checked
                              ? [...current, app.id]
                              : current.filter((id) => id !== app.id),
                          )
                        }
                      />
                      <div className="ecand-person-details">
                        <button
                          type="button"
                          className="ecand-avatar-button"
                          aria-label={
                            selectedIds.length
                              ? `Select ${app.candidateName}`
                              : `Open ${app.candidateName} profile`
                          }
                          onClick={() =>
                            selectedIds.length ? toggleCandidate(app.id) : openCandidateProfile(app)
                          }
                        >
                          {photo ? (
                            <img
                              className="ecand-avatar"
                              src={photo}
                              alt={app.candidateName}
                              width={72}
                              height={72}
                            />
                          ) : (
                            <span className="ecand-initials" aria-hidden="true">
                              {initials}
                            </span>
                          )}
                        </button>
                        <div className="ecand-person-text">
                          <div className="ecand-name-row">
                            <button
                              type="button"
                              className="ecand-name-button"
                              onClick={() => openCandidateProfile(app)}
                            >
                              <strong>{app.candidateName}</strong>
                            </button>
                          </div>
                          <small>{subtitle || "Candidate profile"}</small>
                          <span className="ecand-person-meta">
                            <small className="ecand-submission-kind">
                              {app.submissionKind === "cv" ? "CV" : "Profile"}
                            </small>
                            <small
                              className={`ecand-new-badge${app.status === "Applied" ? " is-new" : ""}`}
                            >
                              {app.status === "Applied" ? "New" : "Seen"}
                            </small>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="ecand-applied-cell" data-label="Applied for">
                      <button
                        type="button"
                        className="ecand-applied-btn"
                        title={`Filter candidates who applied for ${app.jobTitle}`}
                        onClick={() =>
                          selectedIds.length
                            ? toggleCandidate(app.id)
                            : onSelectJobFilter({
                                jobId: app.jobId,
                                jobTitle: app.jobTitle,
                                jobCategory: app.jobCategory,
                              })
                        }
                      >
                        {app.jobTitle}
                      </button>
                    </div>

                    <div className="ecand-status-cell">
                      <div className="ecand-profile-download-cell">
                        <button
                          type="button"
                          className="ecand-download-icon"
                          title="Download profile"
                          aria-label={`Download ${app.candidateName} profile`}
                          disabled={downloadBusy}
                          onClick={async () => {
                            setDownloadBusy(true);
                            try {
                              await downloadApplications([app], resolvePhoto, () => {});
                            } catch (error) {
                              setDownloadStatus(
                                error instanceof Error ? error.message : "Download failed",
                              );
                            } finally {
                              setDownloadBusy(false);
                            }
                          }}
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4" />
                          </svg>
                        </button>
                      </div>
                      <div className="ecand-cv-download-cell">
                        {app.cvPath && (
                          <button
                            type="button"
                            className="ecand-download-icon"
                            title="Download CV"
                            aria-label={`Download ${app.candidateName} CV`}
                            onClick={async () => {
                              setDownloadBusy(true);
                              try {
                                await downloadApplicationCv(app);
                              } catch (error) {
                                setDownloadStatus(
                                  error instanceof Error ? error.message : "CV download failed.",
                                );
                              } finally {
                                setDownloadBusy(false);
                              }
                            }}
                            disabled={downloadBusy}
                          >
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4" />
                            </svg>
                          </button>
                        )}
                      </div>
                      <StatusDropdown
                        status={app.status}
                        candidateName={app.candidateName}
                        onSelect={(nextStatus) => onChangeStatus(app.id, nextStatus)}
                      />
                    </div>
                  </article>
                );
              })
            )}
          </div>
          {(selectedIds.length > 0 || downloadStatus) && (
            <div className="ecand-selection-footer">
              {selectedIds.length > 0 && (
                <div className="ecand-download-toolbar">
                  <>
                    <label>
                      <input
                        type="checkbox"
                        disabled={downloadBusy || !filteredApplications.length}
                        checked={
                          filteredApplications.length > 0 &&
                          filteredApplications.every((app) => selectedIds.includes(app.id))
                        }
                        onChange={(event) =>
                          setSelectedIds((current) =>
                            event.target.checked
                              ? Array.from(
                                  new Set([
                                    ...current,
                                    ...filteredApplications.map((app) => app.id),
                                  ]),
                                )
                              : current.filter(
                                  (id) => !filteredApplications.some((app) => app.id === id),
                                ),
                          )
                        }
                      />{" "}
                      Select all shown
                    </label>
                    <span>
                      {applications.filter((app) => selectedIds.includes(app.id)).length} selected
                    </span>
                    <button
                      type="button"
                      disabled={
                        downloadBusy ||
                        !selectedIds.some((id) => applications.some((app) => app.id === id))
                      }
                      onClick={() => void downloadSelected()}
                    >
                      {downloadBusy ? "Preparing downloads..." : "Download"}
                    </button>
                    <button
                      type="button"
                      disabled={downloadBusy || !selectedIds.length}
                      onClick={() => setSelectedIds([])}
                    >
                      Clear selection
                    </button>
                  </>
                </div>
              )}
              {downloadStatus && (
                <p className="ecand-download-status" role="status">
                  {downloadStatus}
                </p>
              )}
            </div>
          )}
        </div>

        <aside className="ecand-filters" aria-label="ATS Filters">
          <h3>ATS Filters</h3>
          <form
            className="ecand-filter-form"
            onSubmit={(event) => {
              event.preventDefault();
              listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <div className="ecand-filter-grid">
              <label className="ecand-filter-field">
                <span>Role</span>
                <SearchableSelect
                  label="Role"
                  value={filters.role}
                  options={roleOptions}
                  placeholder="Any Role"
                  allowEmptyOption="Any Role"
                  customLabel="role"
                  onChange={(value) => updateFilter("role", value)}
                />
              </label>

              <label className="ecand-filter-field">
                <span>Experience Range</span>
                <SearchableSelect
                  label="Experience Range"
                  value={filters.experienceRange}
                  options={experienceRangeOptions}
                  placeholder="Any Experience"
                  allowEmptyOption="Any Experience"
                  customLabel="experience"
                  onChange={(value) => updateFilter("experienceRange", value)}
                />
              </label>

              <label className="ecand-filter-field">
                <span>Sector</span>
                <SearchableSelect
                  label="Sector"
                  value={filters.sector}
                  options={sectorFilterOptions}
                  placeholder="Any Sector"
                  allowEmptyOption="Any Sector"
                  customLabel="sector"
                  onChange={(value) => updateFilter("sector", value)}
                />
              </label>

              <label className="ecand-filter-field">
                <span>City</span>
                <SearchableSelect
                  label="City"
                  value={filters.city}
                  options={cityFilterOptions}
                  placeholder="Any City"
                  allowEmptyOption="Any City"
                  customLabel="city"
                  onChange={(value) => updateFilter("city", value)}
                />
              </label>

              <label className="ecand-filter-field">
                <span>Technical Skills</span>
                <SearchableSelect
                  label="Technical Skills"
                  value={filters.technicalSkill}
                  options={techSkillOptions}
                  placeholder="Any Technical Skill"
                  allowEmptyOption="Any Technical Skill"
                  customLabel="technical skill"
                  onChange={(value) => updateFilter("technicalSkill", value)}
                />
              </label>

              <label className="ecand-filter-field">
                <span>General Skills</span>
                <SearchableSelect
                  label="General Skills"
                  value={filters.generalSkill}
                  options={generalSkillOptions}
                  placeholder="Any Skill"
                  allowEmptyOption="Any Skill"
                  customLabel="skill"
                  onChange={(value) => updateFilter("generalSkill", value)}
                />
              </label>

              <label className="ecand-filter-field">
                <span>Minimum Education</span>
                <SearchableSelect
                  label="Minimum Education"
                  value={filters.minEducation}
                  options={Object.keys(educationRank)}
                  placeholder="Any Education"
                  allowEmptyOption="Any Education"
                  customLabel="education"
                  onChange={(value) => updateFilter("minEducation", value)}
                />
              </label>

              <label className="ecand-filter-field">
                <span>Certification</span>
                <SearchableSelect
                  label="Certification"
                  value={filters.certification}
                  options={certificationOptions}
                  placeholder="Any Certification"
                  allowEmptyOption="Any Certification"
                  customLabel="certification"
                  onChange={(value) => updateFilter("certification", value)}
                />
              </label>

              <label className="ecand-filter-field">
                <span>License &amp; Registration</span>
                <SearchableSelect
                  label="License & Registration"
                  value={filters.license}
                  options={licenseOptions}
                  placeholder="Any License"
                  allowEmptyOption="Any License"
                  customLabel="license"
                  onChange={(value) => updateFilter("license", value)}
                />
              </label>

              <label className="ecand-filter-field">
                <span>Age range</span>
                <SearchableSelect
                  label="Age range"
                  value={filters.ageRange}
                  options={ageRangeOptions}
                  placeholder="Any Age"
                  allowEmptyOption="Any Age"
                  customLabel="age range"
                  onChange={(value) => updateFilter("ageRange", value)}
                />
              </label>

              <label className="ecand-filter-field ecand-keywords">
                <span>Role Keywords</span>
                <input
                  type="text"
                  aria-label="Role Keywords"
                  value={filters.keywords}
                  placeholder="Search role, skills, or name"
                  onChange={(event) => updateFilter("keywords", event.target.value)}
                />
              </label>
            </div>

            <div className="ecand-filter-actions">
              <button type="submit" className="ecand-ats-btn">
                <img
                  src="/assets/portal-account/ats-search-icon.svg"
                  alt=""
                  width={14}
                  height={14}
                  aria-hidden="true"
                />
                <span>ATS Search</span>
              </button>
              <button type="button" className="ecand-clear-btn" onClick={clearAllFilters}>
                Clear filters
              </button>
            </div>
          </form>
        </aside>
      </div>

      {activeApplication
        ? createPortal(
            <div
              className="ecand-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-label={`${activeApplication.candidateName} Profile`}
              onClick={(event) => {
                if (event.target === event.currentTarget) setActiveProfileId(null);
              }}
            >
              <div className="ecand-modal-dialog">
                <button
                  type="button"
                  className="ecand-modal-close"
                  aria-label="Close candidate profile"
                  onClick={() => setActiveProfileId(null)}
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="m6 6 12 12M18 6 6 18" />
                  </svg>
                </button>
                {downloadStatus && (
                  <p role="status" className="ecand-download-status">
                    {downloadStatus}
                  </p>
                )}

                {messageOpen ? (
                  <form
                    className="ecand-message-composer"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void sendCandidateMessage();
                    }}
                  >
                    <label>
                      <span>Message to {activeApplication.candidateName}</span>
                      <textarea
                        autoFocus
                        required
                        maxLength={5000}
                        value={messageText}
                        placeholder="Write your message..."
                        onChange={(event) => setMessageText(event.target.value)}
                      />
                    </label>
                    <p style={{ margin: "6px 0 0", fontSize: 11.5, color: "#576780" }}>
                      Sharing or requesting WhatsApp/phone numbers or emails is blurred
                      automatically under our{" "}
                      <a
                        href="/privacy-policy"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#0144ab", fontWeight: 700 }}
                      >
                        Privacy Policy
                      </a>{" "}
                      &amp;{" "}
                      <a
                        href="/terms"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#0144ab", fontWeight: 700 }}
                      >
                        Terms &amp; Conditions
                      </a>
                      .
                    </p>
                    <div className="ecand-message-actions">
                      {messageStatus ? <p role="status">{messageStatus}</p> : null}
                      <button type="button" onClick={() => setMessageOpen(false)}>
                        Cancel
                      </button>
                      <button type="submit" disabled={messageBusy || !messageText.trim()}>
                        {messageBusy ? "Sending..." : "Send Message"}
                      </button>
                    </div>
                  </form>
                ) : messageStatus ? (
                  <p className="ecand-message-notice" role="status">
                    {messageStatus}
                  </p>
                ) : null}

                <div className="ecand-modal-body">
                  {originalProfileError && <p role="status">{originalProfileError}</p>}
                  {(() => {
                    const appProps = applicationProfileProps(
                      activeApplication,
                      resolvePhoto(activeApplication),
                    );
                    const hasLive =
                      originalProfile && originalProfile.id === activeApplication.candidateId;
                    const resolvedProps = hasLive
                      ? mergeApplicationAndLiveProfile(
                          appProps,
                          candidateProfileFromRecord(originalProfile),
                        )
                      : { ...appProps, hideActions: false };
                    return (
                      <CandidateProfile
                        {...resolvedProps}
                        hideActions={false}
                        videoUrl={
                          (hasLive ? originalProfile.videoUrl : undefined) ||
                          (profileVideo?.id === activeApplication.id
                            ? profileVideo.url
                            : undefined) ||
                          appProps.videoUrl
                        }
                        headerActions={
                          <>
                            <button
                              type="button"
                              title="Message candidate"
                              aria-label="Message candidate"
                              aria-expanded={messageOpen}
                              onClick={() => {
                                setMessageOpen((current) => !current);
                                setMessageStatus("");
                              }}
                            >
                              <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                aria-hidden="true"
                              >
                                <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2V11.5A8.5 8.5 0 0 1 10.5 3h2a8.5 8.5 0 0 1 8.5 8.5Z" />
                              </svg>
                            </button>
                            <StatusDropdown
                              status={activeApplication.status}
                              candidateName={activeApplication.candidateName}
                              onSelect={(nextStatus) =>
                                onChangeStatus(activeApplication.id, nextStatus)
                              }
                            />
                          </>
                        }
                      />
                    );
                  })()}
                  {profileVideo?.id === activeApplication.id && profileVideo.error && (
                    <p className="ecand-video-error" role="status">
                      {profileVideo.error}{" "}
                      <button type="button" onClick={() => setVideoRetry((value) => value + 1)}>
                        Retry video
                      </button>
                    </p>
                  )}
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
