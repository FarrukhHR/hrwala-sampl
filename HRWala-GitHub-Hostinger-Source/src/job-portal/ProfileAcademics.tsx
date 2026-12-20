import type { ReactNode } from "react";

export function formatYearLabel(value?: string) {
  const trimmed = value?.trim() || "";
  if (!trimmed) return "";
  return /\byear\b/i.test(trimmed) ? trimmed : `Year ${trimmed}`;
}

export function ProfileCredentialEntry({
  title,
  subtitle,
  detail,
  year,
}: {
  title?: string;
  subtitle?: string;
  detail?: string;
  year?: string;
}) {
  const cleanTitle = title?.trim() || "";
  const cleanSubtitle = subtitle?.trim() || "";
  const cleanDetail = detail?.trim() || "";
  const cleanYear = year?.trim() || "";
  if (!cleanTitle && !cleanSubtitle && !cleanDetail && !cleanYear) return null;
  return (
    <article className="candidate-academic-entry">
      <div className="candidate-academic-qualification">
        {(cleanTitle || cleanSubtitle) && (
          <h3>
            {cleanTitle && <strong>{cleanTitle}</strong>}
            {cleanTitle && cleanSubtitle && (
              <span className="candidate-academic-separator" aria-hidden="true">
                {" "}
                ·{" "}
              </span>
            )}
            {cleanSubtitle && <span>{cleanSubtitle}</span>}
          </h3>
        )}
      </div>
      <div className="candidate-academic-detail">{cleanDetail ? <p>{cleanDetail}</p> : null}</div>
      <div className="candidate-academic-year">
        {cleanYear ? (
          <span className="candidate-academic-year-value">{formatYearLabel(cleanYear)}</span>
        ) : null}
      </div>
    </article>
  );
}

export default function ProfileAcademics({
  rows,
  extraContent,
}: {
  rows: string[][];
  extraContent?: ReactNode;
}) {
  const entries = rows.filter((row) => row.some((value) => value?.trim()));
  if (!entries.length && !extraContent) return null;
  return (
    <section
      className="candidate-profile-section candidate-profile-academics"
      aria-label="Academics"
    >
      <h2>Academics</h2>
      {entries.map((row, index) => (
        <ProfileCredentialEntry
          key={index}
          title={row[0]}
          subtitle={row[1]}
          detail={row[2]}
          year={row[3]}
        />
      ))}
      {extraContent}
    </section>
  );
}
