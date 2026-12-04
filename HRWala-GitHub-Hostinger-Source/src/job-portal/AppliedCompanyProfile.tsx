import { useEffect, useState } from "react";
import EmployerProfile from "./EmployerProfile";
import { loadAppliedCompanyProfile, type AppliedCompanyProfile as Profile } from "./live-employers";
import "./candidate-company.css";

export default function AppliedCompanyProfile({ jobId, onClose, backLabel = "Back to applied jobs" }: { jobId: string; onClose: () => void; backLabel?: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setProfile(null);
    setError("");
    void loadAppliedCompanyProfile(jobId).then(result => {
      if (active) setProfile(result);
    }).catch(reason => {
      if (active) setError(reason instanceof Error ? reason.message : "Unable to load company profile.");
    });
    return () => { active = false; };
  }, [jobId, attempt]);

  return <section className="candidate-company" aria-label="Company profile">
    <button type="button" className="candidate-job-action" onClick={onClose} autoFocus>{backLabel}</button>
    {error ? <div role="alert"><p>{error}</p><button type="button" className="candidate-job-action" onClick={() => setAttempt(value => value + 1)}>Try again</button></div>
      : profile ? <EmployerProfile {...profile} /> : <p role="status">Loading company profile...</p>}
  </section>;
}
