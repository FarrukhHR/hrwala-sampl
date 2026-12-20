import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { JobApplication } from "./applications";
import { formatJobDeadline, type PostedJobRecord } from "./EmployerJobPost";
import { jobTypeLabel, jobWorkMode } from "./job-format";
import "./employer-jobs.css";

type Props = {
  jobs: PostedJobRecord[];
  loading?: boolean;
  applicationsReady?: boolean;
  applications: JobApplication[];
  candidateAccessEnabled?: boolean;
  fallbackCompanyName?: string;
  onPostJob: () => void;
  onEditJob: (job: PostedJobRecord) => void;
  onViewJob: (job: PostedJobRecord) => void;
  onDeleteJob: (jobId: string) => Promise<void>;
  onSearchCandidates: () => void;
  onSelectJob: (job: PostedJobRecord, newOnly?: boolean) => void;
  onChangeStatus: (jobId: string, nextStatus: "Open" | "Closed") => Promise<void> | void;
};

const statusCaretSrc = "/assets/portal-account/employer-status-caret.svg";

export default function EmployerJobs({
  jobs,
  loading = false,
  applicationsReady = true,
  applications,
  candidateAccessEnabled = true,
  onEditJob,
  onViewJob,
  onDeleteJob,
  onPostJob,
  onSearchCandidates,
  onSelectJob,
  onChangeStatus,
}: Props) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<"status" | "delete" | null>(null);
  const [optimisticStatuses, setOptimisticStatuses] = useState<Record<string, "Open" | "Closed">>(
    {},
  );
  const listRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const fixedTopRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const dashboard = section?.closest<HTMLElement>(".employer-dashboard");
    const header = dashboard?.querySelector<HTMLElement>(".dashboard-shared-header");
    const shell = dashboard?.querySelector<HTMLElement>(".dashboard-shell");
    const panel = section?.closest<HTMLElement>(".dashboard-content-transition");
    if (!section || !dashboard || !header || !shell || !panel) return;
    const clipRows = () => {
      const table = tableRef.current;
      const fixedTop = fixedTopRef.current;
      if (!table || !fixedTop) return;
      if (!window.matchMedia("(min-width:801px)").matches) {
        table.style.clipPath = "";
        return;
      }
      const tableRect = table.getBoundingClientRect();
      const hiddenTop = Math.max(0, fixedTop.getBoundingClientRect().bottom - tableRect.top);
      const hiddenBottom = Math.max(0, tableRect.bottom - (window.innerHeight - 40));
      table.style.clipPath = `inset(${hiddenTop}px 0 ${hiddenBottom}px 0)`;
    };
    const update = () => {
      const shellStyle = getComputedStyle(shell);
      const panelStyle = getComputedStyle(panel);
      const pixels = (value: string) => Number.parseFloat(value) || 0;
      const shellTop =
        header.getBoundingClientRect().height +
        pixels(shellStyle.marginTop) +
        pixels(shellStyle.paddingTop);
      const panelRect = panel.getBoundingClientRect();
      dashboard.style.setProperty("--employer-frame-top", `${shellTop}px`);
      dashboard.style.setProperty("--employer-frame-left", `${panelRect.left}px`);
      dashboard.style.setProperty("--employer-frame-width", `${panelRect.width}px`);
      dashboard.style.setProperty("--employer-sidebar-top", `${shellTop}px`);
      dashboard.style.setProperty(
        "--employer-jobs-top",
        `${shellTop + pixels(panelStyle.paddingTop) + pixels(panelStyle.borderTopWidth)}px`,
      );
      clipRows();
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    observer.observe(shell);
    observer.observe(panel);
    window.addEventListener("scroll", clipRows, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", clipRows);
    };
  }, []);

  useEffect(() => {
    if (!openMenuId) return;
    function handleOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !listRef.current?.querySelector(".ejobs-status-wrap.is-menu-open")?.contains(event.target)
      ) {
        setOpenMenuId(null);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenuId(null);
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
    <section ref={sectionRef} className="employer-jobs" aria-label="Jobs Posted">
      <div ref={fixedTopRef} className="ejobs-fixed-top">
        <header className="ejobs-head">
          <h2>
            Jobs Posted <span className="ejobs-total">Total: {jobs.length}</span>
          </h2>
          <div className="ejobs-head-actions">
            <button
              type="button"
              className="ejobs-search-btn"
              onClick={onSearchCandidates}
              disabled={!candidateAccessEnabled}
              title={
                candidateAccessEnabled
                  ? "Search Candidates"
                  : "Post at least one job to unlock candidate search"
              }
            >
              Search Candidates
            </button>
            <button type="button" className="ejobs-post-btn" onClick={onPostJob}>
              Post a job
            </button>
          </div>
        </header>

        <div className="ejobs-col-head" aria-hidden="true">
          <span className="ejobs-col-title">Job title</span>
          <span className="ejobs-col-deadline">Deadline</span>
          <span className="ejobs-col-count">Applied</span>
          <span className="ejobs-col-count">New</span>
          <span className="ejobs-col-action">Action</span>
        </div>
      </div>
      <div ref={tableRef} className="ejobs-table-wrap">
        <div className="ejobs-list" ref={listRef}>
          {jobs.length === 0 ? (
            loading ? (
              <div className="ejobs-empty" role="status" aria-live="polite">
                <h3>Loading your jobs...</h3>
                <p>Fetching your published job listings and applicants.</p>
              </div>
            ) : (
              <div className="ejobs-empty">
                <h3>No jobs posted yet</h3>
                <p>Jobs you publish from Job Post will appear here automatically.</p>
                <button type="button" className="ejobs-post-btn" onClick={onPostJob}>
                  Post a job
                </button>
              </div>
            )
          ) : (
            jobs.map((job) => {
              const status = optimisticStatuses[job.id] || job.status;
              const isOpen = status === "Open";
              const menuOpen = openMenuId === job.id;
              const jobApps = applications.filter((app) => app.jobId === job.id);
              const viewedCount = jobApps.length
                ? jobApps.filter((app) => app.status !== "Applied").length
                : (job.viewedApplicants ?? 0);
              const newCount = jobApps.length
                ? jobApps.filter((app) => app.status === "Applied").length
                : (job.newApplicants ?? 0);
              const appliedCount = jobApps.length || viewedCount + newCount;
              const workMode = job.workMode || jobWorkMode(job.jobType, job.location);
              const meta = [jobTypeLabel(job.jobType), workMode].filter(Boolean).join(" · ");

              return (
                <article
                  key={job.id}
                  className="ejobs-row"
                  onClick={(event) => {
                    if (!(event.target as HTMLElement).closest("button,a")) onViewJob(job);
                  }}
                >
                  <div className="ejobs-title-cell">
                    <button
                      type="button"
                      className="ejobs-title-btn"
                      onClick={() => onViewJob(job)}
                      aria-label={`View job ${job.jobTitle}`}
                    >
                      <h3>{job.jobTitle}</h3>
                      {meta && <p className="ejobs-meta">{meta}</p>}
                    </button>
                  </div>

                  <div className="ejobs-cell ejobs-cell-deadline" data-label="Deadline">
                    <span>{formatJobDeadline(job.timeline)}</span>
                  </div>

                  <div className="ejobs-cell ejobs-cell-count" data-label="Applied">
                    <button
                      type="button"
                      className="ejobs-count-btn"
                      aria-label={`View ${appliedCount} applications for ${job.jobTitle}`}
                      onClick={() => onSelectJob(job, false)}
                    >
                      {appliedCount}
                    </button>
                  </div>

                  <div className="ejobs-cell ejobs-cell-count" data-label="New">
                    <button
                      type="button"
                      className="ejobs-count-btn"
                      aria-label={`View ${newCount} new applicants for ${job.jobTitle}`}
                      onClick={() => onSelectJob(job, true)}
                    >
                      {newCount}
                    </button>
                  </div>

                  <div className="ejobs-action-cell">
                    <div className={`ejobs-status-wrap${menuOpen ? " is-menu-open" : ""}`}>
                      <button
                        type="button"
                        className={`ejobs-status-pill ${isOpen ? "is-open" : "is-closed"}`}
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                        aria-label={`Action for ${job.jobTitle}`}
                        disabled={busyId === job.id}
                        onPointerDown={(event) => event.stopPropagation()}
                        onClick={(event) => {
                          setConfirmDeleteId(null);
                          if (openMenuId === job.id) {
                            setOpenMenuId(null);
                            return;
                          }
                          setOpenMenuId(job.id);
                        }}
                      >
                        <span>
                          {busyId === job.id && pendingAction === "delete" ? "Deleting..." : status}
                        </span>
                        <img
                          src={statusCaretSrc}
                          alt=""
                          width={18}
                          height={18}
                          className="ejobs-status-caret"
                        />
                      </button>
                      {menuOpen ? (
                        <div
                          className="ejobs-status-menu is-action-menu"
                          role="menu"
                          aria-label={`Actions for ${job.jobTitle}`}
                        >
                          {(["Open", "Closed"] as const).map((option) => (
                            <button
                              key={option}
                              type="button"
                              role="menuitemradio"
                              aria-checked={status === option}
                              className={`ejobs-status-option${status === option ? " is-selected" : ""}`}
                              onClick={() => {
                                setOptimisticStatuses((current) => ({
                                  ...current,
                                  [job.id]: option,
                                }));
                                setOpenMenuId(null);
                                void Promise.resolve(onChangeStatus(job.id, option)).catch(() =>
                                  setOptimisticStatuses((current) => ({
                                    ...current,
                                    [job.id]: job.status,
                                  })),
                                );
                              }}
                            >
                              <span
                                className={`ejobs-dot ${option === "Open" ? "is-open" : "is-closed"}`}
                                aria-hidden="true"
                              />
                              {option}
                            </button>
                          ))}
                          <button
                            type="button"
                            role="menuitem"
                            className="ejobs-status-option"
                            onClick={() => {
                              setOpenMenuId(null);
                              onEditJob(job);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            className="ejobs-status-option is-delete"
                            disabled={busyId === job.id}
                            onClick={async () => {
                              if (confirmDeleteId !== job.id) {
                                setConfirmDeleteId(job.id);
                                return;
                              }
                              setBusyId(job.id);
                              setPendingAction("delete");
                              try {
                                await onDeleteJob(job.id);
                                setOpenMenuId(null);
                              } catch {
                                /* Dashboard shows the error; leave this action available to retry. */
                              } finally {
                                setBusyId(null);
                                setPendingAction(null);
                                setConfirmDeleteId(null);
                              }
                            }}
                          >
                            {confirmDeleteId === job.id ? "Confirm delete" : "Delete"}
                          </button>
                          {confirmDeleteId === job.id ? (
                            <button
                              type="button"
                              role="menuitem"
                              className="ejobs-status-option"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </button>
                          ) : null}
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
