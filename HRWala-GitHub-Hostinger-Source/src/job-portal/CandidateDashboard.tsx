import { useEffect, useRef, useState, type FormEvent } from "react";
import SiteHeader from "../SiteHeader";
import { supabase } from "../supabase";
import "./candidate-dashboard.css";

const assets = "/assets/portal-account/";
const steps = [
  "Personal Details",
  "Academics",
  "Certification",
  "Professional Experience",
  "Expertise",
  "Skill Set",
  "Profession",
] as const;
const sidebarItems = ["My Profile", "CV", "Jobs", "Interviews & Messages", "Settings", "Account & Privacy"];

type Draft = Record<string, string>;
type Academic = { degree: string; fieldOfStudy: string; institution: string; completionYear: string };
type Experience = { designation: string; organization: string; city: string; from: string; to: string };
const emptyExperience = (): Experience => ({ designation: "", organization: "", city: "", from: "", to: "" });
function readExperiences(draft: Draft): Experience[] {
  try {
    const saved: unknown = JSON.parse(draft.experiences || "null");
    if (Array.isArray(saved) && saved.length && saved.every(entry => entry &&
      ["designation", "organization", "city", "from", "to"].every(key => typeof entry[key] === "string"))) return saved as Experience[];
  } catch { /* Retain values from the earlier experience draft below. */ }
  return [{ ...emptyExperience(), designation: draft.role || "", organization: draft.company || "" }];
}
function experiencePeriod(from: string, to: string) {
  if (!/^\d{4}-\d{2}$/.test(from) || !/^\d{4}-\d{2}$/.test(to) || to < from) return "";
  const [startYear, startMonth] = from.split("-").map(Number);
  const [endYear, endMonth] = to.split("-").map(Number);
  const months = (endYear - startYear) * 12 + endMonth - startMonth;
  const years = Math.floor(months / 12), remainder = months % 12;
  return [years ? years + (years === 1 ? " year" : " years") : "", remainder || !years ? remainder + (remainder === 1 ? " month" : " months") : ""].filter(Boolean).join(", ");
}
const emptyAcademic = (): Academic => ({ degree: "", fieldOfStudy: "", institution: "", completionYear: "" });
function readAcademics(draft: Draft): Academic[] {
  try {
    const saved: unknown = JSON.parse(draft.academics || "null");
    if (Array.isArray(saved) && saved.length && saved.every(entry => entry &&
      ["degree", "fieldOfStudy", "institution", "completionYear"].every(key => typeof entry[key] === "string"))) {
      return saved as Academic[];
    }
  } catch { /* Fall back to the earlier single-qualification draft. */ }
  return [{ degree: draft.degree || "", fieldOfStudy: draft.fieldOfStudy || "", institution: draft.institution || "", completionYear: draft.graduationYear || "" }];
}

function readDraft(): Draft {
  try {
    return JSON.parse(localStorage.getItem("hrwala-candidate-draft") || "{}");
  } catch {
    return {};
  }
}

export default function CandidateDashboard() {
  const stored = readDraft();
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !mobileMenu.current?.contains(event.target) && mobileMenu.current) {
        mobileMenu.current.open = false;
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && mobileMenu.current?.open) {
        mobileMenu.current.open = false;
        mobileMenu.current.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);
  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      const user = !error ? data.user : null;
      if (user) {
        const authenticatedDraft = {
          fullName:
            (user.user_metadata?.full_name as string | undefined) ||
            (user.user_metadata?.name as string | undefined) ||
            stored.fullName ||
            "",
          email: user.email || stored.email || "",
        };
        localStorage.setItem("hrwala-candidate-draft", JSON.stringify({ ...readDraft(), ...authenticatedDraft }));
        setDraft(current => ({ ...current, ...authenticatedDraft }));
        return;
      }
      if (!stored.fullName || !stored.email) {
        history.replaceState({}, "", "/signup?intent=find");
        window.setTimeout(() => window.dispatchEvent(new PopStateEvent("popstate")), 0);
      }
    });
    return () => {
      active = false;
    };
  }, []);
  const [draft, setDraft] = useState<Draft>(stored);
  const [academics, setAcademics] = useState<Academic[]>(() => readAcademics(stored));
  const [certifications, setCertifications] = useState<Academic[]>(() => readAcademics({
    academics: stored.certifications || "",
    degree: stored.certification || "",
    fieldOfStudy: stored.certificationField || "",
    institution: stored.certificationProvider || "",
    graduationYear: stored.certificationYear || "",
  }));
  const [experiences, setExperiences] = useState<Experience[]>(() => readExperiences(stored));
  const [step, setStep] = useState(() => {
    const saved = Number(sessionStorage.getItem("hrwala-onboarding-step"));
    return Number.isInteger(saved) && saved >= 0 && saved < steps.length ? saved : 0;
  });

  function updateStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    localStorage.setItem("hrwala-candidate-draft", JSON.stringify({ ...draft, academics: JSON.stringify(academics), certifications: JSON.stringify(certifications), experiences: JSON.stringify(experiences) }));
    if (step < steps.length - 1) {
      selectStep(step + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function selectStep(index: number) {
    if (index < 0 || index >= steps.length) return;
    setStep(index);
    sessionStorage.setItem("hrwala-onboarding-step", String(index));
  }

  function input(name: string, label: string, type = "text", placeholder = "") {
    return (
      <label className="dashboard-field">
        <span>{label}</span>
        <input
          name={name}
          type={type}
          value={draft[name] || ""}
          onChange={event => setDraft(current => ({ ...current, [name]: event.target.value }))}
          placeholder={placeholder}
          required
        />
      </label>
    );
  }

  return (
    <div className="candidate-dashboard">
      <div className="design-page dashboard-shared-header">
        <SiteHeader logoSrc={`${assets}dashboard-logo.png`} />
      </div>

      <main className="dashboard-shell">
        <aside className="dashboard-sidebar">
          <h1>Dashboard</h1>
          <details className="dashboard-mobile-navigation" ref={mobileMenu}>
            <summary>
              <span className="dashboard-menu-current"><strong>My Profile</strong></span>
              <svg className="dashboard-menu-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>
            </summary>
            <div className="dashboard-menu-panel">
              {sidebarItems.map((item, index) => (
                <button key={item} type="button" disabled={index > 0}
                  className={index === 0 ? "is-active" : ""}
                  aria-current={index === 0 ? "page" : undefined}
                  onClick={() => { if (mobileMenu.current) mobileMenu.current.open = false; }}>
                  <span>{item}</span>
                  {index === 0 ? <span className="dashboard-menu-check" aria-hidden="true">&#10003;</span> :
                    <span className="dashboard-menu-status">
                      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3"><rect x="3.5" y="7" width="9" height="7" rx="1.5" /><path d="M5.5 7V4a2.5 2.5 0 0 1 5 0v3" /></svg>
                      Coming soon
                    </span>}
                </button>
              ))}
            </div>
          </details>
          <nav aria-label="Dashboard navigation">
            {sidebarItems.map((item, index) => (
              <button
                key={item}
                type="button"
                className={index === 0 ? "is-active" : ""}
                disabled={index > 0}
                title={index > 0 ? "Coming soon" : undefined}
              >
                {item}
              </button>
            ))}
          </nav>
        </aside>

        <section className="dashboard-profile">
          <h2>Create Profile</h2>
          <h3 className="dashboard-mobile-step-heading">{steps[step]}</h3>
          <form className={`dashboard-step-form${(step >= 1 && step <= 3) ? " is-academics" : ""}`} onSubmit={updateStep}>
          <div className="dashboard-steps" role="tablist" aria-label="Profile setup steps">
            {steps.map((name, index) => {
              const locked = index === steps.length - 1;
              return (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={index === step}
                  className={index === step ? "is-active" : ""}
                  disabled={locked}
                  onClick={() => selectStep(index)}
                  title={locked ? "Coming soon" : undefined}
                >
                  {name}
                </button>
              );
            })}
          </div>

            {step === 0 ? (
              <div className="dashboard-personal-layout">
                <div className="dashboard-fields">
                  {input("fullName", "Full name", "text", "Ayesha Khan")}
                  {input("contact", "Contact #", "tel", "0310 1234567")}
                  {input("email", "Email address", "email", "ayesha@example.com")}
                  {input("city", "City", "text", "Lahore")}
                  {input("cnic", "CNIC", "text", "35202-0648408-5")}
                  {input("gender", "Gender", "text", "Female")}
                  {input("dob", "Date of Birth", "text", "DD/MM/YYYY")}
                  {input("age", "Age", "number", "19")}
                </div>

                <div className="dashboard-uploads">
                  <label className="dashboard-upload">
                    <input type="file" name="profilePicture" accept="image/*" />
                    <img src={`${assets}dashboard-picture-upload.svg`} alt="" width="22" height="22" />
                    <strong>Upload Picture</strong>
                    <span>Max upload size: 4 MB</span>
                  </label>
                  <label className="dashboard-upload">
                    <input type="file" name="profileVideo" accept="video/*" />
                    <img src={`${assets}dashboard-video-upload.svg`} alt="" width="22" height="22" />
                    <strong>Upload Video</strong>
                    <span>Max upload size: 4 MB</span>
                    <small>(Optional)</small>
                  </label>
                </div>
              </div>
            ) : step === 1 ? (
              <div className="dashboard-academics" data-node-id="694:848">
                <div className="dashboard-academic-entries">
                  {academics.map((academic, index) => (
                    <div className="dashboard-academic-entry" key={index}>
                      {index > 0 && <div className="dashboard-academic-entry-title">
                        <h4>Qualification {index + 1}</h4>
                        <button type="button" onClick={() => setAcademics(current => current.filter((_, row) => row !== index))}
                          aria-label={`Remove qualification ${index + 1}`}>Remove</button>
                      </div>}
                      <div className="dashboard-academic-fields">
                        {([
                          ["degree", "Degree", "BSCS"],
                          ["fieldOfStudy", "Field of Study", "Computer Science"],
                          ["institution", "Institution", "Punjab University"],
                          ["completionYear", "Completion Year", "2024"],
                        ] as const).map(([name, label, placeholder]) => (
                          <label className="dashboard-field" key={name}>
                            <span>{label}</span>
                            <input name={`academics[${index}].${name}`} value={academic[name]} placeholder={placeholder}
                              type={name === "completionYear" ? "number" : "text"}
                              min={name === "completionYear" ? 1900 : undefined}
                              max={name === "completionYear" ? new Date().getFullYear() + 10 : undefined}
                              step={name === "completionYear" ? 1 : undefined}
                              required onChange={event => setAcademics(current => current.map((entry, row) =>
                                row === index ? { ...entry, [name]: event.target.value } : entry))} />
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="dashboard-academic-add">
                  <button type="button" onClick={event => {
                    if (!event.currentTarget.form?.reportValidity()) return;
                    const form = event.currentTarget.form;
                    setAcademics(current => [...current, emptyAcademic()]);
                    requestAnimationFrame(() => {
                      const fields = form?.querySelectorAll<HTMLInputElement>(".dashboard-academic-entry:last-child input");
                      fields?.[0]?.focus();
                    });
                  }}>Add Another</button>
                </div>
              </div>
            ) : step === 2 ? (
              <div className="dashboard-academics" data-node-id="695:358">
                <div className="dashboard-academic-entries">
                  {certifications.map((certificate, index) => (
                    <div className="dashboard-academic-entry" key={index}>
                      {index > 0 && <div className="dashboard-academic-entry-title">
                        <h4>Qualification {index + 1}</h4>
                        <button type="button" onClick={() => setCertifications(current => current.filter((_, row) => row !== index))}
                          aria-label={`Remove certification ${index + 1}`}>Remove</button>
                      </div>}
                      <div className="dashboard-academic-fields">
                        {([
                          ["degree", "Certifications", "MBA"],
                          ["fieldOfStudy", "Field", "Human Resource"],
                          ["institution", "Institution", "Punjab University"],
                          ["completionYear", "Completion Year", "2024"],
                        ] as const).map(([name, label, placeholder]) => (
                          <label className="dashboard-field" key={name}>
                            <span>{label}</span>
                            <input name={`certifications[${index}].${name}`} value={certificate[name]} placeholder={placeholder}
                              type={name === "completionYear" ? "number" : "text"}
                              min={name === "completionYear" ? 1900 : undefined}
                              max={name === "completionYear" ? new Date().getFullYear() + 10 : undefined}
                              step={name === "completionYear" ? 1 : undefined}
                              required onChange={event => setCertifications(current => current.map((entry, row) =>
                                row === index ? { ...entry, [name]: event.target.value } : entry))} />
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="dashboard-academic-add">
                  <button type="button" onClick={event => {
                    if (!event.currentTarget.form?.reportValidity()) return;
                    const form = event.currentTarget.form;
                    setCertifications(current => [...current, emptyAcademic()]);
                    requestAnimationFrame(() => {
                      const fields = form?.querySelectorAll<HTMLInputElement>(".dashboard-academic-entry:last-child input");
                      fields?.[0]?.focus();
                    });
                  }}>Add Another</button>
                </div>
              </div>
            ) : step === 3 ? (
              <div className="dashboard-academics dashboard-experience" data-node-id="695:90">
                <div className="dashboard-academic-entries">
                  {experiences.map((experience, index) => {
                    const update = (name: keyof Experience, value: string) => setExperiences(current => current.map((entry, row) => row === index ? { ...entry, [name]: value } : entry));
                    return <div className="dashboard-academic-entry" key={index}>
                      {index > 0 && <div className="dashboard-academic-entry-title">
                        <h4>Experience {index + 1}</h4>
                        <button type="button" onClick={() => setExperiences(current => current.filter((_, row) => row !== index))}
                          aria-label={`Remove experience ${index + 1}`}>Remove</button>
                      </div>}
                      <div className="dashboard-academic-fields">
                        {([
                          ["designation", "Designation", "Finance"],
                          ["organization", "Organization", "Information Technology"],
                          ["city", "City", "Lahore"],
                        ] as const).map(([name, label, placeholder]) => (
                          <label className="dashboard-field" key={name}>
                            <span>{label}</span>
                            <input name={`experiences[${index}].${name}`} value={experience[name]} placeholder={placeholder}
                              required onChange={event => update(name, event.target.value)} />
                          </label>
                        ))}
                        <div className="dashboard-experience-dates">
                          <label className="dashboard-field"><span>From</span>
                            <input type="month" name={`experiences[${index}].from`} value={experience.from}
                              min="1900-01" max={experience.to || undefined} required onChange={event => update("from", event.target.value)} />
                          </label>
                          <label className="dashboard-field"><span>To</span>
                            <input type="month" name={`experiences[${index}].to`} value={experience.to}
                              min={experience.from || "1900-01"} required onChange={event => update("to", event.target.value)} />
                          </label>
                          <label className="dashboard-field dashboard-experience-period"><span>Period</span>
                            <input name={`experiences[${index}].period`} value={experiencePeriod(experience.from, experience.to)}
                              placeholder="2 years, 3 months" readOnly />
                          </label>
                        </div>
                      </div>
                    </div>;
                  })}
                </div>
                <div className="dashboard-academic-add">
                  <button type="button" onClick={event => {
                    const form = event.currentTarget.form;
                    if (!form?.reportValidity()) return;
                    setExperiences(current => [...current, emptyExperience()]);
                    requestAnimationFrame(() => form.querySelector<HTMLInputElement>(".dashboard-academic-entry:last-child input")?.focus());
                  }}>Add Another</button>
                </div>
              </div>
            ) : (
              <div className="dashboard-secondary-step">
                {step === 4 && input("expertise", "Area of Expertise", "text", "Your primary expertise")}
                {step === 5 && input("skills", "Skills", "text", "Separate skills with commas")}
                {step === 6 && input("profession", "Profession", "text", "e.g. HR Executive")}
              </div>
            )}

            <div className={`dashboard-form-actions${(step >= 1 && step <= 3) ? " has-back" : ""}`}>
              {(step >= 1 && step <= 3) && <button className="dashboard-back" type="button" onClick={() => selectStep(step - 1)}>Back</button>}
              <button type="submit">{step === steps.length - 1 ? "Complete Profile" : "Save & Next"}</button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
