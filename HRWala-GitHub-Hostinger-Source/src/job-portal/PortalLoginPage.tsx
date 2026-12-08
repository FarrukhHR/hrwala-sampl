import { useEffect, useRef, useState, type FormEvent } from "react";
import EmailVerification from "./EmailVerification";
import AuthCaptcha, { captchaEnabled } from "./AuthCaptcha";
import SiteHeader from "../SiteHeader";
import { supabase } from "../supabase";
import {
  consumePendingAuthError,
  getOppositeRoleError,
  getRegisteredAccountRole,
  readRememberedLogin,
  registerAccountRole,
  resolveUserRole,
  saveRememberedLogin,
  type PortalRole,
} from "./auth-role";
import { saveCandidateCvs } from "./candidate-cv-storage";
import { parseCvText, mergeCvDraft, type CvDraft } from "./cv-profile-parser";
import { profileCities } from "./personal-details";
import { validateRoleEmail } from "./email-validation";
import "./portal-login.css";

const assets = "/assets/portal-account/";
type AuthMode = "login" | "signup";

function readIntent() {
  return new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get("intent") === "post" ? "post" : "find";
}

function pendingJobReturnUrl() {
  try {
    const jobUrl = sessionStorage.getItem("hrwala-return-url");
    return jobUrl?.startsWith("/jobs") ? jobUrl : "";
  } catch {
    return "";
  }
}

function readPostLoginRedirect(role: PortalRole, consume: boolean): string {
  try {
    const target = sessionStorage.getItem("hrwala-post-login-redirect") || "";
    const valid =
      role === "employer"
        ? target.startsWith("/employer-dashboard")
        : target.startsWith("/dashboard");
    if (!valid) return "";
    if (consume) sessionStorage.removeItem("hrwala-post-login-redirect");
    return target;
  } catch {
    return "";
  }
}

function readStoredDraft(key: string): Record<string, string> {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}

export default function PortalLoginPage({ initialMode = "login", initialIntent }: { initialMode?: AuthMode; initialIntent?: "find" | "post" }) {
  const intent = initialIntent || readIntent();
  const employer = intent === "post";
  const targetRole: PortalRole = employer ? "employer" : "candidate";
  const employerDestination = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get("next") === "job-post"
    ? "/employer-dashboard?tab=job-post" : "/employer-dashboard";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loginEmail, setLoginEmail] = useState(() => readRememberedLogin(targetRole).email);
  const [rememberMe, setRememberMe] = useState(() => readRememberedLogin(targetRole).remember);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvReading, setCvReading] = useState(false);
  const [cvNotice, setCvNotice] = useState("");
  const cvReadVersion = useRef(0);
  const cvAutofill = useRef<CvDraft>({});
  const [cvError, setCvError] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaAttempt, setCaptchaAttempt] = useState(0);
  const signupInFlight = useRef(false);
  const pendingKey = `hrwala-pending-verification:${targetRole}`;
  const [verificationEmail, setVerificationEmail] = useState(() => {
    try { return sessionStorage.getItem(pendingKey) || ""; } catch { return ""; }
  });
  function awaitVerification(email: string) {
    sessionStorage.setItem(pendingKey, email);
    setVerificationEmail(email); setMessage("");
  }


  useEffect(() => {
    const remembered = readRememberedLogin(targetRole);
    setLoginEmail(remembered.email);
    setRememberMe(remembered.remember);
  }, [targetRole]);

  useEffect(() => {
    const pendingError = consumePendingAuthError();
    if (pendingError) {
      setMessage(pendingError);
      return;
    }
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (!active || !data.user || !data.user.email_confirmed_at) return;
      const existingRole = resolveUserRole(data.user);
      if (existingRole && existingRole !== targetRole) {
        return;
      }
      if (data.user.email) {
        registerAccountRole(data.user.email, targetRole);
      }
      localStorage.setItem("hrwala-portal-role", targetRole);
      const destination =
        readPostLoginRedirect(targetRole, true) ||
        (employer ? employerDestination : pendingJobReturnUrl() || "/dashboard");
      history.replaceState({}, "", destination);
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    return () => {
      active = false;
    };
  }, [employer, targetRole]);

  function unavailable(event?: FormEvent) {
    event?.preventDefault();
    setMessage("Please enter your email on Sign Up / Account Settings, or contact hello@hrwala.net.");
  }

  function syncDraftOnAuth(resolvedEmail: string, fullName: string, userCompanyName = "") {
    if (employer) {
      localStorage.setItem("hrwala-portal-role", "employer");
      const existing = readStoredDraft("hrwala-employer-draft");
      const sameAccount =
        typeof existing.email === "string" &&
        existing.email.toLowerCase() === resolvedEmail.toLowerCase();
      const companyName = (sameAccount && existing.companyName) || userCompanyName || fullName;
      localStorage.setItem(
        "hrwala-employer-draft",
        JSON.stringify({ ...(sameAccount ? existing : {}), companyName, email: resolvedEmail }),
      );
      window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
      history.pushState({}, "", readPostLoginRedirect("employer", true) || employerDestination);
    } else {
      localStorage.setItem("hrwala-portal-role", "candidate");
      const existing = readStoredDraft("hrwala-candidate-draft");
      const sameAccount =
        typeof existing.email === "string" &&
        existing.email.toLowerCase() === resolvedEmail.toLowerCase();
      const resolvedName = (sameAccount && existing.fullName) || fullName;
      localStorage.setItem(
        "hrwala-candidate-draft",
        JSON.stringify({ ...(sameAccount ? existing : {}), fullName: resolvedName, email: resolvedEmail }),
      );
      window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
      history.pushState({}, "", readPostLoginRedirect("candidate", true) || pendingJobReturnUrl() || "/dashboard");
    }
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") || "").trim();
    const password = String(fields.get("password") || "");
    const localRole = getRegisteredAccountRole(email);

    if (localRole && localRole !== targetRole) {
      setMessage(getOppositeRoleError(localRole, targetRole));
      return;
    }

    if (captchaEnabled && !captchaToken) {
      setMessage("Please complete the security verification.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const emailCheck = await validateRoleEmail(email, targetRole);
      if (!emailCheck.ok) {
        setBusy(false);
        setMessage(emailCheck.message);
        return;
      }

      saveRememberedLogin(targetRole, email, rememberMe);

      const { data, error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } });

      if (error) {
        setBusy(false);
        if (error.code === "email_not_confirmed") { awaitVerification(email); return; }
        setMessage(error.message);
        return;
      }

      const existingRole = resolveUserRole(data.user);
      if (existingRole && existingRole !== targetRole) {
        await supabase.auth.signOut();
        localStorage.removeItem("hrwala-portal-role");
        window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
        setBusy(false);
        setMessage(getOppositeRoleError(existingRole, targetRole));
        return;
      }

      if (!existingRole && data.user) {
        await supabase.auth.updateUser({ data: { portal_role: targetRole } }).catch(() => {});
      }

      const resolvedEmail = data.user?.email || email;
      registerAccountRole(resolvedEmail, targetRole);
      setBusy(false);

      const fullName =
        (data.user?.user_metadata?.full_name as string | undefined) ||
        (data.user?.user_metadata?.name as string | undefined) ||
        "";
      const companyName = (data.user?.user_metadata?.company_name as string | undefined) || "";
      syncDraftOnAuth(resolvedEmail, fullName, companyName);
    } catch {
      setMessage("Unable to sign in. Check your connection and try again.");
    } finally {
      setBusy(false);
      setCaptchaToken("");
      setCaptchaAttempt(n => n + 1);
    }
  }

  async function loginWithGoogle() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    localStorage.setItem("hrwala-portal-role", targetRole);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${
          readPostLoginRedirect(targetRole, false) ||
          (employer ? employerDestination : pendingJobReturnUrl() || "/dashboard")
        }`,
      },
    });
    if (error) {
      setMessage(error.message);
      setBusy(false);
    }
  }

  function showAuthMode(nextMode: AuthMode) {
    setMessage("");
    setCvFile(null);
    cvReadVersion.current += 1;
    cvAutofill.current = {};
    setCvReading(false);
    setCvNotice("");
    setCvError(false);
    const route = nextMode === "signup" ? "/signup" : "/login";
    history.pushState({}, "", `${route}${window.location.search}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function handleCvChange(file?: File) {
    if (!file) return;
    const version = ++cvReadVersion.current;
    cvAutofill.current = {};
    setCvNotice("");
    setCvReading(false);
    setCvError(false);
    setMessage("");
    if (!/\.(pdf|doc|docx)$/i.test(file.name) || file.size === 0 || file.size > 4 * 1024 * 1024) {
      setCvFile(null);
      setCvError(true);
      setMessage("Please upload a valid PDF or Word CV (.pdf, .doc, .docx) up to 4 MB.");
      return;
    }
    setCvFile(file);
    setCvReading(true);
    try {
      const { readCvText } = await import("./cv-text");
      const extracted = parseCvText(await readCvText(file), profileCities);
      if (version !== cvReadVersion.current) return;
      cvAutofill.current = extracted;
      setCvNotice(Object.keys(extracted).some(key => key !== "email")
        ? "CV details are ready to autofill your profile. Please review them in My Profile; missing details will stay blank."
        : "No profile details could be identified in this CV. You can still create your profile and enter them manually.");
    } catch (error) {
      if (version === cvReadVersion.current) {
        const detail = error instanceof Error ? error.message : "";
        setCvNotice(/fake worker|dynamically imported module|module script/i.test(detail)
          ? "Your CV is selected, but autofill could not load. Please refresh and select it again, or continue and enter your details manually."
          : detail || "CV autofill is unavailable for this file. You can still enter your details manually.");
      }
    } finally {
      if (version === cvReadVersion.current) setCvReading(false);
    }
  }

  async function createProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || signupInFlight.current || cvReading) return;

    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") || "").trim().toLowerCase();
    const companyName = String(fields.get("company") || "").trim();
    const fullName = String(fields.get("name") || "").trim();
    const password = String(fields.get("password") || "");
    const confirmation = String(fields.get("confirmPassword") || "");

    if (employer ? !companyName : !fullName) {
      setMessage(employer ? "Please enter your company name." : "Please enter your full name.");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmation) {
      setMessage("Passwords do not match.");
      return;
    }

    if (captchaEnabled && !captchaToken) {
      setMessage("Please complete the security verification.");
      return;
    }
    signupInFlight.current = true;
    setBusy(true);
    setMessage("");
    try {
      const emailCheck = await validateRoleEmail(email, targetRole);
      if (!emailCheck.ok) {
        setMessage(emailCheck.message);
        return;
      }

      const existingLocalRole = getRegisteredAccountRole(email);
      if (existingLocalRole && existingLocalRole !== targetRole) {
        setMessage(getOppositeRoleError(existingLocalRole, targetRole));
        return;
      }
      if (existingLocalRole === targetRole) {
        setMessage("Account already exists with this email. Please log in.");
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          captchaToken,
          data: employer
            ? { portal_role: "employer", company_name: companyName, full_name: companyName }
            : { portal_role: "candidate", full_name: fullName },
          emailRedirectTo: `${window.location.origin}/login?intent=${intent}`,
        },
      });

      setCaptchaToken("");
      setCaptchaAttempt(n => n + 1);

      const alreadyRegistered =
        (error && /already.*(registered|exists|in use)/i.test(error.message)) ||
        (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0);

      if (alreadyRegistered) {
        setMessage("Account already exists with this email. Please log in.");
        return;
      }

      if (error) {
        setMessage(
          error.code === "over_email_send_rate_limit" || /email rate limit/i.test(error.message)
            ? "We could not reach the signup service cleanly right now. Please try again shortly, or log in if you already registered."
            : error.status === 429
              ? "Too many requests. Please wait a moment before trying again."
              : error.message,
        );
        return;
      }

      if (!employer && cvFile) {
        try { await saveCandidateCvs(email, [cvFile]); } catch { /* Upload can be retried after verification. */ }
        const existing = readStoredDraft("hrwala-candidate-draft");
        const ownDraft = existing.email?.toLowerCase() === email ? existing : {};
        // Persist before email verification, which may reload the page.
        localStorage.setItem("hrwala-candidate-draft", JSON.stringify({
          ...mergeCvDraft({ ...ownDraft, fullName, email }, cvAutofill.current),
          fullName, email,
        }));
      }
      if (!data.session || !data.user?.email_confirmed_at) {
        awaitVerification(email);
        return;
      }
      syncDraftOnAuth(email, employer ? companyName : fullName, companyName);
    } catch {
      setMessage("We could not reach the signup service. Please check your connection and try again.");
    } finally {
      signupInFlight.current = false;
      setBusy(false);
    }
  }

  const signup = initialMode === "signup";

  return (
    <div
      className={`portal-login-page${signup ? " is-signup" : ""}`}
      data-node-id={signup ? "622:40" : "622:2"}
    >
      <div className="design-page portal-shared-header">
        <SiteHeader logoSrc={signup ? `${assets}signup-logo.png` : undefined} />
      </div>

      <main className="portal-login-main">
        <img
          className="portal-login-photo"
          src={`${assets}${signup ? "signup-professionals.png" : "professionals.png"}`}
          alt={signup ? "Three HRwala professionals" : "Chef, engineer and healthcare professional"}
        />

        <section className="portal-login-content" aria-labelledby="portal-login-heading">
          <h1 id="portal-login-heading">
            {signup ? (
              <>
                Put Your <span>Talent Forward</span>
              </>
            ) : (
              <>
                Your Next Move <span>Starts Here</span>
              </>
            )}
          </h1>
          <p className="portal-login-tagline">
            {signup
              ? "Your skills could be exactly what someone is looking for. Let them be seen."
              : "Bring what you’ve learned to a role that challenges you to grow."}
          </p>

          {verificationEmail ? <EmailVerification email={verificationEmail} onBack={() => {
            sessionStorage.removeItem(pendingKey); setVerificationEmail("");
          }} onVerified={user => {
            sessionStorage.removeItem(pendingKey);
            syncDraftOnAuth(user.email || verificationEmail, String(user.user_metadata?.full_name || ""), String(user.user_metadata?.company_name || ""));
          }} /> : signup ? (
            <form
              className={`portal-login-form portal-signup-form${employer ? " is-employer" : ""}`}
              onSubmit={event => void createProfile(event)}
            >
              <h2>Create Your HRwala Profile</h2>
              <p className="portal-login-intro">
                {employer
                  ? "Start building your company profile."
                  : "Start building your HRwala profile."}
              </p>

              <div className="portal-signup-contact">
                <div className="portal-signup-fields">
                  <label className="portal-login-field">
                    {employer ? "Company Name" : "Full Name"}
                    <input
                      type="text"
                      name={employer ? "company" : "name"}
                      autoComplete={employer ? "organization" : "name"}
                      placeholder={employer ? "Enter your company name" : "Enter your full name"}
                      required
                    />
                  </label>
                  <label className="portal-login-field">
                    {employer ? "Email Address" : "Personal Email Address"}
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder={
                        employer
                          ? "Enter your email (e.g. name@gmail.com)"
                          : "Enter your personal email (e.g. name@gmail.com)"
                      }
                      required
                    />
                  </label>
                </div>

                {!employer && (
                  <label
                    className={`portal-cv-upload${cvFile ? " is-uploaded" : ""}${cvError ? " is-error" : ""}`}
                  >
                    <input
                      type="file"
                      name="cv"
                      disabled={busy}
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={event => {
                        const selected = event.target.files?.[0];
                        event.target.value = "";
                        void handleCvChange(selected);
                      }}
                    />
                    {cvFile ? (
                      <>
                        <span className="portal-cv-upload-check" aria-hidden="true">✓</span>
                        <strong>Uploaded</strong>
                        <span className="portal-cv-filename" title={cvFile.name}>{cvFile.name}</span>
                        <small>Click to change</small>
                      </>
                    ) : (
                      <>
                        <img src={`${assets}upload-cv.svg`} alt="" width="24" height="25" />
                        <strong>Upload CV</strong>
                        <span>Max 4 MB</span>
                      </>
                    )}
                  </label>
                )}
              </div>

              <label className="portal-login-field">
                Password
                <span className="portal-login-password">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    aria-label="Password"
                    autoComplete="new-password"
                    placeholder="Create a password"
                    minLength={6}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(value => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </span>
              </label>

              <label className="portal-login-field">
                Confirm Password
                <span className="portal-login-password">
                  <input
                    type={showConfirmation ? "text" : "password"}
                    name="confirmPassword"
                    aria-label="Confirm password"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    minLength={6}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmation(value => !value)}
                    aria-label={showConfirmation ? "Hide confirm password" : "Show confirm password"}
                    aria-pressed={showConfirmation}
                  >
                    {showConfirmation ? "Hide" : "Show"}
                  </button>
                </span>
              </label>

              <label className="portal-signup-terms">
                <input type="checkbox" name="terms" required />
                <span>I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a> and <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a></span>
              </label>

              {(cvReading || cvNotice) && <p className="portal-login-message portal-cv-notice" role="status" aria-live="polite">{cvReading ? "Reading your CV for profile autofill..." : cvNotice}</p>}
              <AuthCaptcha key={`${initialMode}:${captchaAttempt}`} onToken={setCaptchaToken} />
              <button className="portal-login-submit" type="submit" disabled={busy || cvReading || (captchaEnabled && !captchaToken)}>
                {busy ? "Creating Profile..." : cvReading ? "Reading CV..." : "Create Profile"}
              </button>
              {message && <p className="portal-login-message" role="status">{message}</p>}
              <p className="portal-login-switch">
                Already have an account?
                <button type="button" onClick={() => showAuthMode("login")}>
                  Log in
                </button>
              </p>
            </form>
          ) : (
            <form className="portal-login-form" onSubmit={event => void login(event)}>
              <h2>Log in to HRwala</h2>
              <p className="portal-login-intro">Access your profile</p>
              <label className="portal-login-field">
                {employer ? "Email Address" : "Personal Email Address"}
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={event => setLoginEmail(event.target.value)}
                  placeholder={
                    employer
                      ? "Enter your email (e.g. name@gmail.com)"
                      : "Enter your personal email (e.g. name@gmail.com)"
                  }
                  required
                />
              </label>
              <label className="portal-login-field">
                Password
                <span className="portal-login-password">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    aria-label="Password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(value => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </span>
              </label>
              <div className="portal-login-options">
                <label>
                  <input
                    type="checkbox"
                    name="remember"
                    checked={rememberMe}
                    onChange={event => {
                      const nextChecked = event.target.checked;
                      setRememberMe(nextChecked);
                      saveRememberedLogin(targetRole, loginEmail, nextChecked);
                    }}
                  />
                  Remember me
                </label>
                <button type="button" onClick={() => unavailable()}>
                  Forgot password?
                </button>
              </div>
              <AuthCaptcha key={`${initialMode}:${captchaAttempt}`} onToken={setCaptchaToken} />
              <button className="portal-login-submit" type="submit" disabled={busy || (captchaEnabled && !captchaToken)}>
                {busy ? "Logging in..." : "Log In"}
              </button>
              <button
                className="portal-login-google"
                type="button"
                onClick={() => void loginWithGoogle()}
                disabled={busy}
              >
                <img src={`${assets}google.svg`} alt="" />
                Log in with Google
              </button>
              <p className="portal-login-switch">
                New to HRwala?
                <button type="button" onClick={() => showAuthMode("signup")}>
                  Sign in
                </button>
              </p>
              {message && (
                <p className="portal-login-message" role="status">
                  {message}
                </p>
              )}
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
