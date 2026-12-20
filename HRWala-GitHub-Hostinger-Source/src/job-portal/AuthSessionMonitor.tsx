import { completePendingAccountLink } from "./account-controls";
import { useEffect, useRef, useState } from "react";
import { supabase } from "../supabase";
import { ACCOUNT_DELETED_EVENT, getVerifiedAuthUser } from "./auth-session";
import "./auth-session.css";

export default function AuthSessionMonitor() {
  const [linkError, setLinkError] = useState("");
  const [deleted, setDeleted] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const notify = () => setDeleted(true);
    const check = () => {
      if (!document.hidden && navigator.onLine !== false) {
        void getVerifiedAuthUser().catch(() => {});
        if (sessionStorage.getItem("hrwala-account-link"))
          void completePendingAccountLink().catch((error) => setLinkError(error.message));
      }
    };
    window.addEventListener(ACCOUNT_DELETED_EVENT, notify);
    window.addEventListener("online", check);
    window.addEventListener("focus", check);
    window.addEventListener("popstate", check);
    document.addEventListener("visibilitychange", check);
    const timer = window.setInterval(check, 30000);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") window.setTimeout(check, 0);
    });
    check();
    return () => {
      window.removeEventListener(ACCOUNT_DELETED_EVENT, notify);
      window.removeEventListener("online", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("popstate", check);
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
      data.subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
    if (!deleted) return;
    button.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        event.preventDefault();
        button.current?.focus();
      }
      if (event.key === "Escape") setDeleted(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [deleted]);
  if (!deleted)
    return linkError ? (
      <div className="account-link-notice" role="alert">
        {linkError}
        <button
          type="button"
          onClick={() => {
            sessionStorage.removeItem("hrwala-account-link");
            setLinkError("");
          }}
        >
          Dismiss
        </button>
      </div>
    ) : null;
  return (
    <div className="account-deleted-backdrop">
      <section
        className="account-deleted-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="account-deleted-title"
        aria-describedby="account-deleted-description"
      >
        <h2 id="account-deleted-title">Your account has been deleted</h2>
        <p id="account-deleted-description">
          You have been signed out. You can create a new account using Find a Job or Post a Job and
          follow the usual signup steps.
        </p>
        <button ref={button} type="button" onClick={() => setDeleted(false)}>
          Continue
        </button>
      </section>
    </div>
  );
}
