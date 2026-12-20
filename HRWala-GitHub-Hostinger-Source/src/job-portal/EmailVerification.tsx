import { useEffect, useRef, useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../supabase";
import AuthCaptcha, { captchaEnabled } from "./AuthCaptcha";

export default function EmailVerification({
  email,
  onVerified,
  onBack,
}: {
  email: string;
  onVerified: (user: User) => void;
  onBack: () => void;
}) {
  const [token, setToken] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaAttempt, setCaptchaAttempt] = useState(0);
  const [cooldown, setCooldown] = useState(60);
  const inFlight = useRef(false),
    finished = useRef(false);
  const complete = useRef(onVerified);
  complete.current = onVerified;
  function accept(user: User | null) {
    if (
      !finished.current &&
      user?.email_confirmed_at &&
      user.email?.toLowerCase() === email.toLowerCase()
    ) {
      finished.current = true;
      complete.current(user);
    }
  }
  useEffect(() => {
    const timer = window.setInterval(() => setCooldown((n) => Math.max(0, n - 1)), 1000);
    const check = () => {
      void supabase.auth.getUser().then(({ data }) => accept(data.user));
    };
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      // No async auth calls inside the auth callback lock.
      if (session?.user) window.setTimeout(check, 0);
    });
    window.addEventListener("focus", check);
    check();
    return () => {
      window.clearInterval(timer);
      data.subscription.unsubscribe();
      window.removeEventListener("focus", check);
    };
  }, [email]);
  async function verify(event: FormEvent) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setMessage("");
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: token.trim(),
        type: "email",
      });
      if (error) {
        setMessage("This code is invalid or has expired. Try again or request a new code.");
        return;
      }
      if (!data.session || !data.user?.email_confirmed_at) {
        setMessage("Verification could not be completed. Please try again.");
        return;
      }
      accept(data.user);
    } catch {
      setMessage("Unable to verify right now. Check your connection and try again.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  async function resend() {
    if (inFlight.current || cooldown) return;
    if (captchaEnabled && !captchaToken) {
      setMessage("Please complete the security verification before requesting another email.");
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: window.location.href, captchaToken },
      });
      if (error) {
        setMessage(
          error.status === 429
            ? "Please wait before requesting another email."
            : "Verification email could not be sent. Please try again shortly.",
        );
        return;
      }
      setCooldown(60);
      setMessage("A new verification email has been requested. Check your inbox and spam folder.");
    } catch {
      setMessage("Check your connection and try again.");
    } finally {
      setCaptchaToken("");
      setCaptchaAttempt((n) => n + 1);
      inFlight.current = false;
      setBusy(false);
    }
  }
  async function copyCode() {
    if (!token.trim()) {
      setCopyMessage("Enter the code first");
      return;
    }
    try {
      await navigator.clipboard.writeText(token.trim());
      setCopyMessage("Code copied");
    } catch {
      const field = document.getElementById("email-verification-code") as HTMLInputElement | null;
      field?.select();
      setCopyMessage("Select and copy your code");
    }
    window.setTimeout(() => setCopyMessage(""), 2200);
  }
  return (
    <section
      className="portal-login-form portal-verification"
      aria-labelledby="verify-email-heading"
    >
      <div className="portal-verification-brand">
        <img src="/assets/portal-account/signup-logo.png" alt="HRwala.net" />
        <span>Email verification</span>
      </div>
      <h2 id="verify-email-heading">Verify your email</h2>
      <p>
        Enter the verification code sent to <strong>{email}</strong>, or use the confirmation link
        in your email.
      </p>
      <form onSubmit={verify}>
        <label htmlFor="email-verification-code">Verification code</label>
        <div className="portal-otp-entry">
          <input
            id="email-verification-code"
            className="portal-otp-input"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6,10}"
            minLength={6}
            maxLength={10}
            required
            value={token}
            onChange={(e) => setToken(e.target.value.replace(/\D/g, ""))}
            placeholder="Enter your code"
          />
          <button
            className="portal-otp-copy"
            type="button"
            onClick={() => void copyCode()}
            aria-label="Copy verification code"
            title="Copy code"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="8" y="8" width="12" height="12" rx="2" />
              <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
            </svg>
          </button>
        </div>
        {copyMessage && (
          <p className="portal-otp-copy-status" role="status">
            {copyMessage}
          </p>
        )}
        <button className="portal-login-submit" type="submit" disabled={busy}>
          {busy ? "Please wait..." : "Verify email"}
        </button>
      </form>
      {message && (
        <p role="status" aria-live="polite">
          {message}
        </p>
      )}
      <AuthCaptcha key={captchaAttempt} onToken={setCaptchaToken} />
      <button
        className="portal-verification-link"
        type="button"
        disabled={busy || cooldown > 0}
        onClick={() => void resend()}
      >
        {cooldown ? `Resend email in ${cooldown}s` : "Resend verification email"}
      </button>
      <button className="portal-verification-link" type="button" disabled={busy} onClick={onBack}>
        Use a different email
      </button>
    </section>
  );
}
