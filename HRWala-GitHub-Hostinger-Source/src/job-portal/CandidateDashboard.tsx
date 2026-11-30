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
  const [step, setStep] = useState(Number(sessionStorage.getItem("hrwala-onboarding-step")) || 0);
  const [completed, setCompleted] = useState<Set<number>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem("hrwala-onboarding-completed") || "[]"));
    } catch {
      return new Set();
    }
  });
  const [notice, setNotice] = useState("");
  const onboardingComplete = completed.size === steps.length;

  function updateStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const draft = { ...readDraft(), step: String(step) };
    form.forEach((value, key) => {
      if (typeof value === "string") draft[key] = value;
    });
    localStorage.setItem("hrwala-candidate-draft", JSON.stringify(draft));

    const nextCompleted = new Set(completed);
    nextCompleted.add(step);
    setCompleted(nextCompleted);
    localStorage.setItem("hrwala-onboarding-completed", JSON.stringify([...nextCompleted]));

    if (step < steps.length - 1) {
      const next = step + 1;
      setStep(next);
      sessionStorage.setItem("hrwala-onboarding-step", String(next));
      setNotice("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setNotice("Profile setup complete. Your dashboard sections are now available.");
      sessionStorage.removeItem("hrwala-onboarding-step");
    }
  }

  function selectStep(index: number) {
    if (index > step && !completed.has(index - 1)) return;
    setStep(index);
    sessionStorage.setItem("hrwala-onboarding-step", String(index));
    setNotice("");
  }

  function input(name: string, label: string, type = "text", placeholder = "") {
    return (
      <label className="dashboard-field">
        <span>{label}</span>
        <input
          name={name}
          type={type}
          defaultValue={stored[name] || ""}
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
          <nav aria-label="Dashboard navigation">
            {sidebarItems.map((item, index) => (
              <button
                key={item}
                type="button"
                className={index === 0 ? "is-active" : ""}
                disabled={index > 0 && !onboardingComplete}
                title={index > 0 && !onboardingComplete ? "Complete your profile first" : undefined}
              >
                {item}
              </button>
            ))}
          </nav>
        </aside>

        <section className="dashboard-profile">
          <h2>Create Profile</h2>
          <div className="dashboard-steps" role="tablist" aria-label="Profile setup steps">
            {steps.map((name, index) => {
              const locked = index > step && !completed.has(index - 1);
              return (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={index === step}
                  className={`${index === step ? "is-active" : ""}${completed.has(index) ? " is-complete" : ""}`}
                  disabled={locked}
                  onClick={() => selectStep(index)}
                  title={locked ? "Complete the previous step first" : undefined}
                >
                  {name}
                </button>
              );
            })}
          </div>

          <form className="dashboard-step-form" onSubmit={updateStep}>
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
              {notice && <p className="dashboard-notice" role="status">{notice}</p>}
              <button type="submit">{step === steps.length - 1 ? "Complete Profile" : "Save & Next"}</button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
