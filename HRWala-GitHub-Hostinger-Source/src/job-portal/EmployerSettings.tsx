import AccountSwitch from "./AccountSwitch";
import { deleteCurrentAccount } from "./account-controls";
import AlertChannels from "./AlertChannels";
import MessagingPreferences from "./MessagingPreferences";
import { useState, type FormEvent } from "react";
import { supabase } from "../supabase";
import { signOutCurrentAccount } from "./auth-session";
import AuthCaptcha, { captchaEnabled } from "./AuthCaptcha";
import {
  PREFS_UPDATED_EVENT,
  readEmployerPrefs,
  type EmployerPrefs as EmployerSettingsData,
} from "./dashboard-prefs";
import "./employer-settings.css";

type NotificationKey = "newApplications" | "candidateMessages" | "interviewUpdates" | "jobListingExpiry";

const STORAGE_KEY = "hrwala-employer-settings";

const notificationRows: Array<{
  key: NotificationKey;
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

const readEmployerSettings = readEmployerPrefs;

export default function EmployerSettings({
  mode,
  employerEmail,
}: {
  mode: "settings" | "privacy";
  employerEmail: string;
}) {
  const [settings, setSettings] = useState<EmployerSettingsData>(readEmployerSettings);
  const [notice, setNotice] = useState<{ error: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [deleteBusy,setDeleteBusy]=useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaAttempt, setCaptchaAttempt] = useState(0);

  function savePatch(patch: Partial<EmployerSettingsData>, message = "Settings saved.") {
    const next = { ...readEmployerSettings(), ...patch };
    setSettings(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(PREFS_UPDATED_EVENT));
      setNotice({ error: false, text: message });
    } catch {
      setNotice({ error: true, text: "Settings updated for this session." });
    }
  }

  async function changePassword() {
    if (busy || (captchaEnabled && !captchaToken)) return;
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
      const { data, error: userError } = await supabase.auth.getUser();
      if (userError || !data.user?.email) { setNotice({ error: true, text: "Please sign in again to change your password." }); return; }
      const { error } = await supabase.auth.resetPasswordForEmail(data.user.email, {
        redirectTo: `${window.location.origin}/reset-password?intent=post`,
        captchaToken,
      });
      setNotice(
        error
          ? { error: true, text: error.message }
          : { error: false, text: "Password reset link sent to your email." },
      );
    } catch {
      setNotice({ error: true, text: "Could not send password reset email. Please try again." });
    } finally {
      setCaptchaToken("");
      setCaptchaAttempt(n => n + 1);
      setBusy(false);
    }
  }

  async function submitChangeEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    const email = newEmail.trim();
    if (!email) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ email });
      if (error) {
        setNotice({ error: true, text: error.message });
        return;
      }
      setNotice({
        error: false,
        text: "Confirmation links sent to your old and new email addresses.",
      });
      setEditingEmail(false);
      setNewEmail("");
    } catch {
      setNotice({ error: true, text: "Could not update your email address. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setNotice(null);
    await signOutCurrentAccount();
    history.pushState({}, "", "/");
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  async function deleteAccount() {
    if(deleteBusy)return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      setNotice(null);
      return;
    }
    setDeleteBusy(true);
    try { await deleteCurrentAccount(); } catch(error) { setNotice({error:true,text:error instanceof Error?error.message:"Account deletion failed."}); } finally {setDeleteBusy(false);}
  }

  if (mode === "privacy") {
    return (
      <section className="employer-settings is-privacy" aria-label="Account and Privacy">
        <h2>Account</h2>
        <AccountSwitch role="employer" />
        <div className="esettings-divider" aria-hidden="true" />

        <div className="esettings-email-section">
          <div className="esettings-password-row is-email-header">
            <div>
              <h3>Change Your Email Address</h3>
              <p>Enter the new email address you’d like to use for your HRwala account.</p>
            </div>
            <button
              type="button"
              className="esettings-email-btn"
              aria-expanded={editingEmail}
              onClick={() => {
                setEditingEmail(current => !current);
                setNotice(null);
              }}
            >
              Change Email
            </button>
          </div>

          {editingEmail ? (
            <form className="esettings-email-form" onSubmit={event => void submitChangeEmail(event)}>
              <input
                type="email"
                aria-label="New email address"
                value={newEmail}
                placeholder="new-email@example.com"
                required
                onChange={event => setNewEmail(event.target.value)}
              />
              <button type="submit" className="esettings-email-save" disabled={busy}>
                {busy ? "Sending..." : "Save Email"}
              </button>
              <button
                type="button"
                className="esettings-email-cancel"
                onClick={() => {
                  setEditingEmail(false);
                  setNewEmail("");
                }}
              >
                Cancel
              </button>
            </form>
          ) : null}
        </div>

        <section className="esettings-section" aria-label="Company Profile Visibility">
          <h3>Company Profile Visibility</h3>
          <p>Choose who can view your company profile.</p>
          <div className="esettings-radio-group">
            {[
              ["everyone", "Everyone"],
              ["candidates", "Signed-in candidates"],
            ].map(([value, label]) => (
              <label key={value} className="esettings-radio-option">
                <input
                  type="radio"
                  name="companyVisibility"
                  checked={settings.companyVisibility === value}
                  onChange={() =>
                    savePatch(
                      { companyVisibility: value as EmployerSettingsData["companyVisibility"] },
                      "Visibility preference saved.",
                    )
                  }
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="esettings-manage" aria-label="Manage Account">
          <h3>Manage Account</h3>
          <div className="esettings-account-actions">
            <button type="button" className="esettings-signout" onClick={() => void signOut()}>
              Sign Out
            </button>
            <button type="button" className="esettings-delete" disabled={deleteBusy} onClick={()=>void deleteAccount()}>
              {deleteBusy ? "Deleting..." : confirmDelete ? "Confirm permanent deletion" : "Delete Account"}
            </button>
          </div>
          {confirmDelete ? (
            <p className="esettings-delete-warning">
              This permanently deletes your account and its data.
            </p>
          ) : null}
        </section>

        {notice ? (
          <p className={`esettings-notice${notice.error ? " is-error" : ""}`} role="status">
            {notice.text}
          </p>
        ) : null}
      </section>
    );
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
          disabled={busy || (captchaEnabled && !captchaToken)}
          onClick={() => void changePassword()}
        >
          {busy ? "Sending..." : "Change Password"}
        </button>
      </div>

      <AuthCaptcha key={captchaAttempt} onToken={setCaptchaToken} />
      <section className="esettings-notifications" aria-label="Hiring Notifications">
        <div className="esettings-notifications-head">
          <h3>Hiring Notifications</h3>
          <span className="esettings-email-col">Enabled</span>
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
                  onChange={event => savePatch({ [row.key]: event.target.checked })}
                />
                <span aria-hidden="true" />
              </span>
            </label>
          ))}
        </div>
      </section>

      <AlertChannels />
      <MessagingPreferences
        conversationNotifications={settings.conversationNotifications}
        notificationSound={settings.notificationSound}
        enterToSend={settings.enterToSend}
        onChange={patch => savePatch(patch)}
      />

      {notice ? (
        <p className={`esettings-notice${notice.error ? " is-error" : ""}`} role="status">
          {notice.text}
        </p>
      ) : null}
    </section>
  );
}
