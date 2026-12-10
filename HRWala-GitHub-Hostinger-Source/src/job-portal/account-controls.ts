import { supabase } from "../supabase";
import { clearDeletedAccountState, signOutCurrentAccount } from "./auth-session";
export async function accountAction(action: string, extra: Record<string, unknown> = {}) {
  const { data, error } = await supabase.functions.invoke("account-control", {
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
  const result = await accountAction("switch");
  if (result.linked === false) {
    const start = await accountAction("prepare");
    if (start.linked) return switchLinkedAccount(role);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    sessionStorage.setItem(
      "hrwala-account-link",
      JSON.stringify({
        ticket: start.ticket,
        source: user?.id,
        expires: Date.now() + 15 * 60 * 1000,
      }),
    );
    await signOutCurrentAccount();
    window.location.assign(
      role === "candidate" ? "/login?intent=post&link=1" : "/login?intent=find&link=1",
    );
    return;
  }
  const { error } = await supabase.auth.verifyOtp({ token_hash: result.token_hash, type: "email" });
  if (error) throw new Error("Your linked account could not be opened. Please sign in again.");
  localStorage.removeItem("hrwala-candidate-draft");
  localStorage.removeItem("hrwala-employer-draft");
  localStorage.removeItem("hrwala-settings");
  localStorage.removeItem("hrwala-employer-settings");
  localStorage.setItem("hrwala-portal-role", result.role);
  window.location.assign(result.role === "employer" ? "/employer-dashboard" : "/dashboard");
}
export async function deleteCurrentAccount() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  await accountAction("delete", { confirm: "DELETE" });
  await signOutCurrentAccount();
  if (user) await clearDeletedAccountState(user.email || "", user.id);
  for (const key of [
    "hrwala-candidate-draft",
    "hrwala-employer-draft",
    "hrwala-settings",
    "hrwala-employer-settings",
  ])
    localStorage.removeItem(key);
  window.location.assign("/");
}
