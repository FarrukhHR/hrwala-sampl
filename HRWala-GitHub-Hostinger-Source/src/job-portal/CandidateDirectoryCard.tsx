import type { CandidateDirectoryRecord } from "./live-candidates";
import "./public-jobs.css";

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

  const summaryParts = [
    candidate.experienceYears,
    candidate.educationLevel,
    candidate.city,
  ].filter(Boolean);

  const primarySkill = candidate.skills[0]?.[0]?.trim();
  const secondaryTag = candidate.sector || candidate.skills[1]?.[0]?.trim();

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
          <div className="public-job-head">
            <h3>{candidate.fullName}</h3>
            <p>{candidate.headline}</p>
          </div>
        </div>

        <strong className="public-job-salary">
          {summaryParts.length ? summaryParts.join(" · ") : candidate.profileComplete === false ? "Profile in progress" : "Profile ready"}
        </strong>

        {(primarySkill || secondaryTag || candidate.city) && (
          <div className="public-job-meta">
            <div className="public-job-chips">
              <span className="public-job-location">
                {primarySkill || candidate.city || "Open to work"}
              </span>
              {secondaryTag && <span className="public-job-type">{secondaryTag}</span>}
            </div>
          </div>
        )}
      </button>
    </article>
  );
}
