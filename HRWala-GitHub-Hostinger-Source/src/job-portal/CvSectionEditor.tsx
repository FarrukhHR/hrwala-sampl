import { alphabeticalOptions } from "./option-search";
import type { CvSection } from "./cv-extra-sections";
export default function CvSectionEditor({ section, onChange, onRemove }: { section: CvSection; onChange: (section: CvSection) => void; onRemove: () => void }) {
  return <div className="dashboard-cv-section">
    <div className="dashboard-cv-section-heading">
      <h3>{section.title}</h3>
      <button type="button" className="dashboard-cv-section-remove" aria-label={`Remove ${section.title} section`} title={`Remove ${section.title} section`} onClick={onRemove}>&times;</button>
    </div>
    {section.fields.map(field => <div className="dashboard-cv-field" key={field.id}>
      <label className="dashboard-field"><span>{field.label}</span>
        {field.options?.length ? <select value={field.value} onChange={event => onChange({ ...section, fields: section.fields.map(item => item.id === field.id ? { ...item, value:event.target.value } : item) })}><option value="">Select</option>{alphabeticalOptions(field.options, option => option).map(option => <option key={option}>{option}</option>)}</select>
        : field.multiline ? <textarea value={field.value} onChange={event => onChange({ ...section, fields: section.fields.map(item => item.id === field.id ? { ...item, value:event.target.value } : item) })} />
        : <input value={field.value} onChange={event => onChange({ ...section, fields: section.fields.map(item => item.id === field.id ? { ...item, value:event.target.value } : item) })} />}
      </label>
      <button type="button" className="dashboard-cv-field-remove" aria-label={`Remove ${field.label}`} title={`Remove ${field.label}`} onClick={() => onChange({ ...section, fields: section.fields.filter(item => item.id !== field.id) })}>&times;</button>
    </div>)}
  </div>;
}
