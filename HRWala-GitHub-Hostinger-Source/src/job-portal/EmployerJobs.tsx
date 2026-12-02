import { useEffect, useRef, useState } from "react";
import { formatJobDeadline, type PostedJobRecord } from "./EmployerJobPost";
import "./employer-jobs.css";

type Props = {
  jobs: PostedJobRecord[];
  fallbackCompanyName?: string;
  onPostJob: () => void;
  onChangeStatus: (jobId: string, nextStatus: "Open" | "Closed") => void;
};

const statusCaretSrc = "/assets/portal-account/employer-status-caret.svg";

export default function EmployerJobs({
  jobs,
  fallbackCompanyName,
  onPostJob,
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
        <button type="button" className="ejobs-post-btn" onClick={onPostJob}>
          Post a job
        </button>
      </header>

      <div className="ejobs-table-wrap">
        <div className="ejobs-super-head" aria-hidden="true">
          <span>Applicants</span>
        </div>

        <div className="ejobs-col-head" role="row">
          <span className="ejobs-col-title">Job title</span>
          <span className="ejobs-col-deadline">Deadline</span>
          <span className="ejobs-col-count">Viewed</span>
          <span className="ejobs-col-count">New</span>
          <span className="ejobs-col-status">Status</span>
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
              const meta = [
                job.companyName || fallbackCompanyName || "Company",
                job.location,
                job.jobType,
              ]
                .filter(Boolean)
                .join(" · ");

              return (
                <article key={job.id} className="ejobs-row">
                  <div className="ejobs-title-cell">
                    <h3>{job.jobTitle}</h3>
                    <p className="ejobs-meta">{meta}</p>
                  </div>

                  <div className="ejobs-cell ejobs-cell-deadline" data-label="Deadline">
                    <span>{formatJobDeadline(job.timeline)}</span>
                  </div>

                  <div className="ejobs-cell ejobs-cell-count" data-label="Viewed">
                    <span>{job.viewedApplicants ?? 0}</span>
                  </div>

                  <div className="ejobs-cell ejobs-cell-count" data-label="New">
                    <span>{job.newApplicants ?? 0}</span>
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
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
