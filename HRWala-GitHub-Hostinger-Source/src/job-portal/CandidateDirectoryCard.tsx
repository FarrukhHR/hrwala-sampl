import type { CandidateDirectoryRecord } from "./live-candidates";
import "./public-jobs.css";
import "./employee-directory.css";

interface CandidateDirectoryCardProps {
  candidate: CandidateDirectoryRecord;
  onOpen: (candidate: CandidateDirectoryRecord) => void;
}

const initialsOf = (name: string) => {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "EM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const cleanText = (val?: string) => (val || "").trim();

export default function CandidateDirectoryCard({
  candidate,
  onOpen,
}: CandidateDirectoryCardProps) {
  const initials = initialsOf(candidate.fullName);
  const primaryExp = candidate.experiences[0];
  const primaryRole =
    cleanText(candidate.headline) ||
    cleanText(candidate.professions[0]?.[0]) ||
    cleanText(primaryExp?.[0]) ||
    "Available Professional";
  const primaryOrg = cleanText(primaryExp?.[1]);

  const primaryEdu = candidate.academics[0];
  const eduTitle = cleanText(primaryEdu?.[0]) || cleanText(candidate.educationLevel);
  const eduField = cleanText(primaryEdu?.[1]);
  const educationSummary =
    eduTitle && eduField
      ? `${eduTitle} · ${eduField}`
      : eduTitle || eduField || "Not specified";

  const sectorValue =
    cleanText(candidate.sector) ||
    cleanText(candidate.professions[0]?.[1]) ||
    "General";

  const expValue = cleanText(candidate.experienceYears) || "Fresher";

  const rawTagCandidates: string[] = [];
  for (const row of candidate.skills) {
    const skillName = cleanText(row[0]);
    if (skillName) rawTagCandidates.push(skillName);
    const tools = cleanText(row[1]);
    if (tools) {
      for (const tool of tools.split(",")) {
        const trimmed = tool.trim();
        if (trimmed) rawTagCandidates.push(trimmed);
      }
    }
  }
  for (const cert of candidate.certifications) {
    const certName = cleanText(cert[0]);
    if (certName) rawTagCandidates.push(certName);
  }

  const seen = new Set<string>([
    primaryRole.toLowerCase(),
    sectorValue.toLowerCase(),
  ]);
  const uniqueTags: string[] = [];
  for (const tag of rawTagCandidates) {
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueTags.push(tag);
    }
  }

  const visibleTags = uniqueTags.slice(0, 2);
  const extraCount = Math.max(0, uniqueTags.length - visibleTags.length);

  return (
    <article
      className="emp-card"
      role="button"
      tabIndex={0}
      aria-label={`View profile of ${candidate.fullName}`}
      onClick={() => onOpen(candidate)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(candidate);
        }
      }}
    >
      <div className="emp-card-main">
        <div className="emp-card-head">
          {candidate.photoUrl ? (
            <img
              src={candidate.photoUrl}
              alt={candidate.fullName}
              className="emp-card-avatar"
              loading="lazy"
            />
          ) : (
            <span className="emp-card-initials" aria-hidden="true">
              {initials}
            </span>
          )}

          <div className="emp-card-identity">
            <div className="emp-card-title-row">
              <h3>{candidate.fullName}</h3>
              {candidate.city && (
                <span className="emp-card-city" title={candidate.city}>
                  {candidate.city}
                </span>
              )}
            </div>

            <p className="emp-card-role">
              <strong>{primaryRole}</strong>
              {primaryOrg && (
                <span className="emp-card-org"> · {primaryOrg}</span>
              )}
            </p>
          </div>
        </div>

        <div className="emp-card-summary">
          <div className="emp-card-summary-row">
            <div className="emp-card-summary-cell">
              <span className="emp-card-summary-label">Experience</span>
              <span className="emp-card-summary-value">{expValue}</span>
            </div>
            <div className="emp-card-summary-cell">
              <span className="emp-card-summary-label">Sector</span>
              <span className="emp-card-summary-value">{sectorValue}</span>
            </div>
          </div>

          <div className="emp-card-summary-edu">
            <span className="emp-card-summary-label">Education</span>
            <span className="emp-card-summary-value" title={educationSummary}>
              {educationSummary}
            </span>
          </div>
        </div>
      </div>

      <div className="emp-card-footer">
        <div className="emp-card-tags">
          {visibleTags.length > 0 ? (
            <>
              {visibleTags.map((tag) => (
                <span key={tag} className="emp-card-skill" title={tag}>
                  {tag}
                </span>
              ))}
              {extraCount > 0 && (
                <span className="emp-card-skill-more">+{extraCount}</span>
              )}
            </>
          ) : (
            <span
              className={`emp-card-badge${
                candidate.profileComplete === false ? " is-draft" : ""
              }`}
            >
              {candidate.profileComplete === false
                ? "Profile in progress"
                : "Verified Profile"}
            </span>
          )}
        </div>

        <span className="emp-card-cta">
          View Profile <span aria-hidden="true">&rarr;</span>
        </span>
      </div>
    </article>
  );
}
