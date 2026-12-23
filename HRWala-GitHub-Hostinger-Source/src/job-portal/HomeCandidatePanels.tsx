import { useEffect, useMemo, useState } from "react";
import PublicJobCard from "./PublicJobCard";
import FlipPanel from "./FlipPanel";
import type { CardSequence } from "./useCardSequence";
import type { Job } from "./jobs";
import {
  collectionEmptyMessage,
  matchesJobCollection,
  shuffleListings,
  type JobCollection,
} from "./listing-collections";
import CandidateDirectoryCard from "./CandidateDirectoryCard";
import CandidatePreviewSheet from "./CandidatePreviewSheet";
import { supabase } from "../supabase";
import { CANDIDATES_EVENT, type CandidateDirectoryRecord } from "./live-candidates";
import {
  listPublicCandidateCards,
  readCachedPublicCandidateCards,
  cachePublicCandidateCards,
} from "./public-candidates";

export default function HomeCandidatePanels({
  jobs,
  jobsLoading = false,
  jobsError = "",
  onOpenJob,
  rotation,
  onRotationPause,
}: {
  jobs: Job[];
  jobsLoading?: boolean;
  jobsError?: string;
  onOpenJob: (job: Job) => void;
  rotation: CardSequence;
  onRotationPause: (paused: boolean) => void;
}) {
  const [records, setRecords] = useState<CandidateDirectoryRecord[]>(
    readCachedPublicCandidateCards,
  );
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [selected, setSelected] = useState<CandidateDirectoryRecord | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [shuffleSeed] = useState(() => Math.random().toString(36));

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      setStatus("loading");
      try {
        const cached = readCachedPublicCandidateCards();
        if (cached.length) setRecords(cached);
        if (cached.length) setStatus("ready");
        const rows = await listPublicCandidateCards(
          signal,
          (page) => {
            if (!signal.aborted) {
              setRecords((current) => (current.length > page.length ? current : page));
              setStatus("ready");
            }
          },
          { initialPageSize: 3 },
        );
        if (!signal.aborted) {
          setRecords(rows);
          cachePublicCandidateCards(rows);
          setStatus("ready");
        }
      } catch {
        if (!signal.aborted) setStatus("error");
      }
    }
    void load();
    const refresh = () => setAttempt((value) => value + 1);
    const refreshVisible = () => {
      if (!document.hidden && navigator.onLine !== false) refresh();
    };
    const refreshTimer = window.setInterval(refreshVisible, 60000);
    window.addEventListener("focus", refreshVisible);
    window.addEventListener(CANDIDATES_EVENT, refresh);
    window.addEventListener("hrwala-auth-changed", refresh);
    window.addEventListener("online", refresh);
    const { data: auth } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setSelected(null);
      refresh();
    });
    return () => {
      controller.abort();
      window.clearInterval(refreshTimer);
      window.removeEventListener("focus", refreshVisible);
      auth.subscription.unsubscribe();
      window.removeEventListener(CANDIDATES_EVENT, refresh);
      window.removeEventListener("hrwala-auth-changed", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [attempt]);

  const complete = useMemo(
    () =>
      shuffleListings(
        records.filter((candidate) => candidate.profileComplete === true),
        shuffleSeed,
      ),
    [records, shuffleSeed],
  );
  const [collectionPaused, setCollectionPaused] = useState(false);

  const femaleJobs = useMemo(
    () => jobs.filter((job) => matchesJobCollection(job, "females")),
    [jobs],
  );
  const internshipJobs = useMemo(
    () => jobs.filter((job) => matchesJobCollection(job, "internships")),
    [jobs],
  );
  useEffect(() => {
    onRotationPause(collectionPaused || selected !== null);
  }, [collectionPaused, selected, onRotationPause]);
  useEffect(() => () => onRotationPause(false), [onRotationPause]);

  function sliceCollectionBatch<T>(pool: T[], perPage: number, tick: number): T[] {
    if (pool.length <= perPage) return pool;
    const totalPages = Math.ceil(pool.length / perPage);
    const start = (tick % totalPages) * perPage;
    const slice = pool.slice(start, start + perPage);
    if (slice.length < perPage) {
      return [...slice, ...pool.slice(0, perPage - slice.length)];
    }
    return slice;
  }

  function jobPanel(accent: string, suffix: string, category: JobCollection, rows: Job[]) {
    const title = `${accent} ${suffix}`;
    const visibleRows = sliceCollectionBatch(
      rows,
      3,
      category === "females" ? rotation.top : rotation.featured,
    );
    return (
      <section
        className="jp-home-candidate-panel jp-home-job-collection-panel"
        aria-label={title}
        key={category}
        onMouseEnter={() => setCollectionPaused(true)}
        onMouseLeave={() => setCollectionPaused(false)}
        onFocusCapture={() => setCollectionPaused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setCollectionPaused(false);
          }
        }}
      >
        <h2>
          <span>{accent}</span> {suffix}
        </h2>
        <div className="jp-home-candidate-list jp-home-job-collection-grid">
          {visibleRows.map((job, index) => (
            <FlipPanel
              key={index}
              contentKey={`${category === "females" ? rotation.top : rotation.featured}:${job.id}`}
            >
              <PublicJobCard job={job} onOpen={onOpenJob} />
            </FlipPanel>
          ))}
          {!rows.length && (
            <div className="jp-home-candidate-empty" role="status">
              {jobsLoading
                ? "Loading opportunities..."
                : jobsError
                  ? "Opportunities could not be loaded. Please try again shortly."
                  : collectionEmptyMessage(category)}
            </div>
          )}
        </div>
        <a className="jp-view-all" href={`/jobs?category=${category}`}>
          View all &#8594;
        </a>
      </section>
    );
  }

  return (
    <>
      <section
        className="jp-home-candidate-panels"
        aria-label="Explore opportunities and candidates"
      >
        {jobPanel("Women", "Empowerment", "females", femaleJobs)}
        {jobPanel("Internship", "Opportunities", "internships", internshipJobs)}
        <section
          className="jp-home-candidate-panel"
          aria-label="Featured Candidates"
          onMouseEnter={() => setCollectionPaused(true)}
          onMouseLeave={() => setCollectionPaused(false)}
          onFocusCapture={() => setCollectionPaused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null))
              setCollectionPaused(false);
          }}
        >
          <h2>
            <span>Featured</span> Candidates
          </h2>
          <div className="jp-home-candidate-list">
            {sliceCollectionBatch(complete, 3, rotation.candidates).map((candidate, index) => (
              <FlipPanel key={index} contentKey={`${rotation.candidates}:${candidate.id}`}>
                <CandidateDirectoryCard candidate={candidate} featured onOpen={setSelected} />
              </FlipPanel>
            ))}
            {!complete.length && (
              <div className="jp-home-candidate-empty" role="status">
                {status === "loading"
                  ? "Loading candidates..."
                  : status === "error"
                    ? "Candidates could not be loaded."
                    : "No candidate profiles are available at the moment. Please check back soon."}
                {status === "error" && (
                  <button type="button" onClick={() => setAttempt((value) => value + 1)}>
                    Try again
                  </button>
                )}
              </div>
            )}
          </div>
          <a className="jp-view-all" href="/candidates?featured=1">
            View all &#8594;
          </a>
        </section>
      </section>
      {selected && (
        <CandidatePreviewSheet
          obscureDetails={true}
          candidate={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
