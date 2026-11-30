import { useEffect, useState, type FormEvent } from "react";
import SiteHeader from "../SiteHeader";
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

function readDraft(): Draft {
  try {
    return JSON.parse(localStorage.getItem("hrwala-candidate-draft") || "{}");
  } catch {
    return {};
  }
}

export default function CandidateDashboard() {
  const stored = readDraft();
  useEffect(() => {
    if (!stored.fullName || !stored.email) {
      history.replaceState({}, "", "/signup?intent=find");
      window.setTimeout(() => window.dispatchEvent(new PopStateEvent("popstate")), 0);
    }
  }, []);
  const [draft, setDraft] = useState<Draft>(stored);
  const [step, setStep] = useState(() => {
    const saved = Number(sessionStorage.getItem("hrwala-onboarding-step"));
    return Number.isInteger(saved) && saved >= 0 && saved < steps.length - 1 ? saved : 0;
  });

  function updateStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Only Personal Details is editable during this preview rollout.
    if (step !== 0) return;
    localStorage.setItem("hrwala-candidate-draft", JSON.stringify(draft));
    selectStep(1);
  }

  function selectStep(index: number) {
    if (index < 0 || index >= steps.length - 1) return;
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
          value={step === 0 ? draft[name] || "" : ""}
          onChange={event => setDraft(current => ({ ...current, [name]: event.target.value }))}
          disabled={step !== 0}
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
          <label className="dashboard-mobile-navigation">
            <span>Dashboard section</span>
            <select aria-label="Dashboard section" defaultValue="My Profile">
              {sidebarItems.map((item, index) => (
                <option key={item} value={item} disabled={index > 0}>
                  {item}{index > 0 ? " — Coming soon" : ""}
                </option>
              ))}
            </select>
          </label>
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
          <form className="dashboard-step-form" onSubmit={updateStep}>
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
            ) : (
              <div className="dashboard-secondary-step">
                <p className="dashboard-preview-note">Preview only. These details will be available to complete soon.</p>
                {step === 1 && (
                  <>
                    {input("degree", "Highest Qualification", "text", "e.g. MBA, BS Software Engineering")}
                    {input("institution", "Institution", "text", "University or college")}
                    {input("graduationYear", "Completion Year", "text", "2024")}
                  </>
                )}
                {step === 2 && (
                  <>
                    {input("certification", "Certification", "text", "Certification name")}
                    {input("certificationProvider", "Awarding Body", "text", "Provider")}
                    {input("certificationYear", "Year", "text", "2025")}
                  </>
                )}
                {step === 3 && (
                  <>
                    {input("company", "Company", "text", "Current or previous company")}
                    {input("role", "Job Title", "text", "Your role")}
                    {input("experienceYears", "Years of Experience", "text", "e.g. 3 years")}
                  </>
                )}
                {step === 4 && input("expertise", "Area of Expertise", "text", "Your primary expertise")}
                {step === 5 && input("skills", "Skills", "text", "Separate skills with commas")}
                {step === 6 && input("profession", "Profession", "text", "e.g. HR Executive")}
              </div>
            )}

            <div className="dashboard-form-actions">
              <button type="submit" disabled={step !== 0}>Save &amp; Next</button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
