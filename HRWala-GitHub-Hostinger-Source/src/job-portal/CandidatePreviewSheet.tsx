import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ProfileVideoPlayer from "../ProfileVideoPlayer";
import type { CandidateDirectoryRecord } from "./live-candidates";
import "./public-jobs.css";

const shown = (value?: string) => value?.trim() || "Not provided";

function formatPracticed(raw?: string): string {
  const clean = raw?.trim() || "";
  if (!clean) return "";
  if (/year|month|yr/i.test(clean)) return clean;
  return `${clean} yrs`;
}

function splitTools(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function CandidatePreviewSheet({
  candidate,
  onClose,
}: {
  candidate: CandidateDirectoryRecord;
  onClose: () => void;
}) {
  const [closing, setClosing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const sheet = useRef<HTMLElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const close = () => {
    if (closing) return;
    setClosing(true);
    timers.current.push(setTimeout(onClose, 220));
  };

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheet.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const items = Array.from(
          sheet.current?.querySelectorAll<HTMLElement>("button:not(:disabled),a[href],[tabindex='0']") || [],
        ).filter((item) => item.getClientRects().length);
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet.current)) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      timers.current.forEach(clearTimeout);
      previous?.focus?.();
    };
  }, []);

  const initials =
    candidate.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "HR";

  const latestOrg = candidate.experiences[0]?.[1]?.trim() || "";
  const highestDegree = candidate.academics[0]?.[0]?.trim() || candidate.educationLevel || "";
  const fieldOfStudy = candidate.academics[0]?.[1]?.trim() || "";
  const primaryInstitution = candidate.academics[0]?.[2]?.trim() || "";
  const professionName = candidate.professions[0]?.[0]?.trim() || candidate.headline;
  const demographics = [
    candidate.gender?.trim(),
    candidate.age?.trim() ? `${candidate.age.trim()} years` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const hasContact = Boolean(candidate.email || candidate.contact);
  const telHref = candidate.contact ? `tel:${candidate.contact.replace(/[^\d+]/g, "")}` : "";

  function copyContact() {
    const text = hasContact
      ? [candidate.fullName, candidate.headline, candidate.email, candidate.contact, candidate.city]
          .filter(Boolean)
          .join(" | ")
      : [
          candidate.fullName,
          candidate.headline,
          candidate.city,
          candidate.experienceYears,
          highestDegree,
          candidate.sector,
        ]
          .filter(Boolean)
          .join(" | ");
    setCopyError("");
    if (text && navigator.clipboard?.writeText) {
      void navigator.clipboard
        .writeText(text)
        .then(() => {
          setCopied(true);
          timers.current.push(setTimeout(() => setCopied(false), 2000));
        })
        .catch(() =>
          setCopyError("Copy was blocked by the browser. You can select and copy the profile details."),
        );
    } else {
      setCopyError("Clipboard is unavailable in this browser. You can select and copy the profile details.");
    }
  }

  const overviewItems = [
    { label: "Profession", value: professionName },
    { label: "Sector", value: candidate.sector },
    { label: "Experience", value: candidate.experienceYears },
    { label: "Highest Degree", value: highestDegree },
    { label: "Field of Study", value: fieldOfStudy },
    { label: "Institution", value: primaryInstitution },
    { label: "City", value: candidate.city },
    { label: "Gender", value: candidate.gender },
    { label: "Age", value: candidate.age ? `${candidate.age} years` : "" },
    { label: "License & Registration", value: candidate.license },
    { label: "Phone", value: candidate.contact },
    { label: "Email", value: candidate.email },
    { label: "Date of Birth", value: candidate.dob },
    { label: "CNIC", value: candidate.cnic },
  ].filter((item) => item.value?.trim());

  const hasMainSections = Boolean(
    candidate.experiences.length ||
      candidate.skills.length ||
      candidate.expertise.length ||
      candidate.academics.length ||
      candidate.certifications.length ||
      candidate.videoUrl,
  );

  return createPortal(
    <div
      className={`job-sheet-backdrop${closing ? " is-closing" : ""}`}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section
        ref={sheet}
        className="job-preview-sheet candidate-sheet-root"
        role="dialog"
        aria-modal="true"
        aria-labelledby="candidate-sheet-title"
        tabIndex={-1}
      >
        <button type="button" className="job-back" onClick={close}>
          ← Back to employees
        </button>

        <header className="candidate-sheet-hero">
          <div className="candidate-sheet-identity">
            {candidate.photoUrl ? (
              <img
                className="candidate-sheet-avatar"
                src={candidate.photoUrl}
                alt={`${candidate.fullName} profile`}
              />
            ) : (
              <div className="candidate-sheet-initials" aria-hidden="true">
                {initials}
              </div>
            )}
            <div className="candidate-sheet-heading">
              <span
                className={`candidate-sheet-badge${candidate.profileComplete === false ? " is-progress" : ""}`}
              >
                {candidate.profileComplete === false ? "Profile in progress" : "Verified Employee Profile"}
              </span>
              <h1 id="candidate-sheet-title">{candidate.fullName}</h1>
              <p className="candidate-sheet-subtitle">
                {candidate.headline}
                {latestOrg ? ` at ${latestOrg}` : ""}
                {candidate.city ? ` · ${candidate.city}, Pakistan` : ""}
              </p>
            </div>
          </div>

          <div className="candidate-sheet-contact-card">
            {hasContact ? (
              <>
                <span className="candidate-sheet-contact-kicker">Direct Contact</span>
                <strong className="candidate-sheet-contact-primary">
                  {candidate.contact || candidate.email}
                </strong>
                {candidate.contact && candidate.email && (
                  <span className="candidate-sheet-contact-secondary">{candidate.email}</span>
                )}
                <div className="candidate-sheet-actions">
                  {candidate.email && (
                    <a className="jobs-primary" href={`mailto:${candidate.email}`}>
                      Email Employee
                    </a>
                  )}
                  {telHref && (
                    <a className="job-save candidate-sheet-action-link" href={telHref}>
                      Call
                    </a>
                  )}
                  <button type="button" className="job-save" onClick={copyContact}>
                    {copied ? "Copied" : "Copy Details"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="candidate-sheet-contact-kicker">Direct Contact</span>
                <strong className="candidate-sheet-contact-primary">Employer Access</strong>
                <span className="candidate-sheet-contact-secondary">
                  Sign in as an Employer to view phone &amp; email.
                </span>
                <div className="candidate-sheet-actions">
                  <button type="button" className="job-save" onClick={copyContact}>
                    {copied ? "Copied" : "Copy Summary"}
                  </button>
                </div>
              </>
            )}
            {copyError && <p className="candidate-sheet-copy-error" role="status">{copyError}</p>}
          </div>
        </header>

        <div className="candidate-sheet-stats" aria-label="Employee highlights">
          <div className="candidate-sheet-stat">
            <span>Experience</span>
            <strong>{candidate.experienceYears || "Not specified"}</strong>
          </div>
          <div className="candidate-sheet-stat">
            <span>Education</span>
            <strong>{highestDegree || "Not specified"}</strong>
            {fieldOfStudy && <small>{fieldOfStudy}</small>}
          </div>
          <div className="candidate-sheet-stat">
            <span>Sector</span>
            <strong>{candidate.sector || "Not specified"}</strong>
            {professionName && professionName !== candidate.sector && <small>{professionName}</small>}
          </div>
          <div className="candidate-sheet-stat">
            <span>Location</span>
            <strong>{candidate.city ? `${candidate.city}, Pakistan` : "Pakistan"}</strong>
            {demographics && <small>{demographics}</small>}
          </div>
        </div>

        <div className="job-preview-columns candidate-sheet-columns">
          <div className="candidate-sheet-main">
            {!hasMainSections && (
              <section className="candidate-sheet-card">
                <div className="candidate-sheet-card-head">
                  <h2>Profile Summary</h2>
                </div>
                <p className="candidate-sheet-empty">
                  This employee is still completing their full profile.
                </p>
              </section>
            )}

            {candidate.experiences.length > 0 && (
              <section className="candidate-sheet-card">
                <div className="candidate-sheet-card-head">
                  <h2>Work Experience</h2>
                  <span>{candidate.experiences.length}</span>
                </div>
                <ul className="candidate-timeline">
                  {candidate.experiences.map((row, idx) => {
                    const dates =
                      row[3] && row[4] ? `${row[3]} – ${row[4]}` : row[3] || row[4] || "";
                    const meta = [dates, row[5]].filter(Boolean).join(" · ");
                    return (
                      <li className="candidate-timeline-item" key={idx}>
                        <div className="candidate-timeline-top">
                          <div>
                            <strong>{shown(row[0])}</strong>
                            <p>
                              {[row[1], row[2]].filter(Boolean).join(" · ") || "Organization not specified"}
                            </p>
                          </div>
                          {meta && <span className="candidate-timeline-period">{meta}</span>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {candidate.skills.length > 0 && (
              <section className="candidate-sheet-card">
                <div className="candidate-sheet-card-head">
                  <h2>Skills &amp; Tools</h2>
                  <span>{candidate.skills.length}</span>
                </div>
                <div className="candidate-skill-grid">
                  {candidate.skills.map((row, idx) => {
                    const tools = splitTools(row[1]);
                    const practiced = formatPracticed(row[3]);
                    const level = row[2]?.trim();
                    return (
                      <div key={idx} className="candidate-skill-card">
                        <div className="candidate-skill-card-head">
                          <strong>{shown(row[0])}</strong>
                          {level && <span className="candidate-skill-level">{level}</span>}
                        </div>
                        {practiced && (
                          <span className="candidate-skill-practiced">Practiced: {practiced}</span>
                        )}
                        {tools.length > 0 && (
                          <div className="candidate-skill-tools">
                            {tools.map((tool) => (
                              <span className="candidate-tool-tag" key={tool}>
                                {tool}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {candidate.expertise.length > 0 && (
              <section className="candidate-sheet-card">
                <div className="candidate-sheet-card-head">
                  <h2>Expertise &amp; Key Responsibilities</h2>
                  <span>{candidate.expertise.length}</span>
                </div>
                <ul className="candidate-expertise-list">
                  {candidate.expertise.map((row, idx) => (
                    <li className="candidate-expertise-item" key={idx}>
                      <strong>{shown(row[0])}</strong>
                      {row[1]?.trim() && <p>{row[1].trim()}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {candidate.academics.length > 0 && (
              <section className="candidate-sheet-card">
                <div className="candidate-sheet-card-head">
                  <h2>Academics</h2>
                  <span>{candidate.academics.length}</span>
                </div>
                <ul className="candidate-edu-list">
                  {candidate.academics.map((row, idx) => (
                    <li className="candidate-edu-item" key={idx}>
                      <div>
                        <strong>{[row[0], row[1]].filter(Boolean).join(" — ") || "Academic"}</strong>
                        {row[2]?.trim() && <p>{row[2].trim()}</p>}
                      </div>
                      {row[3]?.trim() && <span className="candidate-edu-year">{row[3].trim()}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {candidate.certifications.length > 0 && (
              <section className="candidate-sheet-card">
                <div className="candidate-sheet-card-head">
                  <h2>Certifications</h2>
                  <span>{candidate.certifications.length}</span>
                </div>
                <ul className="candidate-edu-list">
                  {candidate.certifications.map((row, idx) => (
                    <li className="candidate-edu-item" key={idx}>
                      <div>
                        <strong>{shown(row[0])}</strong>
                        {[row[1], row[2]].filter(Boolean).length > 0 && (
                          <p>{[row[1], row[2]].filter(Boolean).join(" · ")}</p>
                        )}
                      </div>
                      {row[3]?.trim() && <span className="candidate-edu-year">{row[3].trim()}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {candidate.videoUrl && (
              <section className="candidate-sheet-card">
                <div className="candidate-sheet-card-head">
                  <h2>Profile Introduction Video</h2>
                </div>
                <ProfileVideoPlayer
                  src={candidate.videoUrl}
                  label={`${candidate.fullName} profile video`}
                  className="candidate-profile-video-preview"
                />
              </section>
            )}
          </div>

          <aside className="candidate-sheet-aside">
            <div className="job-details candidate-aside-card">
              <div className="job-details-heading">
                <h2>Employee Overview</h2>
                <span>{candidate.city || "Pakistan"}</span>
              </div>
              {overviewItems.length > 0 ? (
                <dl>
                  {overviewItems.map((item) => (
                    <div key={item.label}>
                      <dt>{item.label}</dt>
                      <dd>{item.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="candidate-sheet-empty">No overview details added yet.</p>
              )}
            </div>

            {candidate.professions.length > 0 && (
              <div className="candidate-aside-professions">
                <h3>Professions &amp; Domains</h3>
                <ul>
                  {candidate.professions.map((row, idx) => (
                    <li key={idx}>
                      <strong>{shown(row[0])}</strong>
                      {[row[1], row[2]].filter(Boolean).length > 0 && (
                        <span>{[row[1], row[2]].filter(Boolean).join(" · ")}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>,
    document.body,
  );
}
