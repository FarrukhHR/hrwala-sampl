import AtsFilters from "./AtsFilters";
import { useEffect, useMemo, useState } from "react";
import PublicPageHeader from "./PublicPageHeader";
import CandidateDirectoryCard from "./CandidateDirectoryCard";
import CandidatePreviewSheet from "./CandidatePreviewSheet";
import CitySelect from "./CitySelect";
import {
  CANDIDATES_EVENT,
  listCandidateDirectory,
  type CandidateDirectoryRecord,
} from "./live-candidates";
import "./job-portal.css";
import "./public-jobs.css";

import { emptyEmployeeFilters as empty, readEmployeeFilters, matchesEmployee, type EmployeeFilters as CandidateFilters } from "./employee-search";

export default function AllCandidatesPage() {
  const params = new URLSearchParams(window.location.search);
  const [candidates, setCandidates] = useState<CandidateDirectoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<CandidateDirectoryRecord | null>(null);
  const [query, setQuery] = useState(params.get("q") || "");
  const [city, setCity] = useState(params.get("city") || "");
  const [search, setSearch] = useState({ query, city });
  const [filters, setFilters] = useState<CandidateFilters>(() => readEmployeeFilters(params));
  const [applied, setApplied] = useState<CandidateFilters>(() => readEmployeeFilters(params));
  const [visible, setVisible] = useState(24);

  async function refresh(signal?: AbortSignal) {
    setError("");
    try {
      setCandidates(await listCandidateDirectory(signal));
    } catch (e) {
      if (!signal?.aborted) {
        setError(e instanceof Error ? e.message : "Unable to load candidates.");
      }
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
    window.addEventListener(CANDIDATES_EVENT, update);
    window.addEventListener("hrwala-profile-updated", update);
    window.addEventListener("focus", update);
    const interval = setInterval(() => {
      if (!document.hidden) update();
    }, 15000);
    return () => {
      controller.abort();
      clearInterval(interval);
      window.removeEventListener(CANDIDATES_EVENT, update);
      window.removeEventListener("hrwala-profile-updated", update);
      window.removeEventListener("focus", update);
    };
  }, []);

  const filtered = useMemo(() => candidates.filter(candidate => matchesEmployee(candidate, applied, search.query, search.city)), [candidates, search, applied]);

  useEffect(() => setVisible(24), [search, applied]);

  const coreFields: [keyof CandidateFilters, string, (c: CandidateDirectoryRecord) => string[]][] = [
    ["role", "Role", (c) => [c.headline, ...c.professions.map((r) => r[0] || "")]],
    ["city", "City", (c) => [c.city]],
    ["sector", "Sector", (c) => [c.sector]],
    ["experience", "Experience Range", (c) => [c.experienceYears]],
  ];

  const qualificationFields: [
    keyof CandidateFilters,
    string,
    (c: CandidateDirectoryRecord) => string[],
  ][] = [
    ["technical", "Technical Skills", (c) => c.skills.flatMap((r) => [r[0] || "", r[1] || ""])],
    ["skills", "General Skills", (c) => c.skills.map((r) => r[0] || "")],
    ["education", "Minimum Education", (c) => c.academics.map((r) => r[0] || "")],
    ["certification", "Certification", (c) => c.certifications.map((r) => r[0] || "")],
    ["license", "License & Registration", (c) => [c.license || ""]],
    ["age", "Age Range", (c) => [c.age ? `${c.age} years` : ""]],
  ];

  const activeFilterCount = Object.values(filters).filter((v) => v.trim().length > 0).length;

  const renderFilterSelect = ([key, label, get]: [
    keyof CandidateFilters,
    string,
    (c: CandidateDirectoryRecord) => string[],
  ]) => (
    <label key={key}>
      {label}
      <select
        className={filters[key] ? "is-active" : undefined}
        value={filters[key]}
        onChange={(e) => setFilters((f) => ({ ...f, [key]: e.target.value }))}
      >
        <option value="">Any {label.toLowerCase()}</option>
        {[
          ...new Set([filters[key], ...candidates
              .flatMap((c) => get(c).flatMap((v) => v.split(",").map((s) => s.trim())))
              .filter(Boolean)].filter(Boolean)),
        ]
          .sort()
          .map((value) => (
            <option key={value}>{value}</option>
          ))}
      </select>
    </label>
  );

  return (
    <div className="all-jobs-page employee-directory">
      <PublicPageHeader />
      <main className="all-jobs-main">
        <section className="all-jobs-search">
          <div>
            <h1>
              Find Your <span>Next Hire</span>
            </h1>
            <form
              className="jp-search"
              onSubmit={(e) => {
                e.preventDefault();
                setSearch({ query, city });
              }}
            >
              <input
                aria-label="Role, skill or sector"
                placeholder="Role, skill or sector"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <CitySelect
                value={city}
                onChange={setCity}
                allowRemote={false}
                placeholder="City"
              />
              <button type="submit" className="jobs-primary">
                Search Employees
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

          <section className="all-jobs-results" aria-label="All candidates">
            <h2>
              All <span>Employees</span>
            </h2>
            <p className="employee-results-count" role="status">{filtered.length} matching {filtered.length === 1 ? "employee" : "employees"}</p>
            {params.get("related") && Object.values(applied).some(Boolean) && <p className="employee-search-context">Showing employees matching the selected job and applicant specifications. Use ATS Filters to refine your search.</p>}
            {loading && <p role="status">Loading employees...</p>}
            {error && (
              <div role="alert">
                <p>{error}</p>
                <button type="button" onClick={() => void refresh()}>
                  Try again
                </button>
              </div>
            )}
            <div className="all-jobs-grid">
              {filtered.slice(0, visible).map((candidate) => (
                <CandidateDirectoryCard
                  key={candidate.id}
                  candidate={candidate}
                  onOpen={setSelected}
                />
              ))}
            </div>
            {!loading && !error && !filtered.length && (
              <p className="jobs-empty">
                {candidates.length
                  ? "No candidates match your search. Try clearing the filters."
                  : "No employee profiles available yet. Verified employee accounts appear here automatically."}
              </p>
            )}
            {visible < filtered.length && (
              <button
                type="button"
                className="jobs-load-more"
                onClick={() => setVisible((n) => n + 24)}
              >
                Load more candidates
              </button>
            )}
          </section>
        </div>
      </main>
      {selected && (
        <CandidatePreviewSheet candidate={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
