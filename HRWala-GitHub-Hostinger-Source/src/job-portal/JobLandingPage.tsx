import { useEffect, useMemo, useState } from "react";
import PublicPageHeader from "./PublicPageHeader";
import { cityPages, sectorPages } from "./public-content";
import { readPrerenderJobs } from "./prerender-data";
import { listPublicJobs } from "./live-jobs";
import { jobPath, cleanJobTitle } from "./job-seo";
import type { Job } from "./jobs";
import "./public-content.css";

export default function JobLandingPage({
  path,
  initialJobs = readPrerenderJobs(),
}: {
  path: string;
  initialJobs?: Job[];
}) {
  const city = cityPages.find((page) => page.path === path);
  const sector = sectorPages.find((page) => page.path === path);
  const [jobs, setJobs] = useState(initialJobs);
  useEffect(() => {
    const controller = new AbortController();
    void listPublicJobs(controller.signal)
      .then(setJobs)
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const matching = useMemo(
    () =>
      jobs.filter((job) => {
        if (city)
          return city.city === "Remote"
            ? Boolean(job.remote)
            : [job.city, job.record?.country || ""].some((value) =>
                value.toLowerCase().includes(city.city.toLowerCase()),
              );
        if (sector)
          return [job.sector, job.role, job.title].some(
            (value) =>
              value.toLowerCase().includes(sector.sector.toLowerCase()) ||
              (sector.slug === "it" && /\b(it|software|technology)\b/i.test(value)),
          );
        return false;
      }),
    [jobs, city, sector],
  );
  const title = city?.title || sector?.title || "Jobs";
  return (
    <div className="job-portal-page">
      <PublicPageHeader />
      <main className="public-content-page">
        <nav aria-label="Breadcrumb">
          <a href="/">Home</a> / <a href="/jobs">Jobs</a> / {title}
        </nav>
        <article>
          <h1>{title}</h1>
          <p>
            Explore current {title.toLowerCase()} on HRwala.net. Compare each role's requirements,
            salary and deadline before applying.
          </p>
          <h2>Open positions</h2>
          {matching.length ? (
            <ul>
              {matching.map((job) => (
                <li key={job.id}>
                  <a href={job.record ? jobPath(job.record) : "/jobs"}>
                    {cleanJobTitle(job.title)}
                  </a>{" "}
                  at {job.company} — {job.city}
                </li>
              ))}
            </ul>
          ) : (
            <p>
              No open positions here right now. <a href="/jobs">Browse all jobs</a>.
            </p>
          )}
        </article>
        <nav className="public-content-links" aria-label="Browse more jobs">
          {[...cityPages.slice(0, 5), ...sectorPages]
            .filter((page) => page.path !== path)
            .map((page) => (
              <a key={page.path} href={page.path}>
                {page.title}
              </a>
            ))}
        </nav>
      </main>
    </div>
  );
}
