import type { ReactNode } from 'react';

export default function ProfileAcademics({ rows, extraContent }: { rows: string[][]; extraContent?: ReactNode }) {
  const entries = rows.filter(row => row.some(value => value?.trim()));
  if (!entries.length && !extraContent) return null;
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
      {row[3]?.trim() && <div className="candidate-academic-year"><span>Completion year</span><span>{row[3].trim()}</span></div>}
    </article>)}
    {extraContent}
  </section>;
}
