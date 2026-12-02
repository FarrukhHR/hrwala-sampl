import { useState } from "react";
import { supabase } from "../supabase";
import "./employer-settings.css";

type EmployerNotificationSettings = {
  newApplications: boolean;
  candidateMessages: boolean;
  interviewUpdates: boolean;
  jobListingExpiry: boolean;
};

const STORAGE_KEY = "hrwala-employer-settings";

const defaultSettings: EmployerNotificationSettings = {
  newApplications: true,
  candidateMessages: false,
  interviewUpdates: true,
  jobListingExpiry: true,
};

const notificationRows: Array<{
  key: keyof EmployerNotificationSettings;
  title: string;
  description: string;
}> = [
  {
    key: "newApplications",
    title: "New applications",
    description: "When someone applies to one of your jobs.",
  },
  {
    key: "candidateMessages",
    title: "Candidate messages",
    description: "When a candidate sends you a message.",
  },
  {
    key: "interviewUpdates",
    title: "Interview updates",
    description: "When a candidate responds to an interview invitation.",
  },
  {
    key: "jobListingExpiry",
    title: "Job listing expiry",
    description: "Before a job listing closes to new applications.",
  },
];

function readEmployerSettings(): EmployerNotificationSettings {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { ...defaultSettings, ...(raw && typeof raw === "object" ? raw : {}) };
  } catch {
    return defaultSettings;
  }
}

export default function EmployerSettings({ employerEmail }: { employerEmail: string }) {
  const [settings, setSettings] = useState<EmployerNotificationSettings>(readEmployerSettings);
  const [notice, setNotice] = useState<{ error: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  function toggleSetting(key: keyof EmployerNotificationSettings, checked: boolean) {
    const next = { ...settings, [key]: checked };
    setSettings(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setNotice({ error: false, text: "Settings saved." });
    } catch {
      setNotice({ error: true, text: "Settings updated for this session." });
    }
  }

  async function changePassword() {
    setNotice(null);
    let fallbackEmail = "";
    try {
      const draft = JSON.parse(localStorage.getItem("hrwala-employer-draft") || "{}");
      if (typeof draft?.email === "string") fallbackEmail = draft.email.trim();
    } catch {
      fallbackEmail = "";
    }
    const email = employerEmail.trim() || fallbackEmail;
    if (!email) {
      setNotice({ error: true, text: "Please add your email address in Company Profile first." });
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login?intent=post`,
      });
      setNotice(
        error
          ? { error: true, text: error.message }
          : { error: false, text: "Password reset link sent to your email." },
      );
    } catch {
      setNotice({ error: true, text: "Could not send password reset email. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="employer-settings" aria-label="Settings">
      <h2>Settings</h2>
      <div className="esettings-divider" aria-hidden="true" />

      <div className="esettings-password-row">
        <div>
          <h3>Change Account Password</h3>
          <p>Enter the new password you’d like to use for your HRwala account.</p>
        </div>
        <button
          type="button"
          className="esettings-password-btn"
          disabled={busy}
          onClick={() => void changePassword()}
        >
          {busy ? "Sending..." : "Change Password"}
        </button>
      </div>

      <section className="esettings-notifications" aria-label="Hiring Notifications">
        <div className="esettings-notifications-head">
          <h3>Hiring Notifications</h3>
          <span className="esettings-email-col">Email</span>
        </div>

        <div className="esettings-list">
          {notificationRows.map(row => (
            <label className="esettings-row" key={row.key}>
              <span className="esettings-row-text">
                <strong>{row.title}</strong>
                <small>{row.description}</small>
              </span>
              <span className="esettings-toggle">
                <input
                  type="checkbox"
                  role="switch"
                  checked={settings[row.key]}
                  aria-label={`${row.title} email notifications`}
                  onChange={event => toggleSetting(row.key, event.target.checked)}
                />
                <span aria-hidden="true" />
              </span>
            </label>
          ))}
        </div>
      </section>

      {notice ? (
        <p className={`esettings-notice${notice.error ? " is-error" : ""}`} role="status">
          {notice.text}
        </p>
      ) : null}
    </section>
  );
}
