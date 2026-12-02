import { useEffect, useId, useRef, useState } from "react";
import { loadProfilePhoto, profilePhotoUrl } from "./job-portal/profile-photo";
import { supabase } from "./supabase";
export default function SiteHeader({ logoSrc = "/assets/b7c26.png" }: { logoSrc?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileImage, setProfileImage] = useState("");
  const [accountRoute, setAccountRoute] = useState("/login?intent=find");
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    let active = true;
    const isEmployerSession = () =>
      window.location.pathname.startsWith("/employer-dashboard") ||
      localStorage.getItem("hrwala-portal-role") === "employer";

    const refreshProfileImage = () => {
      try {
        if (isEmployerSession()) {
          const employerDraft = JSON.parse(localStorage.getItem("hrwala-employer-draft") || "{}");
          if (active) setAccountRoute("/employer-dashboard");
          if (!employerDraft.email) {
            if (active) setProfileImage("");
          } else {
            void loadProfilePhoto(`employer-logo:${String(employerDraft.email).toLowerCase()}`)
              .then(photo => photo ? profilePhotoUrl(photo) : "")
              .then(url => { if (active) setProfileImage(url); })
              .catch(() => { if (active) setProfileImage(""); });
          }
          return;
        }
        const draft = JSON.parse(localStorage.getItem("hrwala-candidate-draft") || "{}");
        if (draft.profileComplete !== "true" || !draft.email) {
          if (active) setProfileImage("");
        } else {
          if (active) setAccountRoute("/dashboard");
          void loadProfilePhoto(draft.email)
            .then(photo => photo ? profilePhotoUrl(photo) : "")
            .then(url => { if (active) setProfileImage(url); })
            .catch(() => { if (active) setProfileImage(""); });
        }
      } catch {
        if (active) setProfileImage("");
      }
    };
    void supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) {
        setAccountRoute(isEmployerSession() ? "/employer-dashboard" : "/dashboard");
      }
    });
    refreshProfileImage();
    window.addEventListener("storage", refreshProfileImage);
    window.addEventListener("hrwala-profile-updated", refreshProfileImage);
    return () => {
      active = false;
      window.removeEventListener("storage", refreshProfileImage);
      window.removeEventListener("hrwala-profile-updated", refreshProfileImage);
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

  return (
    <>
      <div className="absolute contents left-[-0.94px] top-[-1.94px]" data-node-id="413:617">
        <div
          className="absolute bg-white border-0 border-black border-solid h-[87px] left-0 top-[-1px] w-[1440px]"
          data-node-id="3:7"
        />

        <a
          href="/job-portal"
          className="[word-break:break-word] absolute font-['Poppins:Medium'] leading-[normal] left-[575px] not-italic text-[#232323] text-[15.059px] top-[43.29px] whitespace-nowrap design-header-link"
          data-node-id="5:5"
        >
          Job Portal
        </a>

        <a
          href="/discover"
          className="[word-break:break-word] absolute font-['Poppins:Medium'] leading-[normal] left-[684.18px] not-italic text-[#232323] text-[15.059px] top-[43.29px] whitespace-nowrap design-header-link"
          data-node-id="5:17"
        >
          Discover
        </a>

        <a
          href={accountRoute}
          className="[word-break:break-word] absolute font-['Poppins:Medium'] leading-[0] left-[793.18px] not-italic text-[#505050] text-[0px] top-[42.35px] whitespace-nowrap design-header-link"
          data-node-id="5:31"
        >
          <span className="leading-[normal] text-[#232323] text-[15.059px]">My</span>
          <span className="leading-[normal] text-[15.059px]"> </span>
          <span className="leading-[normal] text-[#232323] text-[15.059px]">Portal</span>
        </a>
      </div>

      <a
        href="/job-portal"
        aria-label="HRWala home"
        className="absolute h-[56px] left-[72.06px] top-[20.06px] w-[190px] design-header-logo"
        data-node-id="469:14184"
        data-name="HRwala-full-blue-gold 1"
      >
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src={logoSrc}
        />
      </a>

      <a
        href={accountRoute}
        aria-label={accountRoute === "/dashboard" || accountRoute === "/employer-dashboard" ? "Open my profile" : "Log in to my portal"}
        className={`absolute left-[1292.56px] size-[60px] top-[28.56px] site-header-avatar${menuOpen ? " is-menu-open" : ""}`}
        data-node-id="474:14188"
        data-name="Maroon blazer portrait on pale blue 1"
      >
        {profileImage ? (
          <img alt="Your profile" className="site-header-profile-image" src={profileImage} />
        ) : (
          <span className="site-header-profile-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="4" />
              <path d="M4.5 21v-2.5A7.5 7.5 0 0 1 12 11a7.5 7.5 0 0 1 7.5 7.5V21" />
            </svg>
          </span>
        )}
      </a>

      <div className={`site-mobile-navigation${menuOpen ? " is-menu-open" : ""}`} ref={menuRef}>
        <button
          type="button"
          className="site-mobile-menu-button"
          aria-label="Navigation menu"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          tabIndex={menuOpen ? -1 : 0}
          onClick={() => setMenuOpen(true)}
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
          <a href="/job-portal" onClick={() => setMenuOpen(false)}>
            Job Portal
          </a>
          <a href="/discover" onClick={() => setMenuOpen(false)}>
            Discover
          </a>
          <a href={accountRoute} onClick={() => setMenuOpen(false)}>
            My Portal
          </a>
        </nav>
      </div>
    </>
  );
}
