import { useState, type ReactNode } from "react";

export default function AtsFilters({ coreFields, qualificationFields, keywords, activeCount, onKeywordsChange, onApply, onClear }: {
  coreFields: ReactNode; qualificationFields: ReactNode; keywords: string; activeCount: number;
  onKeywordsChange: (value: string) => void; onApply: () => void; onClear: () => void;
}) {
  const [expanded,setExpanded]=useState(false);
  return <aside className={`jobs-filters${expanded?" is-expanded":""}`} aria-label="ATS Filters">
    <div className="jobs-filters-head"><button type="button" className="jobs-filter-toggle" aria-expanded={expanded} onClick={()=>setExpanded(value=>!value)}>{expanded ? "Hide filters" : "Show filters"}</button><h2>ATS <span>Filters</span></h2>{activeCount > 0 && <span className="jobs-filters-count">{activeCount} active</span>}</div>
    <form onSubmit={event => { event.preventDefault(); onApply(); }}>
      <div className="jobs-filters-body">
        <div className="jobs-filter-group"><p className="jobs-filter-group-title">Core Criteria</p><div className="jobs-filter-fields">{coreFields}</div></div>
        <div className="jobs-filter-group"><p className="jobs-filter-group-title">Skills &amp; Qualifications</p><div className="jobs-filter-fields">{qualificationFields}</div></div>
        <div className="jobs-filter-group"><label className="jobs-keywords">Role Keywords
          <input className={keywords.trim() ? "is-active" : undefined} value={keywords} placeholder="AI-ready search: skills or keywords" onChange={event => onKeywordsChange(event.target.value)} />
        </label></div>
      </div>
      <div className="jobs-filter-actions"><button type="submit" className="jobs-primary">ATS Search</button><button type="button" onClick={onClear}>Clear filters</button></div>
    </form>
  </aside>;
}
