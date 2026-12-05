import { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import {
  APPLICATION_STATUS_META,
  subscribeApplications,
  type JobApplication,
} from "./applications";
import { listPublicJobs, loadRemoteApplications } from "./live-jobs";
import {
  listEmployerProfiles,
  type AppliedCompanyFallback,
} from "./live-employers";
import type { Job } from "./jobs";
import JobPreviewSheet from "./JobPreviewSheet";
import AppliedCompanyProfile from "./AppliedCompanyProfile";
import { formatJobDeadline } from "./EmployerJobPost";
import { jobTypeLabel } from "./job-format";
import "./candidate-jobs.css";

const tabs = ["Applied For", "Saved Jobs", "Jobs Alert"];

type CompanyTarget = {
  jobId: string;
  fallback?: AppliedCompanyFallback;
};

function initialsOf(name?: string) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CO";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function CandidateJobs() {
  const [companyTarget, setCompanyTarget] = useState<CompanyTarget | null>(() => {
    const id = new URLSearchParams(window.location.search).get("companyJob") || "";
    return id ? { jobId: id } : null;
  });
  const [tab, setTab] = useState(0);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [saved, setSaved] = useState<Job[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [logoMap, setLogoMap] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<Job | null>(null);
  const [error, setError] = useState("");
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    const onPop = () => {
      const id = new URLSearchParams(window.location.search).get("companyJob") || "";
      setCompanyTarget((current) =>
        id ? (current?.jobId === id ? current : { jobId: id }) : null,
      );
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    let active = true;
    async function sync() {
      try {
        const [
          rows,
          apps,
          employers,
          {
            data: { user },
          },
        ] = await Promise.all([
          listPublicJobs(),
          loadRemoteApplications(),
          listEmployerProfiles().catch(() => []),
          supabase.auth.getUser(),
        ]);
        if (!active) return;
        setJobs(rows);
        setApplications(apps);
        const logos: Record<string, string> = {};
        for (const emp of employers) {
          const key = emp.companyName.trim().toLowerCase();
          if (key && emp.logoUrl) logos[key] = emp.logoUrl;
        }
        setLogoMap(logos);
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

  const jobById = useMemo(() => {
    const map = new Map<string, Job>();
    for (const j of jobs) map.set(j.id, j);
    return map;
  }, [jobs]);

  const appliedByJobId = useMemo(() => {
    const map = new Map<string, JobApplication>();
    for (const a of applications) map.set(a.jobId, a);
    return map;
  }, [applications]);

  const appliedByCompany = useMemo(() => {
    const map = new Map<string, JobApplication>();
    for (const a of applications) {
      const key = a.companyName.trim().toLowerCase();
      if (key && !map.has(key)) map.set(key, a);
    }
    return map;
  }, [applications]);

  function openCompanyProfile(jobId: string, fallback?: AppliedCompanyFallback) {
    const url = new URL(window.location.href);
    url.searchParams.set("companyJob", jobId);
    window.history.pushState(null, "", url.pathname + url.search + url.hash);
    setCompanyTarget({ jobId, fallback });
  }

  function closeCompanyProfile() {
    setCompanyTarget(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has("companyJob")) {
      url.searchParams.delete("companyJob");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }

  if (companyTarget) {
    const matchedApp = appliedByJobId.get(companyTarget.jobId);
    const matchedJob = jobById.get(companyTarget.jobId);
    const resolvedFallback: AppliedCompanyFallback | undefined = companyTarget.fallback || (matchedApp
      ? {
          companyName: matchedApp.companyName,
          city: matchedApp.jobLocation,
          sector: matchedJob?.sector,
        }
      : undefined);

    return (
      <AppliedCompanyProfile
        jobId={companyTarget.jobId}
        fallback={resolvedFallback}
        onClose={closeCompanyProfile}
      />
    );
  }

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
              const jobDetail = jobById.get(app.jobId);
              const companyLogo = logoMap[app.companyName.trim().toLowerCase()] || "";
              const fallback: AppliedCompanyFallback = {
                companyName: app.companyName,
                city: app.jobLocation,
                sector: jobDetail?.sector,
              };

              return (
                <article key={app.id} className="candidate-job-row is-applied">
                  <button
                    type="button"
                    className="candidate-job-logo-btn"
                    aria-label={`Open ${app.companyName} company profile`}
                    onClick={() => openCompanyProfile(app.jobId, fallback)}
                  >
                    {companyLogo ? (
                      <img src={companyLogo} alt="" className="candidate-job-logo" />
                    ) : (
                      <span className="candidate-job-initials" aria-hidden="true">
                        {initialsOf(app.companyName)}
                      </span>
                    )}
                  </button>

                  <div className="candidate-job-main">
                    <h2>{app.jobTitle}</h2>
                    <div className="candidate-job-company-line">
                      <button
                        type="button"
                        className="candidate-company-link"
                        title={`View ${app.companyName} employer profile`}
                        onClick={() => openCompanyProfile(app.jobId, fallback)}
                      >
                        <span>{app.companyName}</span>
                        <span className="candidate-company-link-arrow" aria-hidden="true">
                          &#8599;
                        </span>
                      </button>
                      {app.jobLocation && (
                        <>
                          <span className="candidate-job-dot" aria-hidden="true">
                            &middot;
                          </span>
                          <span className="candidate-job-location">{app.jobLocation}</span>
                        </>
                      )}
                    </div>
                    <div className="candidate-job-tags">
                      <span className="candidate-job-tag is-sent">
                        Sent {app.submissionKind === "cv" ? "CV" : "Profile"}
                      </span>
                      {jobDetail?.sector && (
                        <span className="candidate-job-tag">{jobDetail.sector}</span>
                      )}
                      {jobDetail?.type && (
                        <span className="candidate-job-tag">{jobTypeLabel(jobDetail.type)}</span>
                      )}
                    </div>
                  </div>

                  <div className="candidate-job-status-stack">
                    <span
                      className="candidate-job-status"
                      style={{ background: meta.pillBg, color: meta.pillText }}
                    >
                      <span
                        className="candidate-job-status-dot"
                        style={{ background: meta.dotColor || meta.pillText }}
                        aria-hidden="true"
                      />
                      <span>{meta.label}</span>
                    </span>
                    <p className="candidate-job-date">Applied {app.appliedDate}</p>
                  </div>
                </article>
              );
            })}

          {tab === 0 && !applications.length && (
            <p className="candidate-jobs-empty">You haven’t applied for a job yet.</p>
          )}

          {(tab === 1 ? saved : tab === 2 && !cleared ? jobs : []).map((job) => {
            const companyLogo = logoMap[job.company.trim().toLowerCase()] || "";
            const appliedApp =
              appliedByJobId.get(job.id) ||
              appliedByCompany.get(job.company.trim().toLowerCase());
            const fallback: AppliedCompanyFallback = {
              companyName: job.company,
              city: job.city,
              sector: job.sector,
            };

            return (
              <article
                key={job.id}
                className={`candidate-job-row ${tab === 1 ? "is-saved" : "is-alert"}`}
              >
                {companyLogo ? (
                  <img src={companyLogo} alt="" className="candidate-job-logo" />
                ) : (
                  <span className="candidate-job-initials" aria-hidden="true">
                    {initialsOf(job.company)}
                  </span>
                )}

                <div className="candidate-job-main">
                  <h2>{job.title}</h2>
                  <div className="candidate-job-company-line">
                    {appliedApp ? (
                      <button
                        type="button"
                        className="candidate-company-link"
                        title={`View ${job.company} employer profile`}
                        onClick={() => openCompanyProfile(appliedApp.jobId, fallback)}
                      >
                        <span>{job.company}</span>
                        <span className="candidate-company-link-arrow" aria-hidden="true">
                          &#8599;
                        </span>
                      </button>
                    ) : (
                      <span className="candidate-job-company-text">{job.company}</span>
                    )}
                    {job.city && (
                      <>
                        <span className="candidate-job-dot" aria-hidden="true">
                          &middot;
                        </span>
                        <span className="candidate-job-location">{job.city}</span>
                      </>
                    )}
                  </div>
                  {(job.sector || job.type) && (
                    <div className="candidate-job-tags">
                      {job.sector && <span className="candidate-job-tag">{job.sector}</span>}
                      {job.type && (
                        <span className="candidate-job-tag">{jobTypeLabel(job.type)}</span>
                      )}
                    </div>
                  )}
                </div>

                {tab === 1 && (
                  <p className="candidate-job-date">
                    {job.record?.timeline
                      ? `Deadline ${formatJobDeadline(job.record.timeline)}`
                      : ""}
                  </p>
                )}

                <button
                  type="button"
                  className="candidate-job-action"
                  onClick={() => setSelected(job)}
                >
                  View job
                </button>
              </article>
            );
          })}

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
