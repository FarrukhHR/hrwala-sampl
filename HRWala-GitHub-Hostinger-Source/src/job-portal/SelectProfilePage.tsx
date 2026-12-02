import { useEffect, useState } from "react";
import SiteHeader from "../SiteHeader";
import { supabase } from "../supabase";
import { resolveUserRole } from "./auth-role";
import "./select-profile.css";

const assetBase = "/assets/select-profile/";

function navigateTo(url: string) {
  history.pushState({}, "", url);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0, behavior: "auto" });
}

export default function SelectProfilePage() {
  const [modalMode, setModalMode] = useState<"none" | "freelancer" | "login">("none");

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session?.user) {
        const role =
          resolveUserRole(data.session.user) ||
          (localStorage.getItem("hrwala-portal-role") === "employer" ? "employer" : "candidate");
        const destination = role === "employer" ? "/employer-dashboard" : "/dashboard";
        history.replaceState({}, "", destination);
        window.dispatchEvent(new PopStateEvent("popstate"));
        return;
      }

      const storedRole = localStorage.getItem("hrwala-portal-role");
      if (storedRole === "employer" || storedRole === "candidate") {
        const draftKey =
          storedRole === "employer" ? "hrwala-employer-draft" : "hrwala-candidate-draft";
        try {
          const draft = JSON.parse(localStorage.getItem(draftKey) || "{}");
          if (draft?.profileComplete === "true" && draft?.email) {
            history.replaceState(
              {},
              "",
              storedRole === "employer" ? "/employer-dashboard" : "/dashboard",
            );
            window.dispatchEvent(new PopStateEvent("popstate"));
          }
        } catch {
          // Stay on Select Profile when draft storage cannot be read
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (modalMode === "none") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModalMode("none");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalMode]);

  return (
    <div className="select-profile-page" data-node-id="1151:18158">
      <div className="design-page select-profile-shared-header">
        <SiteHeader />
      </div>

      <main className="select-profile-main">
        <section className="select-profile-card" aria-labelledby="select-profile-heading">
          <div className="select-profile-heading">
            <h1 id="select-profile-heading">
              How would you like to use <span>HRwala?</span>
            </h1>
            <p>Select your profile</p>
          </div>

          <div className="select-profile-options">
            <button
              type="button"
              className="select-profile-option"
              onClick={() => navigateTo("/signup?intent=find")}
            >
              <div className="select-profile-stage" aria-hidden="true">
                <div className="select-profile-backdrop">
                  <img src={`${assetBase}soft-white-backdrop.svg`} alt="" />
                </div>
                <div className="sp-illustration">
                  <div className="sp-layer sp-cand-rear-wrap">
                    <div className="sp-cand-rear-rot">
                      <div className="sp-cand-rear-inner">
                        <div className="sp-cand-rear-pad">
                          <img src={`${assetBase}cand-rear-resume.svg`} alt="" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="sp-layer sp-cand-front-wrap">
                    <div className="sp-cand-front-rot">
                      <div className="sp-cand-front-inner">
                        <div className="sp-cand-front-pad">
                          <img src={`${assetBase}cand-front-resume.svg`} alt="" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="sp-cand-prof">
                    <div className="sp-layer sp-cand-legs">
                      <img src={`${assetBase}cand-legs.svg`} alt="" />
                    </div>
                    <div className="sp-layer sp-cand-head">
                      <img src={`${assetBase}cand-head.svg`} alt="" />
                    </div>
                    <div className="sp-layer sp-cand-blazer">
                      <img src={`${assetBase}cand-blazer.svg`} alt="" />
                    </div>
                    <div className="sp-layer sp-cand-hands">
                      <img src={`${assetBase}cand-hands.svg`} alt="" />
                    </div>
                  </div>
                  <div className="sp-layer sp-cand-ground">
                    <div className="sp-cand-ground-pad">
                      <img src={`${assetBase}cand-ground.svg`} alt="" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="select-profile-copy">
                <h2>I am a candidate</h2>
                <p>Explore verified roles that fit your skills and move your career forward.</p>
              </div>
              <span className="select-profile-cta">
                <span>Select candidate</span>
                <img src={`${assetBase}chevron-right.svg`} alt="" width="14" height="14" />
              </span>
            </button>

            <button
              type="button"
              className="select-profile-option"
              onClick={() => navigateTo("/signup?intent=post")}
            >
              <div className="select-profile-stage" aria-hidden="true">
                <div className="select-profile-backdrop">
                  <img src={`${assetBase}soft-white-backdrop.svg`} alt="" />
                </div>
                <div className="sp-illustration">
                  <div className="sp-layer sp-emp-accents">
                    <div className="sp-emp-accents-pad">
                      <img src={`${assetBase}emp-geometric-accents.svg`} alt="" />
                    </div>
                  </div>
                  <div className="sp-layer sp-emp-pie">
                    <img src={`${assetBase}emp-pie-chart.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-emp-legs">
                    <img src={`${assetBase}emp-legs.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-emp-head">
                    <img src={`${assetBase}emp-head.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-emp-top">
                    <img src={`${assetBase}emp-top-arms.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-emp-wedge">
                    <img src={`${assetBase}emp-gold-wedge.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-emp-arm">
                    <div className="sp-emp-arm-pad">
                      <img src={`${assetBase}emp-supporting-arm.svg`} alt="" />
                    </div>
                  </div>
                  <div className="sp-layer sp-emp-leaf">
                    <div className="sp-emp-leaf-pad">
                      <img src={`${assetBase}emp-gold-leaf.svg`} alt="" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="select-profile-copy">
                <h2>I am an employer</h2>
                <p>Publish openings, review applicants and build the right team faster.</p>
              </div>
              <span className="select-profile-cta">
                <span>Select employer</span>
                <img src={`${assetBase}chevron-right.svg`} alt="" width="14" height="14" />
              </span>
            </button>

            <button
              type="button"
              className="select-profile-option"
              onClick={() => setModalMode("freelancer")}
            >
              <div className="select-profile-stage" aria-hidden="true">
                <div className="select-profile-backdrop">
                  <img src={`${assetBase}soft-white-backdrop.svg`} alt="" />
                </div>
                <div className="sp-illustration">
                  <div className="sp-layer sp-free-bubble">
                    <img src={`${assetBase}free-speech-bubble.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-free-legs">
                    <img src={`${assetBase}free-trousers-shoes.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-free-neck">
                    <img src={`${assetBase}free-neck.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-free-blazer">
                    <img src={`${assetBase}free-blazer.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-free-head">
                    <img src={`${assetBase}free-head.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-free-hip">
                    <img src={`${assetBase}free-hand-hip.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-free-tablet">
                    <img src={`${assetBase}free-tablet.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-free-hand">
                    <img src={`${assetBase}free-supporting-hand.svg`} alt="" />
                  </div>
                  <div className="sp-layer sp-free-plant">
                    <div className="sp-free-plant-pad">
                      <img src={`${assetBase}free-botanical.svg`} alt="" />
                    </div>
                  </div>
                  <div className="sp-layer sp-free-ground">
                    <div className="sp-free-ground-pad">
                      <img src={`${assetBase}free-ground.svg`} alt="" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="select-profile-copy">
                <h2>I am a freelancer</h2>
                <p>Showcase your services and work independently on projects you choose.</p>
              </div>
              <span className="select-profile-cta">
                <span>Select freelancer</span>
                <img src={`${assetBase}chevron-right.svg`} alt="" width="14" height="14" />
              </span>
            </button>
          </div>

          <p className="select-profile-login-link">
            <span>Already have an account?</span>
            <button type="button" onClick={() => setModalMode("login")}>
              Log in
            </button>
          </p>
        </section>
      </main>

      {modalMode === "freelancer" && (
        <div
          className="select-profile-backdrop-modal"
          role="presentation"
          onClick={() => setModalMode("none")}
        >
          <div
            className="select-profile-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sp-coming-soon-title"
            onClick={event => event.stopPropagation()}
          >
            <h2 id="sp-coming-soon-title">Coming Soon</h2>
            <p>This feature is coming soon.</p>
            <div className="select-profile-dialog-actions">
              <button
                type="button"
                className="select-profile-dialog-primary"
                onClick={() => setModalMode("none")}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {modalMode === "login" && (
        <div
          className="select-profile-backdrop-modal"
          role="presentation"
          onClick={() => setModalMode("none")}
        >
          <div
            className="select-profile-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sp-login-choice-title"
            onClick={event => event.stopPropagation()}
          >
            <h2 id="sp-login-choice-title">Log in to HRwala</h2>
            <p>Choose your account type to continue.</p>
            <div className="select-profile-dialog-actions">
              <button
                type="button"
                className="select-profile-dialog-primary"
                onClick={() => navigateTo("/login?intent=find")}
              >
                Log in as Candidate
              </button>
              <button
                type="button"
                className="select-profile-dialog-secondary"
                onClick={() => navigateTo("/login?intent=post")}
              >
                Log in as Employer
              </button>
              <button
                type="button"
                className="select-profile-dialog-cancel"
                onClick={() => setModalMode("none")}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
