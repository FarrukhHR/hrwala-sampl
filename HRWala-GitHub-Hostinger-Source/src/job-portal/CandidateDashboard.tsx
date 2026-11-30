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
  const mobileSteps = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !mobileMenu.current?.contains(event.target) && mobileMenu.current) {
        mobileMenu.current.open = false;
      }
      if (event.target instanceof Node && !mobileSteps.current?.contains(event.target) && mobileSteps.current) {
        mobileSteps.current.open = false;
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && mobileMenu.current?.open) {
        mobileMenu.current.open = false;
        mobileMenu.current.querySelector("summary")?.focus();
      }
      if (event.key === "Escape" && mobileSteps.current?.open) {
        mobileSteps.current.open = false;
        mobileSteps.current.querySelector("summary")?.focus();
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
        localStorage.setItem("hrwala-candidate-draft", JSON.stringify(authenticatedDraft));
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
  const [step, setStep] = useState(() => {
    const saved = Number(sessionStorage.getItem("hrwala-onboarding-step"));
    return Number.isInteger(saved) && saved >= 0 && saved < steps.length ? saved : 0;
  });

  function updateStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    localStorage.setItem("hrwala-candidate-draft", JSON.stringify(draft));
    if (step < steps.length - 1) {
      selectStep(step + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function selectStep(index: number) {
    if (index < 0 || index >= steps.length) return;
    setStep(index);
    sessionStorage.setItem("hrwala-onboarding-step", String(index));
    if (mobileSteps.current) mobileSteps.current.open = false;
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
              <p>Dashboard sections</p>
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
          <details className="dashboard-mobile-steps" ref={mobileSteps}>
            <summary>
              <strong>{steps[step]}</strong>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <div className="dashboard-mobile-step-list">
              {steps.map((name, index) => (
                <button
                  key={name}
                  type="button"
                  className={index === step ? "is-current" : index < step ? "is-complete" : ""}
                  disabled={index > step}
                  onClick={() => selectStep(index)}
                >
                  <span>{index + 1}</span>
                  {name}
                </button>
              ))}
            </div>
          </details>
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
              <button type="submit">{step === steps.length - 1 ? "Complete Profile" : "Save & Next"}</button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
