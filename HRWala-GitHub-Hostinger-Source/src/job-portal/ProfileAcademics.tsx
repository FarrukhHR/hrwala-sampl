import type { ReactNode } from 'react';

export function formatYearLabel(value?: string) {
  const trimmed = value?.trim() || '';
  if (!trimmed) return '';
  return /\byear\b/i.test(trimmed) ? trimmed : `Year ${trimmed}`;
}

export default function ProfileAcademics({ rows, extraContent }: { rows: string[][]; extraContent?: ReactNode }) {
  const entries = rows.filter(row => row.some(value => value?.trim()));
  if (!entries.length && !extraContent) return null;
  const firstYearIndex = entries.findIndex(row => row[3]?.trim());
  return <section className="candidate-profile-section candidate-profile-academics" aria-label="Academics">
    <h2>Academics</h2>
    {entries.map((row, index) => <article className="candidate-academic-entry" key={index}>
      <div className="candidate-academic-qualification">
        {(row[0]?.trim() || row[1]?.trim()) && <h3>
          {row[0]?.trim() && <strong>{row[0].trim()}</strong>}
          {row[0]?.trim() && row[1]?.trim() && <span className="candidate-academic-separator" aria-hidden="true"> · </span>}
          {row[1]?.trim() && <span>{row[1].trim()}</span>}
        </h3>}
        {row[2]?.trim() && <p>{row[2].trim()}</p>}
      </div>
      {row[3]?.trim() && (
        <div className="candidate-academic-year">
          {index === firstYearIndex && (
            <span className="candidate-academic-year-heading">Completion year</span>
          )}
          <span className="candidate-academic-year-value">{formatYearLabel(row[3])}</span>
        </div>
      )}
    </article>)}
    {extraContent}
  </section>;
}
