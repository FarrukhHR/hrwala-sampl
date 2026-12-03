import { jobPath } from "./job-seo";
import type { Job } from "./jobs";
import "./public-jobs.css";
export default function PublicJobCard({ job, onOpen }: { job: Job; onOpen: (job: Job) => void }) {
  const jobMode = job.type
    ?.replace(/\s*[·,/-]\s*(on[- ]site|remote)\s*$/i, "")
    .replace(/\s+(on[- ]site|remote)\s*$/i, "")
    .trim();

  return (
    <article className={`public-job-card${job.featured ? " is-featured" : ""}`}>
      {job.featured && (
        <img
          className="public-featured-badge"
          src="/hrwala-job-portal/assets/Yellow Featured badge with thicker white ring.png"
          alt="Featured job"
        />
      )}
      <a
        href={job.record ? jobPath(job.record) : `/jobs?q=${encodeURIComponent(job.title)}`}
        className="public-job-main"
        onClick={event => { if (!event.ctrlKey && !event.metaKey && !event.shiftKey && event.button === 0) { event.preventDefault(); onOpen(job); } }}
        aria-label={`View ${job.title} at ${job.company}`}
      >
        <div className="public-job-head">
          <h3>{job.title}</h3>
          <p>{job.company}</p>
        </div>
        <strong className="public-job-salary">{job.record?.salaryRange || "Salary not disclosed"}</strong>
        <div className="public-job-meta">
          <div className="public-job-chips">
            <span className="public-job-location">
              {job.city}
              <span aria-hidden="true"> · </span>
              {job.remote ? "Remote" : "On-site"}
            </span>
            {jobMode && <span className="public-job-type">{jobMode}</span>}
          </div>
          <span className="public-job-view" aria-hidden="true">View Job</span>
        </div>
      </a>
    </article>
  );
}
