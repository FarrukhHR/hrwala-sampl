import { useState } from "react";
import "./candidate-jobs.css";

const tabs = ["Applied For", "Saved Jobs", "Jobs Alert"] as const;
const jobs = [
  { title: "Graphic Designer", company: "Studio North", location: "Lahore", date: "18 Nov 2026", status: "Applied", color: "#d80006" },
  { title: "Brand Designer", company: "Atlas Creative", location: "Karachi", date: "18 Nov 2026", status: "Viewed", color: "#002fdb" },
  { title: "Visual Designer", company: "Forma Studio", location: "Remote", date: "18 Nov 2026", status: "Shortlisted", color: "#8b0cd9" },
] as const;

export default function CandidateJobs() {
  const [tab, setTab] = useState(0);
  const [alerts, setAlerts] = useState(jobs);

  const visibleJobs = tab === 2 ? alerts : jobs;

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
        {tab === 2 && visibleJobs.length > 0 && (
          <button type="button" className="candidate-jobs-clear" onClick={() => setAlerts([])}>
            Clear Alerts
          </button>
        )}
        <div className="candidate-job-list">
          {visibleJobs.map(job => (
            <article className={`candidate-job-row is-${tab === 0 ? "applied" : tab === 1 ? "saved" : "alert"}`} key={`${tab}-${job.title}`}>
              {tab === 0 && <img src="/assets/portal-account/jobs-company.png" alt="" />}
              <div className="candidate-job-main">
                <h2>{job.title}</h2>
                <p>{job.company} · {job.location}</p>
              </div>
              {tab === 1 ? (
                <>
                  <p className="candidate-job-date">Date Posted: 18 Nov</p>
                  <p className="candidate-job-date">Last Date: 18 Nov</p>
                </>
              ) : (
                <p className="candidate-job-date">{job.date}</p>
              )}
              {tab === 0 ? (
                <p className="candidate-job-status">
                  <span style={{ backgroundColor: job.color }} />
                  {job.status}
                </p>
              ) : (
                <button type="button" className="candidate-job-action" onClick={() => window.open("/job-portal", "_blank", "noopener,noreferrer")}>
                  View job
                </button>
              )}
            </article>
          ))}
          {!visibleJobs.length && <p className="candidate-jobs-empty">No job alerts right now.</p>}
        </div>
      </div>
    </section>
  );
}
