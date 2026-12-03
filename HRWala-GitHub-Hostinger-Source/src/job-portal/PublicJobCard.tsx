import { jobPath } from "./job-seo";
import type { Job } from "./jobs";
import "./public-jobs.css";
export default function PublicJobCard({ job, onOpen }: { job: Job; onOpen: (job: Job) => void }) {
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
        <h3>{job.title}</h3>
        <p>{job.company}</p>
        <strong>{job.record?.salaryRange || "Salary not disclosed"}</strong>
        <span className="public-job-location">
          {job.city}
          {job.remote ? " · Remote" : " · On-site"}
        </span>
        {job.type && <span className="public-job-type">{job.type}</span>}
      </a>
      <button type="button" className="public-job-view" onClick={() => onOpen(job)}>
        View Job
      </button>
    </article>
  );
}
