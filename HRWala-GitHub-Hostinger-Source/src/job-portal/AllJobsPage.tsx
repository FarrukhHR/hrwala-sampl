import AISearchStatus from "./AISearchStatus";
import { useAISearch, matchesAIJob } from "./useEnhancedSearch";
import { recordInterest } from "./job-relevance";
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
import { listEmployerProfiles } from "./live-employers";
import type { Job } from "./jobs";
import {
  collectionEmptyMessage,
  matchesJobCollection,
  readJobCollection,
  shuffleListings,
} from "./listing-collections";
import "./job-portal.css";
import "./public-jobs.css";

type Filters = {
  role: string;
  experience: string;
  sector: string;
  city: string;
  salary: string;
  jobType: string;
};
const empty: Filters = {
  role: "",
  experience: "",
  sector: "",
  city: "",
  salary: "",
  jobType: "",
};

const salaryBands = [
  "Under PKR 50,000",
  "PKR 50,000–100,000",
  "PKR 100,000–200,000",
  "PKR 200,000+",
];
function matchesSalary(range: string | undefined, band: string) {
  if (!band) return true;
  const amounts =
    (range || "").match(/[\d,]+/g)?.map((value) => Number(value.replace(/,/g, ""))) || [];
  if (!amounts.length) return false;
  const minimum = amounts[0];
  const maximum = amounts[1] ?? minimum;
  if (band === salaryBands[0]) return minimum < 50000;
  if (band === salaryBands[1]) return maximum >= 50000 && minimum <= 100000;
  if (band === salaryBands[2]) return maximum >= 100000 && minimum <= 200000;
  return maximum >= 200000;
}

export default function AllJobsPage({
  initialCity = "",
  initialJobs = readPrerenderJobs(),
  sharedJobId = "",
}: {
  initialCity?: string;
  initialJobs?: Job[];
  sharedJobId?: string;
}) {
  const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
  const collection = readJobCollection(params);
  const featuredView = params.get("featured") === "1";
  const [shuffleSeed] = useState(() => Math.random().toString(36));
  const [jobs, setJobs] = useState<Job[]>(initialJobs),
    [companyLogos, setCompanyLogos] = useState<Record<string, string>>({}),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [selected, setSelected] = useState<Job | null>(null);
  const hasJobsRef = useRef(jobs.length > 0);
  const openedFromCard = useRef(false);
  const sponsoredPaused = useRef(false);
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
    let active = true;
    void listEmployerProfiles()
      .then((profiles) => {
        if (active)
          setCompanyLogos(
            Object.fromEntries(
              profiles
                .filter((profile) => profile.logoUrl)
                .map((profile) => [profile.companyName.trim().toLowerCase(), profile.logoUrl]),
            ),
          );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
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
  const aiSearch = useAISearch(search.query);
  const ai = aiSearch.result;
  const normalizeSearch = (value: string) =>
    value
      .toLowerCase()
      .replace(/\bf\s*(?:&|and|\/)\s*b\b/g, "food beverage")
      .replace(/\bfood\s+(?:and\s+)?beverages?\b/g, "food beverage")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  const filtered = useMemo(() => {
    const queryText = normalizeSearch(
      ai?.is_search_intent ? ai.filters.keyword_query || "" : search.query,
    );
    const alphabetQuery = /^[\p{L}]$/u.test(queryText);
    const matches = (value: string) => {
      const text = normalizeSearch(value);
      if (!queryText) return true;
      if (alphabetQuery) return text.startsWith(queryText);
      return text.startsWith(queryText) || text.includes(` ${queryText}`);
    };
    const collectionJobs = jobs.filter((job) => matchesJobCollection(job, collection));
    const titleResults = collectionJobs.filter(
      (job) =>
        matches(job.title) ||
        ai?.expansions.some((term) =>
          [job.title, job.record?.skills, job.record?.technicalSkills]
            .join(" ")
            .toLowerCase()
            .includes(term.toLowerCase()),
        ) ||
        ai?.jobs?.some((match) => match.id === job.id),
    );
    const candidates =
      alphabetQuery || titleResults.length
        ? titleResults
        : collectionJobs.filter((job) => matches(job.company));
    const results = candidates.filter((job) => {
      const r = job.record;
      const has = (source: string | undefined, value: string) =>
        (source || "").toLowerCase().includes(value.toLowerCase());
      return (
        matchesAIJob(job, ai) &&
        has(job.city, search.city) &&
        has(job.role, applied.role) &&
        has(job.experience, applied.experience) &&
        has(job.sector, applied.sector) &&
        has(job.city, applied.city) &&
        has(job.type, applied.jobType) &&
        matchesSalary(r?.salaryRange, applied.salary)
      );
    });
    return featuredView ? shuffleListings(results, shuffleSeed) : results;
  }, [jobs, search, applied, collection, featuredView, shuffleSeed, ai]);
  useEffect(() => setVisible(24), [search, applied, collection, featuredView]);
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
    const id = params.get("job") || sharedJobId || sessionStorage.getItem("hrwala-return-job");
    const job = jobs.find((j) => j.id === id);
    if (job) {
      const index = filtered.findIndex((item) => item.id === job.id);
      if (index >= 0) setVisible((current) => Math.max(current, index + 1));
      setSelected(job);
      sessionStorage.removeItem("hrwala-return-job");
    }
  }, [jobs, filtered, sharedJobId]);
  useEffect(() => {
    if (
      openedFromCard.current ||
      !selected ||
      new URLSearchParams(window.location.search).get("job") !== selected.id
    )
      return;
    const frame = window.requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>(`[data-job-id="${CSS.escape(selected.id)}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [selected, visible]);
  function openJob(job: Job) {
    openedFromCard.current = true;
    const url = new URL(window.location.href);
    url.searchParams.set("job", job.id);
    history.pushState({}, "", `${url.pathname}${url.search}${url.hash}`);
    setSelected(job);
  }
  function closeJob() {
    setSelected(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("job");
    if (sharedJobId) url.pathname = "/jobs";
    history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    if (sharedJobId) window.dispatchEvent(new PopStateEvent("popstate"));
  }
  const filterFields: [keyof Filters, string, (j: Job) => string][] = [
    ["role", "Role", (j) => j.role],
    ["sector", "Sector", (j) => j.sector],
    ["city", "City", (j) => j.city],
    ["experience", "Experience", (j) => j.experience],
    ["salary", "Salary", (j) => j.record?.salaryRange || ""],
    ["jobType", "Job Type", (j) => j.type],
  ];
  const activeFilterCount = Object.values(filters).filter((v) => v.trim().length > 0).length;
  const renderFilterSelect = ([key, label, get]: [keyof Filters, string, (j: Job) => string]) => {
    const emptyLabel =
      (
        {
          experience: "Any experience",
          jobType: "Any job type",
        } as Partial<Record<keyof Filters, string>>
      )[key] || `Any ${label.toLowerCase()}`;
    const opts =
      key === "salary"
        ? salaryBands
        : key === "city"
          ? [
              ...(filters.city && ![...pakistanCities, "Remote"].includes(filters.city)
                ? [filters.city]
                : []),
              ...pakistanCities,
              "Remote",
            ]
          : [
              ...new Set(
                jobs.flatMap((j) => (get(j) || "").split(",").map((s) => s.trim())).filter(Boolean),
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
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearch({ query: e.target.value, city });
                }}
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
          <AtsFilters
            fields={filterFields.map(renderFilterSelect)}
            activeCount={activeFilterCount}
            onApply={() => setApplied({ ...filters })}
            onClear={() => {
              setFilters(empty);
              setApplied(empty);
              setCity("");
              setQuery("");
              setSearch({ query: "", city: "" });
            }}
          />
          <section className="all-jobs-results" aria-label="All jobs">
            {(collection || featuredView) && (
              <h2>
                {collection === "females"
                  ? "Jobs for Females"
                  : collection === "internships"
                    ? "Internship Opportunities"
                    : "Featured Jobs"}
              </h2>
            )}
            <AISearchStatus query={search.query} {...aiSearch} />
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
                <PublicJobCard
                  key={job.id}
                  job={job}
                  forceFeatured={featuredView}
                  onOpen={openJob}
                  companyLogo={companyLogos[job.company.trim().toLowerCase()]}
                />
              ))}
            </div>
            {!loading && !error && !filtered.length && (
              <p className="jobs-empty">
                {collection &&
                !search.query &&
                !search.city &&
                !Object.values(applied).some(Boolean)
                  ? collectionEmptyMessage(collection)
                  : jobs.length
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
          <aside className="all-jobs-sponsors" aria-label="Sponsored">
            <h2>Sponsored</h2>
            <video
              className="sponsored-video"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label="Hoverizon sponsored video"
              tabIndex={0}
              onCanPlay={(event) => {
                if (!sponsoredPaused.current) void event.currentTarget.play().catch(() => {});
              }}
              onEnded={(event) => {
                if (!sponsoredPaused.current) {
                  event.currentTarget.currentTime = 0;
                  void event.currentTarget.play().catch(() => {});
                }
              }}
              onClick={(event) => {
                const video = event.currentTarget;
                sponsoredPaused.current = !video.paused;
                if (sponsoredPaused.current) video.pause();
                else void video.play().catch(() => {});
              }}
              onKeyDown={(event) => {
                if (event.key === " " || event.key === "Enter") {
                  event.preventDefault();
                  event.currentTarget.click();
                }
              }}
            >
              <source src="/assets/job-listings/hovi-sponsored.mp4" type="video/mp4" />
            </video>
          </aside>
        </div>
      </main>
      {selected && <JobPreviewSheet job={selected} onClose={closeJob} />}
    </div>
  );
}
