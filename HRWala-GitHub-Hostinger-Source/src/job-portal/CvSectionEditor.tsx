import { alphabeticalOptions } from "./option-search";
import type { CvSection } from "./cv-extra-sections";
import ResponsibilitiesEditor from "./ResponsibilitiesEditor";
const RemoveIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="m4 4 8 8M12 4l-8 8" />
  </svg>
);
export default function CvSectionEditor({
  section,
  onChange,
  onRemove,
  first = false,
}: {
  section: CvSection;
  onChange: (section: CvSection) => void;
  onRemove: () => void;
  first?: boolean;
}) {
  return (
    <div className="dashboard-cv-section">
      <div className="dashboard-cv-section-heading">
        <h3>{section.title}</h3>
        <div className="dashboard-cv-section-actions">
          {first ? (
            <span className="dashboard-cv-source">
              <svg
                width="13"
                height="15"
                viewBox="0 0 16 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                aria-hidden="true"
              >
                <path d="M9.5 1.5H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V6z" />
                <path d="M9.5 1.5V6H14M5 9h6M5 12h5" />
              </svg>
              Fetched from CV
            </span>
          ) : (
            <button
              type="button"
              className="dashboard-cv-section-remove"
              aria-label={`Remove ${section.title} section`}
              title={`Remove ${section.title} section`}
              onClick={onRemove}
            >
              <RemoveIcon />
            </button>
          )}
        </div>
      </div>
      <div className="dashboard-cv-fields">
        {section.fields.map((field) => (
          <div
            className={`dashboard-cv-field${field.multiline || field.label.toLowerCase() === "details" ? " is-multiline" : ""}${(field.multiline || field.label.toLowerCase() === "details") && field.label.toLowerCase() === "details" ? " is-unlabelled" : ""}`}
            key={field.id}
          >
            <div className="dashboard-field">
              <span className="dashboard-cv-field-label">
                {field.label.toLowerCase() !== "details" && (
                  <label htmlFor={`cv-${section.id}-${field.id}`}>{field.label}</label>
                )}
                <button
                  type="button"
                  className="dashboard-cv-field-remove"
                  aria-label={`Remove ${field.label}`}
                  title={`Remove ${field.label}`}
                  onClick={(event) => {
                    event.preventDefault();
                    onChange({
                      ...section,
                      fields: section.fields.filter((item) => item.id !== field.id),
                    });
                  }}
                >
                  <RemoveIcon />
                </button>
              </span>
              {field.options?.length ? (
                <select
                  id={`cv-${section.id}-${field.id}`}
                  value={field.value}
                  onChange={(event) =>
                    onChange({
                      ...section,
                      fields: section.fields.map((item) =>
                        item.id === field.id ? { ...item, value: event.target.value } : item,
                      ),
                    })
                  }
                >
                  <option value="">Select</option>
                  {alphabeticalOptions(field.options, (option) => option).map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              ) : field.multiline || field.label.toLowerCase() === "details" ? (
                <ResponsibilitiesEditor
                  name={`cv-${section.id}-${field.id}`}
                  value={field.value}
                  label={field.label.toLowerCase() === "details" ? section.title : field.label}
                  hideLabel
                  guidance=""
                  maxChars={null}
                  placeholder="Write your details..."
                  onChange={(value) =>
                    onChange({
                      ...section,
                      fields: section.fields.map((item) =>
                        item.id === field.id ? { ...item, value } : item,
                      ),
                    })
                  }
                />
              ) : (
                <input
                  id={`cv-${section.id}-${field.id}`}
                  value={field.value}
                  onChange={(event) =>
                    onChange({
                      ...section,
                      fields: section.fields.map((item) =>
                        item.id === field.id ? { ...item, value: event.target.value } : item,
                      ),
                    })
                  }
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
