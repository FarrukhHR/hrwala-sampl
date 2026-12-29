import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  defaultAlertRule,
  loadAlertRule,
  saveAlertRule,
  type AlertRule,
} from "./alert-preferences";
import "./public-jobs.css";
import "./alert-preferences-dialog.css";
import SearchableSelect from "./SearchableSelect";
export default function AlertPreferences({ onClose }: { onClose: () => void }) {
  const [rule, setRule] = useState<AlertRule>(defaultAlertRule);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLElement>(null);
  useEffect(() => {
    let active = true;
    void loadAlertRule()
      .then((value) => {
        if (active) {
          setRule(value);
          setReady(true);
        }
      })
      .catch((error) => {
        if (active) setError(error.message);
      });
    const previous = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        const items = Array.from(
          dialog.current?.querySelectorAll<HTMLElement>(
            "button:not(:disabled),input:not(:disabled),select:not(:disabled)",
          ) || [],
        );
        const first = items[0],
          last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      active = false;
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, []);
  function field(key: keyof AlertRule, value: string | boolean) {
    setRule((current) => ({ ...current, [key]: value }));
  }
  return createPortal(
    <div
      className="hr-dialog-backdrop job-alert-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section
        ref={dialog}
        className="hr-slide-dialog job-alert-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="alert-preferences-title"
        aria-describedby="alert-preferences-description"
      >
        <header>
          <div className="job-alert-heading">
            <svg
              className="job-alert-heading-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" strokeLinejoin="round" />
              <path d="M10 21h4M12 2V1" strokeLinecap="round" />
            </svg>
            <div>
              <h2 id="alert-preferences-title">Set job alert</h2>
              <p id="alert-preferences-description">
                Choose the roles and locations that interest you.
              </p>
            </div>
          </div>
          <button type="button" disabled={busy} onClick={onClose} aria-label="Close alert settings">
            &times;
          </button>
        </header>
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            setError("");
            try {
              await saveAlertRule(rule);
              onClose();
            } catch (error) {
              setError(error instanceof Error ? error.message : "Could not save alerts.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <fieldset disabled={!ready || busy} style={{ border: 0, padding: 0 }}>
            <div className="hr-dialog-fields">
              <label className="job-alert-option">
                <input
                  type="checkbox"
                  checked={rule.enabled}
                  onChange={(e) => field("enabled", e.target.checked)}
                />{" "}
                Enable job alerts
              </label>
              <label className="job-alert-option">
                <input
                  type="checkbox"
                  checked={rule.email}
                  onChange={(e) => field("email", e.target.checked)}
                />{" "}
                Email matching jobs
              </label>
              <label className="job-alert-option">
                <input
                  type="checkbox"
                  checked={rule.profileBased}
                  onChange={(e) => field("profileBased", e.target.checked)}
                />{" "}
                Match my skills and experience
              </label>
              <p className="job-alert-match-note">
                Education is not used for profile matching. Filters below are optional for
                profile-based alerts.
              </p>
              {[
                ["keywords", "Role or skills"],
                ["country", "Country"],
                ["city", "City"],
                ["minSalary", "Minimum monthly salary"],
                ["maxSalary", "Maximum monthly salary"],
              ].map(([key, label]) => (
                <label key={key} className={key === "keywords" ? "job-alert-keywords" : undefined}>
                  {label}
                  {key === "country" ? (
                    <CountrySelect
                      value={rule.country}
                      onChange={(value) => field("country", value)}
                      filter
                    />
                  ) : (
                    <input
                      type={key.includes("Salary") ? "number" : "text"}
                      min="0"
                      placeholder={
                        key === "keywords"
                          ? "e.g. HR Manager, Recruitment"
                          : key === "city"
                            ? "Any city"
                            : "No limit"
                      }
                      value={String(rule[key as keyof AlertRule])}
                      onChange={(e) => field(key as keyof AlertRule, e.target.value)}
                    />
                  )}
                </label>
              ))}
              <label>
                Job type
                <SearchableSelect
                  label="Job type"
                  value={rule.jobType}
                  onChange={(value) => field("jobType", value)}
                  options={["Full-time", "Part-time", "Contract", "Internship", "Remote"]}
                  placeholder="Any job type"
                  allowEmptyOption="Any job type"
                  allowCustom={false}
                  disabled={!ready || busy}
                  className="job-alert-dropdown-up"
                />
              </label>
              <label>
                Frequency
                <SearchableSelect
                  label="Alert frequency"
                  value={rule.frequency}
                  onChange={(value) => field("frequency", value)}
                  options={["Instant", "Daily", "Weekly"]}
                  placeholder="Choose frequency"
                  allowCustom={false}
                  required
                  disabled={!ready || busy}
                  className="job-alert-dropdown-up"
                />
              </label>
            </div>
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <footer className="job-alert-footer">
            <button type="button" className="job-alert-cancel" disabled={busy} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" disabled={!ready || busy}>
              {busy ? "Saving..." : "Save alert"}
            </button>
          </footer>
        </form>
      </section>
    </div>,
    document.body,
  );
}
import CountrySelect from "./CountrySelect";
