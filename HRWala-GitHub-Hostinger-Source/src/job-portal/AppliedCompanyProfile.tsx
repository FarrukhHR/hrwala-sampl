import { useEffect, useState } from "react";
import EmployerProfile from "./EmployerProfile";
import {
  loadAppliedCompanyProfile,
  type AppliedCompanyFallback,
  type AppliedCompanyProfile as Profile,
} from "./live-employers";
import "./candidate-company.css";

export default function AppliedCompanyProfile({
  jobId,
  fallback,
  onClose,
  backLabel = "Back to applied jobs",
}: {
  jobId: string;
  fallback?: AppliedCompanyFallback;
  onClose: () => void;
  backLabel?: string;
}) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setProfile(null);
    setError("");
    void loadAppliedCompanyProfile(jobId, fallback)
      .then((result) => {
        if (active) setProfile(result);
      })
      .catch((reason) => {
        if (active) {
          setError(reason instanceof Error ? reason.message : "Unable to load company profile.");
        }
      });
    return () => {
      active = false;
    };
  }, [jobId, fallback?.companyName, fallback?.city, fallback?.sector, attempt]);

  return (
    <section className="candidate-company" aria-label="Company profile">
      <div className="candidate-company-topbar">
        <button
          type="button"
          className="candidate-company-back"
          onClick={onClose}
          autoFocus
        >
          <span aria-hidden="true">&larr;</span>
          <span>{backLabel}</span>
        </button>
      </div>

      {error ? (
        <div className="candidate-company-error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="candidate-company-retry"
            onClick={() => setAttempt((value) => value + 1)}
          >
            Try again
          </button>
        </div>
      ) : profile ? (
        <EmployerProfile {...profile} />
      ) : (
        <div className="candidate-company-loading" role="status" aria-busy="true">
          <span className="candidate-company-skel-cover" />
          <div className="candidate-company-skel-body">
            <span className="candidate-company-skel-avatar" />
            <div className="candidate-company-skel-lines">
              <span />
              <span />
            </div>
          </div>
          <p>Loading company profile...</p>
        </div>
      )}
    </section>
  );
}
