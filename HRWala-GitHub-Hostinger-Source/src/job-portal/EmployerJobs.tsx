import { useEffect, useRef, useState } from "react";
import type { JobApplication } from "./applications";
import { formatJobDeadline, type PostedJobRecord } from "./EmployerJobPost";
import "./employer-jobs.css";
import { jobTypeLabel } from "./job-format";

type Props = {
  jobs: PostedJobRecord[];
  applications: JobApplication[];
  candidateAccessEnabled?: boolean;
  fallbackCompanyName?: string;
  onPostJob: () => void;
  onEditJob: (job:PostedJobRecord)=>void;
  onViewJob: (job:PostedJobRecord)=>void;
  onDeleteJob: (jobId:string)=>Promise<void>;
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
  onDeleteJob,
  onPostJob,
  onSearchCandidates,
  onSelectJob,
  onChangeStatus,
}: Props) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [openStatusId, setOpenStatusId] = useState<string|null>(null);
  const [confirmDeleteId,setConfirmDeleteId]=useState<string|null>(null);
  const [busyId,setBusyId]=useState<string|null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenuId) return;
    function handleOutside(event: PointerEvent) {
      if (event.target instanceof Node && !listRef.current?.contains(event.target)) {
        setOpenMenuId(null);
        setOpenStatusId(null);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenuId(null);
        setOpenStatusId(null);
      }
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
          <span className="ejobs-col-count">New</span>
          <span className="ejobs-col-count">Applied</span>
          <span className="ejobs-col-status">Status</span>
          <span className="ejobs-col-action">Action</span>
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
              const appliedCount = jobApps.length
                ? jobApps.length
                : viewedCount + newCount;
              const meta = [
                job.companyName || fallbackCompanyName || "Company",
                job.industry,
                [job.country || "Pakistan", job.location].filter(Boolean).join(" · "),
                jobTypeLabel(job.jobType),
              ]
                .filter(Boolean)
                .join(" · ");

              return (
                <article key={job.id} className="ejobs-row">
                  <div className="ejobs-title-cell">
                    <button
                      type="button"
                      className="ejobs-title-btn"
                      onClick={() => onViewJob(job)}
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

                  <div className="ejobs-cell ejobs-cell-count" data-label="New">
                    <button
                      type="button"
                      className="ejobs-count-btn"
                      aria-label={`View ${newCount} new applicants for ${job.jobTitle}`}
                      onClick={() => onSelectJob(job)}
                    >
                      {newCount}
                    </button>
                  </div>

                  <div className="ejobs-cell ejobs-cell-count" data-label="Applied">
                    <button
                      type="button"
                      className="ejobs-count-btn"
                      aria-label={`View ${appliedCount} applications for ${job.jobTitle}`}
                      onClick={() => onSelectJob(job)}
                    >
                      {appliedCount}
                      <small className="ejobs-application-split">{newCount} new &middot; {viewedCount} old</small>
                    </button>
                  </div>

                  <div className="ejobs-status-cell">
                    <div className={`ejobs-status-wrap${openStatusId === job.id ? " is-menu-open" : ""}`}>
                      <button
                        type="button"
                        className={`ejobs-status-pill ${isOpen ? "is-open" : "is-closed"}`}
                        aria-haspopup="menu"
                        aria-expanded={openStatusId === job.id}
                        aria-label={`Change status for ${job.jobTitle}, currently ${job.status}`}
                        onClick={() => {
                          setOpenMenuId(null);
                          setOpenStatusId(current => current === job.id ? null : job.id);
                        }}
                      >
                        <span>{job.status}</span>
                        <img src={statusCaretSrc} alt="" width={16} height={16} className="ejobs-status-caret" />
                      </button>
                      {openStatusId === job.id ? (
                        <div className="ejobs-status-menu" role="menu" aria-label={`Status for ${job.jobTitle}`}>
                          {(["Open","Closed"] as const).map(option => (
                            <button
                              key={option}
                              type="button"
                              role="menuitemradio"
                              aria-checked={job.status === option}
                              className={`ejobs-status-option${job.status === option ? " is-selected" : ""}`}
                              onClick={() => {
                                onChangeStatus(job.id, option);
                                setOpenStatusId(null);
                              }}
                            >
                              <span className={`ejobs-dot ${option === "Open" ? "is-open" : "is-closed"}`} aria-hidden="true" />
                              {option}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <div className="ejobs-action-cell">
                    <div className={`ejobs-status-wrap${menuOpen ? " is-menu-open" : ""}`}>
                      <button type="button" className="ejobs-status-pill" aria-haspopup="menu" aria-expanded={menuOpen} aria-label={`Action for ${job.jobTitle}`} disabled={busyId===job.id}
                        onClick={()=>{setConfirmDeleteId(null);setOpenStatusId(null);setOpenMenuId(current=>current===job.id?null:job.id);}}>
                        <span>{busyId===job.id ? "Deleting..." : "Action"}</span>
                        <img src={statusCaretSrc} alt="" width={16} height={16} className="ejobs-status-caret" />
                      </button>
                      {menuOpen ? <div className="ejobs-status-menu" role="menu" aria-label={`Actions for ${job.jobTitle}`}>
                        <button type="button" role="menuitem" className="ejobs-status-option" onClick={()=>{setOpenMenuId(null);onViewJob(job);}}>View job</button>
                        <button type="button" role="menuitem" className="ejobs-status-option is-delete" disabled={busyId===job.id} onClick={async()=>{
                          if(confirmDeleteId!==job.id){setConfirmDeleteId(job.id);return;}
                          setBusyId(job.id);
                          try{await onDeleteJob(job.id);setOpenMenuId(null);}catch{/* Dashboard shows the error; leave this action available to retry. */}finally{setBusyId(null);setConfirmDeleteId(null);}
                        }}>{confirmDeleteId===job.id ? "Confirm delete" : "Delete"}</button>
                        <button type="button" role="menuitem" className="ejobs-status-option" onClick={()=>{setOpenMenuId(null);onEditJob(job);}}>Edit</button>
                        {confirmDeleteId===job.id ? <button type="button" role="menuitem" className="ejobs-status-option" onClick={()=>setConfirmDeleteId(null)}>Cancel</button> : null}
                      </div> : null}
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
