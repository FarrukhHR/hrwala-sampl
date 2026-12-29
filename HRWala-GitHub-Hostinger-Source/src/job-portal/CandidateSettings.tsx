import { requestPasswordReset } from "./password-recovery";
import {
  loadActivityEmailPreferences,
  saveActivityEmailPreferences,
} from "./notification-preferences";
import { loadAlertRule, saveAlertRule } from "./alert-preferences";
import AccountSwitch from "./AccountSwitch";
import MessagingPreferences from "./MessagingPreferences";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../supabase";
import { signOutCurrentAccount } from "./auth-session";
import AuthCaptcha, { captchaEnabled } from "./AuthCaptcha";
import {
  loadCandidatePrivacy,
  saveCandidatePrivacy,
  type CandidatePrivacy,
} from "./candidate-privacy";
import {
  PREFS_UPDATED_EVENT,
  readCandidatePrefs,
  type CandidatePrefs as Settings,
} from "./dashboard-prefs";
import "./candidate-settings.css";

const readSettings = readCandidatePrefs;

export default function CandidateSettings({ mode }: { mode: "settings" | "privacy" }) {
  const [settings, setSettings] = useState<Settings>(readSettings);
  useEffect(() => {
    let active = true;
    void loadActivityEmailPreferences()
      .then((preferences) => {
        if (!active) return;
        if (!preferences) {
          const current = readCandidatePrefs();
          void saveActivityEmailPreferences({
            application_updates: current.application,
            message_updates: current.messages,
          }).catch(() => {});
        } else
          setSettings((current) => ({
            ...current,
            application: preferences.application_updates,
            messages: preferences.message_updates,
          }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const [notice, setNotice] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaAttempt, setCaptchaAttempt] = useState(0);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [privacyBusy, setPrivacyBusy] = useState(true);
  const [privacyLoaded, setPrivacyLoaded] = useState(false);
  const [privacyAttempt, setPrivacyAttempt] = useState(0);
  useEffect(() => {
    if (mode !== "privacy") return;
    let active = true;
    setPrivacyBusy(true);
    setPrivacyLoaded(false);
    void loadCandidatePrivacy()
      .then((privacy) => {
        if (active) {
          setSettings((current) => ({ ...current, ...privacy }));
          setPrivacyLoaded(true);
        }
      })
      .catch((error) => {
        if (active) setNotice(error.message);
      })
      .finally(() => {
        if (active) setPrivacyBusy(false);
      });
    return () => {
      active = false;
    };
  }, [mode, privacyAttempt]);
  async function changePrivacy(patch: Partial<CandidatePrivacy>) {
    if (privacyBusy || !privacyLoaded) return;
    const next = { ...settings, ...patch };
    setPrivacyBusy(true);
    setNotice("");
    try {
      await saveCandidatePrivacy(next);
      save(next, "Privacy settings saved.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Privacy settings could not be saved.");
    } finally {
      setPrivacyBusy(false);
    }
  }

  function save(next: Settings, message = "Settings saved.") {
    if (next.application !== settings.application || next.messages !== settings.messages)
      void saveActivityEmailPreferences({
        application_updates: next.application,
        message_updates: next.messages,
      }).catch((error) => setNotice(error.message));
    if (next.frequency !== settings.frequency)
      void loadAlertRule()
        .then((rule) =>
          saveAlertRule({
            ...rule,
            enabled: next.frequency === "Off" ? false : rule.enabled,
            frequency: next.frequency === "Weekly" ? "Weekly" : "Daily",
          }),
        )
        .catch((error) => setNotice(error.message));
    setSettings(next);
    localStorage.setItem("hrwala-settings", JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(PREFS_UPDATED_EVENT));
    setNotice(message);
  }

  async function changePassword() {
    if (passwordBusy || (captchaEnabled && !captchaToken)) return;
    setNotice("");
    setPasswordBusy(true);
    try {
      const { data, error: userError } = await supabase.auth.getUser();
      if (userError || !data.user?.email) {
        setNotice("Please sign in again to change your password.");
        return;
      }
      await requestPasswordReset(data.user.email, window.location.origin, "find", captchaToken);
      setNotice("Password reset email requested. Check your inbox and spam folder.");
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Unable to send the reset email. Check your connection and try again.",
      );
    } finally {
      setPasswordBusy(false);
      setCaptchaToken("");
      setCaptchaAttempt((n) => n + 1);
    }
  }

  async function changeEmail(event: FormEvent) {
    event.preventDefault();
    if (!newEmail.trim()) return;
    const { error } = await supabase.auth.updateUser({ email: newEmail.trim() });
    setNotice(
      error ? error.message : "Confirmation links sent to your old and new email addresses.",
    );
  }

  async function signOut() {
    await signOutCurrentAccount();
    history.pushState({}, "", "/");
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  async function deleteAccount() {
    setConfirmDelete(true);
  }

  if (mode === "privacy") {
    return (
      <section className="candidate-settings" aria-label="Account and Privacy">
        <h2>Account</h2>
        <div className="candidate-settings-divider" />
        <AccountSwitch role="candidate" />
        <div className="candidate-settings-divider" />
        <form className="candidate-settings-row candidate-email-row" onSubmit={changeEmail}>
          <div>
            <h3>Change Your Email Address</h3>
            <p>Enter the new email address you'd like to use for your HRwala account.</p>
          </div>
          <div className="candidate-email-control">
            <input
              type="email"
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
              placeholder="new-email@example.com"
              aria-label="New email address"
            />
            <button type="submit">Change Email</button>
          </div>
        </form>
        <section className="candidate-settings-section">
          <h3>Personal Details Visibility</h3>
          <p>
            Your professional profile is public. Choose who can view your personal and contact
            details below.
          </p>
          <div className="candidate-radio-options">
            {[
              ["applications", "Only Employers I Apply to"],
              ["all", "All Employers"],
            ].map(([value, label]) => (
              <label key={value}>
                <input
                  type="radio"
                  disabled={privacyBusy || !privacyLoaded}
                  checked={settings.visibility === value}
                  onChange={() =>
                    void changePrivacy({ visibility: value as Settings["visibility"] })
                  }
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </section>
        <section className="candidate-settings-section candidate-contact-settings">
          <div>
            <h3>Contact &amp; Privacy</h3>
            <p>
              <strong>Show my phone number</strong>
            </p>
            <p>Let employers you apply to see your phone number.</p>
          </div>
          <label className="candidate-toggle" aria-label="Show my phone number">
            <input
              type="checkbox"
              disabled={privacyBusy || !privacyLoaded}
              checked={settings.showPhone}
              onChange={(event) => void changePrivacy({ showPhone: event.target.checked })}
            />
            <span />
          </label>
        </section>
        <section className="candidate-settings-section candidate-account-actions">
          <h3>Manage Account</h3>
          <div>
            <button type="button" className="candidate-signout" onClick={signOut}>
              Sign Out
            </button>
            <button type="button" className="candidate-delete" onClick={() => void deleteAccount()}>
              Delete Account
            </button>
          </div>
          {confirmDelete && (
            <p className="candidate-delete-warning" role="alert">
              You cannot delete your profile as this feature is disabled by HRwala Team.
            </p>
          )}
        </section>
        {notice && (
          <p className="candidate-settings-notice" role="status">
            {notice}
          </p>
        )}
        {!privacyBusy && !privacyLoaded && (
          <button type="button" onClick={() => setPrivacyAttempt((n) => n + 1)}>
            Retry privacy settings
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="candidate-settings" aria-label="Settings">
      <h2>Settings</h2>
      <div className="candidate-settings-divider" />
      <section className="candidate-settings-row">
        <div>
          <h3>Change Account Password</h3>
          <p>Enter the new password you'd like to use for your HRwala account.</p>
        </div>
        <button
          type="button"
          disabled={passwordBusy || (captchaEnabled && !captchaToken)}
          onClick={() => void changePassword()}
        >
          {passwordBusy ? "Sending..." : "Change Password"}
        </button>
      </section>
      <AuthCaptcha key={captchaAttempt} onToken={setCaptchaToken} />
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
              <input
                type="checkbox"
                checked={settings[key as keyof Settings] as boolean}
                onChange={(event) => save({ ...settings, [key]: event.target.checked })}
              />
              <span />
            </span>
          </label>
        ))}
      </section>
      <MessagingPreferences
        conversationNotifications={settings.conversationNotifications}
        notificationSound={settings.notificationSound}
        enterToSend={settings.enterToSend}
        onChange={(patch) => save({ ...settings, ...patch })}
      />
      <section className="candidate-settings-section candidate-alert-preferences">
        <h3>Job Alert Preferences</h3>
        <p>Email Frequency</p>
        <div className="candidate-radio-options">
          {(["Daily", "Weekly", "Off"] as const).map((value) => (
            <label key={value}>
              <input
                type="radio"
                checked={settings.frequency === value}
                onChange={() => save({ ...settings, frequency: value })}
              />
              <span>{value}</span>
            </label>
          ))}
        </div>
      </section>
      {notice && (
        <p className="candidate-settings-notice" role="status">
          {notice}
        </p>
      )}
    </section>
  );
}
