import {useEnhancedSearch} from "./useEnhancedSearch";
import { relatedMatch, recordInterest } from "./job-relevance";
import AtsFilters from "./AtsFilters";
import { readPrerenderJobs } from "./prerender-data";
import { useEffect, useMemo, useRef, useState } from "react";
import PublicPageHeader from "./PublicPageHeader";
import PublicJobCard from "./PublicJobCard";
import JobPreviewSheet from "./JobPreviewSheet";
import CitySelect from "./CitySelect";
import SearchableSelect from "./SearchableSelect";
import { pakistanCities } from "./pakistan-cities";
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
  const hasJobsRef = useRef(jobs.length > 0);
  hasJobsRef.current = jobs.length > 0;
  const [query, setQuery] = useState(params.get("q") || ""),
    [city, setCity] = useState(params.get("city") || initialCity),
    [search, setSearch] = useState({ query, city });
  const [filters, setFilters] = useState<Filters>(empty),
    [applied, setApplied] = useState<Filters>(empty),
    [visible, setVisible] = useState(24);
  async function refresh(signal?: AbortSignal) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    if (!hasJobsRef.current) setError("");
    try {
      const nextJobs = await listPublicJobs(signal);
      if (!signal?.aborted) {
        setJobs(nextJobs);
        setError("");
      }
    } catch (e) {
      if (!signal?.aborted && !hasJobsRef.current) {
        setError(e instanceof Error ? e.message : "Unable to load jobs.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    const update = () => {
      if (navigator.onLine !== false) void refresh();
    };
    window.addEventListener("online", update);
    window.addEventListener(JOBS_EVENT, update);
    window.addEventListener("focus", update);
    const interval = setInterval(() => {
      if (!document.hidden && navigator.onLine !== false) update();
    }, 30000);
    return () => {
      controller.abort();
      clearInterval(interval);
      window.removeEventListener("online", update);
      window.removeEventListener(JOBS_EVENT, update);
      window.removeEventListener("focus", update);
    };
  }, []);
  const expansions=useEnhancedSearch(search.query);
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
          (relatedMatch(search.query, text) || expansions.some(term=>relatedMatch(term,text))) &&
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
    [jobs, search, applied,expansions],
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
      const index = filtered.findIndex(item => item.id === job.id);
      if (index >= 0) setVisible(current => Math.max(current, index + 1));
      setSelected(job);
      sessionStorage.removeItem("hrwala-return-job");
    }
  }, [jobs, filtered]);
  useEffect(() => {
    if (!selected || new URLSearchParams(window.location.search).get("job") !== selected.id) return;
    const frame = window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(`[data-job-id="${CSS.escape(selected.id)}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [selected, visible]);
  function openJob(job: Job) {
    const url = new URL(window.location.href);
    url.searchParams.set("job", job.id);
    history.pushState({}, "", `${url.pathname}${url.search}${url.hash}`);
    setSelected(job);
  }
  function closeJob() {
    setSelected(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("job");
    history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }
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
  const renderFilterSelect = ([key, label, get]: [keyof Filters, string, (j: Job) => string]) => {
    const emptyLabel =
      ({
        experience: "Any experience",
        education: "Any education",
        license: "Any license",
        technical: "Any tools",
        skills: "Any skills",
      } as Partial<Record<keyof Filters, string>>)[key] || `Any ${label.toLowerCase()}`;
    const opts =
      key === "city"
        ? [
            ...(filters.city && ![...pakistanCities, "Remote"].includes(filters.city)
              ? [filters.city]
              : []),
            ...pakistanCities,
            "Remote",
          ]
        : [
            ...new Set(
              jobs
                .flatMap((j) =>
                  (get(j) || "")
                    .split(",")
                    .map((s) => s.trim()),
                )
                .filter(Boolean),
            ),
          ].sort();
    return (
      <label key={key}>
        {label}
        <SearchableSelect
          label={label}
          value={filters[key]}
          options={opts}
          placeholder={emptyLabel}
          allowEmptyOption={emptyLabel}
          customLabel={label.toLowerCase()}
          inputClassName={filters[key] ? "is-active" : undefined}
          onChange={(val) => setFilters((f) => ({ ...f, [key]: val }))}
        />
      </label>
    );
  };
  return (
    <div className="all-jobs-page jobs-scroll-layout">
      <PublicPageHeader />
      <main className="all-jobs-main">
        <section className="all-jobs-search">
          <div>
            <h1>
              Find Your <span>Next Role</span>
            </h1>
            <form
              className="jp-search"
              onSubmit={(e) => {
                e.preventDefault();
                setSearch({ query, city });
                void recordInterest(query);
              }}
            >
              <input
                aria-label="Job title, skill or company"
                placeholder="AI-ready search: title, skill or company"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <CitySelect value={city} onChange={setCity} />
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
          <AtsFilters coreFields={coreFields.map(renderFilterSelect)} qualificationFields={qualificationFields.map(renderFilterSelect)}
            keywords={filters.keywords} activeCount={activeFilterCount}
            onKeywordsChange={value => setFilters(current => ({ ...current, keywords: value }))}
            onApply={() => setApplied({ ...filters })}
            onClear={() => { setFilters(empty); setApplied(empty); setCity(""); setQuery(""); setSearch({ query: "", city: "" }); }} />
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
                <PublicJobCard key={job.id} job={job} onOpen={openJob} />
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
      {selected && <JobPreviewSheet job={selected} onClose={closeJob} />}
    </div>
  );
}
