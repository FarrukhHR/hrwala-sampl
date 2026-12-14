import { adminWorkspaceNonce } from "./job-portal/admin-workspace";
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL || "https://tuoefnaaroqhguyuwson.supabase.co";
export const authStorageKey = `sb-${new URL(url).hostname.split(".")[0]}-auth-token${adminWorkspaceNonce ? `:workspace:${adminWorkspaceNonce}` : ""}`;
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_o8mNxrNvN4GtAHpSoSTrOA_X9gNe0Y_";

export const supabase = createClient(url, key, {
  auth: {
    storageKey: authStorageKey,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
