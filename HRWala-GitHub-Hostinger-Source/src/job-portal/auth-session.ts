import type { User } from "@supabase/supabase-js";
import { supabase, authStorageKey } from "../supabase";
import { clearLocalCandidateCvs } from "./candidate-cv-storage";
import { removeProfilePhotos } from "./profile-photo";

export const ACCOUNT_DELETED_EVENT = "hrwala-account-deleted";
type CachedSession = {
  access_token?: string;
  expires_at?: number;
  user?: { id?: string; email?: string };
};
function cachedSession(): CachedSession | null {
  try {
    return JSON.parse(localStorage.getItem(authStorageKey) || "null");
  } catch {
    return null;
  }
}
function clearAccountCache(email = "", userId = "") {
  for (const key of [
    authStorageKey,
    `${authStorageKey}-user`,
    `${authStorageKey}-code-verifier`,
    "hrwala-portal-role",
    "hrwala-candidate-draft",
    "hrwala-employer-draft",
    "hrwala-settings",
    "hrwala-employer-settings",
    "hrwala-candidate-directory",
    "hrwala-employee-cards-v1",
  ])
    localStorage.removeItem(key);
  for (const key of [
    "hrwala-profile-mode",
    "hrwala-onboarding-step",
    "hrwala-post-login-redirect",
    "hrwala-pending-verification:candidate",
    "hrwala-pending-verification:employer",
  ])
    sessionStorage.removeItem(key);
  try {
    const roles = JSON.parse(localStorage.getItem("hrwala-account-roles") || "{}");
    delete roles[email.toLowerCase()];
    localStorage.setItem("hrwala-account-roles", JSON.stringify(roles));
    const remembered = JSON.parse(localStorage.getItem("hrwala-remember-login") || "{}");
    for (const role of ["candidate", "employer"])
      if (remembered[role]?.email?.toLowerCase() === email.toLowerCase()) delete remembered[role];
    localStorage.setItem("hrwala-remember-login", JSON.stringify(remembered));
    for (const storage of [localStorage, sessionStorage]) {
      for (let i = storage.length - 1; i >= 0; i--) {
        const key = storage.key(i) || "";
        if (
          key.startsWith("hrwala-") &&
          ((userId && key.includes(userId)) ||
            (email && key.toLowerCase().includes(email.toLowerCase())))
        )
          storage.removeItem(key);
      }
    }
  } catch {
    /* Other accounts' remembered entries are retained when possible. */
  }
}

/** Always complete local logout, even when the deleted session cannot be revoked. */
export async function signOutCurrentAccount() {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      supabase.auth.signOut({ scope: "local" }).catch(() => {}),
      new Promise<void>((resolve) => {
        timeout = setTimeout(resolve, 3000);
      }),
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
    for (const key of [
      authStorageKey,
      `${authStorageKey}-user`,
      `${authStorageKey}-code-verifier`,
      "hrwala-portal-role",
    ])
      localStorage.removeItem(key);
    window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
  }
}

const pendingVerifications = new Map<string, Promise<User | null>>();
/** A UI continuity hint only; backend access still requires a verified session/RLS. */
export function hasStoredAuthSession(): boolean {
  const session = cachedSession();
  return Boolean(session?.access_token && session.user?.id);
}
/** A stored JWT is only a hint. Check that its Auth user still exists. */
export function getVerifiedAuthUser(): Promise<User | null> {
  const cached = cachedSession();
  const key = cached?.access_token || "no-session";
  const existing = pendingVerifications.get(key);
  if (existing) return existing;
  const pending = (async () => {
    const { data, error } = await supabase.auth.getUser(
      cached?.access_token && Number(cached.expires_at) > Date.now() / 1000
        ? cached.access_token
        : undefined,
    );
    const latest = cachedSession();
    if (latest?.access_token && latest.access_token !== cached?.access_token)
      return getVerifiedAuthUser();
    if (data.user && !error) return data.user;
    let code = error?.code || "";
    const deleted =
      code === "user_not_found" ||
      /user (?:from .* )?(?:does not exist|not found)|user.*has been deleted/i.test(
        error?.message || "",
      );
    const transient = ["refresh_token_already_used", "bad_jwt", "invalid_grant"].includes(code);
    if (transient && cached?.access_token) {
      try {
        const refreshed = await supabase.auth.refreshSession();
        if (refreshed.data.user && !refreshed.error) return refreshed.data.user;
        if (refreshed.error) {
          const refreshedCode = refreshed.error.code || "";
          if (
            refreshedCode === "user_not_found" ||
            /user.*(?:does not exist|not found|has been deleted)/i.test(
              refreshed.error.message || "",
            )
          ) {
            code = "user_not_found";
          }
          if (["session_not_found", "refresh_token_not_found"].includes(refreshedCode)) {
            code = refreshedCode;
          }
          if (
            ![
              "session_not_found",
              "refresh_token_not_found",
              "refresh_token_already_used",
              "bad_jwt",
              "invalid_grant",
            ].includes(refreshedCode)
          ) {
            return null;
          }
        }
      } catch {
        return null;
      }
    }
    const invalid = deleted || ["session_not_found", "refresh_token_not_found"].includes(code);
    const current = cachedSession();
    // An older request must never clear a newly signed-in account.
    const sameSession = !current || current.access_token === cached?.access_token;
    if (invalid && cached?.user?.id && sameSession) {
      await signOutCurrentAccount();
      // The SDK may have removed the token before logout, so use the captured identity.
      if (deleted) {
        clearAccountCache(cached.user.email, cached.user.id);
        const email = cached.user.email?.trim().toLowerCase();
        if (email)
          void Promise.allSettled([
            clearLocalCandidateCvs(email),
            removeProfilePhotos([
              email,
              `profile-video:${email}`,
              `employer-logo:${email}`,
              `employer-banner:${email}`,
            ]),
          ]);
        window.dispatchEvent(new CustomEvent(ACCOUNT_DELETED_EVENT));
      }
      window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
      if (/^\/(?:dashboard|employer-dashboard|candidates)(?:\/|$)/.test(window.location.pathname)) {
        history.replaceState({}, "", "/");
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
    }
    return null; // Network failures do not erase sessions or claim account deletion.
  })()
    .catch(() => null)
    .finally(() => {
      if (pendingVerifications.get(key) === pending) pendingVerifications.delete(key);
    });
  pendingVerifications.set(key, pending);
  return pending;
}

export async function clearDeletedAccountState(email: string, userId: string) {
  clearAccountCache(email, userId);
  await Promise.allSettled([
    clearLocalCandidateCvs(email.toLowerCase()),
    removeProfilePhotos([
      email.toLowerCase(),
      `profile-video:${email.toLowerCase()}`,
      `employer-logo:${email.toLowerCase()}`,
      `employer-banner:${email.toLowerCase()}`,
    ]),
  ]);
}
