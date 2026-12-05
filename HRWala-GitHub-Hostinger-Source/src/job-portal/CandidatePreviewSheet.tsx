import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ProfileVideoPlayer from "../ProfileVideoPlayer";
import type { CandidateDirectoryRecord } from "./live-candidates";
import "./public-jobs.css";

const shown = (value?: string) => value?.trim() || "Not provided";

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
        const items = Array.from(sheet.current?.querySelectorAll<HTMLElement>("button:not(:disabled),a[href],[tabindex='0']") || []).filter(item => item.getClientRects().length);
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet.current)) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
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

  function copyContact() {
    const text = [candidate.fullName, candidate.email, candidate.contact].filter(Boolean).join(" | ");
    setCopyError("");
    if (text && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).then(() => {
        setCopied(true);
        timers.current.push(setTimeout(() => setCopied(false), 2000));
      }).catch(() => setCopyError("Copy was blocked by the browser. You can select and copy the profile details."));
    } else setCopyError("Clipboard is unavailable in this browser. You can select and copy the profile details.");
  }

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
        className="job-preview-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="candidate-sheet-title"
        tabIndex={-1}
      >
        <button type="button" className="job-back" onClick={close}>
          ← Back to candidates
        </button>

        <header className="job-summary candidate-sheet-summary">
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
            <div>
              <h1 id="candidate-sheet-title">{candidate.fullName}</h1>
              <p>
                {candidate.headline}
                {candidate.city ? ` · ${candidate.city}, Pakistan` : ""}
              </p>
              <div className="job-tags">
                {candidate.experienceYears && <span>{candidate.experienceYears}</span>}
                {candidate.sector && <span>{candidate.sector}</span>}
                {candidate.educationLevel && <span>{candidate.educationLevel}</span>}
              </div>
            </div>
          </div>

          <div className="job-summary-action">
            <strong>{candidate.contact || candidate.email || "Verified Profile"}</strong>
            <span>{candidate.email || "Contact details are available to signed-in employers."}</span>
            <div>
              {candidate.email && (
                <a className="jobs-primary" href={`mailto:${candidate.email}`}>
                  Email Candidate
                </a>
              )}
              <button type="button" className="job-save" onClick={copyContact}>
                {copied ? "Copied" : "Copy Details"}
              </button>
            </div>
            {copyError && <p role="status">{copyError}</p>}
          </div>
        </header>

        <hr className="job-overview-divider" />

        <div className="job-preview-columns">
          <div className="job-role-copy">
            <section>
              <h2>Experience</h2>
              {candidate.experiences.length ? (
                <ul className="candidate-sheet-list">
                  {candidate.experiences.map((row, idx) => (
                    <li key={idx}>
                      <strong>{shown(row[0])}</strong>
                      {row[1] ? ` at ${row[1]}` : ""}
                      {row[2] ? ` · ${row[2]}` : ""}
                      {(row[3] || row[4] || row[5]) && (
                        <span className="candidate-sheet-sub">
                          {[row[3] && row[4] ? `${row[3]} – ${row[4]}` : row[3] || row[4], row[5]]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No prior experience added yet.</p>
              )}
            </section>

            <section>
              <h2>Expertise &amp; Responsibilities</h2>
              {candidate.expertise.length ? (
                <ul className="candidate-sheet-list">
                  {candidate.expertise.map((row, idx) => (
                    <li key={idx}>
                      <strong>{shown(row[0])}</strong>
                      {row[1] ? <span className="candidate-sheet-sub">{row[1]}</span> : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Not provided</p>
              )}
            </section>

            <section>
              <h2>Skills &amp; Tools</h2>
              {candidate.skills.length ? (
                <div className="candidate-sheet-skills">
                  {candidate.skills.map((row, idx) => (
                    <div key={idx} className="candidate-sheet-skill-pill">
                      <strong>{shown(row[0])}</strong>
                      <span>
                        {[row[1], row[2], row[3] ? `${row[3]} yrs` : ""].filter(Boolean).join(" · ")}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p>Not provided</p>
              )}
            </section>

            <section>
              <h2>Academics &amp; Certifications</h2>
              {candidate.academics.length || candidate.certifications.length ? (
                <ul className="candidate-sheet-list">
                  {candidate.academics.map((row, idx) => (
                    <li key={`ac-${idx}`}>
                      <strong>{[row[0], row[1]].filter(Boolean).join(" — ") || "Academic"}</strong>
                      {(row[2] || row[3]) && (
                        <span className="candidate-sheet-sub">
                          {[row[2], row[3]].filter(Boolean).join(" · ")}
                        </span>
                      )}
                    </li>
                  ))}
                  {candidate.certifications.map((row, idx) => (
                    <li key={`cert-${idx}`}>
                      <strong>{shown(row[0])}</strong>
                      {(row[1] || row[2] || row[3]) && (
                        <span className="candidate-sheet-sub">
                          {[row[1], row[2], row[3]].filter(Boolean).join(" · ")}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Not provided</p>
              )}
            </section>

            {candidate.videoUrl && (
              <section>
                <h2>Profile Video</h2>
                <ProfileVideoPlayer
                  src={candidate.videoUrl}
                  label={`${candidate.fullName} profile video`}
                  className="candidate-profile-video-preview"
                />
              </section>
            )}
          </div>

          <aside className="job-details">
            <div className="job-details-heading">
              <h2>Candidate details</h2>
              <span>{candidate.city || "Pakistan"}</span>
            </div>
            <dl>
              <div>
                <dt>Profession / Field</dt>
                <dd>{shown(candidate.professions[0]?.[0] || candidate.headline)}</dd>
              </div>
              <div>
                <dt>Sector</dt>
                <dd>{shown(candidate.sector)}</dd>
              </div>
              <div>
                <dt>Experience</dt>
                <dd>{shown(candidate.experienceYears)}</dd>
              </div>
              <div>
                <dt>Education</dt>
                <dd>{shown(candidate.educationLevel)}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{shown(candidate.contact)}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{shown(candidate.email)}</dd>
              </div>
              <div>
                <dt>Gender</dt>
                <dd>{shown(candidate.gender)}</dd>
              </div>
              <div>
                <dt>Age</dt>
                <dd>{shown(candidate.age)}</dd>
              </div>
              <div>
                <dt>Date of Birth</dt>
                <dd>{shown(candidate.dob)}</dd>
              </div>
              <div>
                <dt>CNIC</dt>
                <dd>{shown(candidate.cnic)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
    </div>, document.body
  );
}
