export type RoomiJob = {
  id: string;
  title: string;
  company: string;
  city?: string;
  work_mode?: string;
  job_type?: string;
  salary_range?: string;
};
export default function RoomiJobCards({ jobs }: { jobs: RoomiJob[] }) {
  const visible = jobs
    .filter((job) => job && typeof job.id === "string" && typeof job.title === "string")
    .slice(0, 3);
  if (!visible.length) return null;
  return (
    <div className="roomi-job-results">
      <div className="roomi-job-results-heading">
        Jobs for you <span>{visible.length} matches</span>
      </div>
      <div className="roomi-job-cards">
        {visible.map((job) => (
          <a
            className="roomi-job-card"
            href={"/jobs?job=" + encodeURIComponent(job.id)}
            key={job.id}
          >
            <strong>{job.title}</strong>
            {job.company && <span className="roomi-job-company">{job.company}</span>}
            {job.salary_range && <span className="roomi-job-salary">{job.salary_range}</span>}
            <div className="roomi-job-footer">
              <span>{[job.city, job.work_mode].filter(Boolean).join(" ? ")}</span>
              {job.job_type && <span className="roomi-job-type">{job.job_type}</span>}
            </div>
          </a>
        ))}
      </div>
      <a className="roomi-view-all" href="/jobs">
        View all jobs <span aria-hidden="true">&#8594;</span>
      </a>
    </div>
  );
}
