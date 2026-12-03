import { useEffect, useMemo, useState } from "react";
import PublicPageHeader from "./PublicPageHeader";
import CandidateDirectoryCard from "./CandidateDirectoryCard";
import CandidatePreviewSheet from "./CandidatePreviewSheet";
import {
  CANDIDATES_EVENT,
  listCandidateDirectory,
  type CandidateDirectoryRecord,
} from "./live-candidates";
import "./job-portal.css";
import "./public-jobs.css";

type CandidateFilters = {
  profession: string;
  city: string;
  sector: string;
  experience: string;
  skill: string;
  tools: string;
  education: string;
  certification: string;
  level: string;
  gender: string;
  keywords: string;
};

const empty: CandidateFilters = {
  profession: "",
  city: "",
  sector: "",
  experience: "",
  skill: "",
  tools: "",
  education: "",
  certification: "",
  level: "",
  gender: "",
  keywords: "",
};

export default function AllCandidatesPage() {
  const [candidates, setCandidates] = useState<CandidateDirectoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<CandidateDirectoryRecord | null>(null);
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [search, setSearch] = useState({ query: "", city: "" });
  const [filters, setFilters] = useState<CandidateFilters>(empty);
  const [applied, setApplied] = useState<CandidateFilters>(empty);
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
    }, 30000);
    return () => {
      controller.abort();
      clearInterval(interval);
      window.removeEventListener(CANDIDATES_EVENT, update);
      window.removeEventListener("hrwala-profile-updated", update);
      window.removeEventListener("focus", update);
    };
  }, []);

  const filtered = useMemo(
    () =>
      candidates.filter((c) => {
        const text = [
          c.fullName,
          c.headline,
          c.city,
          c.sector,
          c.professions.flat().join(" "),
          c.experiences.flat().join(" "),
          c.expertise.flat().join(" "),
          c.skills.flat().join(" "),
          c.academics.flat().join(" "),
          c.certifications.flat().join(" "),
        ]
          .join(" ")
          .toLowerCase();

        const has = (source: string | undefined, value: string) =>
          !value || (source || "").toLowerCase().includes(value.toLowerCase());

        return (
          search.query
            .toLowerCase()
            .split(/\s+/)
            .filter(Boolean)
            .every((t) => text.includes(t)) &&
          has(c.city, search.city) &&
          has(c.professions.map((r) => r[0]).join(" ") + " " + c.headline, applied.profession) &&
          has(c.city, applied.city) &&
          has(c.sector, applied.sector) &&
          has(c.experienceYears, applied.experience) &&
          has(c.skills.map((r) => r[0]).join(" "), applied.skill) &&
          has(c.skills.map((r) => r[1]).join(" "), applied.tools) &&
          has(c.academics.map((r) => r[0]).join(" "), applied.education) &&
          has(c.certifications.map((r) => r[0]).join(" "), applied.certification) &&
          has(c.skills.map((r) => r[2]).join(" "), applied.level) &&
          has(c.gender, applied.gender) &&
          applied.keywords
            .toLowerCase()
            .split(/\s+/)
            .filter(Boolean)
            .every((t) => text.includes(t))
        );
      }),
    [candidates, search, applied],
  );

  useEffect(() => setVisible(24), [search, applied]);

  const coreFields: [keyof CandidateFilters, string, (c: CandidateDirectoryRecord) => string[]][] = [
    ["profession", "Profession", (c) => [c.headline, ...c.professions.map((r) => r[0] || "")]],
    ["city", "City", (c) => [c.city]],
    ["sector", "Sector", (c) => [c.sector]],
    ["experience", "Experience", (c) => [c.experienceYears]],
  ];

  const qualificationFields: [
    keyof CandidateFilters,
    string,
    (c: CandidateDirectoryRecord) => string[],
  ][] = [
    ["skill", "General Skills", (c) => c.skills.map((r) => r[0] || "")],
    ["tools", "Tools & Tech", (c) => c.skills.map((r) => r[1] || "")],
    ["education", "Education", (c) => c.academics.map((r) => r[0] || "")],
    ["certification", "Certification", (c) => c.certifications.map((r) => r[0] || "")],
    ["level", "Skill Level", (c) => c.skills.map((r) => r[2] || "")],
    ["gender", "Gender", (c) => [c.gender]],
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
          ...new Set(
            candidates
              .flatMap((c) => get(c).flatMap((v) => v.split(",").map((s) => s.trim())))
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
              Find Your <span>Next Hire</span>
            </h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearch({ query, city });
              }}
            >
              <input
                aria-label="Candidate name, role or skill"
                placeholder="Candidate name, role, skill or sector"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <label>
                <img src="/assets/job-listings/location.svg" alt="" />
                <input
                  aria-label="City"
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </label>
              <button type="submit" className="jobs-primary">
                Search candidates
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
                  <div className="jobs-filter-fields">{coreFields.map(renderFilterSelect)}</div>
                </div>
                <div className="jobs-filter-group">
                  <p className="jobs-filter-group-title">Skills &amp; Qualifications</p>
                  <div className="jobs-filter-fields">
                    {qualificationFields.map(renderFilterSelect)}
                  </div>
                </div>
                <div className="jobs-filter-group">
                  <label className="jobs-keywords">
                    Profile Keywords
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

          <section className="all-jobs-results" aria-label="All candidates">
            <h2>
              All <span>Candidates</span>
            </h2>
            {loading && <p role="status">Loading candidates...</p>}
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
                  : "No candidate profiles available yet. Completed employee profiles will appear here automatically."}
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
