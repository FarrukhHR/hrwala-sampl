import { useState, type FormEvent } from "react";
import SiteHeader from "../SiteHeader";
import "./portal-login.css";

const assets = "/assets/portal-account/";
type AuthMode = "login" | "signup";

function readIntent() {
  return new URLSearchParams(window.location.search).get("intent") === "post" ? "post" : "find";
}

export default function PortalLoginPage({ initialMode = "login" }: { initialMode?: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [message, setMessage] = useState("");
  const intent = readIntent();
  const employer = intent === "post";

  function unavailable(event?: FormEvent) {
    event?.preventDefault();
    setMessage("Account access will be available soon.");
  }

  function showAuthMode(nextMode: AuthMode) {
    setMode(nextMode);
    setMessage("");
    const route = nextMode === "signup" ? "/signup" : "/login";
    history.pushState({}, "", `${route}${window.location.search}`);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  const signup = mode === "signup";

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
                    />
                  </label>
                  <label className="portal-login-field">
                    Email Address
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="you@example.com"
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
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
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
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmation((value) => !value)}
                    aria-pressed={showConfirmation}
                  >
                    {showConfirmation ? "Hide" : "Show"}
                  </button>
                </span>
              </label>

              <label className="portal-signup-terms">
                <input type="checkbox" name="terms" />
                <span>I agree to the Terms of Service and Privacy Policy</span>
              </label>

              <button className="portal-login-submit" type="button" disabled>
                Create Profile
              </button>
              <p className="portal-login-switch">
                Already have an account?
                <button type="button" onClick={() => showAuthMode("login")}>
                  Log in
                </button>
              </p>
            </form>
          ) : (
            <form className="portal-login-form" onSubmit={unavailable}>
              <h2>Log in to HRwala</h2>
              <p className="portal-login-intro">Access your profile</p>
              <label className="portal-login-field">
                Email Address
                <input
                  type="email"
                  name="email"
                  autoComplete="off"
                  placeholder="you@example.com"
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
                    autoComplete="new-password"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </span>
              </label>
              <div className="portal-login-options">
                <label>
                  <input type="checkbox" name="remember" />
                  Remember me
                </label>
                <button type="button" onClick={() => unavailable()}>
                  Forgot password?
                </button>
              </div>
              <button className="portal-login-submit" type="submit" disabled>
                Log In
              </button>
              <button className="portal-login-google" type="button" disabled>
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

      {signup && <footer>© HRWala.net. All rights reserved.</footer>}
    </div>
  );
}
