import type { Job } from "./jobs";
import "./public-jobs.css";
const assets = "/assets/job-listings/";
export default function PublicJobCard({ job, onOpen }: { job: Job; onOpen: (job: Job) => void }) {
  return (
    <article className={`public-job-card${job.featured ? " is-featured" : ""}`}>
      <div className="public-job-border" aria-hidden="true">
        {["tl", "tr", "bl", "br"].map((c) => (
          <img key={c} className={`card-${c}`} src={`${assets}card-${c}.svg`} alt="" />
        ))}
      </div>
      {job.featured && (
        <img
          className="public-featured-badge"
          src="/hrwala-job-portal/assets/Yellow Featured badge with thicker white ring.png"
          alt="Featured job"
        />
      )}
      <button
        type="button"
        className="public-job-main"
        onClick={() => onOpen(job)}
        aria-label={`View ${job.title} at ${job.company}`}
      >
        <h3>{job.title}</h3>
        <p>{job.company}</p>
        <strong>{job.record?.salaryRange || "Salary not disclosed"}</strong>
        <span>
          {job.city}
          {job.remote ? " · Remote" : " · On-site"}
        </span>
      </button>
      <button type="button" className="public-job-view" onClick={() => onOpen(job)}>
        View Job
      </button>
    </article>
  );
}
