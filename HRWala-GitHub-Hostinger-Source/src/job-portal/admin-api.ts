import { supabase } from "../supabase";
export type AdminRole = "candidate" | "employer" | "admin" | "unassigned";
export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  city: string;
  created_at: string;
  last_sign_in_at: string | null;
  email_confirmed_at: string | null;
  profile_complete: boolean;
};
export type AdminPage = {
  stats: { total: number; employers: number; employees: number; unassigned: number };
  count: number;
  users: AdminUser[];
};
export type StoredAdminProfile = {
  payload: Record<string, unknown>;
  updated_at: string;
  photo_data?: string;
  logo_data?: string;
};
export type AdminFile = {
  name: string;
  kind: string;
  url: string;
  path: string;
  available: boolean;
};
export type AdminDetail = {
  account: {
    id: string;
    email: string;
    created_at: string;
    last_sign_in_at: string | null;
    email_confirmed_at: string | null;
    user_metadata: Record<string, unknown>;
  };
  candidate: StoredAdminProfile | null;
  employer: StoredAdminProfile | null;
  files: AdminFile[];
};
export async function checkPlatformAdmin() {
  const { data, error } = await supabase.rpc("is_hrwala_platform_admin");
  if (error)
    throw new Error("Admin access is not configured yet. Complete the platform-admin setup.");
  return data === true;
}
export async function adminRequest<T>(
  action: string,
  extra: Record<string, unknown> = {},
): Promise<T> {
  const { data, error } = await supabase.functions.invoke("admin-control", {
    body: { action, ...extra },
    signal: AbortSignal.timeout(30000),
  });
  if (error) {
    const response = error.context instanceof Response ? error.context : null;
    let message =
      "Cannot connect to the admin service. The admin-control Edge Function must be deployed to this Supabase project. Check the deployment, then retry.";
    if (response?.status === 404)
      message =
        "The admin-control Edge Function is not deployed. Deploy it to this Supabase project, then retry.";
    else if (response?.status === 401)
      message = "Your admin session could not be verified. Sign out, then sign in again.";
    else if (response?.status === 403)
      message = "This account does not have access to the admin service.";
    try {
      const body = await response?.json();
      if (body?.error) message = body.error;
      else if (body?.code === "NOT_FOUND")
        message =
          "The admin-control Edge Function is not deployed. Deploy it to this Supabase project, then retry.";
    } catch {}
    throw new Error(message);
  }
  if (data?.error) throw new Error(data.error);
  return data as T;
}
export async function redirectPlatformAdmin(
  user: { email?: string; app_metadata?: Record<string, unknown> } | null,
) {
  if (
    !user ||
    (user.email?.toLowerCase() !== "adminhrwala@gmail.com" &&
      user.app_metadata?.hrwala_platform_admin !== true)
  )
    return false;
  if (!(await checkPlatformAdmin())) return false;
  history.replaceState({}, "", "/admin-dashboard");
  window.dispatchEvent(new PopStateEvent("popstate"));
  return true;
}
