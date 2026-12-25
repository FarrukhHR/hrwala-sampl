import AISearchStatus from "./AISearchStatus";
import { useAISearch } from "./useEnhancedSearch";
import AtsFilters from "./AtsFilters";
import { useEffect, useMemo, useRef, useState } from "react";
import PublicPageHeader from "./PublicPageHeader";
import CandidateDirectoryCard from "./CandidateDirectoryCard";
import { shuffleListings } from "./listing-collections";
import CandidatePreviewSheet from "./CandidatePreviewSheet";
import CitySelect from "./CitySelect";
import SearchableSelect from "./SearchableSelect";
import { pakistanCities } from "./pakistan-cities";
import { CANDIDATES_EVENT, type CandidateDirectoryRecord } from "./live-candidates";
import {
  listPublicCandidateCards as listCandidateDirectory,
  readCachedPublicCandidateCards as readCachedEmployeeDirectory,
  cachePublicCandidateCards as cacheEmployeeDirectory,
} from "./public-candidates";
import "./job-portal.css";
import "./public-jobs.css";
import { supabase } from "../supabase";

import {
  emptyEmployeeFilters as empty,
  matchesEmployee,
  rankEmployeesForJobSpec,
  readEmployeeFilters,
  readJobMatchSpec,
  type EmployeeFilters as CandidateFilters,
  type JobMatchResult,
  type JobMatchSpec,
} from "./employee-search";

export default function AllCandidatesPage() {
  const params = new URLSearchParams(window.location.search);
  const featuredView = params.get("featured") === "1";
  const [shuffleSeed] = useState(() => Math.random().toString(36));
  const initialRelated = readJobMatchSpec(params);
  const [candidates, setCandidates] = useState<CandidateDirectoryRecord[]>(
    readCachedEmployeeDirectory,
  );
  const hasCandidatesRef = useRef(candidates.length > 0);
  hasCandidatesRef.current = candidates.length > 0;
  const request = useRef<AbortController | null>(null);
  const [loading, setLoading] = useState(() => candidates.length === 0);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<CandidateDirectoryRecord | null>(null);
  const [jobMatch, setJobMatch] = useState<JobMatchSpec | null>(() => initialRelated);
  const [query, setQuery] = useState(() => (initialRelated ? "" : params.get("q") || ""));
  const [city, setCity] = useState(() => (initialRelated ? "" : params.get("city") || ""));
  const [search, setSearch] = useState({ query, city });
  const [filters, setFilters] = useState<CandidateFilters>(() =>
    initialRelated ? empty : readEmployeeFilters(params),
  );
  const [applied, setApplied] = useState<CandidateFilters>(() =>
    initialRelated ? empty : readEmployeeFilters(params),
  );
  const [visible, setVisible] = useState(24);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" || event === "SIGNED_IN") setSelected(null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function refresh() {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setLoading(false);
      return;
    }
    if (request.current && !request.current.signal.aborted) return;
    const controller = new AbortController();
    request.current = controller;
    const signal = controller.signal;
    if (!hasCandidatesRef.current) setError("");
    if (!hasCandidatesRef.current) setLoading(true);
    try {
      const records = await listCandidateDirectory(signal, (rows) => {
        if (!signal.aborted) setCandidates(rows);
      });
      if (!signal.aborted) {
        setCandidates(records);
        setSelected((current) =>
          current ? records.find((record) => record.id === current.id) || current : null,
        );
        setError("");
        cacheEmployeeDirectory(records);
      }
    } catch (e) {
      if (!signal?.aborted && !hasCandidatesRef.current) {
        setError(e instanceof Error ? e.message : "Unable to load candidates.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
      if (request.current === controller) request.current = null;
    }
  }

  useEffect(() => {
    void refresh();
    const update = () => {
      if (navigator.onLine !== false) void refresh();
    };
    window.addEventListener("online", update);
    window.addEventListener(CANDIDATES_EVENT, update);
    window.addEventListener("hrwala-profile-updated", update);
    window.addEventListener("focus", update);
    const interval = setInterval(() => {
      if (!document.hidden && navigator.onLine !== false) update();
    }, 60000);
    return () => {
      request.current?.abort();
      clearInterval(interval);
      window.removeEventListener("online", update);
      window.removeEventListener(CANDIDATES_EVENT, update);
      window.removeEventListener("hrwala-profile-updated", update);
      window.removeEventListener("focus", update);
    };
  }, []);

  const aiSearch = useAISearch(search.query, "candidates");
  const ai = aiSearch.result;
  const searchText = ai?.is_search_intent ? ai.filters.keyword_query || "" : search.query;
  const ranked = useMemo<
    Array<{ candidate: CandidateDirectoryRecord; match: JobMatchResult | null }>
  >(() => {
    const aiFilters = {
      ...applied,
      experience:
        applied.experience ||
        (ai?.filters.min_experience_years != null ? String(ai.filters.min_experience_years) : ""),
    };
    const base = candidates.filter(
      (candidate) =>
        candidate.profileComplete === true &&
        (!ai || ai.is_search_intent) &&
        (!ai?.filters.city ||
          candidate.city.toLowerCase().includes(ai.filters.city.toLowerCase())) &&
        (matchesEmployee(candidate, aiFilters, searchText, search.city) ||
          ai?.expansions.some((term) =>
            matchesEmployee(candidate, aiFilters, term, search.city),
          )) &&
        (ai?.filters.max_experience_years == null ||
          (candidate.experienceYears.match(/\d+/)?.[0] != null &&
            Number(candidate.experienceYears.match(/\d+/)?.[0]) <=
              ai.filters.max_experience_years)),
    );
    if (!jobMatch) {
      return (featuredView ? shuffleListings(base, shuffleSeed) : base).map((candidate) => ({
        candidate,
        match: null,
      }));
    }
    return rankEmployeesForJobSpec(base, jobMatch);
  }, [candidates, search, applied, jobMatch, ai, searchText, featuredView, shuffleSeed]);

  const relatedCount = useMemo(
    () => ranked.filter((item) => item.match && item.match.score > 0).length,
    [ranked],
  );

  const jobMatchSpecs = useMemo(
    () =>
      jobMatch
        ? [
            jobMatch.sector,
            jobMatch.city,
            jobMatch.experience,
            jobMatch.education,
            jobMatch.skills,
            jobMatch.technical,
          ]
            .map((v) => v.trim())
            .filter(Boolean)
            .slice(0, 5)
        : [],
    [jobMatch],
  );

  function clearJobMatch() {
    setJobMatch(null);
    const url = new URL(window.location.href);
    if (url.search) {
      history.replaceState({}, "", `${url.pathname}${featuredView ? "?featured=1" : ""}`);
    }
  }

  useEffect(() => setVisible(24), [search, applied, jobMatch]);

  const directoryFields: [
    keyof CandidateFilters,
    string,
    (c: CandidateDirectoryRecord) => string[],
  ][] = [
    ["role", "Role", (c) => [c.headline, ...c.professions.map((r) => r[0] || "")]],
    ["skills", "Skills", (c) => c.skills.map((r) => r[0] || "")],
    ["experience", "Experience", (c) => [c.experienceYears]],
    ["sector", "Sector", (c) => [c.sector]],
    ["city", "City", (c) => [c.city]],
    ["education", "Education", (c) => c.academics.map((r) => r[0] || "")],
    ["certification", "Certification", (c) => c.certifications.map((r) => r[0] || "")],
    ["availability", "Availability", (c) => [c.availability || "Not specified"]],
  ];

  const activeFilterCount = Object.values(filters).filter((v) => v.trim().length > 0).length;

  const renderFilterSelect = ([key, label, get]: [
    keyof CandidateFilters,
    string,
    (c: CandidateDirectoryRecord) => string[],
  ]) => {
    const emptyLabel = `Any ${label.toLowerCase()}`;
    const opts =
      key === "city"
        ? [
            ...(filters.city && !pakistanCities.includes(filters.city) ? [filters.city] : []),
            ...pakistanCities,
          ]
        : [
            ...new Set(
              [
                filters[key],
                ...candidates
                  .flatMap((c) => get(c).flatMap((v) => v.split(",").map((s) => s.trim())))
                  .filter(Boolean),
              ].filter(Boolean),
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
    <div className="all-jobs-page jobs-scroll-layout employee-directory">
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
                placeholder="AI-ready search: role, skill or sector"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <CitySelect value={city} onChange={setCity} allowRemote={false} placeholder="City" />
              <button type="submit" className="jobs-primary">
                Search Candidates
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
            fields={
              <>
                {directoryFields.slice(0, 7).map(renderFilterSelect)}
                <label className="jobs-keywords">
                  Expertise (Key words)
                  <input
                    value={filters.keywords}
                    placeholder="Search expertise..."
                    onChange={(event) =>
                      setFilters((f) => ({ ...f, keywords: event.target.value }))
                    }
                  />
                </label>
                {directoryFields.slice(7).map(renderFilterSelect)}
              </>
            }
            activeCount={activeFilterCount}
            onKeywordsChange={(value) => setFilters((current) => ({ ...current, keywords: value }))}
            onApply={() => setApplied({ ...filters })}
            onClear={() => {
              setFilters(empty);
              setApplied(empty);
              setCity("");
              setQuery("");
              setSearch({ query: "", city: "" });
              clearJobMatch();
            }}
          />

          <section
            className="all-jobs-results"
            aria-label="All candidates"
            aria-busy={loading && !candidates.length}
          >
            <h2>
              {featuredView ? "Featured" : "All"} <span>Candidates</span>
            </h2>
            {jobMatch && (
              <div className="emp-job-match-banner" role="status">
                <div className="emp-job-match-info">
                  <strong>
                    Showing top matches for: <span>{jobMatch.jobTitle}</span>
                  </strong>
                  <p>
                    {relatedCount > 0
                      ? `${relatedCount} related ${relatedCount === 1 ? "profile" : "profiles"} prioritized at the top based on job specifications.`
                      : "Showing all available candidates. Profiles matching your job specs automatically rank at the top."}
                  </p>
                  {jobMatchSpecs.length > 0 && (
                    <div className="emp-job-match-pills">
                      {jobMatchSpecs.map((chip) => (
                        <span key={chip} className="emp-job-match-pill">
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <button type="button" className="emp-job-match-clear" onClick={clearJobMatch}>
                  Clear Job Match
                </button>
              </div>
            )}
            {error && (
              <div role="alert">
                <p>{error}</p>
                <button type="button" onClick={() => void refresh()}>
                  Try again
                </button>
              </div>
            )}
            <AISearchStatus query={search.query} {...aiSearch} />
            <div className="all-jobs-grid">
              {loading &&
                !candidates.length &&
                !error &&
                Array.from({ length: 6 }, (_, index) => (
                  <div
                    className="employee-card-placeholder"
                    key={`placeholder-${index}`}
                    aria-hidden="true"
                  >
                    <span />
                    <div />
                    <div />
                  </div>
                ))}
              {ranked.slice(0, visible).map(({ candidate, match }) => (
                <CandidateDirectoryCard
                  key={candidate.id}
                  candidate={candidate}
                  featured={featuredView}
                  matchBadge={
                    match && match.score > 0
                      ? {
                          label: match.tier === "top" ? "Top Match" : "Related Profile",
                          reasons: match.reasons.slice(0, match.tier === "top" ? 3 : 2),
                          strong: match.tier === "top",
                        }
                      : undefined
                  }
                  onOpen={setSelected}
                />
              ))}
            </div>
            {!loading && !error && !ranked.length && (
              <p className="jobs-empty">
                {candidates.length
                  ? "No candidates match your search. Try clearing the filters."
                  : "No public candidate profiles available yet. Candidate accounts appear here automatically."}
              </p>
            )}
            {visible < ranked.length && (
              <button
                type="button"
                className="jobs-load-more"
                onClick={() => setVisible((n) => n + 24)}
              >
                Load more candidates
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
              preload="metadata"
              aria-label="Hoverizon sponsored video"
              tabIndex={0}
              onClick={(event) => {
                const video = event.currentTarget;
                if (video.paused) void video.play().catch(() => {});
                else video.pause();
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
      {selected && (
        <CandidatePreviewSheet
          obscureDetails={featuredView}
          candidate={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
