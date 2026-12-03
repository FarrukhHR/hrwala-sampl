import { readPrerenderJobs } from "./prerender-data";
import { useEffect, useMemo, useState } from "react";
import PublicPageHeader from "./PublicPageHeader";
import PublicJobCard from "./PublicJobCard";
import JobPreviewSheet from "./JobPreviewSheet";
import { listPublicJobs, JOBS_EVENT } from "./live-jobs";
import type { Job } from "./jobs";
import "./job-portal.css";
import "./public-jobs.css";

type Filters = {
  role: string;
  experience: string;
  sector: string;
  city: string;
  technical: string;
  skills: string;
  education: string;
  certification: string;
  license: string;
  age: string;
  keywords: string;
};
const empty: Filters = {
  role: "",
  experience: "",
  sector: "",
  city: "",
  technical: "",
  skills: "",
  education: "",
  certification: "",
  license: "",
  age: "",
  keywords: "",
};
export default function AllJobsPage({ initialCity = "", initialJobs = readPrerenderJobs() }: { initialCity?: string; initialJobs?: Job[] }) {
  const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
  const [jobs, setJobs] = useState<Job[]>(initialJobs),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [selected, setSelected] = useState<Job | null>(null);
  const [query, setQuery] = useState(params.get("q") || ""),
    [city, setCity] = useState(params.get("city") || initialCity),
    [search, setSearch] = useState({ query, city });
  const [filters, setFilters] = useState<Filters>(empty),
    [applied, setApplied] = useState<Filters>(empty),
    [visible, setVisible] = useState(24);
  async function refresh(signal?: AbortSignal) {
    setError("");
    try {
      setJobs(await listPublicJobs(signal));
    } catch (e) {
      if (!signal?.aborted) setError(e instanceof Error ? e.message : "Unable to load jobs.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    const update = () => {
      void refresh();
    };
    window.addEventListener(JOBS_EVENT, update);
    window.addEventListener("focus", update);
    const interval = setInterval(() => {
      if (!document.hidden) update();
    }, 30000);
    return () => {
      controller.abort();
      clearInterval(interval);
      window.removeEventListener(JOBS_EVENT, update);
      window.removeEventListener("focus", update);
    };
  }, []);
  const filtered = useMemo(
    () =>
      jobs.filter((job) => {
        const r = job.record;
        const text = [job.title, job.company, job.city, r?.skills, r?.technicalSkills, r?.roleSpecs]
          .join(" ")
          .toLowerCase();
        const has = (source: string | undefined, value: string) =>
          (source || "").toLowerCase().includes(value.toLowerCase());
        return (
          search.query
            .toLowerCase()
            .split(/\s+/)
            .every((t) => text.includes(t)) &&
          has(job.city, search.city) &&
          has(job.role, applied.role) &&
          has(job.experience, applied.experience) &&
          has(job.sector, applied.sector) &&
          has(job.city, applied.city) &&
          has(r?.technicalSkills, applied.technical) &&
          has(r?.skills, applied.skills) &&
          has(r?.education, applied.education) &&
          has(r?.certification, applied.certification) &&
          has(r?.licenseRegistration, applied.license) &&
          has(r?.ageRange, applied.age) &&
          applied.keywords
            .toLowerCase()
            .split(/\s+/)
            .every((t) => text.includes(t))
        );
      }),
    [jobs, search, applied],
  );
  useEffect(() => setVisible(24), [search, applied]);
  useEffect(() => {
    const node = document.getElementById("jobs-more");
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setVisible((n) => n + 24);
      },
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, filtered.length]);
  useEffect(() => {
    const id = params.get("job") || sessionStorage.getItem("hrwala-return-job");
    const job = jobs.find((j) => j.id === id);
    if (job) {
      setSelected(job);
      sessionStorage.removeItem("hrwala-return-job");
    }
  }, [jobs]);
  const coreFields: [keyof Filters, string, (j: Job) => string][] = [
    ["role", "Role", (j) => j.role],
    ["city", "City", (j) => j.city],
    ["sector", "Sector", (j) => j.sector],
    ["experience", "Experience Range", (j) => j.experience],
  ];
  const qualificationFields: [keyof Filters, string, (j: Job) => string][] = [
    ["technical", "Technical Skills", (j) => j.record?.technicalSkills || ""],
    ["skills", "General Skills", (j) => j.record?.skills || ""],
    ["education", "Minimum Education", (j) => j.record?.education || ""],
    ["certification", "Certification", (j) => j.record?.certification || ""],
    ["license", "License & Registration", (j) => j.record?.licenseRegistration || ""],
    ["age", "Age Range", (j) => j.record?.ageRange || ""],
  ];
  const activeFilterCount = Object.values(filters).filter((v) => v.trim().length > 0).length;
  const renderFilterSelect = ([key, label, get]: [keyof Filters, string, (j: Job) => string]) => (
    <label key={key}>
      {label}
      <select
        className={filters[key] ? "is-active" : undefined}
        value={filters[key]}
        onChange={(e) => setFilters((f) => ({ ...f, [key]: e.target.value }))}
      >
        <option value="">{({ experience: "Any experience", education: "Any education", license: "Any license", technical: "Any tools", skills: "Any skills" } as Partial<Record<keyof Filters, string>>)[key] || `Any ${label.toLowerCase()}`}</option>
        {[
          ...new Set(
            jobs
              .flatMap((j) =>
                (get(j) || "")
                  .split(",")
                  .map((s) => s.trim()),
              )
              .filter(Boolean),
          ),
        ]
          .sort()
          .map((value) => (
            <option key={value}>{value}</option>
          ))}
      </select>
    </label>
  );
  return (
    <div className="all-jobs-page">
      <PublicPageHeader />
      <main className="all-jobs-main">
        <section className="all-jobs-search">
          <div>
            <h1>
              Find Your <span>Next Role</span>
            </h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearch({ query, city });
              }}
            >
              <input
                aria-label="Job title, skill or company"
                placeholder="Job title, skill or company"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <label>
                <img src="/assets/job-listings/location.svg" alt="" />
                <input
                  aria-label="City or Remote"
                  placeholder="City or Remote"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </label>
              <button type="submit" className="jobs-primary">
                Search jobs
              </button>
            </form>
          </div>
          <img
            className="jobs-search-art"
            src="/assets/job-listings/search-illustration.png"
            alt="Hard hat, blueprint and stethoscope"
          />
        </section>
        <div className="all-jobs-body">
          <aside className="jobs-filters">
            <div className="jobs-filters-head">
              <h2>
                ATS <span>Filters</span>
              </h2>
              {activeFilterCount > 0 && (
                <span className="jobs-filters-count">{activeFilterCount} active</span>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setApplied({ ...filters });
              }}
            >
              <div className="jobs-filters-body">
                <div className="jobs-filter-group">
                  <p className="jobs-filter-group-title">Core Criteria</p>
                  <div className="jobs-filter-fields">
                    {coreFields.map(renderFilterSelect)}
                  </div>
                </div>
                <div className="jobs-filter-group">
                  <p className="jobs-filter-group-title">Skills &amp; Qualifications</p>
                  <div className="jobs-filter-fields">
                    {qualificationFields.map(renderFilterSelect)}
                  </div>
                </div>
                <div className="jobs-filter-group">
                  <label className="jobs-keywords">
                    Role Keywords
                    <input
                      className={filters.keywords.trim() ? "is-active" : undefined}
                      value={filters.keywords}
                      placeholder="e.g. Figma, React, Sales..."
                      onChange={(e) => setFilters((f) => ({ ...f, keywords: e.target.value }))}
                    />
                  </label>
                </div>
              </div>
              <div className="jobs-filter-actions">
                <button type="submit" className="jobs-primary">
                  ATS Search
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilters(empty);
                    setApplied(empty);
                    setCity("");
                    setQuery("");
                    setSearch({ query: "", city: "" });
                  }}
                >
                  Clear filters
                </button>
              </div>
            </form>
          </aside>
          <section className="all-jobs-results" aria-label="All jobs">
            <h2>
              All <span>Jobs</span>
            </h2>
            {loading && <p role="status">Loading jobs...</p>}
            {error && (
              <div role="alert">
                <p>{error}</p>
                <button type="button" onClick={() => void refresh()}>
                  Try again
                </button>
              </div>
            )}
            <div className="all-jobs-grid">
              {filtered.slice(0, visible).map((job) => (
                <PublicJobCard key={job.id} job={job} onOpen={setSelected} />
              ))}
            </div>
            {!loading && !error && !filtered.length && (
              <p className="jobs-empty">
                {jobs.length
                  ? "No jobs match your search. Try clearing the filters."
                  : "No open jobs yet. New employer postings will appear here."}
              </p>
            )}
            {visible < filtered.length && (
              <button
                id="jobs-more"
                type="button"
                className="jobs-load-more"
                onClick={() => setVisible((n) => n + 24)}
              >
                Load more jobs
              </button>
            )}
          </section>
        </div>
      </main>
      {selected && <JobPreviewSheet job={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
