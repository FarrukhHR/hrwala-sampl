import { useEffect, useRef, useState, type FormEvent } from "react";
import SiteHeader from "../SiteHeader";
import AuthCaptcha, { captchaEnabled } from "./AuthCaptcha";
import {
  establishRecoverySession,
  requestPasswordReset,
  saveRecoveryPassword,
  type RecoveryIntent,
} from "./password-recovery";
import { PASSWORD_REQUIREMENTS } from "./password-policy";
import "./portal-login.css";
import "./password-recovery.css";

export default function PasswordRecoveryPage({ mode }: { mode: "request" | "reset" }) {
  const [intent, setIntent] = useState<RecoveryIntent>(() =>
    new URLSearchParams(window.location.search).get("intent") === "post" ? "post" : "find",
  );
  const [email, setEmail] = useState(() => String(history.state?.recoveryEmail || ""));
  const [password, setPassword] = useState(""),
    [confirmation, setConfirmation] = useState("");
  const [show, setShow] = useState(false),
    [showConfirmation, setShowConfirmation] = useState(false);
  const [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false),
    [error, setError] = useState("");
  const [ready, setReady] = useState(mode === "request");
  const [captchaToken, setCaptchaToken] = useState(""),
    [captchaAttempt, setCaptchaAttempt] = useState(0);
  const recovery = useRef<ReturnType<typeof establishRecoverySession> | null>(null);
  useEffect(() => {
    if (mode !== "reset") return;
    let active = true;
    recovery.current ||= establishRecoverySession(window.location.href);
    void recovery.current
      .then((user) => {
        if (!active) return;
        const nextIntent = user.user_metadata?.portal_role === "employer" ? "post" : intent;
        setIntent(nextIntent);
        setReady(true);
        // Remove one-time credentials from the address bar/history after verification.
        history.replaceState({}, "", `/reset-password?intent=${nextIntent}`);
      })
      .catch((reason) => {
        if (active)
          setError(
            reason instanceof Error
              ? reason.message
              : "Unable to verify the reset link. Request a new one.",
          );
      });
    return () => {
      active = false;
    };
  }, [mode]);
  function navigate(path: string) {
    history.replaceState({}, "", path);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    if (mode === "request" && captchaEnabled && !captchaToken) {
      setError("Complete the security check first.");
      return;
    }
    if (mode === "reset" && !ready) return;
    setBusy(true);
    try {
      if (mode === "request") {
        await requestPasswordReset(email, window.location.origin, intent, captchaToken);
        setSent(true);
      } else {
        await saveRecoveryPassword(password, confirmation);
        setPassword("");
        setConfirmation("");
        navigate(`/login?intent=${intent}&password=updated`);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Please try again.");
    } finally {
      setBusy(false);
      if (mode === "request") {
        setCaptchaToken("");
        setCaptchaAttempt((value) => value + 1);
      }
    }
  }
  return (
    <div className="portal-login-page portal-recovery-page">
      <div className="design-page portal-shared-header">
        <SiteHeader logoSrc="/assets/portal-account/dashboard-logo.png" />
      </div>
      <main className="portal-recovery-main">
        <form className="portal-login-form portal-recovery-form" onSubmit={submit}>
          <h1>
            {sent
              ? "Check your email"
              : mode === "request"
                ? "Forgot password?"
                : "Set a new password"}
          </h1>
          <p className="portal-login-intro">
            {sent
              ? "If an account exists for this email, a password reset link will arrive shortly. Check your inbox and spam folder."
              : mode === "request"
                ? "Enter your account email to receive a reset link."
                : "Choose a new password for your HRWala account."}
          </p>
          {mode === "request" && !sent && (
            <>
              <label className="portal-login-field">
                Email address
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email address"
                  disabled={busy}
                />
              </label>
              <AuthCaptcha key={captchaAttempt} onToken={setCaptchaToken} />
              <button
                className="portal-login-submit"
                type="submit"
                disabled={busy || (captchaEnabled && !captchaToken)}
              >
                {busy ? "Sending reset email..." : "Send reset email"}
              </button>
            </>
          )}
          {mode === "request" && sent && (
            <button
              className="portal-login-submit"
              type="button"
              onClick={() => {
                setSent(false);
                setError("");
              }}
            >
              Resend or change email
            </button>
          )}
          {mode === "reset" && !ready && !error && (
            <p className="portal-recovery-status" role="status">
              Verifying your reset link...
            </p>
          )}
          {mode === "reset" && ready && (
            <>
              <label className="portal-login-field">
                New password
                <span className="portal-login-password">
                  <input
                    type={show ? "text" : "password"}
                    name="newPassword"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    maxLength={128}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    disabled={busy}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((value) => !value)}
                    aria-label={show ? "Hide new password" : "Show new password"}
                  >
                    {show ? "Hide" : "Show"}
                  </button>
                </span>
              </label>
              <p className="portal-recovery-hint">{PASSWORD_REQUIREMENTS}</p>
              <label className="portal-login-field">
                Confirm new password
                <span className="portal-login-password">
                  <input
                    type={showConfirmation ? "text" : "password"}
                    name="confirmPassword"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    maxLength={128}
                    value={confirmation}
                    onChange={(event) => setConfirmation(event.target.value)}
                    disabled={busy}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmation((value) => !value)}
                    aria-label={showConfirmation ? "Hide confirmation" : "Show confirmation"}
                  >
                    {showConfirmation ? "Hide" : "Show"}
                  </button>
                </span>
              </label>
              <button className="portal-login-submit" type="submit" disabled={busy}>
                {busy ? "Saving password..." : "Next"}
              </button>
            </>
          )}
          {error && (
            <p className="portal-recovery-error" role="alert">
              {error}
            </p>
          )}
          {mode === "reset" && error && !ready && (
            <button
              className="portal-login-submit"
              type="button"
              onClick={() => navigate(`/forgot-password?intent=${intent}`)}
            >
              Request a new reset link
            </button>
          )}
          {sent && (
            <button
              type="button"
              className="portal-recovery-link"
              onClick={() => {
                setSent(false);
                setError("");
              }}
            >
              Send another reset email
            </button>
          )}
          <button
            type="button"
            className="portal-recovery-link"
            disabled={busy}
            onClick={() => navigate(`/login?intent=${intent}`)}
          >
            Back to login
          </button>
        </form>
      </main>
    </div>
  );
}
