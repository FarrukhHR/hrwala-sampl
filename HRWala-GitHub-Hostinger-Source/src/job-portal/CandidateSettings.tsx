import { useState, type FormEvent } from "react";
import { supabase } from "../supabase";
import {
  PREFS_UPDATED_EVENT,
  readCandidatePrefs,
  type CandidatePrefs as Settings,
} from "./dashboard-prefs";
import "./candidate-settings.css";

const readSettings = readCandidatePrefs;

export default function CandidateSettings({ mode }: { mode: "settings" | "privacy" }) {
  const [settings, setSettings] = useState<Settings>(readSettings);
  const [notice, setNotice] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  function save(next: Settings, message = "Settings saved.") {
    setSettings(next);
    localStorage.setItem("hrwala-settings", JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(PREFS_UPDATED_EVENT));
    setNotice(message);
  }

  async function changePassword() {
    setNotice("");
    const { error } = await supabase.auth.resetPasswordForEmail(
      JSON.parse(localStorage.getItem("hrwala-candidate-draft") || "{}").email || "",
      { redirectTo: `${window.location.origin}/login?intent=find` },
    );
    setNotice(error ? error.message : "Password reset link sent to your email.");
  }

  async function changeEmail(event: FormEvent) {
    event.preventDefault();
    if (!newEmail.trim()) return;
    const { error } = await supabase.auth.updateUser({ email: newEmail.trim() });
    setNotice(error ? error.message : "Confirmation links sent to your old and new email addresses.");
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      setNotice(error.message);
      return;
    }
    localStorage.removeItem("hrwala-portal-role");
    window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
    history.pushState({}, "", "/");
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  async function deleteAccount() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setNotice("Account deletion requires backend review. Please contact hello@hrwala.net to complete the request.");
  }

  if (mode === "privacy") {
    return <section className="candidate-settings" aria-label="Account and Privacy">
      <h2>Account &amp; Privacy</h2>
      <div className="candidate-settings-divider" />
      <form className="candidate-settings-row candidate-email-row" onSubmit={changeEmail}>
        <div><h3>Change Your Email Address</h3><p>Enter the new email address you'd like to use for your HRwala account.</p></div>
        <div className="candidate-email-control">
          <input type="email" value={newEmail} onChange={event => setNewEmail(event.target.value)} placeholder="new-email@example.com" aria-label="New email address" />
          <button type="submit">Change Email</button>
        </div>
      </form>
      <section className="candidate-settings-section">
        <h3>Profile Visibility</h3>
        <div className="candidate-radio-options">
          {[
            ["applications", "Only Employers I Apply to"],
            ["all", "All Employers"],
          ].map(([value, label]) => (
            <label key={value}>
              <input type="radio" checked={settings.visibility === value} onChange={() => save({ ...settings, visibility: value as Settings["visibility"] })} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </section>
      <section className="candidate-settings-section candidate-contact-settings">
        <div>
          <h3>Contact &amp; Privacy</h3>
          <p><strong>Show my phone number</strong></p>
          <p>Let employers you apply to see your phone number.</p>
        </div>
        <label className="candidate-toggle" aria-label="Show my phone number">
          <input type="checkbox" checked={settings.showPhone} onChange={event => save({ ...settings, showPhone: event.target.checked })} />
          <span />
        </label>
      </section>
      <section className="candidate-settings-section candidate-account-actions">
        <h3>Manage Account</h3>
        <div>
          <button type="button" className="candidate-signout" onClick={signOut}>Sign Out</button>
          <button type="button" className="candidate-delete" onClick={deleteAccount}>{confirmDelete ? "Request deletion again" : "Delete Account"}</button>
        </div>
        {confirmDelete && <p className="candidate-delete-warning">For security, account deletion is completed by HRwala support.</p>}
      </section>
      {notice && <p className="candidate-settings-notice" role="status">{notice}</p>}
    </section>;
  }

  return <section className="candidate-settings" aria-label="Settings">
    <h2>Settings</h2>
    <div className="candidate-settings-divider" />
    <section className="candidate-settings-row">
      <div><h3>Change Account Password</h3><p>Enter the new password you'd like to use for your HRwala account.</p></div>
      <button type="button" onClick={changePassword}>Change Password</button>
    </section>
    <section className="candidate-notifications">
      <div className="candidate-notifications-header">
        <h3>Notifications</h3>
        <span className="candidate-email-heading">Enabled</span>
      </div>
      {[
        ["application", "Application Updates"],
        ["interviews", "Interview Updates"],
        ["messages", "New Messages"],
      ].map(([key, label]) => (
        <label className="candidate-notification-row" key={key}>
          <span>{label}</span>
          <span className="candidate-toggle">
            <input type="checkbox" checked={settings[key as keyof Settings] as boolean} onChange={event => save({ ...settings, [key]: event.target.checked })} />
            <span />
          </span>
        </label>
      ))}
    </section>
    <section className="candidate-settings-section">
      <h3>In-app Sound &amp; Messaging</h3>
      <label className="candidate-notification-row">
        <span>Notification sound</span>
        <span className="candidate-toggle">
          <input
            type="checkbox"
            checked={settings.notificationSound}
            onChange={event =>
              save({ ...settings, notificationSound: event.target.checked })
            }
          />
          <span />
        </span>
      </label>
      <label className="candidate-notification-row">
        <span>Press Enter to send message</span>
        <span className="candidate-toggle">
          <input
            type="checkbox"
            checked={settings.enterToSend}
            onChange={event =>
              save({ ...settings, enterToSend: event.target.checked })
            }
          />
          <span />
        </span>
      </label>
    </section>
    <section className="candidate-settings-section candidate-alert-preferences">
      <h3>Job Alert Preferences</h3>
      <p>Email Frequency</p>
      <div className="candidate-radio-options">
        {(["Daily", "Weekly", "Off"] as const).map(value => (
          <label key={value}>
            <input type="radio" checked={settings.frequency === value} onChange={() => save({ ...settings, frequency: value })} />
            <span>{value}</span>
          </label>
        ))}
      </div>
    </section>
    {notice && <p className="candidate-settings-notice" role="status">{notice}</p>}
  </section>;
}
