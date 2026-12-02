import { useEffect, useState } from "react";
import {
  APPLICATION_STATUS_META,
  applyAsSelfToJob,
  readApplications,
  subscribeApplications,
  type JobApplication,
} from "./applications";
import { readEmployerJobs, type PostedJobRecord } from "./EmployerJobPost";
import "./candidate-jobs.css";

type StaticJobItem = {
  title: string;
  company: string;
  location: string;
  date: string;
};

const tabs = ["Applied For", "Saved Jobs", "Jobs Alert"] as const;
const defaultSavedJobs: StaticJobItem[] = [
  { title: "Graphic Designer", company: "Studio North", location: "Lahore", date: "18 Nov 2026" },
  { title: "Brand Designer", company: "Atlas Creative", location: "Karachi", date: "18 Nov 2026" },
  { title: "Visual Designer", company: "Forma Studio", location: "Remote", date: "18 Nov 2026" },
];

export default function CandidateJobs() {
  const [tab, setTab] = useState(0);
  const [alerts, setAlerts] = useState<StaticJobItem[]>(defaultSavedJobs);
  const [applications, setApplications] = useState<JobApplication[]>(() =>
    readApplications().filter(app => app.candidateSource === "self"),
  );
  const [employerJobs, setEmployerJobs] = useState<PostedJobRecord[]>(() =>
    readEmployerJobs().filter(job => job.status === "Open"),
  );

  useEffect(() => {
    const sync = () => {
      setApplications(readApplications().filter(app => app.candidateSource === "self"));
      setEmployerJobs(readEmployerJobs().filter(job => job.status === "Open"));
    };
    sync();
    const unsub = subscribeApplications(sync);
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === "hrwala-employer-jobs") sync();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      unsub();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function isAppliedToEmployerJob(job: PostedJobRecord) {
    return applications.some(
      app =>
        app.jobId === job.id ||
        app.jobTitle.trim().toLowerCase() === job.jobTitle.trim().toLowerCase(),
    );
  }

  return (
    <section className="candidate-jobs" aria-label="Jobs">
      <div className="candidate-jobs-tabs" role="tablist" aria-label="Job lists">
        {tabs.map((name, index) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={tab === index}
            className={tab === index ? "is-active" : ""}
            onClick={() => setTab(index)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="candidate-jobs-divider" aria-hidden="true" />

      <div className="candidate-jobs-content" key={tab}>
        {tab === 2 && (employerJobs.length > 0 || alerts.length > 0) && (
          <button
            type="button"
            className="candidate-jobs-clear"
            onClick={() => {
              setAlerts([]);
              setEmployerJobs([]);
            }}
          >
            Clear Alerts
          </button>
        )}
        <div className="candidate-job-list">
          {tab === 0 &&
            applications.map(app => {
              const meta = APPLICATION_STATUS_META[app.status];
              return (
                <article className="candidate-job-row is-applied" key={app.id}>
                  <img src="/assets/portal-account/jobs-company.png" alt="" />
                  <div className="candidate-job-main">
                    <h2>{app.jobTitle}</h2>
                    <p>{app.companyName} · {app.jobLocation}</p>
                  </div>
                  <p className="candidate-job-date">{app.appliedDate}</p>
                  <p className="candidate-job-status">
                    <span style={{ backgroundColor: meta.dotColor }} />
                    {meta.label}
                  </p>
                </article>
              );
            })}

          {tab === 0 && applications.length === 0 && (
            <p className="candidate-jobs-empty">You have not applied to any jobs yet.</p>
          )}

          {tab === 1 &&
            defaultSavedJobs.map(job => (
              <article className="candidate-job-row is-saved" key={`saved-${job.title}`}>
                <div className="candidate-job-main">
                  <h2>{job.title}</h2>
                  <p>{job.company} · {job.location}</p>
                </div>
                <p className="candidate-job-date">Date Posted: 18 Nov</p>
                <p className="candidate-job-date">Last Date: 18 Nov</p>
                <button
                  type="button"
                  className="candidate-job-action"
                  onClick={() => window.open("/job-portal", "_blank", "noopener,noreferrer")}
                >
                  View job
                </button>
              </article>
            ))}

          {tab === 2 && (
            <>
              {employerJobs.map(job => {
                const applied = isAppliedToEmployerJob(job);
                return (
                  <article className="candidate-job-row is-alert" key={`emp-${job.id}`}>
                    <div className="candidate-job-main">
                      <h2>{job.jobTitle}</h2>
                      <p>{job.companyName} · {job.location} · {job.jobType}</p>
                    </div>
                    <p className="candidate-job-date">{job.timeline}</p>
                    <button
                      type="button"
                      className="candidate-job-action"
                      disabled={applied}
                      onClick={() => {
                        applyAsSelfToJob(job);
                        setApplications(readApplications().filter(app => app.candidateSource === "self"));
                      }}
                    >
                      {applied ? "Applied ✓" : "Apply"}
                    </button>
                  </article>
                );
              })}

              {alerts.map(job => (
                <article className="candidate-job-row is-alert" key={`alert-${job.title}`}>
                  <div className="candidate-job-main">
                    <h2>{job.title}</h2>
                    <p>{job.company} · {job.location}</p>
                  </div>
                  <p className="candidate-job-date">{job.date}</p>
                  <button
                    type="button"
                    className="candidate-job-action"
                    onClick={() => window.open("/job-portal", "_blank", "noopener,noreferrer")}
                  >
                    View job
                  </button>
                </article>
              ))}

              {employerJobs.length === 0 && alerts.length === 0 && (
                <p className="candidate-jobs-empty">No job alerts right now.</p>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
