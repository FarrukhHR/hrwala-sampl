import { jobPath } from "./job-seo";
import { jobSharePath } from "./job-sharing";
import { createPortal } from "react-dom";
import type { Job } from "./jobs";
import { jobTypeLabel, jobWorkMode, salaryLabel } from "./job-format";
import { formatJobDeadline } from "./EmployerJobPost";
import { useState, type MouseEvent } from "react";
import "./public-jobs.css";
export default function PublicJobCard({
  job,
  onOpen,
  companyLogo,
  forceFeatured = false,
}: {
  job: Job;
  onOpen: (job: Job) => void;
  companyLogo?: string;
  forceFeatured?: boolean;
}) {
  const [shareStatus, setShareStatus] = useState("");
  const jobMode = jobTypeLabel(job.type);
  const workMode = job.record?.workMode || jobWorkMode(job.type, job.city);

  async function shareJob(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    const url = new URL(jobSharePath(job), window.location.origin).toString();
    try {
      if (navigator.share && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        await navigator.share({ title: job.title, text: `Job opening: ${job.title}`, url });
      } else {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
        else {
          const temporary = document.createElement("textarea");
          temporary.value = url;
          temporary.style.position = "fixed";
          temporary.style.opacity = "0";
          document.body.appendChild(temporary);
          temporary.select();
          const copied = document.execCommand("copy");
          temporary.remove();
          if (!copied) throw new Error("Copy unavailable");
        }
        setShareStatus("Link copied");
        window.setTimeout(() => setShareStatus(""), 2200);
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setShareStatus("Could not share link");
      window.setTimeout(() => setShareStatus(""), 2200);
    }
  }

  return (
    <article
      className={`public-job-card${job.featured || forceFeatured ? " is-featured" : ""}`}
      data-job-id={job.id}
    >
      <a
        href={job.record ? jobPath(job.record) : `/jobs?q=${encodeURIComponent(job.title)}`}
        className="public-job-main"
        onClick={(event) => {
          if (!event.ctrlKey && !event.metaKey && !event.shiftKey && event.button === 0) {
            event.preventDefault();
            event.currentTarget.blur();
            onOpen(job);
          }
        }}
        aria-label={`View ${job.title} at ${job.company}`}
      >
        <div className="public-job-summary-row">
          <div className="public-job-head">
            <h3>{job.title}</h3>
            <p>{job.company}</p>
            {companyLogo && (
              <img
                className="public-job-company-logo"
                src={companyLogo}
                alt={`${job.company} logo`}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            )}
          </div>
          <strong className="public-job-salary">
            {salaryLabel(job.record?.salaryRange, job.type) || "Salary not disclosed"}
            {(job.featured || forceFeatured) && (
              <img
                className="public-featured-badge"
                width={44}
                height={54}
                src="/hrwala-job-portal/assets/Yellow Featured badge with thicker white ring.png"
                alt="Featured job"
              />
            )}
          </strong>
        </div>
        {job.record && (
          <div className="public-job-extra" aria-label="More job information">
            {job.record.experienceYears && (
              <span>
                <b>Experience:</b> {job.record.experienceYears}
              </span>
            )}
            {job.record.education && (
              <span>
                <b>Education:</b> {job.record.education}
              </span>
            )}
            {job.record.timeline && (
              <span>
                <b>Apply by:</b> {formatJobDeadline(job.record.timeline)}
              </span>
            )}
          </div>
        )}
        <div className="public-job-meta">
          <div className="public-job-chips">
            <span className="public-job-location">
              {job.city}
              <span aria-hidden="true"> · </span>
              {job.remote ? "Remote" : workMode}
            </span>
            {jobMode && <span className="public-job-type">{jobMode}</span>}
          </div>
        </div>
      </a>
      <button
        type="button"
        className="public-job-share"
        onClick={shareJob}
        aria-label={`Share ${job.title}`}
        title="Share this job"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2" />
        </svg>
      </button>
      {shareStatus && typeof document !== "undefined"
        ? createPortal(
            <span className="public-job-share-status is-visible" role="status" aria-live="polite">
              {shareStatus}
            </span>,
            document.body,
          )
        : null}
    </article>
  );
}
