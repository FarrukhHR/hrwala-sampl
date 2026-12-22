import { adminWorkspaceNonce } from "./job-portal/admin-workspace";
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL || "https://tuoefnaaroqhguyuwson.supabase.co";
export const authStorageKey = `sb-${new URL(url).hostname.split(".")[0]}-auth-token${adminWorkspaceNonce ? `:workspace:${adminWorkspaceNonce}` : ""}`;
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_o8mNxrNvN4GtAHpSoSTrOA_X9gNe0Y_";

const noOpLock = async <R,>(
  _name: string,
  _acquireTimeout: number,
  fn: () => Promise<R>,
): Promise<R> => fn();

function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (init?.signal) return fetch(input, init);
  const urlStr = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const isStorageUpload =
    /\/storage\/v1\/object\//i.test(urlStr) && init?.method && init.method.toUpperCase() !== "GET";
  const timeoutMs = isStorageUpload ? 60000 : 12000;
  return fetch(input, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}

// Public card reads never wait for, persist, or inherit a signed-in account's JWT.
export const publicDirectoryClient = createClient(url, key, {
  auth: {
    storageKey: `${authStorageKey}:public-directory`,
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
  global: { fetch: fetchWithTimeout },
});

export const supabase = createClient(url, key, {
  auth: {
    storageKey: authStorageKey,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    lock: noOpLock,
  },
  global: {
    fetch: fetchWithTimeout,
  },
});
