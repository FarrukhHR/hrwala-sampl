import { getVerifiedAuthUser } from "./auth-session";
import { saveOAuthIntent, clearOAuthIntent } from "./auth-intent";
import { redirectPlatformAdmin } from "./admin-api";
import { loginManagementSession } from "./management-api";
import { readCvText } from "./cv-text";
import { completePendingAccountLink } from "./account-controls";
import { useEffect, useRef, useState, type FormEvent } from "react";
import AuthCaptcha, { captchaEnabled } from "./AuthCaptcha";
import SiteHeader from "../SiteHeader";
import { supabase } from "../supabase";
import {
  consumePendingAuthError,
  getOppositeRoleError,
  readRememberedLogin,
  registerAccountRole,
  resolveUserRole,
  saveRememberedLogin,
  type PortalRole,
} from "./auth-role";
import { saveCandidateCvs } from "./candidate-cv-storage";
import type { CvDraft } from "./cv-profile-parser";
import { validateRoleEmail } from "./email-validation";
import { validNewPassword, PASSWORD_REQUIREMENTS, passwordErrorMessage } from "./password-policy";
import "./portal-login.css";

const assets = "/assets/portal-account/";
type AuthMode = "login" | "signup";

function readIntent() {
  return new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get(
    "intent",
  ) === "post"
    ? "post"
    : "find";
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

export default function PortalLoginPage({
  initialMode = "login",
  initialIntent,
}: {
  initialMode?: AuthMode;
  initialIntent?: "find" | "post";
}) {
  const intent = initialIntent || readIntent();
  const employer = intent === "post";
  const targetRole: PortalRole = employer ? "employer" : "candidate";
  const employerDestination =
    new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get("next") ===
    "job-post"
      ? "/employer-dashboard?tab=job-post"
      : "/employer-dashboard";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loginEmail, setLoginEmail] = useState(() =>
    typeof window !== "undefined" && new URLSearchParams(window.location.search).has("link")
      ? ""
      : readRememberedLogin(targetRole).email,
  );
  const [rememberMe, setRememberMe] = useState(() => readRememberedLogin(targetRole).remember);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginErrorKind, setLoginErrorKind] = useState<"missing-account" | "wrong-password" | "">(
    "",
  );
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvReading, setCvReading] = useState(false);
  const [cvScanNotice, setCvScanNotice] = useState("");
  const cvReadVersion = useRef(0);
  const cvAutofill = useRef<CvDraft>({});
  const cvAiRequest = useRef<AbortController | null>(null);
  useEffect(() => () => cvAiRequest.current?.abort(), []);
  const [cvError, setCvError] = useState(false);
  const [message, setMessage] = useState(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("password") === "updated"
      ? "Password updated. Please log in with your new password."
      : "",
  );
  const [busy, setBusy] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaAttempt, setCaptchaAttempt] = useState(0);
  const signupInFlight = useRef(false);
  useEffect(() => {
    const remembered = readRememberedLogin(targetRole);
    setLoginEmail(new URLSearchParams(window.location.search).has("link") ? "" : remembered.email);
    setRememberMe(remembered.remember);
    setLoginPassword("");
  }, [targetRole]);

  useEffect(() => {
    const pendingError = consumePendingAuthError();
    if (pendingError) {
      setMessage(pendingError);
      return;
    }
    let active = true;
    void getVerifiedAuthUser().then(async (user) => {
      const data = { user };
      if (!active || !data.user || !data.user.email_confirmed_at) return;
      if (await redirectPlatformAdmin(data.user)) return;
      const metaRole = data.user.user_metadata?.portal_role;
      if (metaRole !== "candidate" && metaRole !== "employer") {
        return;
      }
      const existingRole = resolveUserRole(data.user);
      if (existingRole && existingRole !== targetRole) {
        return;
      }
      if (sessionStorage.getItem("hrwala-account-link")) {
        try {
          await completePendingAccountLink();
        } catch (error) {
          if (active)
            setMessage(
              error instanceof Error ? error.message : "Could not link accounts. Please try again.",
            );
          return;
        }
        if (!active) return;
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

  function forgotPassword() {
    history.pushState(
      { recoveryEmail: loginEmail.trim() },
      "",
      `/forgot-password?intent=${intent}`,
    );
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  function syncDraftOnAuth(
    resolvedEmail: string,
    fullName: string,
    userCompanyName = "",
    role: PortalRole = targetRole,
  ) {
    if (role === "employer") {
      localStorage.setItem("hrwala-portal-role", "employer");
      const existing = readStoredDraft("hrwala-employer-draft");
      const existingOwner = String(existing.accountEmail || existing.email || "").toLowerCase();
      const sameAccount = Boolean(existingOwner) && existingOwner === resolvedEmail.toLowerCase();
      const companyName = (sameAccount && existing.companyName) || userCompanyName || fullName;
      localStorage.setItem(
        "hrwala-employer-draft",
        JSON.stringify({
          ...(sameAccount ? existing : {}),
          companyName,
          email: (sameAccount && existing.email) || resolvedEmail,
          accountEmail: resolvedEmail.toLowerCase(),
        }),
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
        JSON.stringify({
          ...(sameAccount ? existing : {}),
          fullName: resolvedName,
          email: resolvedEmail,
        }),
      );
      window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
      history.pushState(
        {},
        "",
        readPostLoginRedirect("candidate", true) || pendingJobReturnUrl() || "/dashboard",
      );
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

    if (captchaEnabled && !captchaToken) {
      setMessage("Please complete the security verification.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const mgmt = await loginManagementSession(email, password);
      if (mgmt.ok) {
        history.pushState({}, "", "/management-dashboard");
        window.dispatchEvent(new PopStateEvent("popstate"));
        window.scrollTo({ top: 0, behavior: "auto" });
        return;
      }
      const emailCheck =
        email.trim().toLowerCase() === "adminhrwala@gmail.com"
          ? { ok: true as const }
          : await validateRoleEmail(email, targetRole);
      if (!emailCheck.ok) {
        setBusy(false);
        setMessage(emailCheck.message);
        return;
      }

      saveRememberedLogin(targetRole, email, rememberMe);

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
        options: { captchaToken },
      });

      if (error) {
        setBusy(false);
        setLoginErrorKind("");
        if (error.code === "email_not_confirmed") {
          setMessage(
            "Email verification is temporarily disabled for new signups. This account still needs confirmation in Supabase before it can sign in.",
          );
          return;
        }
        if (
          error.code === "invalid_credentials" ||
          /invalid login credentials/i.test(error.message)
        ) {
          setMessage("Wrong password");
          setLoginErrorKind("wrong-password");
          return;
        }
        setMessage(passwordErrorMessage(error));
        return;
      }

      if (await redirectPlatformAdmin(data.user)) return;
      const existingRole = resolveUserRole(data.user);
      if (existingRole && existingRole !== targetRole) {
        if (sessionStorage.getItem("hrwala-account-link")) {
          setMessage(`Please sign in to your ${targetRole} account to link it.`);
          return;
        }
        const name = String(
          data.user?.user_metadata?.full_name || data.user?.user_metadata?.name || "",
        );
        registerAccountRole(data.user?.email || email, existingRole);
        saveRememberedLogin(existingRole, email, rememberMe);
        syncDraftOnAuth(
          data.user?.email || email,
          name,
          String(data.user?.user_metadata?.company_name || ""),
          existingRole,
        );
        return;
      }

      const resolvedRole = existingRole || targetRole;
      if (data.user && !data.user.user_metadata?.portal_role) {
        await supabase.auth.updateUser({ data: { portal_role: resolvedRole } }).catch(() => {});
      }

      await completePendingAccountLink();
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
      setCaptchaAttempt((n) => n + 1);
    }
  }

  async function loginWithGoogle() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    localStorage.setItem("hrwala-portal-role", targetRole);
    saveOAuthIntent(targetRole);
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
      clearOAuthIntent();
      setMessage(error.message);
      setBusy(false);
    }
  }

  function showAuthMode(nextMode: AuthMode) {
    setMessage("");
    setLoginPassword("");
    setCvFile(null);
    cvReadVersion.current += 1;
    cvAiRequest.current?.abort();
    cvAutofill.current = {};
    setCvReading(false);
    setCvError(false);
    const route = nextMode === "signup" ? "/signup" : "/login";
    history.pushState({}, "", `${route}${window.location.search}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function handleCvChange(file?: File) {
    if (!file) return;
    const version = ++cvReadVersion.current;
    cvAiRequest.current?.abort();
    const aiController = new AbortController();
    cvAiRequest.current = aiController;
    cvAutofill.current = {};
    setCvReading(false);
    setCvError(false);
    setMessage("");
    if (!/\.(pdf|docx)$/i.test(file.name) || file.size === 0 || file.size > 4 * 1024 * 1024) {
      setCvFile(null);
      setCvError(true);
      setMessage(
        "Please upload a readable PDF or Word (.docx) CV up to 4 MB. Convert older .doc files to .docx or PDF first.",
      );
      return;
    }
    setCvFile(file);
    setCvReading(true);
    setCvScanNotice("Preparing CV reader...");
    try {
      const scan = async () => {
        const [
          text,
          [{ parseCvText }, { applyExecutiveProfile }, { extractCvSections }, { profileCities }],
        ] = await Promise.all([
          readCvText(file, (message) => {
            if (version === cvReadVersion.current) setCvScanNotice(message);
          }),
          Promise.all([
            import("./cv-profile-parser"),
            import("./cv-executive-profile"),
            import("./cv-extra-sections"),
            import("./personal-details"),
          ]),
        ]);
        if (version !== cvReadVersion.current) return {};
        setCvScanNotice("Matching your profile fields...");
        await new Promise((resolve) => window.setTimeout(resolve, 0));
        if (text.trim().length < 20)
          throw new Error(
            "This CV has no readable text. Please upload a text-based PDF or DOCX CV.",
          );
        let extracted = parseCvText(text, profileCities, true);
        setCvScanNotice("Checking your CV fields with AI...");
        const { refineCvWithAI } = await import("./cv-ai");
        const refined = await refineCvWithAI(text, extracted, aiController.signal);
        if (version !== cvReadVersion.current) return {};
        extracted = refined.draft;
        setCvScanNotice(
          refined.enhanced
            ? "AI-assisted scan complete. Review your details."
            : "Standard scan complete. AI check unavailable; review your details.",
        );
        const sections = applyExecutiveProfile(text, extracted, extractCvSections(text));
        if (sections.length) extracted.cvSections = JSON.stringify(sections);
        if (!Object.keys(extracted).length)
          throw new Error(
            "No profile information could be identified in this CV. Please choose a readable CV with clear section headings.",
          );
        return extracted;
      };
      // Reader/worker chunks may take longer on a slow connection. Wait for
      // actual extraction rather than treating elapsed time as a scan failure.
      const extracted = await scan();
      if (version !== cvReadVersion.current) return;
      cvAutofill.current = { ...extracted, cvFetched: "true" };
      // Keep the completion notice that identifies AI-assisted or standard scanning.
    } catch (error) {
      if (version === cvReadVersion.current) {
        cvAutofill.current = {};
        setCvError(true);
        setCvScanNotice("Scan incomplete. Retry scanning or choose another readable CV.");
        setMessage(
          error instanceof Error &&
            /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk|module script/i.test(
              error.message,
            )
            ? "The website was updated while this page was open. Refresh the page once, then select your CV again."
            : error instanceof Error
              ? error.message
              : "Unable to scan this CV. Please retry or choose another file.",
        );
      }
    } finally {
      if (version === cvReadVersion.current) setCvReading(false);
    }
  }

  async function createProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || signupInFlight.current || cvReading) return;

    if (!employer && !cvFile) {
      setCvError(true);
      setMessage("Please upload your CV before creating your profile.");
      return;
    }
    if (!employer && cvAutofill.current.cvFetched !== "true") {
      setCvError(true);
      setMessage(
        "Please complete CV scanning before creating your profile. Retry scanning or upload a readable PDF or DOCX CV.",
      );
      return;
    }
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") || "")
      .trim()
      .toLowerCase();
    const companyName = String(fields.get("company") || "").trim();
    const fullName = String(fields.get("name") || "").trim();
    const password = String(fields.get("password") || "");
    const confirmation = String(fields.get("confirmPassword") || "");

    if (employer ? !companyName : !fullName) {
      setMessage(employer ? "Please enter your company name." : "Please enter your full name.");
      return;
    }

    if (!validNewPassword(password)) {
      setMessage(PASSWORD_REQUIREMENTS);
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

      // Browser role history can outlive an account deleted in Supabase.
      // Only the auth service can decide whether an email is registered.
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
      setCaptchaAttempt((n) => n + 1);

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
              : passwordErrorMessage(error),
        );
        return;
      }

      // A successful new signup starts a fresh draft, even when the same email
      // was previously used by a deleted account on this device.
      if (!employer) {
        if (cvFile) {
          try {
            await saveCandidateCvs(email, [cvFile]);
          } catch {
            /* Upload can be retried after verification. */
          }
        }
        const { mergeCvDraft } = await import("./cv-profile-parser");
        localStorage.setItem(
          "hrwala-candidate-draft",
          JSON.stringify({
            ...mergeCvDraft({ fullName, email }, cvAutofill.current, true),
            cvFetched: cvAutofill.current.cvFetched || "",
            fullName,
            email,
          }),
        );
      } else {
        localStorage.setItem(
          "hrwala-employer-draft",
          JSON.stringify({ companyName, email, accountEmail: email.toLowerCase() }),
        );
      }
      if (!data.session || !data.user?.email_confirmed_at) {
        setMessage(
          "OTP entry is disabled for now, but account creation is still waiting for Supabase email confirmation. In Supabase, open Authentication → Sign In / Providers → Email and turn off Confirm email, then new accounts can go straight to Create Profile.",
        );
        return;
      }
      syncDraftOnAuth(email, employer ? companyName : fullName, companyName);
    } catch {
      setMessage(
        "We could not reach the signup service. Please check your connection and try again.",
      );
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

          {signup ? (
            <form
              className={`portal-login-form portal-signup-form${employer ? " is-employer" : ""}`}
              onSubmit={(event) => void createProfile(event)}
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
                    Email Address
                    <input
                      type="email"
                      id="login-email"
                      name="email"
                      autoComplete="email"
                      placeholder={"Enter your email (e.g. name@gmail.com)"}
                      required
                    />
                  </label>
                </div>

                {!employer && (
                  <label
                    className={`portal-cv-upload${cvFile ? " is-uploaded" : ""}${cvError ? " is-error" : ""}${cvReading ? " is-scanning" : ""}`}
                  >
                    <input
                      type="file"
                      name="cv"
                      disabled={busy || cvReading}
                      aria-required="true"
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={(event) => {
                        const selected = event.target.files?.[0];
                        event.target.value = "";
                        void handleCvChange(selected);
                      }}
                    />
                    {cvReading ? (
                      <span className="portal-cv-scanning" role="status">
                        <span className="portal-cv-scan-document" aria-hidden="true" />
                        <strong>Scanning CV...</strong>
                        <small>{cvScanNotice || "Preparing your CV..."}</small>
                      </span>
                    ) : cvFile ? (
                      <>
                        {!cvError && (
                          <span className="portal-cv-upload-check" aria-hidden="true">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                              <path
                                d="m5 12 4 4L19 6"
                                stroke="white"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                        )}
                        <strong>{cvError ? "CV scan incomplete" : "CV Uploaded"}</strong>
                        <span className="portal-cv-filename" title={cvFile.name}>
                          {cvFile.name}
                        </span>
                        <small role="status">{cvScanNotice || "Click to change"}</small>
                      </>
                    ) : (
                      <>
                        <img src={`${assets}upload-cv.svg`} alt="" width="24" height="25" />
                        <strong>
                          Upload CV <span className="portal-cv-required">*</span>
                        </strong>
                        <span>Max 4 MB</span>
                      </>
                    )}
                  </label>
                )}
                {!employer && (
                  <p className="portal-cv-ai-note">
                    CV text is processed with AI to help autofill your profile. Please review all
                    details before saving.
                  </p>
                )}
                {!employer && cvFile && cvError && !cvReading && (
                  <button
                    type="button"
                    className="portal-cv-retry"
                    disabled={busy}
                    onClick={() => void handleCvChange(cvFile)}
                  >
                    Retry CV scanning
                  </button>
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
                    onClick={() => setShowPassword((value) => !value)}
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
                    onClick={() => setShowConfirmation((value) => !value)}
                    aria-label={
                      showConfirmation ? "Hide confirm password" : "Show confirm password"
                    }
                    aria-pressed={showConfirmation}
                  >
                    {showConfirmation ? "Hide" : "Show"}
                  </button>
                </span>
              </label>

              <label className="portal-signup-terms">
                <input type="checkbox" name="terms" required />
                <span>
                  I agree to the{" "}
                  <a href="/terms" target="_blank" rel="noopener noreferrer">
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
                    Privacy Policy
                  </a>
                </span>
              </label>

              <AuthCaptcha key={`${initialMode}:${captchaAttempt}`} onToken={setCaptchaToken} />
              <button
                className="portal-login-submit"
                type="submit"
                disabled={busy || cvReading || (captchaEnabled && !captchaToken)}
              >
                {busy ? "Creating Profile..." : cvReading ? "Scanning CV..." : "Create Profile"}
              </button>
              {message && (
                <p
                  className={`portal-login-message${message === "Password updated. Please log in with your new password." ? " is-success" : ""}`}
                  role="status"
                >
                  {message}
                </p>
              )}
              <p className="portal-login-switch">
                Already have an account?
                <button type="button" onClick={() => showAuthMode("login")}>
                  Log in
                </button>
              </p>
            </form>
          ) : (
            <form
              className="portal-login-form"
              autoComplete={rememberMe ? "on" : "off"}
              onSubmit={(event) => void login(event)}
            >
              <h2>Log in to HRwala</h2>
              <p className="portal-login-intro">Access your profile</p>
              <label className="portal-login-field">
                Email Address
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(event) => {
                    setLoginEmail(event.target.value);
                    if (loginErrorKind === "missing-account") {
                      setLoginErrorKind("");
                      setMessage("");
                    }
                  }}
                  placeholder={"Enter your email (e.g. name@gmail.com)"}
                  required
                />
              </label>
              <label className="portal-login-field">
                Password
                <span className="portal-login-password">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="login-password"
                    name="password"
                    aria-label="Password"
                    aria-invalid={loginErrorKind === "wrong-password"}
                    className={loginErrorKind === "wrong-password" ? "has-login-error" : undefined}
                    autoComplete={rememberMe ? "current-password" : "off"}
                    value={loginPassword}
                    onChange={(event) => {
                      setLoginPassword(event.target.value);
                      if (loginErrorKind) {
                        setLoginErrorKind("");
                        setMessage("");
                      }
                    }}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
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
                    onChange={(event) => {
                      const nextChecked = event.target.checked;
                      setRememberMe(nextChecked);
                      if (!nextChecked) {
                        setLoginPassword("");
                      }
                      saveRememberedLogin(targetRole, loginEmail, nextChecked);
                    }}
                  />
                  Remember me
                </label>
                <button type="button" onClick={forgotPassword}>
                  Forgot password?
                </button>
              </div>
              <AuthCaptcha key={`${initialMode}:${captchaAttempt}`} onToken={setCaptchaToken} />
              <button
                className="portal-login-submit"
                type="submit"
                disabled={busy || (captchaEnabled && !captchaToken)}
              >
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
                <p
                  className={`portal-login-message${message === "Password updated. Please log in with your new password." ? " is-success" : ""}`}
                  role="status"
                >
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
