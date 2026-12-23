import { readPrerenderJob } from "./prerender-data";
import { useEffect, useState } from "react";
import PublicPageHeader from "./PublicPageHeader";
import { supabase } from "../supabase";
import { jobFromRecord } from "./live-jobs";
import { cleanJobTitle, jobIdFromPath, jobPath, jobSchema } from "./job-seo";
import { jobShareImagePath } from "./job-sharing";
import type { PostedJobRecord } from "./EmployerJobPost";
import JobPreviewSheet from "./JobPreviewSheet";
import { jobTypeLabel, salaryLabel } from "./job-format";
import { localToday } from "./personal-details";
import "./public-content.css";
export default function JobDetailPage({
  path,
  initialJob = readPrerenderJob(),
}: {
  path: string;
  initialJob?: PostedJobRecord | null;
}) {
  const [job, setJob] = useState<PostedJobRecord | null>(initialJob),
    [loading, setLoading] = useState(!initialJob),
    [error, setError] = useState(false),
    [apply, setApply] = useState(
      () => typeof window !== "undefined" && window.location.hash === "#apply",
    );
  async function beginApply() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      sessionStorage.setItem("hrwala-return-job", job?.id || jobIdFromPath(path));
      sessionStorage.setItem("hrwala-return-url", `${job ? jobPath(job) : path}#apply`);
      window.location.assign("/login?intent=find");
      return;
    }
    setApply(true);
  }
  useEffect(() => {
    let active = true;
    void supabase
      .from("hrwala_jobs")
      .select("*")
      .eq("id", jobIdFromPath(path))
      .eq("status", "Open")
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        setLoading(false);
        setError(Boolean(error));
        if (data && (!data.payload.timeline || data.payload.timeline >= localToday()))
          setJob({ ...data.payload, id: data.id, postedAt: data.created_at, status: data.status });
        else if (!error) setJob(null);
      });
    return () => {
      active = false;
    };
  }, [path]);
  useEffect(() => {
    if (!job) return;
    document.title = `${cleanJobTitle(job.jobTitle)} at ${job.companyName} | HRwala`;
    for (const selector of [
      'meta[property="og:image"]',
      'meta[property="og:image:secure_url"]',
      'meta[name="twitter:image"]',
    ])
      document
        .querySelector(selector)
        ?.setAttribute("content", `https://www.hrwala.net${jobShareImagePath(job.id)}`);
    document
      .querySelector('link[rel="image_src"]')
      ?.setAttribute("href", `https://www.hrwala.net${jobShareImagePath(job.id)}`);
    const description = `${cleanJobTitle(job.jobTitle)} at ${job.companyName}, ${job.location}. ${job.jobType}. ${job.salaryRange || "View requirements and apply on HRwala."}`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    for (const property of ["og:title", "twitter:title"])
      document
        .querySelector(`meta[property="${property}"],meta[name="${property}"]`)
        ?.setAttribute("content", document.title);
    for (const property of ["og:description", "twitter:description"])
      document
        .querySelector(`meta[property="${property}"],meta[name="${property}"]`)
        ?.setAttribute("content", description);
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", `https://www.hrwala.net${jobPath(job)}`);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", "index, follow");
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(jobSchema(job));
    document.head.appendChild(script);
    return () => script.remove();
  }, [job]);
  return (
    <div className="job-portal-page">
      <PublicPageHeader />
      <main className="public-content-page">
        <a href="/jobs">All jobs</a>
        {loading ? (
          <p role="status">Loading job...</p>
        ) : error ? (
          <p role="alert">Unable to load this job. Please try again.</p>
        ) : !job ? (
          <article>
            <h1>Job unavailable</h1>
            <p>This job is closed, expired or no longer available.</p>
          </article>
        ) : (
          <article>
            <h1>{cleanJobTitle(job.jobTitle)}</h1>
            <p>
              {job.companyName} | {[job.country, job.location].filter(Boolean).join(" · ")} |{" "}
              {jobTypeLabel(job.jobType)}
            </p>
            <p>{salaryLabel(job.salaryRange, job.jobType) || "Salary not disclosed"}</p>
            <p>
              Posted: {new Date(job.postedAt).toLocaleDateString("en-GB")}
              {job.timeline && ` | Apply by: ${job.timeline}`}
            </p>
            <button className="job-detail-apply" onClick={() => void beginApply()}>
              Apply for this job
            </button>
            {[
              ["Role specifications", job.roleSpecs],
              ["Experience", job.experienceYears],
              ["Education", job.education],
              ["Skills", job.skills],
              ["Expertise", job.technicalSkills],
              ["Marital Status", job.maritalStatus || ""],
              ["Benefits", job.benefits],
              ["Certification", job.certification],
              ["Job level", job.jobLevel],
            ]
              .filter(([, value]) => value)
              .map(([title, value]) => (
                <section key={title}>
                  <h2>{title}</h2>
                  {title === "Role specifications" ? (
                    <RichResponsibilities html={value} />
                  ) : (
                    <p style={{ whiteSpace: "pre-wrap" }}>{value}</p>
                  )}
                </section>
              ))}
          </article>
        )}
      </main>
      {apply && job && <JobPreviewSheet job={jobFromRecord(job)} onClose={() => setApply(false)} />}
    </div>
  );
}
import { RichResponsibilities } from "./ResponsibilitiesEditor";
