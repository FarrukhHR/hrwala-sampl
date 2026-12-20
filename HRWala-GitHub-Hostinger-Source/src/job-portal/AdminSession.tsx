import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { adminWorkspaceNonce } from "./admin-workspace";
export default function AdminSession() {
  const [message, setMessage] = useState("Preparing user dashboard...");
  useEffect(() => {
    if (!adminWorkspaceNonce || new URLSearchParams(location.search).has("ended")) {
      setMessage("This dashboard session has ended. Close it to return to Admin Dashboard.");
      return;
    }
    let started = false;
    const receive = async (event: MessageEvent) => {
      if (
        event.origin !== location.origin ||
        event.source !== parent ||
        event.data?.nonce !== adminWorkspaceNonce ||
        event.data?.type !== "HRWALA_ADMIN_START" ||
        started
      )
        return;
      started = true;
      try {
        const { tokenHash, role, target, expiresAt } = event.data;
        if (
          typeof tokenHash !== "string" ||
          !["candidate", "employer"].includes(role) ||
          Date.parse(expiresAt) <= Date.now()
        )
          throw Error("Invalid admin workspace request.");
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: "magiclink",
        });
        if (error || data.user?.id !== target || !data.session)
          throw Error("The user dashboard could not be opened.");
        sessionStorage.setItem("expiresAt", String(Date.parse(expiresAt)));
        localStorage.setItem("hrwala-portal-role", role);
        parent.postMessage(
          {
            type: "HRWALA_ADMIN_STARTED",
            nonce: adminWorkspaceNonce,
            target,
            targetToken: data.session.access_token,
          },
          location.origin,
        );
        const expire = () => {
          void supabase.auth.signOut({ scope: "local" });
          localStorage.clear();
          sessionStorage.clear();
          location.replace("/admin-session?ended=1");
        };
        window.setTimeout(expire, Math.max(0, Date.parse(expiresAt) - Date.now()));
        history.replaceState({}, "", role === "employer" ? "/employer-dashboard" : "/dashboard");
        window.dispatchEvent(new PopStateEvent("popstate"));
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "User dashboard unavailable.");
        parent.postMessage(
          { type: "HRWALA_ADMIN_ERROR", nonce: adminWorkspaceNonce },
          location.origin,
        );
      }
    };
    window.addEventListener("message", receive);
    parent.postMessage({ type: "HRWALA_ADMIN_READY", nonce: adminWorkspaceNonce }, location.origin);
    return () => window.removeEventListener("message", receive);
  }, []);
  return (
    <main
      style={{ padding: 40, fontFamily: "DashboardPoppins,sans-serif", color: "#526780" }}
      role="status"
    >
      {message}
    </main>
  );
}
