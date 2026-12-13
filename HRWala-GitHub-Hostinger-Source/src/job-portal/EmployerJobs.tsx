import { useEffect, useRef, useState } from "react";
import type { JobApplication } from "./applications";
import { formatJobDeadline, type PostedJobRecord } from "./EmployerJobPost";
import "./employer-jobs.css";
import { jobTypeLabel } from "./job-format";
import { employeeSearchHref } from "./employee-search";

type Props = {
  jobs: PostedJobRecord[];
  applications: JobApplication[];
  candidateAccessEnabled?: boolean;
  fallbackCompanyName?: string;
  onPostJob: () => void;
  onEditJob: (job:PostedJobRecord)=>void;
  onViewJob: (job:PostedJobRecord)=>void;
  onSearchCandidates: () => void;
  onSelectJob: (job: PostedJobRecord) => void;
  onChangeStatus: (jobId: string, nextStatus: "Open" | "Closed") => void;
};

const statusCaretSrc = "/assets/portal-account/employer-status-caret.svg";

export default function EmployerJobs({
  jobs,
  applications,
  candidateAccessEnabled = true,
  fallbackCompanyName,
  onEditJob,
  onViewJob,
  onPostJob,
  onSearchCandidates,
  onSelectJob,
  onChangeStatus,
}: Props) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenuId) return;
    function handleOutside(event: PointerEvent) {
      if (event.target instanceof Node && !listRef.current?.contains(event.target)) {
        setOpenMenuId(null);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenMenuId(null);
    }
    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [openMenuId]);

  return (
    <section className="employer-jobs" aria-label="Jobs Posted">
      <header className="ejobs-head">
        <h2>Jobs Posted</h2>
        <div className="ejobs-head-actions">
          <button
            type="button"
            className="ejobs-search-btn"
            onClick={onSearchCandidates}
            disabled={!candidateAccessEnabled}
            title={candidateAccessEnabled ? "Search Candidates" : "Post at least one job to unlock candidate search"}
          >
            Search Candidates
          </button>
          <button type="button" className="ejobs-post-btn" onClick={onPostJob}>
            Post a job
          </button>
        </div>
      </header>

      <div className="ejobs-table-wrap">
        <div className="ejobs-col-head" aria-hidden="true">
          <span className="ejobs-col-title">Job title</span>
          <span className="ejobs-col-deadline">Deadline</span>
          <span className="ejobs-col-count">Viewed</span>
          <span className="ejobs-col-count">Applied</span>
          <span className="ejobs-col-status">Status</span>
          <span className="ejobs-col-action">Actions</span>
        </div>

        <div className="ejobs-list" ref={listRef}>
          {jobs.length === 0 ? (
            <div className="ejobs-empty">
              <h3>No jobs posted yet</h3>
              <p>Jobs you publish from Job Post will appear here automatically.</p>
              <button type="button" className="ejobs-post-btn" onClick={onPostJob}>
                Post a job
              </button>
            </div>
          ) : (
            jobs.map(job => {
              const isOpen = job.status === "Open";
              const menuOpen = openMenuId === job.id;
              const jobApps = applications.filter(
                app =>
                  app.jobId === job.id,
              );
              const viewedCount = jobApps.length
                ? jobApps.filter(app => app.status !== "Applied").length
                : (job.viewedApplicants ?? 0);
              const newCount = jobApps.length
                ? jobApps.filter(app => app.status === "Applied").length
                : (job.newApplicants ?? 0);
              const meta = [
                job.companyName || fallbackCompanyName || "Company",
                job.industry,
                [job.country || "Pakistan", job.location].filter(Boolean).join(" · "),
                jobTypeLabel(job.jobType),
              ]
                .filter(Boolean)
                .join(" · ");

              const searchHref = employeeSearchHref(job);

              return (
                <article key={job.id} className="ejobs-row">
                  <div className="ejobs-title-cell">
                    <button
                      type="button"
                      className="ejobs-title-btn"
                      onClick={() => onSelectJob(job)}
                    >
                      <h3>{job.jobTitle}</h3>
                      <p className="ejobs-meta">{meta}</p>
                    </button>
                  </div>

                  <div className="ejobs-cell ejobs-cell-deadline" data-label="Deadline">
                    <span>{formatJobDeadline(job.timeline)}</span>
                  </div>

                  <div className="ejobs-cell ejobs-cell-count" data-label="Viewed">
                    <button
                      type="button"
                      className="ejobs-count-btn"
                      aria-label={`View ${viewedCount} reviewed applicants for ${job.jobTitle}`}
                      onClick={() => onSelectJob(job)}
                    >
                      {viewedCount}
                    </button>
                  </div>

                  <div className="ejobs-cell ejobs-cell-count" data-label="Applied">
                    <button
                      type="button"
                      className="ejobs-count-btn"
                      aria-label={`View ${jobApps.length} applications for ${job.jobTitle}`}
                      onClick={() => onSelectJob(job)}
                    >
                      {jobApps.length}
 <small className="ejobs-application-split">{newCount} new &middot; {viewedCount} reviewed</small>
                    </button>
                  </div>

                  <div className="ejobs-status-cell">
                    <div className={`ejobs-status-wrap${menuOpen ? " is-menu-open" : ""}`}>
                      <button
                        type="button"
                        className={`ejobs-status-pill ${isOpen ? "is-open" : "is-closed"}`}
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                        aria-label={`Change status for ${job.jobTitle}, currently ${job.status}`}
                        onClick={() => setOpenMenuId(current => (current === job.id ? null : job.id))}
                      >
                        <span>{job.status}</span>
                        <img
                          src={statusCaretSrc}
                          alt=""
                          width={20}
                          height={20}
                          className="ejobs-status-caret"
                          aria-hidden="true"
                        />
                      </button>

                      {menuOpen ? (
                        <div className="ejobs-status-menu" role="menu">
                          {(["Open", "Closed"] as const).map(option => (
                            <button
                              key={option}
                              type="button"
                              role="menuitemradio"
                              aria-checked={job.status === option}
                              className={`ejobs-status-option${job.status === option ? " is-selected" : ""}`}
                              onClick={() => {
                                onChangeStatus(job.id, option);
                                setOpenMenuId(null);
                              }}
                            >
                              <span className={`ejobs-dot ${option === "Open" ? "is-open" : "is-closed"}`} aria-hidden="true" />
                              <span>{option}</span>
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="ejobs-action-cell">
<div className="ejobs-action-links"><button type="button" className="ejobs-mini-action" onClick={()=>onViewJob(job)}>View job</button>
<button type="button" className="ejobs-mini-action" onClick={()=>onEditJob(job)}>Edit job</button></div>
                    <a
                      className="ejobs-search-employees"
                      href={searchHref}
                      aria-disabled={!candidateAccessEnabled}
                      aria-label={`Search candidate for ${job.jobTitle}`}
                      onClick={(event) => {
                        if (!candidateAccessEnabled) {
                          event.preventDefault();
                          return;
                        }
                        if (
                          event.defaultPrevented ||
                          event.button !== 0 ||
                          event.metaKey ||
                          event.ctrlKey ||
                          event.shiftKey ||
                          event.altKey
                        ) {
                          return;
                        }
                        event.preventDefault();
                        history.pushState({}, "", searchHref);
                        window.dispatchEvent(new PopStateEvent("popstate"));
                        window.scrollTo({ top: 0, behavior: "auto" });
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        aria-hidden="true"
                      >
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5" />
                      </svg>
                      <span>Find candidates</span>
                    </a>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
