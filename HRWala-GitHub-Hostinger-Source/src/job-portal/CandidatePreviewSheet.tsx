import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CandidateDirectoryRecord } from "./live-candidates";
import ProfileVideoPlayer from "../ProfileVideoPlayer";
import "./public-jobs.css";
import "./employee-directory.css";

interface CandidatePreviewSheetProps {
  candidate: CandidateDirectoryRecord;
  onClose: () => void;
}

type DossierTab = "overview" | "experience" | "skills" | "education" | "video";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const initialsOf = (name: string) => {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "EM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const formatDateLabel = (raw?: string) => {
  const value = (raw || "").trim();
  if (!value) return "";
  if (/present|current|now/i.test(value)) return "Present";
  const ym = value.match(/^(\d{4})-(\d{1,2})$/);
  if (ym) {
    const year = ym[1];
    const monthIndex = Number(ym[2]) - 1;
    const monthName = MONTH_NAMES[monthIndex];
    if (monthName) return `${monthName} ${year}`;
  }
  return value;
};

const formatPeriod = (from?: string, to?: string) => {
  const start = formatDateLabel(from);
  const end = formatDateLabel(to);
  if (!start && !end) return "";
  if (start && end) return `${start} — ${end}`;
  return start ? `${start} — Present` : end;
};

const formatPracticed = (raw?: string) => {
  const value = (raw || "").trim();
  if (!value) return "";
  if (/year|yr|month|mo/i.test(value)) return value;
  const num = Number(value);
  if (Number.isFinite(num)) {
    return `${value} ${num === 1 ? "yr" : "yrs"} practiced`;
  }
  return value;
};

const skillLevelClass = (level?: string) => {
  const normalized = (level || "").toLowerCase();
  if (
    normalized.includes("expert") ||
    normalized.includes("advanced") ||
    normalized.includes("senior") ||
    normalized.includes("master")
  ) {
    return "is-expert";
  }
  if (normalized.includes("intermediate") || normalized.includes("proficient")) {
    return "is-intermediate";
  }
  return "";
};

const formatUpdatedDate = (raw?: string) => {
  const value = (raw || "").trim();
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function CandidatePreviewSheet({
  candidate,
  onClose,
}: CandidatePreviewSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [activeTab, setActiveTab] = useState<DossierTab>("overview");
  const isEmployerVisible = Boolean(candidate.contact || candidate.email);
  const initials = initialsOf(candidate.fullName);

  const requestClose = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      onClose();
    }, 220);
  };

  useEffect(() => {
    setClosing(false);
    setActiveTab("overview");
    sheetRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setClosing((prev) => {
          if (prev) return prev;
          window.setTimeout(() => onClose(), 220);
          return true;
        });
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [candidate.id, onClose]);

  const primaryExp = candidate.experiences[0];
  const primaryRole =
    (candidate.headline || "").trim() ||
    (candidate.professions[0]?.[0] || "").trim() ||
    (primaryExp?.[0] || "").trim() ||
    "Employee Profile";
  const primaryOrg = (primaryExp?.[1] || "").trim();
  const primaryEdu = candidate.academics[0];
  const educationSummary =
    primaryEdu && (primaryEdu[0] || primaryEdu[1])
      ? [primaryEdu[0], primaryEdu[1]].filter(Boolean).join(" · ")
      : candidate.educationLevel || "";
  const sectorValue =
    (candidate.sector || "").trim() ||
    (candidate.professions[0]?.[1] || "").trim();
  const updatedLabel = formatUpdatedDate(candidate.updatedAt);

  const hasExperience = candidate.experiences.length > 0;
  const skillsAndExpertiseCount =
    candidate.skills.length + candidate.expertise.length;
  const hasSkillsOrExpertise = skillsAndExpertiseCount > 0;
  const educationCount =
    candidate.academics.length + candidate.certifications.length;
  const hasEducation = educationCount > 0;
  const hasVideo = Boolean(candidate.videoUrl);

  const availableTabs: { id: DossierTab; label: string; count?: number }[] = [
    { id: "overview", label: "Overview" },
  ];
  if (hasExperience) {
    availableTabs.push({
      id: "experience",
      label: "Experience",
      count: candidate.experiences.length,
    });
  }
  if (hasSkillsOrExpertise) {
    availableTabs.push({
      id: "skills",
      label: "Skills & Expertise",
      count: skillsAndExpertiseCount,
    });
  }
  if (hasEducation) {
    availableTabs.push({
      id: "education",
      label: "Education",
      count: educationCount,
    });
  }
  if (hasVideo) {
    availableTabs.push({ id: "video", label: "Intro Video" });
  }

  const handleCopySummary = () => {
    const lines = [
      candidate.fullName,
      primaryRole + (primaryOrg ? ` at ${primaryOrg}` : ""),
      candidate.city ? `Location: ${candidate.city}` : "",
      sectorValue ? `Sector: ${sectorValue}` : "",
      candidate.experienceYears ? `Experience: ${candidate.experienceYears}` : "",
      educationSummary ? `Education: ${educationSummary}` : "",
      candidate.contact ? `Phone: ${candidate.contact}` : "",
      candidate.email ? `Email: ${candidate.email}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    navigator.clipboard?.writeText(lines);
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 1800);
  };

  const showSection = (section: Exclude<DossierTab, "overview">) =>
    activeTab === "overview" || activeTab === section;

  const snapshotRows: { label: string; value: string }[] = [
    { label: "Location", value: candidate.city },
    { label: "Sector", value: sectorValue },
    { label: "Experience", value: candidate.experienceYears || "Fresher" },
    { label: "Education", value: educationSummary },
    { label: "Gender", value: candidate.gender },
    { label: "Age", value: candidate.age ? `${candidate.age} yrs` : "" },
    { label: "License / Reg", value: candidate.license || "" },
    {
      label: "Certifications",
      value:
        candidate.certifications.length > 0
          ? `${candidate.certifications.length} listed`
          : "",
    },
  ].filter((row) => Boolean((row.value || "").trim()));

  const content = (
    <div
      className={`job-sheet-backdrop${closing ? " is-closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${candidate.fullName} full profile`}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div
        className="job-preview-sheet cprofile-sheet"
        ref={sheetRef}
        tabIndex={-1}
      >
        <div className="cprofile-topbar">
          <button
            type="button"
            className="job-back"
            onClick={requestClose}
          >
            &larr; Back to employees
          </button>

          <button
            type="button"
            className="cprofile-close"
            aria-label="Close profile"
            onClick={requestClose}
          >
            &times;
          </button>
        </div>

        <header className="cprofile-header">
          <div className="cprofile-identity">
            {candidate.photoUrl ? (
              <img
                src={candidate.photoUrl}
                alt={candidate.fullName}
                className="cprofile-avatar"
              />
            ) : (
              <span className="cprofile-initials" aria-hidden="true">
                {initials}
              </span>
            )}

            <div className="cprofile-headline-block">
              <div className="cprofile-badge-row">
                <span
                  className={`cprofile-badge${
                    candidate.profileComplete === false ? " is-draft" : ""
                  }`}
                >
                  {candidate.profileComplete === false
                    ? "Profile in progress"
                    : "Verified Employee Profile"}
                </span>
                {updatedLabel && (
                  <span className="cprofile-updated">
                    Updated {updatedLabel}
                  </span>
                )}
              </div>

              <h1 className="cprofile-name">{candidate.fullName}</h1>

              <p className="cprofile-role">
                {primaryRole}
                {primaryOrg && <span> · {primaryOrg}</span>}
              </p>

              <div className="cprofile-meta-strip">
                {candidate.city && (
                  <span className="cprofile-meta-pill">{candidate.city}</span>
                )}
                <span className="cprofile-meta-pill">
                  {candidate.experienceYears || "Fresher"}
                </span>
                {educationSummary && (
                  <span className="cprofile-meta-pill">{educationSummary}</span>
                )}
                {sectorValue && (
                  <span className="cprofile-meta-pill">{sectorValue}</span>
                )}
              </div>
            </div>
          </div>

          <aside className="cprofile-contact">
            <div className="cprofile-contact-title">Direct Contact</div>

            {isEmployerVisible ? (
              <>
                <div className="cprofile-contact-lines">
                  {candidate.contact && <span>{candidate.contact}</span>}
                  {candidate.email && <span>{candidate.email}</span>}
                </div>
                <div className="candidate-sheet-actions">
                  {candidate.contact && (
                    <a
                      href={`tel:${candidate.contact.replace(/\s+/g, "")}`}
                      className="jobs-primary candidate-sheet-action-link"
                    >
                      Call Candidate
                    </a>
                  )}
                  {candidate.email && (
                    <a
                      href={`mailto:${candidate.email}`}
                      className="job-save candidate-sheet-action-link"
                    >
                      Email
                    </a>
                  )}
                  <button
                    type="button"
                    className="job-save"
                    onClick={handleCopySummary}
                  >
                    {copiedSummary ? "Copied" : "Copy Summary"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="cprofile-contact-hint">
                  Sign in as an Employer to view phone number &amp; email
                  address.
                </p>
                <div className="candidate-sheet-actions">
                  <button
                    type="button"
                    className="job-save"
                    onClick={handleCopySummary}
                  >
                    {copiedSummary ? "Copied" : "Copy Summary"}
                  </button>
                </div>
              </>
            )}
          </aside>
        </header>

        {availableTabs.length > 1 && (
          <nav className="cprofile-tabs" aria-label="Profile sections">
            {availableTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`cprofile-tab${
                  activeTab === tab.id ? " is-active" : ""
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span className="cprofile-tab-count">{tab.count}</span>
                )}
              </button>
            ))}
          </nav>
        )}

        <div className="cprofile-body">
          <div className="cprofile-main">
            {showSection("video") && hasVideo && candidate.videoUrl && (
              <section className="cprofile-section">
                <div className="cprofile-section-head">
                  <h3>Introduction Video</h3>
                  <span className="cprofile-section-count">Media</span>
                </div>
                <ProfileVideoPlayer
                  src={candidate.videoUrl}
                  label={`${candidate.fullName} profile video`}
                  className="candidate-profile-video-preview"
                />
              </section>
            )}

            {showSection("experience") && hasExperience && (
              <section className="cprofile-section">
                <div className="cprofile-section-head">
                  <h3>Work History</h3>
                  <span className="cprofile-section-count">
                    {candidate.experiences.length}{" "}
                    {candidate.experiences.length === 1 ? "role" : "roles"}
                  </span>
                </div>

                <div className="cprofile-timeline">
                  {candidate.experiences.map((row, idx) => {
                    const [designation, organization, expCity, from, to, duration] =
                      row;
                    const period = formatPeriod(from, to);
                    return (
                      <div
                        className="cprofile-timeline-item"
                        key={`${designation}-${idx}`}
                      >
                        <div className="cprofile-timeline-top">
                          <div>
                            <div className="cprofile-timeline-role">
                              {designation || "Role"}
                            </div>
                            <div className="cprofile-timeline-org">
                              {[organization, expCity].filter(Boolean).join(" · ") ||
                                "Organization not specified"}
                            </div>
                          </div>
                          {period && (
                            <span className="cprofile-timeline-period">
                              {period}
                            </span>
                          )}
                        </div>
                        {duration && (
                          <span className="cprofile-timeline-duration">
                            {duration}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {showSection("skills") && candidate.skills.length > 0 && (
              <section className="cprofile-section">
                <div className="cprofile-section-head">
                  <h3>Skills &amp; Tools</h3>
                  <span className="cprofile-section-count">
                    {candidate.skills.length} listed
                  </span>
                </div>

                <div className="cprofile-skill-grid">
                  {candidate.skills.map((row, idx) => {
                    const [skill, tools, level, practiced] = row;
                    const toolList = (tools || "")
                      .split(",")
                      .map((item) => item.trim())
                      .filter(Boolean);
                    const practicedText = formatPracticed(practiced);
                    return (
                      <div
                        className="cprofile-skill-card"
                        key={`${skill}-${idx}`}
                      >
                        <div className="cprofile-skill-top">
                          <span className="cprofile-skill-name">
                            {skill || "Skill"}
                          </span>
                          {level && (
                            <span
                              className={`cprofile-skill-level ${skillLevelClass(
                                level
                              )}`}
                            >
                              {level}
                            </span>
                          )}
                        </div>

                        {toolList.length > 0 && (
                          <div className="cprofile-tool-list">
                            {toolList.map((tool) => (
                              <span key={tool} className="cprofile-tool-tag">
                                {tool}
                              </span>
                            ))}
                          </div>
                        )}

                        {practicedText && (
                          <span className="cprofile-skill-practiced">
                            {practicedText}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {showSection("skills") && candidate.expertise.length > 0 && (
              <section className="cprofile-section">
                <div className="cprofile-section-head">
                  <h3>Key Responsibilities &amp; Expertise</h3>
                  <span className="cprofile-section-count">
                    {candidate.expertise.length} highlights
                  </span>
                </div>

                <div className="cprofile-expertise-list">
                  {candidate.expertise.map((row, idx) => (
                    <div
                      className="cprofile-expertise-item"
                      key={`${row[0]}-${idx}`}
                    >
                      <strong>{row[0] || "Core Responsibility"}</strong>
                      {row[1] && <p>{row[1]}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {showSection("education") && hasEducation && (
              <section className="cprofile-section">
                <div className="cprofile-section-head">
                  <h3>Education &amp; Certifications</h3>
                  <span className="cprofile-section-count">
                    {educationCount} credentials
                  </span>
                </div>

                <div className="cprofile-edu-list">
                  {candidate.academics.map((row, idx) => (
                    <div
                      className="cprofile-edu-item"
                      key={`acad-${row[0]}-${idx}`}
                    >
                      <div className="cprofile-edu-body">
                        <span className="cprofile-edu-type">Degree</span>
                        <div className="cprofile-edu-title">
                          {[row[0], row[1]].filter(Boolean).join(" · ") ||
                            "Academic Qualification"}
                        </div>
                        {row[2] && (
                          <div className="cprofile-edu-inst">{row[2]}</div>
                        )}
                      </div>
                      {row[3] && (
                        <span className="cprofile-edu-year">{row[3]}</span>
                      )}
                    </div>
                  ))}

                  {candidate.certifications.map((row, idx) => (
                    <div
                      className="cprofile-edu-item"
                      key={`cert-${row[0]}-${idx}`}
                    >
                      <div className="cprofile-edu-body">
                        <span className="cprofile-edu-type is-cert">
                          Certification
                        </span>
                        <div className="cprofile-edu-title">
                          {[row[0], row[1]].filter(Boolean).join(" · ") ||
                            "Certification"}
                        </div>
                        {row[2] && (
                          <div className="cprofile-edu-inst">{row[2]}</div>
                        )}
                      </div>
                      {row[3] && (
                        <span className="cprofile-edu-year">{row[3]}</span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {!hasExperience &&
              !hasSkillsOrExpertise &&
              !hasEducation &&
              !hasVideo && (
                <section className="cprofile-section">
                  <div className="cprofile-section-head">
                    <h3>Profile Summary</h3>
                  </div>
                  <p className="cprofile-contact-hint">
                    This candidate has not added extended work history,
                    education, or skill details yet.
                  </p>
                </section>
              )}
          </div>

          <aside className="cprofile-rail">
            <div className="cprofile-rail-card">
              <h3>Profile Snapshot</h3>
              <dl className="cprofile-rail-dl">
                {snapshotRows.map((row) => (
                  <div key={row.label} className="cprofile-rail-row">
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {candidate.professions.length > 0 && (
              <div className="cprofile-rail-card">
                <h3>Professions &amp; Domains</h3>
                <div className="cprofile-domain-list">
                  {candidate.professions.map((row, idx) => (
                    <div
                      className="cprofile-domain-item"
                      key={`${row[0]}-${idx}`}
                    >
                      <div>
                        <strong>{row[0] || "Profession"}</strong>
                        {row[1] && <span>{row[1]}</span>}
                      </div>
                      {row[2] && (
                        <span className="cprofile-domain-exp">{row[2]}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );

  if (typeof document !== "undefined") {
    return createPortal(content, document.body);
  }
  return content;
}
