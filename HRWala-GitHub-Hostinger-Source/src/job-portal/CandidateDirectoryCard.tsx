import type { CandidateDirectoryRecord } from "./live-candidates";
import "./public-jobs.css";

function collectCardTags(candidate: CandidateDirectoryRecord): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  const pushTag = (raw?: string) => {
    const clean = raw?.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    tags.push(clean);
  };

  for (const row of candidate.skills) {
    pushTag(row[0]);
    if (row[1]) {
      for (const tool of row[1].split(",")) {
        pushTag(tool);
      }
    }
  }
  for (const row of candidate.certifications) {
    pushTag(row[0]);
  }

  const headlineKey = candidate.headline.trim().toLowerCase();
  const deduped =
    tags.length > 1
      ? tags.filter((tag) => tag.toLowerCase() !== headlineKey)
      : tags;

  return deduped;
}

export default function CandidateDirectoryCard({
  candidate,
  onOpen,
}: {
  candidate: CandidateDirectoryRecord;
  onOpen: (candidate: CandidateDirectoryRecord) => void;
}) {
  const initials =
    candidate.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "HR";

  const latestOrg = candidate.experiences[0]?.[1]?.trim() || "";
  const qualification =
    [candidate.academics[0]?.[0]?.trim(), candidate.academics[0]?.[1]?.trim()]
      .filter(Boolean)
      .join(" · ") ||
    candidate.educationLevel ||
    "Not specified";
  const demographics = [
    candidate.gender?.trim(),
    candidate.age?.trim() ? `${candidate.age.trim()} yrs` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const subLine = demographics || candidate.academics[0]?.[2]?.trim() || "";

  const facts: Array<{ label: string; value: string }> = [
    { label: "Experience", value: candidate.experienceYears || "Not specified" },
    { label: "Education", value: qualification },
    { label: "Sector", value: candidate.sector || candidate.professions[0]?.[0] || "Not specified" },
    { label: "City", value: candidate.city || "Pakistan" },
  ];

  const allTags = collectCardTags(candidate);
  const visibleTags = allTags.slice(0, 3);
  const extraTagCount = Math.max(0, allTags.length - 3);

  return (
    <article className="public-job-card candidate-dir-card">
      <button
        type="button"
        className="public-job-main candidate-dir-main"
        onClick={() => onOpen(candidate)}
        aria-label={`View ${candidate.fullName} profile`}
      >
        <div className="candidate-dir-top">
          {candidate.photoUrl ? (
            <img
              className="candidate-dir-avatar"
              src={candidate.photoUrl}
              alt={`${candidate.fullName} profile`}
            />
          ) : (
            <div className="candidate-dir-initials" aria-hidden="true">
              {initials}
            </div>
          )}

          <div className="candidate-dir-identity">
            <div className="candidate-dir-name-row">
              <h3>{candidate.fullName}</h3>
              {candidate.videoUrl ? (
                <span className="candidate-dir-badge is-video">Video</span>
              ) : candidate.profileComplete === false ? (
                <span className="candidate-dir-badge is-progress">In progress</span>
              ) : null}
            </div>
            <p className="candidate-dir-role">
              {candidate.headline}
              {latestOrg ? <span> · {latestOrg}</span> : null}
            </p>
            {subLine && <p className="candidate-dir-sub">{subLine}</p>}
          </div>
        </div>

        <div className="candidate-dir-facts">
          {facts.map((fact) => (
            <div className="candidate-dir-fact" key={fact.label}>
              <span className="candidate-dir-fact-label">{fact.label}</span>
              <strong className="candidate-dir-fact-value" title={fact.value}>
                {fact.value}
              </strong>
            </div>
          ))}
        </div>

        <div className="candidate-dir-footer">
          <div className="candidate-dir-tags">
            {visibleTags.length ? (
              visibleTags.map((tag) => (
                <span className="candidate-dir-skill" key={tag}>
                  {tag}
                </span>
              ))
            ) : (
              <span className="candidate-dir-skill is-muted">Open to opportunities</span>
            )}
            {extraTagCount > 0 && (
              <span className="candidate-dir-skill-more">+{extraTagCount}</span>
            )}
          </div>
          <span className="candidate-dir-cta">
            View Profile <span aria-hidden="true">→</span>
          </span>
        </div>
      </button>
    </article>
  );
}
