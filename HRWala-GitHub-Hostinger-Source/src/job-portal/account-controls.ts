import { supabase } from "../supabase";
import { signOutCurrentAccount } from "./auth-session";
export async function accountAction(action: string, extra: Record<string, unknown> = {}) {
  let {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error("Please sign in again to switch accounts.");
  if ((session.expires_at || 0) * 1000 < Date.now() + 60000) {
    const refreshed = await supabase.auth.refreshSession();
    if (refreshed.error || !refreshed.data.session)
      throw new Error("Please sign in again to switch accounts.");
    session = refreshed.data.session;
  }
  const { data, error } = await supabase.functions.invoke("account-control", {
    headers: { Authorization: `Bearer ${session.access_token}` },
    body: { action, ...extra },
    signal: AbortSignal.timeout(20000),
  });
  if (error) {
    let detail = "Account service is unavailable. Please retry.";
    try {
      const payload = await error.context?.json();
      if (payload?.error) detail = payload.error;
    } catch {}
    throw new Error(detail);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}
let pendingLink: Promise<void> | undefined;
export function completePendingAccountLink(): Promise<void> {
  if (pendingLink) return pendingLink;
  pendingLink = finishLink().finally(() => {
    pendingLink = undefined;
  });
  return pendingLink;
}
async function finishLink() {
  const raw = sessionStorage.getItem("hrwala-account-link");
  if (!raw) return;
  const request = JSON.parse(raw);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || user.id === request.source) return;
  if (Date.now() > request.expires) {
    sessionStorage.removeItem("hrwala-account-link");
    throw new Error("Account linking expired. Start again from Account settings.");
  }
  await accountAction("complete", { ticket: request.ticket });
  sessionStorage.removeItem("hrwala-account-link");
}
export async function switchLinkedAccount(role: "candidate" | "employer") {
  const result = await accountAction("switch", { handoff: "session" });
  if (result.linked === false) {
    const start = await accountAction("prepare");
    if (start.linked) return switchLinkedAccount(role);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const targetRole = role === "candidate" ? "employer" : "candidate";
    sessionStorage.setItem(
      "hrwala-account-link",
      JSON.stringify({
        ticket: start.ticket,
        source: user?.id,
        targetRole,
        expires: Date.now() + 15 * 60 * 1000,
      }),
    );
    sessionStorage.setItem(
      "hrwala-post-login-redirect",
      targetRole === "employer" ? "/employer-dashboard" : "/dashboard",
    );
    await signOutCurrentAccount();
    window.location.assign(
      role === "candidate" ? "/login?intent=post&link=1" : "/login?intent=find&link=1",
    );
    return;
  }
  const targetRole = role === "candidate" ? "employer" : "candidate";
  if (
    result.role !== targetRole ||
    !result.session?.access_token ||
    !result.session?.refresh_token ||
    !result.user_id
  ) {
    throw new Error("The account switching service needs an update. Please refresh and try again.");
  }
  const { data, error } = await supabase.auth.setSession(result.session);
  if (error || data.user?.id !== result.user_id)
    throw new Error("Your linked account could not be opened. Please try switching again.");
  localStorage.removeItem("hrwala-candidate-draft");
  localStorage.removeItem("hrwala-employer-draft");
  localStorage.removeItem("hrwala-settings");
  localStorage.removeItem("hrwala-employer-settings");
  localStorage.setItem("hrwala-portal-role", result.role);
  window.location.assign(result.role === "employer" ? "/employer-dashboard" : "/dashboard");
}
export async function deleteCurrentAccount() {
  throw new Error("You cannot delete your profile as this feature is disabled by HRwala Team.");
}
