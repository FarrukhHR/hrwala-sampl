import { lazyRoute } from "./lazy-route";
import { previousWorkingRoute, rememberWorkingRoute, safeRouteTarget } from "./route-recovery";
import RouteErrorBoundary from "./RouteErrorBoundary";
import RouteLoadingShell from "./RouteLoadingShell";
import PublicContentPage from "./PublicContentPage";
import { jobIdFromPath } from "./job-seo";
import JobLandingPage from "./JobLandingPage";
import { publicPages, cityPages, sectorPages } from "./public-content";
import AllJobsPage from "./AllJobsPage";
const AllCandidatesPage = lazyRoute(() => import("./AllCandidatesPage"));
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { registerPortalPwa } from "./pwa";
import "./site-overflow.css";
import JobPortalPage from "./JobPortalPage";
import SelectProfilePage from "./SelectProfilePage";
const PasswordRecoveryPage = lazyRoute(() => import("./PasswordRecoveryPage"));
const PortalLoginPage = lazyRoute(() => import("./PortalLoginPage"));
const CandidateDashboard = lazyRoute(() => import("./CandidateDashboard"));
const EmployerDashboard = lazyRoute(() => import("./EmployerDashboard"));
const AdminDashboard = lazyRoute(() => import("./AdminDashboard"));
const AdminSession = lazyRoute(() => import("./AdminSession"));
const SupportAdminPage = lazyRoute(() => import("./SupportAdminPage"));
const ManagementDashboard = lazyRoute(() => import("./ManagementDashboard"));
import { hasManagementReturnFlag } from "./management-api";
import { supabase, authStorageKey } from "../supabase";
import { hasStoredAuthSession, getVerifiedAuthUser } from "./auth-session";
import { resolveUserRole } from "./auth-role";
import { applyRouteSeo } from "./seo";
import { flushSync } from "react-dom";
const allJobsPath = (path: string) => /^\/jobs\/?$/.test(path);
const candidatesPath = (path: string) => /^\/candidates\/?$/.test(path);
const portalPath = (path: string) => /^\/job-portal\/?$/.test(path);
const discoverPath = (path: string) => /^\/discover\/?$/.test(path);
const isPortalRoute = (path: string) => path === "/" || portalPath(path);
const selectProfilePath = (path: string) => /^\/select-profile\/?$/.test(path);
const loginPath = (path: string) => /^\/login\/?$/.test(path);
const recoveryPath = (path: string) => /^\/(?:forgot-password|reset-password)\/?$/.test(path);
const signupPath = (path: string) => /^\/signup\/?$/.test(path);
const dashboardPath = (path: string) => /^\/dashboard\/?$/.test(path);
const employerDashboardPath = (path: string) => /^\/employer-dashboard\/?$/.test(path);
const supportAdminPath = (path: string) => /^\/support-admin\/?$/.test(path);
const managementDashboardPath = (path: string) => /^\/management-dashboard\/?$/.test(path);
const legacyLoginPath = (path: string) => /^\/job-portal\/login\/?$/.test(path);
function hasRememberedVerifiedSession() {
  try {
    const session = JSON.parse(localStorage.getItem(authStorageKey) || "null");
    return !!(
      session?.access_token &&
      session.user?.id &&
      session.user.email_confirmed_at &&
      Number(session.expires_at) > Date.now() / 1000
    );
  } catch {
    return false;
  }
}
function RouteReady() {
  useEffect(() => {
    rememberWorkingRoute();
  }, []);
  return null;
}
/** Wrap the existing <App /> once in main.tsx. Other routes keep the existing app. */
export default function JobPortalGate({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(() =>
    new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery" ||
    new URLSearchParams(window.location.search).get("type") === "recovery"
      ? "/reset-password"
      : window.location.pathname,
  );
  const routePath = path.length > 1 ? path.replace(/\/+$/, "") : path;
  const [employeePostNotice, setEmployeePostNotice] = useState(false);
  const [recoveryTarget, setRecoveryTarget] = useState("");
  useEffect(() => {
    const warmAuth = (event: Event) => {
      const target = event.target instanceof Element ? event.target.closest("a,button") : null;
      const href = target?.getAttribute("href") || "";
      if (
        /^\/(?:login|signup|select-profile)(?:[/?#]|$)/.test(href) ||
        /^(?:log in|login|sign in|sign up)$/i.test(target?.textContent?.trim() || "")
      )
        void import("./PortalLoginPage").catch(() => {});
    };
    document.addEventListener("pointerover", warmAuth, { passive: true });
    document.addEventListener("focusin", warmAuth);
    document.addEventListener("touchstart", warmAuth, { passive: true });
    return () => {
      document.removeEventListener("pointerover", warmAuth);
      document.removeEventListener("focusin", warmAuth);
      document.removeEventListener("touchstart", warmAuth);
    };
  }, []);

  useEffect(() => {
    if (legacyLoginPath(window.location.pathname)) {
      history.replaceState({}, "", `/login${window.location.search}${window.location.hash}`);
      setPath("/login");
    }
    const cleanupPwa = registerPortalPwa();
    let displayedPath = window.location.pathname;
    const update = () => {
      // Dashboard tab history changes only the section, not the page or header.
      if (window.location.pathname === displayedPath) return;
      displayedPath = window.location.pathname;
      const renderPage = () => {
        flushSync(() => setPath(window.location.pathname));
      };

      const transitionDocument = document as Document & {
        startViewTransition?: (callback: () => void) => unknown;
      };

      if (
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
        typeof transitionDocument.startViewTransition === "function"
      ) {
        transitionDocument.startViewTransition(renderPage);
      } else {
        renderPage();
      }
    };
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;

      const target = e.target instanceof Element ? e.target : null;
      const action = target?.closest<HTMLButtonElement>(".jp-hero-actions button");
      const actionLabel = action?.textContent?.trim();
      if (
        isPortalRoute(window.location.pathname) &&
        action &&
        !action.dataset.authenticatedAction &&
        (actionLabel === "Find a Job" || actionLabel === "Post a Job")
      ) {
        e.preventDefault();
        e.stopPropagation();
        const intent = actionLabel === "Find a Job" ? "find" : "post";
        void getVerifiedAuthUser().then((user) => {
          if (!isPortalRoute(window.location.pathname)) return;
          const activeRole = user
            ? resolveUserRole(user) ||
              (localStorage.getItem("hrwala-portal-role") === "employer" ? "employer" : "candidate")
            : null;

          if (activeRole) {
            if (intent === "find") {
              const search = document.querySelector<HTMLInputElement>(".jp-search input");
              search?.focus();
              search?.scrollIntoView({
                block: "center",
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "auto"
                  : "smooth",
              });
              return;
            }
            if (activeRole === "employer") {
              history.pushState({}, "", "/employer-dashboard?tab=job-post");
              update();
              window.scrollTo({ top: 0, behavior: "auto" });
            } else {
              setEmployeePostNotice(true);
            }
            return;
          }
          history.pushState({}, "", `/signup?intent=${intent}`);
          update();
          window.scrollTo({ top: 0, behavior: "auto" });
        });
        return;
      }
      const anchor = target?.closest<HTMLAnchorElement>("a[href]");

      if (
        anchor &&
        ((anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download"))
      )
        return;

      if (anchor) {
        const url = new URL(anchor.href, window.location.href);
        if (url.origin !== window.location.origin) return;

        if (
          isPortalRoute(window.location.pathname) &&
          url.pathname === "/" &&
          !url.search &&
          !url.hash
        ) {
          e.preventDefault();
          history.pushState({}, "", "/");
          update();
          window.scrollTo({ top: 0, behavior: "auto" });
          return;
        }

        if (!isPortalRoute(url.pathname)) return;
      } else {
        const button = target?.closest<HTMLElement>('button,[role="button"],[data-job-portal]');
        const label = (button?.getAttribute("aria-label") || button?.textContent || "").trim();
        const match =
          !!button &&
          (button.hasAttribute("data-job-portal") || /^(?:explore\s+)?job\s+portal$/i.test(label));

        if (!match) return;
      }

      e.preventDefault();

      if (isPortalRoute(window.location.pathname)) return;

      e.stopPropagation();
      history.pushState({}, "", "/");
      update();
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    window.addEventListener("popstate", update);
    document.addEventListener("click", onClick, true);
    return () => {
      cleanupPwa();
      window.removeEventListener("popstate", update);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
  useEffect(() => {
    applyRouteSeo(routePath);
    document.documentElement.classList.toggle(
      "hrwala-portal-active",
      publicPages.some((p) => p.path === routePath) ||
        [...cityPages, ...sectorPages].some((p) => p.path === routePath) ||
        /^\/jobs\/[^/]+$/.test(routePath) ||
        allJobsPath(routePath) ||
        candidatesPath(routePath) ||
        isPortalRoute(routePath) ||
        selectProfilePath(routePath) ||
        loginPath(routePath) ||
        signupPath(routePath) ||
        recoveryPath(routePath) ||
        dashboardPath(routePath) ||
        employerDashboardPath(routePath) ||
        supportAdminPath(routePath) ||
        managementDashboardPath(routePath) ||
        /^\/admin-(dashboard|session)\/?$/.test(routePath) ||
        legacyLoginPath(routePath),
    );
    return () => document.documentElement.classList.remove("hrwala-portal-active");
  }, [routePath]);
  const [authProblem, setAuthProblem] = useState(false);
  const [authRetry, setAuthRetry] = useState(0);
  const privatePage = employerDashboardPath(path) || dashboardPath(path);
  const [access, setAccess] = useState<"checking" | "allowed" | "denied">(() =>
    hasRememberedVerifiedSession() ? "allowed" : "checking",
  );
  useEffect(() => {
    let active = true;
    if (!privatePage) return;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const check = async () => {
      const user = await getVerifiedAuthUser();
      if (!active) return;
      if (user?.email_confirmed_at) {
        setAuthProblem(false);
        setAccess("allowed");
        return;
      }
      if (!user && hasStoredAuthSession()) {
        setAuthProblem(true);
        retryTimer = setTimeout(() => {
          if (active) void check();
        }, 10000);
        return;
      }
      setAccess("denied");
      if (dashboardPath(path) || employerDashboardPath(path)) {
        try {
          sessionStorage.setItem(
            "hrwala-post-login-redirect",
            `${window.location.pathname}${window.location.search}${window.location.hash}`,
          );
        } catch {
          // Ignore storage quota errors
        }
      }
      const intent = employerDashboardPath(path) || candidatesPath(routePath) ? "post" : "find";
      history.replaceState({}, "", `/login?intent=${intent}`);
      window.dispatchEvent(new PopStateEvent("popstate"));
    };
    void check();
    const { data } = supabase.auth.onAuthStateChange(() => {
      window.setTimeout(() => {
        if (active) void check();
      }, 0);
    });
    return () => {
      active = false;
      if (retryTimer) clearTimeout(retryTimer);
      data.subscription.unsubscribe();
    };
  }, [path, privatePage, authRetry]);
  if (privatePage && authProblem && access !== "allowed" && !hasRememberedVerifiedSession())
    return (
      <main className="auth-session-retry" role="status">
        <p>Your session is saved, but verification could not connect. Please retry.</p>
        <button
          type="button"
          onClick={() => {
            setAuthProblem(false);
            setAuthRetry((value) => value + 1);
          }}
        >
          Retry connection
        </button>
      </main>
    );
  if (privatePage && access !== "allowed" && !hasRememberedVerifiedSession())
    return <RouteLoadingShell />;
  return (
    <div className="hrwala-route" key={path}>
      <RouteErrorBoundary
        key={path}
        fallback={<JobPortalPage />}
        onFailure={() => {
          const failed = safeRouteTarget(location.pathname + location.search);
          const previous = previousWorkingRoute(failed);
          setRecoveryTarget(failed);
          history.replaceState({}, "", previous);
          setPath(new URL(previous, location.origin).pathname);
          window.setTimeout(() => window.dispatchEvent(new PopStateEvent("popstate")), 0);
        }}
      >
        <Suspense fallback={<RouteLoadingShell />}>
          {recoveryPath(path) ? (
            <PasswordRecoveryPage
              key={path}
              mode={path.startsWith("/reset-password") ? "reset" : "request"}
            />
          ) : publicPages.some((p) => p.path === routePath) ? (
            <PublicContentPage path={routePath} />
          ) : [...cityPages, ...sectorPages].some((p) => p.path === routePath) ? (
            <JobLandingPage path={routePath} />
          ) : /^\/jobs\/[^/]+$/.test(routePath) ? (
            <AllJobsPage sharedJobId={jobIdFromPath(routePath)} />
          ) : allJobsPath(routePath) ? (
            <AllJobsPage />
          ) : candidatesPath(routePath) ? (
            <AllCandidatesPage />
          ) : selectProfilePath(routePath) ? (
            <SelectProfilePage />
          ) : loginPath(path) || legacyLoginPath(path) ? (
            <PortalLoginPage />
          ) : signupPath(path) ? (
            <PortalLoginPage initialMode="signup" />
          ) : /^\/admin-dashboard\/?$/.test(routePath) ? (
            <AdminDashboard />
          ) : /^\/admin-session\/?$/.test(routePath) ? (
            <AdminSession />
          ) : supportAdminPath(routePath) ? (
            <SupportAdminPage />
          ) : managementDashboardPath(routePath) ? (
            <ManagementDashboard />
          ) : employerDashboardPath(path) ? (
            <EmployerDashboard />
          ) : dashboardPath(path) ? (
            <CandidateDashboard />
          ) : portalPath(path) || path === "/" ? (
            <JobPortalPage />
          ) : discoverPath(path) ? (
            children
          ) : (
            <main
              style={{
                minHeight: "100dvh",
                display: "grid",
                placeItems: "center",
                padding: "24px",
                background: "#f4f8ff",
                color: "#161f2e",
                fontFamily: "PortalPoppins, DashboardPoppins, system-ui, sans-serif",
              }}
            >
              <div
                style={{
                  maxWidth: 460,
                  width: "100%",
                  padding: "36px 28px",
                  borderRadius: 20,
                  background: "#fff",
                  border: "1px solid #d7e3f2",
                  textAlign: "center",
                  boxShadow: "0 12px 32px rgba(1,68,171,.08)",
                }}
              >
                <h1 style={{ margin: "0 0 10px", color: "#0144ab", fontSize: 28, fontWeight: 800 }}>
                  404 — Page Not Found
                </h1>
                <p style={{ margin: "0 0 22px", color: "#576780", fontSize: 15, lineHeight: 1.6 }}>
                  The page you requested does not exist on HRwala.net.
                </p>
                <div
                  style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}
                >
                  <a
                    href="/"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minHeight: 42,
                      padding: "0 18px",
                      borderRadius: 10,
                      background: "#0144ab",
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: 14,
                      textDecoration: "none",
                    }}
                  >
                    Go to Job Portal
                  </a>
                  <a
                    href="/discover"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minHeight: 42,
                      padding: "0 18px",
                      borderRadius: 10,
                      border: "1px solid #cbd7e7",
                      background: "#fff",
                      color: "#0144ab",
                      fontWeight: 800,
                      fontSize: 14,
                      textDecoration: "none",
                    }}
                  >
                    Explore HRwala
                  </a>
                </div>
              </div>
            </main>
          )}
          <RouteReady key={path} />
        </Suspense>
      </RouteErrorBoundary>
      {recoveryTarget && (
        <aside className="route-recovery-notice" role="status">
          <span>This section could not load. Please retry.</span>
          <button type="button" onClick={() => location.assign(recoveryTarget)}>
            Retry
          </button>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setRecoveryTarget("")}
          >
            &times;
          </button>
        </aside>
      )}
      {hasManagementReturnFlag() &&
        (dashboardPath(routePath) || employerDashboardPath(routePath)) && (
          <button
            type="button"
            className="mgmt-return-fab"
            onClick={() => {
              history.pushState({}, "", "/management-dashboard");
              window.dispatchEvent(new PopStateEvent("popstate"));
              window.scrollTo({ top: 0, behavior: "auto" });
            }}
          >
            &larr; Back to Management Dashboard
          </button>
        )}
      {employeePostNotice && (
        <div
          className="portal-role-dialog-backdrop"
          role="presentation"
          onClick={() => setEmployeePostNotice(false)}
        >
          <div
            className="portal-role-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="portal-role-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="portal-role-dialog-title">Employer account required</h2>
            <p>
              You are currently signed in as an employee. Posting a job is available from an
              employer account.
            </p>
            <button type="button" onClick={() => setEmployeePostNotice(false)}>
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
