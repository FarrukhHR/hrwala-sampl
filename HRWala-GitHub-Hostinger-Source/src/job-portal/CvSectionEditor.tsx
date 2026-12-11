import { alphabeticalOptions } from "./option-search";
import type { CvSection } from "./cv-extra-sections";
export default function CvSectionEditor({ section, onChange, onRemove }: { section: CvSection; onChange: (section: CvSection) => void; onRemove: () => void }) {
  return <div className="dashboard-cv-section">
    <div className="dashboard-cv-section-heading">
      <h3>{section.title}</h3>
      <div className="dashboard-cv-section-actions">

        <button type="button" className="dashboard-cv-section-remove" aria-label={`Remove ${section.title} section`} title={`Remove ${section.title} section`} onClick={onRemove}>&times;</button>
      </div>
    </div>
    <div className="dashboard-cv-fields">{section.fields.map(field => <div className={`dashboard-cv-field${field.multiline ? " is-multiline" : ""}`} key={field.id}>
      <div className="dashboard-field"><span className="dashboard-cv-field-label"><label htmlFor={`cv-${section.id}-${field.id}`}>{field.label}</label>
        <button type="button" className="dashboard-cv-field-remove" aria-label={`Remove ${field.label}`} title={`Remove ${field.label}`} onClick={event => { event.preventDefault(); onChange({ ...section, fields: section.fields.filter(item => item.id !== field.id) }); }}>&times;</button>
      </span>
        {field.options?.length ? <select id={`cv-${section.id}-${field.id}`} value={field.value} onChange={event => onChange({ ...section, fields: section.fields.map(item => item.id === field.id ? { ...item, value:event.target.value } : item) })}><option value="">Select</option>{alphabeticalOptions(field.options, option => option).map(option => <option key={option}>{option}</option>)}</select>
        : field.multiline ? <textarea id={`cv-${section.id}-${field.id}`} value={field.value} onChange={event => onChange({ ...section, fields: section.fields.map(item => item.id === field.id ? { ...item, value:event.target.value } : item) })} />
        : <input id={`cv-${section.id}-${field.id}`} value={field.value} onChange={event => onChange({ ...section, fields: section.fields.map(item => item.id === field.id ? { ...item, value:event.target.value } : item) })} />}
      </div>
    </div>)}</div>
  </div>;
}
