import { useEffect } from "react";
import { supabase } from "../supabase";
import { getVerifiedAuthUser } from "./auth-session";
import { readOAuthIntent, clearOAuthIntent, isAuthReturn } from "./auth-intent";
import { resolveUserRole, setPendingAuthError } from "./auth-role";
import { redirectPlatformAdmin } from "./admin-api";
const returnedAtLoad = typeof location !== "undefined" && isAuthReturn(location.href);
/** Recover allowed-origin fallbacks which land OAuth/email confirmations on the homepage. */
export default function AuthReturnHandler() {
  useEffect(() => {
    let active = true,
      busy = false;
    const finish = async () => {
      if (
        busy ||
        !active ||
        !["/", "/job-portal", "/discover"].includes(location.pathname) ||
        (!returnedAtLoad && !readOAuthIntent())
      )
        return;
      const hash = new URLSearchParams(location.hash.slice(1));
      const query = new URLSearchParams(location.search);
      if (hash.get("type") === "recovery" || query.get("type") === "recovery") return;
      const authError =
        hash.get("error_description") ||
        query.get("error_description") ||
        (hash.has("error") || query.has("error")
          ? "Sign-in could not be completed. Please retry."
          : "");
      if (authError) {
        setPendingAuthError(authError);
        history.replaceState({}, "", "/login");
        window.dispatchEvent(new PopStateEvent("popstate"));
        return;
      }
      busy = true;
      try {
        const user = await getVerifiedAuthUser();
        if (!active || !user?.email_confirmed_at) return;
        if (await redirectPlatformAdmin(user)) return;
        const role = resolveUserRole(user) || readOAuthIntent()?.role;
        if (["candidate", "employer"].includes(String(user.user_metadata?.portal_role)))
          clearOAuthIntent();
        const destination =
          role === "employer"
            ? "/employer-dashboard"
            : role === "candidate"
              ? "/dashboard"
              : "/select-profile";
        history.replaceState({}, "", destination);
        window.dispatchEvent(new PopStateEvent("popstate"));
      } finally {
        busy = false;
      }
    };
    const schedule = () =>
      window.setTimeout(() => {
        if (active) void finish();
      }, 0);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (["INITIAL_SESSION", "SIGNED_IN"].includes(event)) schedule();
    });
    schedule();
    window.addEventListener("online", schedule);
    return () => {
      active = false;
      data.subscription.unsubscribe();
      window.removeEventListener("online", schedule);
    };
  }, []);
  return null;
}
