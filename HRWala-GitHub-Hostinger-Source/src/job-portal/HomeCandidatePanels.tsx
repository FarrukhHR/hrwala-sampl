import { useEffect, useMemo, useState } from "react";
import PublicJobCard from "./PublicJobCard";
import FlipPanel from "./FlipPanel";
import type { CardSequence } from "./useCardSequence";
import type { Job } from "./jobs";
import {
  collectionEmptyMessage,
  matchesJobCollection,
  type JobCollection,
} from "./listing-collections";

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
    onRotationPause(collectionPaused);
  }, [collectionPaused, onRotationPause]);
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
    <section className="jp-home-candidate-panels" aria-label="Explore opportunities">
      {jobPanel("Women", "Empowerment", "females", femaleJobs)}
      {jobPanel("Internship", "Opportunities", "internships", internshipJobs)}
    </section>
  );
}
