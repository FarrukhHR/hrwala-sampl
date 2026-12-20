import { readOAuthIntent, clearOAuthIntent } from "./auth-intent";
import { supabase } from "../supabase";
import { validateRoleEmailSync } from "./email-validation";

export type PortalRole = "candidate" | "employer";

const ROLE_MAP_KEY = "hrwala-account-roles";
const REMEMBER_KEY = "hrwala-remember-login";
const PENDING_ERROR_KEY = "hrwala-auth-error";

type MinimalUser =
  | {
      email?: string | null;
      user_metadata?: Record<string, unknown>;
    }
  | null
  | undefined;

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function readRoleMap(): Record<string, PortalRole> {
  try {
    const raw = JSON.parse(localStorage.getItem(ROLE_MAP_KEY) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}

export function getRegisteredAccountRole(email: string): PortalRole | null {
  const key = normalizeEmail(email);
  if (!key) return null;
  const role = readRoleMap()[key];
  return role === "employer" || role === "candidate" ? role : null;
}

export function registerAccountRole(email: string, role: PortalRole) {
  const key = normalizeEmail(email);
  if (!key) return;
  try {
    const map = readRoleMap();
    map[key] = role;
    localStorage.setItem(ROLE_MAP_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resolveUserRole(user: MinimalUser): PortalRole | null {
  if (!user) return null;
  const metaRole = user.user_metadata?.portal_role;
  if (metaRole === "employer" || metaRole === "candidate") return metaRole;
  return getRegisteredAccountRole(user.email || "");
}

export function getOppositeRoleError(existingRole: PortalRole, attemptedRole: PortalRole): string {
  const existingLabel = existingRole === "employer" ? "Employer" : "Employee";
  const attemptedLabel = attemptedRole === "employer" ? "Employer" : "Employee";
  return `This email is already registered as an ${existingLabel} account. You cannot sign in as an ${attemptedLabel} with the same email.`;
}

export function readRememberedLogin(role: PortalRole): { email: string; remember: boolean } {
  try {
    const raw = JSON.parse(localStorage.getItem(REMEMBER_KEY) || "{}");
    const entry = raw?.[role];
    if (entry && typeof entry === "object" && entry.remember && typeof entry.email === "string") {
      return { email: entry.email, remember: true };
    }
  } catch {
    // Ignore storage read errors
  }
  return { email: "", remember: false };
}

export function saveRememberedLogin(role: PortalRole, email: string, remember: boolean) {
  try {
    const raw = JSON.parse(localStorage.getItem(REMEMBER_KEY) || "{}");
    const next = raw && typeof raw === "object" && !Array.isArray(raw) ? { ...raw } : {};
    if (remember && email.trim()) {
      next[role] = { email: email.trim(), remember: true };
    } else {
      delete next[role];
    }
    localStorage.setItem(REMEMBER_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function setPendingAuthError(message: string) {
  try {
    sessionStorage.setItem(PENDING_ERROR_KEY, message);
  } catch {
    // Ignore sessionStorage errors
  }
}

export function consumePendingAuthError(): string {
  try {
    const msg = sessionStorage.getItem(PENDING_ERROR_KEY) || "";
    sessionStorage.removeItem(PENDING_ERROR_KEY);
    return msg;
  } catch {
    return "";
  }
}

export function readLocalSignedInRole(): PortalRole | null {
  try {
    const storedRole = localStorage.getItem("hrwala-portal-role");
    if (storedRole !== "employer" && storedRole !== "candidate") return null;
    const draftKey = storedRole === "employer" ? "hrwala-employer-draft" : "hrwala-candidate-draft";
    const draft = JSON.parse(localStorage.getItem(draftKey) || "{}");
    if (
      draft?.profileComplete === "true" &&
      typeof draft?.email === "string" &&
      draft.email.trim()
    ) {
      return storedRole;
    }
  } catch {
    // Ignore storage read errors cleanly
  }
  return null;
}

export async function verifyDashboardSessionRole(
  user: NonNullable<MinimalUser>,
  expectedRole: PortalRole,
): Promise<{ ok: true } | { ok: false; redirectTo: string }> {
  let existingRole = resolveUserRole(user);
  let roleClaimed = false;

  // If this session came from Google OAuth without a registered HRwala role,
  // check whether a legacy profile row exists before allowing dashboard access.
  if (
    !user.user_metadata?.portal_role &&
    "id" in user &&
    typeof (user as { id?: string }).id === "string"
  ) {
    const userId = (user as { id: string }).id;
    let profileLookupFailed = false;
    try {
      const [
        { data: candidateRow, error: candidateError },
        { data: employerRow, error: employerError },
      ] = await Promise.all([
        supabase.from("hrwala_candidate_profiles").select("id").eq("id", userId).maybeSingle(),
        supabase.from("hrwala_employer_profiles").select("id").eq("id", userId).maybeSingle(),
      ]);
      if (candidateError || employerError) {
        profileLookupFailed = true;
      } else if (employerRow?.id) existingRole = "employer";
      else if (candidateRow?.id) existingRole = "candidate";
      else existingRole = null;
    } catch {
      // Network/temporary database failures must not log the user out.
      profileLookupFailed = true;
    }

    if (profileLookupFailed) {
      setPendingAuthError("Your account could not be verified right now. Please retry.");
      return {
        ok: false,
        redirectTo: expectedRole === "employer" ? "/login?intent=post" : "/login?intent=find",
      };
    }
    if (!existingRole) {
      const intent = readOAuthIntent();
      if (intent) {
        const emailCheck = validateRoleEmailSync(user.email || "", intent.role);
        if (!emailCheck.ok) {
          setPendingAuthError(emailCheck.message);
          return { ok: false, redirectTo: "/select-profile" };
        }
        const { error } = await supabase.auth.updateUser({ data: { portal_role: intent.role } });
        if (error) {
          setPendingAuthError("Account setup could not be completed. Please retry.");
          return {
            ok: false,
            redirectTo: "/login?intent=" + (intent.role === "employer" ? "post" : "find"),
          };
        }
        existingRole = intent.role;
        roleClaimed = true;
        clearOAuthIntent();
      } else return { ok: false, redirectTo: "/select-profile" };
    }
  }

  if (existingRole && existingRole !== expectedRole) {
    clearOAuthIntent();
    return {
      ok: false,
      redirectTo: existingRole === "employer" ? "/employer-dashboard" : "/dashboard",
    };
  }

  if (!roleClaimed && !user.user_metadata?.portal_role && existingRole) {
    try {
      await supabase.auth.updateUser({ data: { portal_role: existingRole } });
    } catch {
      // Non-fatal; local registry below still records the role for this device
    }
  }

  clearOAuthIntent();
  if (user.email) {
    registerAccountRole(user.email, expectedRole);
  }
  localStorage.setItem("hrwala-portal-role", expectedRole);
  return { ok: true };
}
