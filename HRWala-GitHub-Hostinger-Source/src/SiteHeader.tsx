import { checkPlatformAdmin } from "./job-portal/admin-api";
import { signOutCurrentAccount } from "./job-portal/auth-session";
import { createPortal } from "react-dom";
import "./site-header.css";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { resolveUserRole } from "./job-portal/auth-role";
import {
  loadProfilePhoto,
  profilePhotoUrl,
  storeProfilePhoto,
  dataUrlToFile,
} from "./job-portal/profile-photo";
import { supabase } from "./supabase";

export default function SiteHeader({ logoSrc = "/assets/b7c26.png" }: { logoSrc?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [pathname, setPathname] = useState(() =>
    typeof window === "undefined" ? "/" : window.location.pathname,
  );
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profileImage, setProfileImage] = useState("");
  const [imageReady, setImageReady] = useState(false);
  const [accountRoute, setAccountRoute] = useState<
    "/dashboard" | "/employer-dashboard" | "/admin-dashboard" | ""
  >("");
  const menuRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    let active = true;
    let refreshVersion = 0;

    const refreshHeaderSession = async () => {
      const version = ++refreshVersion;
      const isCurrent = () => active && version === refreshVersion;
      try {
        if (active) setPathname(window.location.pathname);
        const {
          data: { session },
        } = await supabase.auth.getSession();
        const user = session?.user;
        if (!isCurrent()) return;

        const storedRole = localStorage.getItem("hrwala-portal-role");
        if (!user) {
          setIsAuthenticated(false);
          setAccountRoute("");
          setImageReady(false);
          setProfileImage("");
          return;
        }

        if (user.app_metadata?.hrwala_platform_admin === true && (await checkPlatformAdmin())) {
          if (isCurrent()) {
            setIsAuthenticated(true);
            setAccountRoute("/admin-dashboard");
            setProfileImage("");
          }
          return;
        }

        const role =
          resolveUserRole(user) ||
          (storedRole === "employer" || window.location.pathname.startsWith("/employer-dashboard")
            ? "employer"
            : "candidate");

        setIsAuthenticated(true);
        setAccountRoute(role === "employer" ? "/employer-dashboard" : "/dashboard");

        const owner = user.email || "";
        const applyPhoto = (url: string) => {
          if (!isCurrent() || !url) return;
          setProfileImage((previous) => {
            if (previous !== url) setImageReady(false);
            return url;
          });
        };
        let cloudPhotoApplied = false;
        // Local preview and cloud lookup start together; neither waits on the other.
        void loadProfilePhoto(role === "employer" ? `employer-logo:${owner}` : owner)
          .then((photo) => (photo ? profilePhotoUrl(photo) : ""))
          .then((url) => {
            if (!cloudPhotoApplied) applyPhoto(url);
          })
          .catch(() => {});
        const field = role === "employer" ? "logo_data" : "photo_data";
        const table =
          role === "employer" ? "hrwala_employer_profiles" : "hrwala_candidate_profiles";
        const { data: profile, error } = await supabase
          .from(table)
          .select(field)
          .eq("id", user.id)
          .maybeSingle();
        if (!error && profile) {
          const url = String((profile as unknown as Record<string, unknown>)[field] || "");
          if (url) {
            cloudPhotoApplied = true;
            applyPhoto(url);
            const file = dataUrlToFile(url, "account-photo");
            if (file)
              void storeProfilePhoto(
                role === "employer" ? `employer-logo:${owner}` : owner,
                file,
              ).catch(() => {});
          }
        }
      } catch {
        /* Keep the cached photo during a temporary network failure. */
      }
    };

    const triggerRefresh = () => {
      void refreshHeaderSession();
    };

    const { data: authSubscription } = supabase.auth.onAuthStateChange(() => {
      window.setTimeout(triggerRefresh, 0);
    });

    triggerRefresh();
    window.addEventListener("storage", triggerRefresh);
    window.addEventListener("hrwala-profile-updated", triggerRefresh);
    window.addEventListener("popstate", triggerRefresh);

    return () => {
      active = false;
      authSubscription.subscription.unsubscribe();
      window.removeEventListener("storage", triggerRefresh);
      window.removeEventListener("hrwala-profile-updated", triggerRefresh);
      window.removeEventListener("popstate", triggerRefresh);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    menuRef.current?.querySelector<HTMLAnchorElement>(".site-mobile-menu a")?.focus();

    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        requestAnimationFrame(() => {
          menuRef.current?.querySelector<HTMLButtonElement>(".site-mobile-menu-button")?.focus();
        });
      }
    };

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const isJobPortalActive = pathname === "/" || /^\/job-portal\/?$/.test(pathname);
  const isDiscoverActive = /^\/discover(?:\/|$)/.test(pathname);
  const isDashboardPage = /^\/(?:dashboard|employer-dashboard|admin-dashboard)(?:\/|$)/.test(
    pathname,
  );

  useEffect(() => {
    if (!accountMenuOpen) return;
    const dismiss = (event: PointerEvent) => {
      if (
        event.target instanceof Element &&
        !accountMenuRef.current?.contains(event.target) &&
        !event.target.closest(".site-header-avatar")
      )
        setAccountMenuOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAccountMenuOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [accountMenuOpen]);

  async function confirmAccountSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    await signOutCurrentAccount();
    setConfirmSignOut(false);
    setAccountMenuOpen(false);
    setSigningOut(false);
    history.pushState({}, "", "/");
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function openAccount(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0)
      return;
    event.preventDefault();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const user = session?.user;
    const storedRole = localStorage.getItem("hrwala-portal-role");
    const role = user
      ? resolveUserRole(user) || (storedRole === "employer" ? "employer" : "candidate")
      : null;
    const target =
      user?.app_metadata?.hrwala_platform_admin === true && (await checkPlatformAdmin())
        ? "/admin-dashboard"
        : role === "employer"
          ? "/employer-dashboard"
          : role === "candidate"
            ? "/dashboard"
            : "/select-profile";
    setMenuOpen(false);
    if (window.location.pathname !== target) {
      history.pushState({}, "", target);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  return (
    <>
      <div className="absolute contents left-[-0.94px] top-[-1.94px]" data-node-id="413:617">
        <div
          className="absolute bg-white border-0 border-black border-solid h-[87px] left-0 top-[-1px] w-[1440px]"
          data-node-id="3:7"
        />

        <nav className="site-header-nav" aria-label="Primary navigation">
          <a
            href="/"
            aria-current={isJobPortalActive ? "page" : undefined}
            className={`[word-break:break-word] font-['Poppins:Medium'] leading-[normal] not-italic text-[15.059px] whitespace-nowrap design-header-link${isJobPortalActive ? " is-active" : ""}`}
            data-node-id="5:5"
          >
            Job Portal
          </a>

          <a
            href="/discover"
            aria-current={isDiscoverActive ? "page" : undefined}
            className={`[word-break:break-word] font-['Poppins:Medium'] leading-[normal] not-italic text-[15.059px] whitespace-nowrap design-header-link${isDiscoverActive ? " is-active" : ""}`}
            data-node-id="5:17"
          >
            Discover
          </a>
          <span
            className="site-header-coming"
            aria-label="Hoteliers100, coming soon"
            title="Coming soon"
          >
            Hoteliers100
          </span>
        </nav>
      </div>

      <a
        href="/"
        aria-label="HRWala home"
        className="absolute h-[56px] left-[72.06px] top-[20.06px] w-[190px] design-header-logo"
        data-node-id="469:14184"
        data-name="HRwala-full-blue-gold 1"
      >
        <img
          alt="HRwala.net"
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src={logoSrc}
        />
      </a>

      {!isAuthenticated && (
        <nav className="site-header-account-links" aria-label="Account type">
          <a href="/signup?intent=post">Companies</a>
          <span aria-hidden="true">/</span>
          <a href="/signup?intent=find">Candidates</a>
        </nav>
      )}

      {isAuthenticated && accountRoute ? (
        <a
          href={accountRoute || "/select-profile"}
          onClick={(event) => {
            event.preventDefault();
            setMenuOpen(false);
            setAccountMenuOpen((open) => !open);
          }}
          aria-label="Account options"
          aria-haspopup="menu"
          aria-expanded={accountMenuOpen}
          className={`absolute left-[1292.56px] size-[60px] top-[28.56px] site-header-avatar${menuOpen ? " is-menu-open" : ""}`}
          data-node-id="474:14188"
          data-name="Maroon blazer portrait on pale blue 1"
        >
          <span className="site-header-profile-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="4" />
              <path d="M4.5 21v-2.5A7.5 7.5 0 0 1 12 11a7.5 7.5 0 0 1 7.5 7.5V21" />
            </svg>
          </span>
          {profileImage ? (
            <img
              alt="Your profile"
              className={`site-header-profile-image${imageReady ? " is-ready" : ""}`}
              src={profileImage}
              onLoad={() => setImageReady(true)}
            />
          ) : null}
        </a>
      ) : (
        <a
          href={accountRoute || "/select-profile"}
          onClick={openAccount}
          aria-label={isAuthenticated ? "Open your dashboard" : "Select your profile"}
          className={`absolute left-[1292.56px] size-[60px] top-[28.56px] site-header-avatar${menuOpen ? " is-menu-open" : ""}`}
          data-node-id="474:14188"
          data-name="Maroon blazer portrait on pale blue 1"
        >
          <span className="site-header-profile-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="4" />
              <path d="M4.5 21v-2.5A7.5 7.5 0 0 1 12 11a7.5 7.5 0 0 1 7.5 7.5V21" />
            </svg>
          </span>
        </a>
      )}

      {isAuthenticated && accountRoute && (
        <div className="site-header-account-menu" ref={accountMenuRef}>
          {accountMenuOpen && (
            <div className="site-header-account-dropdown">
              {!isDashboardPage && (
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    history.pushState({}, "", accountRoute);
                    window.dispatchEvent(new PopStateEvent("popstate"));
                    window.scrollTo({ top: 0, behavior: "auto" });
                  }}
                >
                  Dashboard
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen(false);
                  setConfirmSignOut(true);
                }}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      )}
      {confirmSignOut &&
        createPortal(
          <div
            className="site-signout-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !signingOut) setConfirmSignOut(false);
            }}
          >
            <section
              className="site-signout-dialog"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="site-signout-title"
              aria-describedby="site-signout-description"
            >
              <h2 id="site-signout-title">Confirm Sign Out</h2>
              <p id="site-signout-description">
                You will be signed out of your HRwala account. You can sign in again at any time.
              </p>
              <div className="site-signout-actions">
                <button
                  type="button"
                  onClick={() => setConfirmSignOut(false)}
                  disabled={signingOut}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void confirmAccountSignOut()}
                  disabled={signingOut}
                >
                  {signingOut ? "Signing out..." : "Confirm Sign Out"}
                </button>
              </div>
            </section>
          </div>,
          document.body,
        )}

      <div
        className={`site-mobile-navigation${menuOpen ? " is-menu-open" : ""}${accountMenuOpen ? " is-account-menu-open" : ""}`}
        ref={menuRef}
      >
        <button
          type="button"
          className="site-mobile-menu-button"
          aria-label="Navigation menu"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          tabIndex={menuOpen ? -1 : 0}
          onClick={() => {
            setAccountMenuOpen(false);
            setMenuOpen(true);
          }}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          id={menuId}
          className="site-mobile-menu"
          aria-label="Main navigation"
          aria-hidden={!menuOpen}
          inert={!menuOpen}
        >
          <a
            href="/"
            className={isJobPortalActive ? "is-active" : undefined}
            aria-current={isJobPortalActive ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            Job Portal
          </a>
          <a
            href="/discover"
            className={isDiscoverActive ? "is-active" : undefined}
            aria-current={isDiscoverActive ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            Discover
          </a>
          {!isAuthenticated && <></>}
          <span
            className="site-header-coming"
            aria-label="Hoteliers100, coming soon"
            title="Coming soon"
          >
            Hoteliers100
          </span>
        </nav>
      </div>
    </>
  );
}
