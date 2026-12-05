import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import {
  APPLICATION_STATUS_META,
  subscribeApplications,
  type JobApplication,
} from "./applications";
import { listPublicJobs, loadRemoteApplications } from "./live-jobs";
import type { Job } from "./jobs";
import JobPreviewSheet from "./JobPreviewSheet";
import AppliedCompanyProfile from "./AppliedCompanyProfile";
import { formatJobDeadline } from "./EmployerJobPost";
import "./candidate-jobs.css";
const tabs = ["Applied For", "Saved Jobs", "Jobs Alert"];
export default function CandidateJobs() {
  const [companyJobId, setCompanyJobId] = useState(() => new URLSearchParams(window.location.search).get("companyJob") || "");
  const [tab, setTab] = useState(0),
    [jobs, setJobs] = useState<Job[]>([]),
    [saved, setSaved] = useState<Job[]>([]),
    [applications, setApplications] = useState<JobApplication[]>([]),
    [selected, setSelected] = useState<Job | null>(null),
    [error, setError] = useState(""),
    [cleared, setCleared] = useState(false);
  useEffect(() => {
    let active = true;
    async function sync() {
      try {
        const [
          rows,
          apps,
          {
            data: { user },
          },
        ] = await Promise.all([
          listPublicJobs(),
          loadRemoteApplications(),
          supabase.auth.getUser(),
        ]);
        if (!active) return;
        setJobs(rows);
        setApplications(apps);
        setError("");
        if (user) {
          try {
            setSaved(JSON.parse(localStorage.getItem(`hrwala-saved-jobs:${user.id}`) || "[]"));
          } catch {
            setSaved([]);
          }
        }
      } catch {
        if (active) setError("Unable to load your jobs. Please try again.");
      }
    }
    void sync();
    const update = () => {
      void sync();
    };
    const unsub = subscribeApplications(update);
    window.addEventListener("hrwala-saved-jobs-updated", update);
    window.addEventListener("focus", update);
    return () => {
      active = false;
      unsub();
      window.removeEventListener("hrwala-saved-jobs-updated", update);
      window.removeEventListener("focus", update);
    };
  }, []);
  if (companyJobId) return <AppliedCompanyProfile jobId={companyJobId} onClose={() => {
    setCompanyJobId("");
    const url = new URL(window.location.href);
    url.searchParams.delete("companyJob");
    window.history.replaceState(null, "", url);
  }} />;
  return (
    <section className="candidate-jobs" aria-label="Jobs">
      <div className="candidate-jobs-tabs" role="tablist" aria-label="Job lists">
        {tabs.map((name, i) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={tab === i}
            className={tab === i ? "is-active" : ""}
            onClick={() => setTab(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="candidate-jobs-divider" aria-hidden="true" />
      <div className="candidate-jobs-content" key={tab}>
        {error && <p role="alert">{error}</p>}
        {tab === 2 && !cleared && jobs.length > 0 && (
          <button type="button" className="candidate-jobs-clear" onClick={() => setCleared(true)}>
            Clear Alerts
          </button>
        )}
        <div className="candidate-job-list">
          {tab === 0 &&
            applications.map((app) => {
              const meta = APPLICATION_STATUS_META[app.status];
              return (
                <article key={app.id} className="candidate-job-row is-applied">
                  <div className="candidate-job-main">
                    <h2>{app.jobTitle}</h2>
                    <p>
                      {app.companyName} · {app.jobLocation}
                    </p>
                    <small>Sent {app.submissionKind === "cv" ? "CV" : "Profile"}</small>
                  </div>
                  <div className="candidate-job-footer">
                  <div className="candidate-job-application-meta">
                  <p className="candidate-job-date">{app.appliedDate}</p>
                  <span
                    className="candidate-job-status"
                    style={{ background: meta.pillBg, color: meta.pillText }}
                  >
                    {meta.label}
                  </span>
                  </div>
                  <button type="button" className="candidate-job-action candidate-company-action" onClick={() => setCompanyJobId(app.jobId)}>View Company Profile</button>
                  </div>
                </article>
              );
            })}
          {tab === 0 && !applications.length && (
            <p className="candidate-jobs-empty">You haven’t applied for a job yet.</p>
          )}
          {(tab === 1 ? saved : tab === 2 && !cleared ? jobs : []).map((job) => (
            <article
              key={job.id}
              className={`candidate-job-row ${tab === 1 ? "is-saved" : "is-alert"}`}
            >
              <div className="candidate-job-main">
                <h2>{job.title}</h2>
                <p>
                  {job.company} · {job.city}
                </p>
              </div>
              <p className="candidate-job-date">{job.record?.timeline ? formatJobDeadline(job.record.timeline) : ""}</p>
              <button
                type="button"
                className="candidate-job-action"
                onClick={() => setSelected(job)}
              >
                View job
              </button>
            </article>
          ))}
          {tab === 1 && !saved.length && <p className="candidate-jobs-empty">No saved jobs yet.</p>}
          {tab === 2 && (cleared || !jobs.length) && (
            <p className="candidate-jobs-empty">No job alerts right now.</p>
          )}
        </div>
      </div>
      {selected && <JobPreviewSheet job={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
