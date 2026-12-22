import type { CandidateDirectoryRecord } from "./live-candidates";
import { employeeSkills, highestQualification } from "./employee-presentation";
import "./employee-directory.css";

export default function CandidateDirectoryCard({
  candidate,
  matchBadge,
  featured = false,
  onOpen,
}: {
  candidate: CandidateDirectoryRecord;
  featured?: boolean;
  matchBadge?: { label: string; reasons: string[]; strong?: boolean };
  onOpen: (candidate: CandidateDirectoryRecord) => void;
}) {
  const initials = candidate.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const qualification = highestQualification(candidate)[0];
  const skills = employeeSkills(candidate);
  const rawExperience = candidate.experienceYears?.trim() || "";
  const duration = /^(?:(\d+)\s*years?)?\s*(?:(\d+)\s*months?)?$/i.exec(rawExperience);
  const experience =
    duration && rawExperience
      ? [
          [Number(duration[1] || 0), "year"],
          [Number(duration[2] || 0), "month"],
        ]
          .filter(([count]) => Number(count) > 0)
          .map(([count, unit]) => `${count} ${unit}${Number(count) === 1 ? "" : "s"}`)
          .join(" ") || "0 months"
      : rawExperience || "Not specified";
  return (
    <button
      type="button"
      className={`employee-card${featured ? " is-featured-candidate" : ""}`}
      onClick={() => onOpen(candidate)}
      aria-label={`View ${candidate.fullName} profile`}
    >
      {featured && (
        <img
          className="employee-featured-badge"
          src="/hrwala-job-portal/assets/Yellow Featured badge with thicker white ring.png"
          alt="Featured candidate"
        />
      )}
      {matchBadge && (
        <div className="emp-card-match-row">
          <span className={`emp-card-match-pill${matchBadge.strong ? " is-top" : ""}`}>
            {matchBadge.label}
          </span>
          {matchBadge.reasons.length > 0 && (
            <span className="emp-card-match-reasons">
              Matched: {matchBadge.reasons.join(" · ")}
            </span>
          )}
        </div>
      )}
      <div className="employee-card-person">
        {candidate.photoUrl ? (
          <img
            src={candidate.photoUrl}
            alt=""
            loading="eager"
            decoding="async"
            width={48}
            height={48}
          />
        ) : (
          <span className="employee-avatar-placeholder">{initials}</span>
        )}
        <div>
          <h3>{candidate.fullName}</h3>
          <p className="employee-card-role">
            {candidate.headline !== "Candidate" ? candidate.headline : "Candidate profile"}
          </p>
          <p>{candidate.city || "City not provided"}</p>
        </div>
      </div>
      <div className="employee-card-facts">
        <div>
          <span>Education</span>
          <strong>{qualification || "Not provided"}</strong>
        </div>
        <div>
          <span>Experience</span>
          <strong>{experience}</strong>
        </div>
        <div className="employee-card-skills">
          <span className="employee-field-label">Skills</span>
          <p>
            {skills.slice(0, 3).join(" \u00b7 ") || "Not specified"}
            {skills.length > 3 ? ` +${skills.length - 3}` : ""}
          </p>
        </div>
      </div>
      <span className="employee-card-open">
        View profile <span aria-hidden="true">&rarr;</span>
      </span>
    </button>
  );
}
