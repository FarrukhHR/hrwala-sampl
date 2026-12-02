import { useEffect, useState, type FormEvent } from "react";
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
import "./portal-login.css";

const assets = "/assets/portal-account/";
type AuthMode = "login" | "signup";

function readIntent() {
  return new URLSearchParams(window.location.search).get("intent") === "post" ? "post" : "find";
}

function readStoredDraft(key: string): Record<string, string> {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}

export default function PortalLoginPage({ initialMode = "login" }: { initialMode?: AuthMode }) {
  const intent = readIntent();
  const employer = intent === "post";
  const targetRole: PortalRole = employer ? "employer" : "candidate";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loginEmail, setLoginEmail] = useState(() => readRememberedLogin(targetRole).email);
  const [rememberMe, setRememberMe] = useState(() => readRememberedLogin(targetRole).remember);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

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
    void supabase.auth.getSession().then(({ data }) => {
      if (!active || !data.session?.user) return;
      const existingRole = resolveUserRole(data.session.user);
      if (existingRole && existingRole !== targetRole) {
        return;
      }
      if (data.session.user.email) {
        registerAccountRole(data.session.user.email, targetRole);
      }
      localStorage.setItem("hrwala-portal-role", targetRole);
      const destination = employer ? "/employer-dashboard" : "/dashboard";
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
      history.pushState({}, "", "/employer-dashboard");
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
      history.pushState({}, "", "/dashboard");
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

    setBusy(true);
    setMessage("");
    saveRememberedLogin(targetRole, email, rememberMe);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setBusy(false);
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
  }

  async function loginWithGoogle() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    localStorage.setItem("hrwala-portal-role", targetRole);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${employer ? "/employer-dashboard" : "/dashboard"}`,
      },
    });
    if (error) {
      setMessage(error.message);
      setBusy(false);
    }
  }

  function showAuthMode(nextMode: AuthMode) {
    setMessage("");
    const route = nextMode === "signup" ? "/signup" : "/login";
    history.pushState({}, "", `${route}${window.location.search}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function createProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") || "").trim();
    const companyName = String(fields.get("company") || "").trim();
    const fullName = String(fields.get("name") || "").trim();
    const password = String(fields.get("password") || "");
    const confirmation = String(fields.get("confirmPassword") || "");

    if (password !== confirmation) {
      setMessage("Passwords do not match.");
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

    setBusy(true);
    setMessage("");
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: employer
          ? { portal_role: "employer", company_name: companyName, full_name: companyName }
          : { portal_role: "candidate", full_name: fullName },
        emailRedirectTo: `${window.location.origin}/login?intent=${intent}`,
      },
    });
    setBusy(false);

    const alreadyRegistered =
      (error && /already.*(registered|exists|in use)/i.test(error.message)) ||
      (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0);

    if (alreadyRegistered) {
      setMessage("Account already exists with this email. Please log in.");
      return;
    }

    if (error) {
      setMessage(error.message);
      return;
    }

    registerAccountRole(email, targetRole);

    if (data.session) {
      if (employer) {
        localStorage.setItem("hrwala-portal-role", "employer");
        localStorage.setItem(
          "hrwala-employer-draft",
          JSON.stringify({ companyName, email }),
        );
        window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
        history.pushState({}, "", "/employer-dashboard");
      } else {
        localStorage.setItem("hrwala-portal-role", "candidate");
        localStorage.setItem(
          "hrwala-candidate-draft",
          JSON.stringify({ fullName, email }),
        );
        window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
        history.pushState({}, "", "/dashboard");
      }
      window.dispatchEvent(new PopStateEvent("popstate"));
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    setMessage("Account created! Please check your email to confirm your account, then log in.");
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
                    Email Address
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="Enter your email address"
                      required
                    />
                  </label>
                </div>

                {!employer && (
                  <label className="portal-cv-upload">
                    <input type="file" name="cv" accept=".pdf,.doc,.docx" />
                    <img src={`${assets}upload-cv.svg`} alt="" width="24" height="25" />
                    <strong>Upload CV</strong>
                    <span>Max upload size: 4 MB</span>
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
                <span>I agree to the Terms of Service and Privacy Policy</span>
              </label>

              <button className="portal-login-submit" type="submit" disabled={busy}>
                {busy ? "Creating Profile..." : "Create Profile"}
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
                Email Address
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={event => setLoginEmail(event.target.value)}
                  placeholder="Enter your email address"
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
              <button className="portal-login-submit" type="submit" disabled={busy}>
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
