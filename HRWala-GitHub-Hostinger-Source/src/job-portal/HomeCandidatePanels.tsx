import { useEffect, useMemo, useState } from "react";
import PublicJobCard from "./PublicJobCard";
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
import { hasStoredAuthSession } from "./auth-session";
import { loadEmployerJobs } from "./live-jobs";
import {
  CANDIDATES_EVENT,
  listCandidateDirectory,
  readCachedEmployeeDirectory,
  type CandidateDirectoryRecord,
} from "./live-candidates";

export default function HomeCandidatePanels({
  jobs,
  jobsLoading = false,
  jobsError = "",
  onOpenJob,
}: {
  jobs: Job[];
  jobsLoading?: boolean;
  jobsError?: string;
  onOpenJob: (job: Job) => void;
}) {
  const [records, setRecords] = useState<CandidateDirectoryRecord[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "restricted" | "error">("loading");
  const [selected, setSelected] = useState<CandidateDirectoryRecord | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [shuffleSeed] = useState(() => Math.random().toString(36));

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      setStatus("loading");
      try {
        const [
          {
            data: { session },
          },
          employerJobs,
        ] = await Promise.all([supabase.auth.getSession(), loadEmployerJobs()]);
        if (signal.aborted) return;
        // Match Search Candidates access rather than exposing its cached profiles publicly.
        if (!session?.user && !hasStoredAuthSession()) {
          setRecords([]);
          setStatus("restricted");
          return;
        }
        if (!employerJobs.length) {
          setRecords([]);
          setStatus("restricted");
          return;
        }
        const cached = readCachedEmployeeDirectory();
        setRecords(cached.slice(0, 3));
        if (cached.length) setStatus("ready");
        const rows = await listCandidateDirectory(
          signal,
          (page) => {
            if (!signal.aborted) {
              setRecords(page);
              setStatus("ready");
            }
          },
          { limit: 3 },
        );
        if (!signal.aborted) {
          setRecords(rows);
          // A three-card preview must not replace the full Search Candidates cache.
          setStatus("ready");
        }
      } catch {
        if (!signal.aborted) setStatus("error");
      }
    }
    void load();
    const refresh = () => setAttempt((value) => value + 1);
    window.addEventListener(CANDIDATES_EVENT, refresh);
    window.addEventListener("hrwala-auth-changed", refresh);
    window.addEventListener("online", refresh);
    const { data: auth } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setRecords([]);
      setSelected(null);
      refresh();
    });
    return () => {
      controller.abort();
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
  function jobPanel(accent: string, suffix: string, category: JobCollection) {
    const title = `${accent} ${suffix}`;
    const rows = jobs.filter((job) => matchesJobCollection(job, category));
    return (
      <section className="jp-home-candidate-panel" aria-label={title} key={category}>
        <h2>
          <span>{accent}</span> {suffix}
        </h2>
        <div className="jp-home-candidate-list">
          {rows.slice(0, 3).map((job) => (
            <PublicJobCard key={job.id} job={job} onOpen={onOpenJob} />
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
        {jobPanel("Jobs for", "Females", "females")}
        {jobPanel("Internship", "Opportunities", "internships")}
        <section className="jp-home-candidate-panel" aria-label="Featured Candidates">
          <h2>
            <span>Featured</span> Candidates
          </h2>
          <div className="jp-home-candidate-list">
            {complete.slice(0, 3).map((candidate) => (
              <CandidateDirectoryCard
                key={candidate.id}
                candidate={candidate}
                featured
                onOpen={setSelected}
              />
            ))}
            {!complete.length && (
              <div className="jp-home-candidate-empty" role="status">
                {status === "loading"
                  ? "Loading candidates..."
                  : status === "restricted"
                    ? "Sign in with an employer account with a posted job to explore candidates."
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
      {selected && <CandidatePreviewSheet candidate={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
