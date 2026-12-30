import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "../supabase";
import { resolveUserRole } from "./auth-role";
import { saveCandidateCvs } from "./candidate-cv-storage";
import type { CvDraft } from "./cv-profile-parser";
import type { ApplicationStatus } from "./applications";

export const MANAGER_EMAIL = "farrukhchohdary@gmail.com";
const MANAGER_CRED_HASH = "97e2598ab2c09ecd232d6c1bf9557ac13fa91f79bec7eb7fe0b669cd3faed175";
const SESSION_KEY = "hrwala-management-session-v1";
const ACCOUNTS_KEY = "hrwala-management-accounts-v1";
const RETURN_KEY = "hrwala-management-return";
const STORE_ENDPOINT = "/api/management-store";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://tuoefnaaroqhguyuwson.supabase.co";
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_o8mNxrNvN4GtAHpSoSTrOA_X9gNe0Y_";

export type ManagedAccountType = "candidate" | "company";

export type ManagedAccount = {
  id: string;
  userId: string;
  email: string;
  name: string;
  type: ManagedAccountType;
  createdAt: string;
  secret: string;
  accessToken?: string;
  refreshToken?: string;
  emailConfirmed?: boolean;
};

export class CaptchaRequiredError extends Error {
  constructor(message = "Please complete the security verification to continue.") {
    super(message);
    this.name = "CaptchaRequiredError";
  }
}

export class ManagementSessionExpiredError extends Error {
  constructor(message = "Your management session expired. Please log in again.") {
    super(message);
    this.name = "ManagementSessionExpiredError";
  }
}

function isCaptchaError(error: { message?: string; code?: string } | null | undefined): boolean {
  if (!error) return false;
  return (
    error.code === "captcha_failed" ||
    /captcha|turnstile|security verification/i.test(error.message || "")
  );
}

export type MonthlyActivityPoint = {
  label: string;
  jobs: number;
  applications: number;
  messages: number;
};

export type JobProgressRow = {
  id: string;
  title: string;
  status: string;
  location: string;
  createdAt: string;
  candidates: number;
  viewed: number;
  shortlisted: number;
  interviewed: number;
  hired: number;
  rejected: number;
  messages: number;
};

export type CompanyProgressReport = {
  accountEmail: string;
  accountName: string;
  updatedAt: string;
  totalJobs: number;
  openJobs: number;
  closedJobs: number;
  totalCandidates: number;
  applied: number;
  viewed: number;
  shortlisted: number;
  interviewed: number;
  hired: number;
  rejected: number;
  totalMessages: number;
  activeConversations: number;
  jobBreakdown: JobProgressRow[];
  monthlyActivity: MonthlyActivityPoint[];
};

export type CandidateApplicationRow = {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  location: string;
  status: ApplicationStatus;
  createdAt: string;
  messages: number;
};

export type CandidateProgressReport = {
  accountEmail: string;
  accountName: string;
  updatedAt: string;
  totalApplied: number;
  applied: number;
  viewed: number;
  shortlisted: number;
  interviewed: number;
  hired: number;
  rejected: number;
  totalMessages: number;
  activeConversations: number;
  profileComplete: boolean;
  hasCv: boolean;
  applications: CandidateApplicationRow[];
  monthlyActivity: MonthlyActivityPoint[];
};

function encodeSecret(value: string): string {
  try {
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  } catch {
    return "";
  }
}

function decodeSecret(value: string): string {
  try {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    return "";
  }
}

export async function verifyManagerCredentials(email: string, password: string): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== MANAGER_EMAIL) return false;
  const payload = new TextEncoder().encode(`hrwala-mgmt:${normalizedEmail}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", payload);
  const hex = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return hex === MANAGER_CRED_HASH;
}

export function readManagementSessionToken(): string {
  try {
    const raw = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    if (
      raw &&
      raw.active === true &&
      raw.email === MANAGER_EMAIL &&
      typeof raw.token === "string"
    ) {
      return raw.token;
    }
    return "";
  } catch {
    return "";
  }
}

export function isManagementSessionActive(): boolean {
  const token = readManagementSessionToken();
  return token.length > 20;
}

export function setManagementSession(active: boolean, token = ""): void {
  try {
    if (active) {
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          active: true,
          email: MANAGER_EMAIL,
          token,
          signedInAt: new Date().toISOString(),
        }),
      );
    } else {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(RETURN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function callManagementStore<T extends { ok?: boolean; error?: string }>(
  payload: Record<string, unknown>,
  requireAuth = true,
): Promise<T | null> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (requireAuth) {
    const token = readManagementSessionToken();
    if (!token || token.startsWith("local-offline-")) {
      return null;
    }
    headers.Authorization = `Bearer ${token}`;
  }
  let response: Response;
  try {
    response = await fetch(STORE_ENDPOINT, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
  } catch {
    return null;
  }
  if (response.status === 401 && requireAuth) {
    setManagementSession(false);
    throw new ManagementSessionExpiredError();
  }
  if (response.status === 404 || response.status === 405 || response.status === 501) {
    return null;
  }
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return null;
  }
  const data = (await response.json().catch(() => null)) as T | null;
  if (!data) return null;
  if (!response.ok || data.ok === false) {
    if (response.status === 401 && !requireAuth) {
      return data;
    }
    throw new Error(data.error || "Server sync request failed.");
  }
  return data;
}

function sanitizeLocalList(value: unknown): ManagedAccount[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is ManagedAccount =>
    Boolean(
      item &&
      typeof item === "object" &&
      typeof (item as ManagedAccount).email === "string" &&
      ((item as ManagedAccount).type === "candidate" ||
        (item as ManagedAccount).type === "company"),
    ),
  );
}

export async function loginManagementSession(
  email: string,
  password: string,
): Promise<{ ok: boolean; synced: boolean; accounts: ManagedAccount[] }> {
  const valid = await verifyManagerCredentials(email, password);
  if (!valid) return { ok: false, synced: false, accounts: [] };

  const localBefore = readManagedAccounts();
  const loginRes = await callManagementStore<{
    ok: boolean;
    token?: string;
    accounts?: ManagedAccount[];
    error?: string;
  }>({ action: "login", email: email.trim().toLowerCase(), password }, false);

  if (loginRes && loginRes.ok === false) {
    return { ok: false, synced: false, accounts: [] };
  }

  if (loginRes && loginRes.ok && loginRes.token) {
    setManagementSession(true, loginRes.token);
    let serverAccounts = sanitizeLocalList(loginRes.accounts);
    if (localBefore.length > 0) {
      try {
        const mergedRes = await callManagementStore<{ ok: boolean; accounts?: ManagedAccount[] }>({
          action: "merge",
          accounts: localBefore,
        });
        if (mergedRes?.ok && Array.isArray(mergedRes.accounts)) {
          serverAccounts = sanitizeLocalList(mergedRes.accounts);
        }
      } catch {
        // Keep server accounts if merge transiently fails
      }
    }
    writeManagedAccounts(serverAccounts);
    return { ok: true, synced: true, accounts: serverAccounts };
  }

  // Fallback only if the server vault endpoint is unreachable (e.g. offline static preview)
  setManagementSession(true, `local-offline-${crypto.randomUUID()}`);
  return { ok: true, synced: false, accounts: localBefore };
}

export async function syncManagedAccountsFromServer(): Promise<{
  accounts: ManagedAccount[];
  synced: boolean;
}> {
  const res = await callManagementStore<{ ok: boolean; accounts?: ManagedAccount[] }>({
    action: "list",
  });
  if (res?.ok && Array.isArray(res.accounts)) {
    const accounts = sanitizeLocalList(res.accounts);
    writeManagedAccounts(accounts);
    return { accounts, synced: true };
  }
  return { accounts: readManagedAccounts(), synced: false };
}

async function pushAccountUpsert(account: ManagedAccount): Promise<void> {
  try {
    const res = await callManagementStore<{ ok: boolean; accounts?: ManagedAccount[] }>({
      action: "upsert",
      account,
    });
    if (res?.ok && Array.isArray(res.accounts)) {
      writeManagedAccounts(sanitizeLocalList(res.accounts));
    }
  } catch (err) {
    if (err instanceof ManagementSessionExpiredError) throw err;
    // Local cache still holds the account; next login/sync will merge it.
  }
}

export function setManagementReturnFlag(active: boolean): void {
  try {
    if (active) sessionStorage.setItem(RETURN_KEY, "1");
    else sessionStorage.removeItem(RETURN_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function hasManagementReturnFlag(): boolean {
  try {
    return sessionStorage.getItem(RETURN_KEY) === "1" && isManagementSessionActive();
  } catch {
    return false;
  }
}

export function readManagedAccounts(): ManagedAccount[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is ManagedAccount =>
      Boolean(
        item &&
        typeof item === "object" &&
        typeof item.email === "string" &&
        (item.type === "candidate" || item.type === "company"),
      ),
    );
  } catch {
    return [];
  }
}

function writeManagedAccounts(accounts: ManagedAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore quota errors
  }
}

export function saveManagedAccount(account: ManagedAccount): ManagedAccount[] {
  const existing = readManagedAccounts();
  const normalized = account.email.trim().toLowerCase();
  const filtered = existing.filter((item) => item.email.trim().toLowerCase() !== normalized);
  const next = [{ ...account, email: normalized }, ...filtered];
  writeManagedAccounts(next);
  return next;
}

export function removeManagedAccount(id: string): ManagedAccount[] {
  const next = readManagedAccounts().filter((item) => item.id !== id);
  writeManagedAccounts(next);
  return next;
}

function updateManagedAccountTokens(
  match: { id?: string; userId?: string; email?: string },
  session: { access_token?: string; refresh_token?: string } | null | undefined,
): void {
  if (!session?.refresh_token) return;
  const targetEmail = (match.email || "").trim().toLowerCase();
  const list = readManagedAccounts();
  let changed = false;
  const next = list.map((item) => {
    const matches =
      (match.id && item.id === match.id) ||
      (match.userId && item.userId && item.userId === match.userId) ||
      (targetEmail && item.email.trim().toLowerCase() === targetEmail);
    if (!matches) return item;
    changed = true;
    return {
      ...item,
      ...(match.userId && !item.userId ? { userId: match.userId } : {}),
      accessToken: encodeSecret(session.access_token || ""),
      refreshToken: encodeSecret(session.refresh_token || ""),
    };
  });
  if (changed) {
    writeManagedAccounts(next);
    void callManagementStore({
      action: "tokens",
      id: match.id || "",
      userId: match.userId || "",
      email: targetEmail,
      accessToken: encodeSecret(session.access_token || ""),
      refreshToken: encodeSecret(session.refresh_token || ""),
    }).catch(() => {});
  }
}

export async function syncActiveBrowserSessionToManagedAccounts(): Promise<void> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user && session.refresh_token) {
      updateManagedAccountTokens(
        { userId: session.user.id, email: session.user.email || "" },
        session,
      );
    }
  } catch {
    // Ignore session sync errors
  }
}

function findStoredRefreshToken(account: ManagedAccount): string {
  const fresh = readManagedAccounts().find(
    (item) =>
      item.id === account.id ||
      (account.userId && item.userId === account.userId) ||
      item.email.trim().toLowerCase() === account.email.trim().toLowerCase(),
  );
  const encoded = fresh?.refreshToken || account.refreshToken || "";
  return encoded ? decodeSecret(encoded) : "";
}

export async function deleteManagedAccount(account: ManagedAccount): Promise<ManagedAccount[]> {
  let next = removeManagedAccount(account.id);
  try {
    const res = await callManagementStore<{ ok: boolean; accounts?: ManagedAccount[] }>({
      action: "delete",
      id: account.id,
      email: account.email,
    });
    if (res?.ok && Array.isArray(res.accounts)) {
      next = sanitizeLocalList(res.accounts);
      writeManagedAccounts(next);
    }
  } catch (err) {
    if (err instanceof ManagementSessionExpiredError) throw err;
    // Local removal completed; server delete will retry if offline.
  }
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const activeEmail = (user?.email || "").trim().toLowerCase();
    const targetEmail = account.email.trim().toLowerCase();
    if (user && (user.id === account.userId || (activeEmail && activeEmail === targetEmail))) {
      await supabase.auth.signOut().catch(() => {});
      setManagementReturnFlag(false);
    }
  } catch {
    // Active session lookup failed; local removal already completed.
  }
  return next;
}

function createEphemeralClient(): SupabaseClient {
  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      storageKey: `hrwala-mgmt-ephemeral-${crypto.randomUUID()}`,
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

function formatMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function buildLastSixMonths(): Array<{ key: string; label: string }> {
  const months: Array<{ key: string; label: string }> = [];
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-US", { month: "short" });
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    months.push({ key: formatMonthKey(date), label: formatter.format(date) });
  }
  return months;
}

function toMonthKey(iso: string | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return formatMonthKey(date);
}

export async function createManagedCandidate({
  fullName,
  email,
  password,
  cvFile,
  cvDraft,
  captchaToken,
}: {
  fullName: string;
  email: string;
  password: string;
  cvFile: File | null;
  cvDraft: CvDraft;
  captchaToken?: string;
}): Promise<ManagedAccount> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName.trim();
  const client = createEphemeralClient();
  const { data, error } = await client.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: { portal_role: "candidate", full_name: cleanName },
      emailRedirectTo: `${window.location.origin}/login?intent=find`,
      ...(captchaToken ? { captchaToken } : {}),
    },
  });

  const alreadyRegistered =
    (error && /already.*(registered|exists|in use)/i.test(error.message)) ||
    (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0);
  if (alreadyRegistered) {
    throw new Error("An account already exists with this email. Use Import to add it.");
  }
  if (error) {
    if (isCaptchaError(error)) {
      throw new Error(
        "Security verification failed or expired. Please complete the verification and try again.",
      );
    }
    throw new Error(error.message || "Could not create candidate account.");
  }

  if (cvFile) {
    try {
      await saveCandidateCvs(cleanEmail, [cvFile]);
    } catch {
      // CV upload can be completed after entering the dashboard
    }
  }

  const accessToken = data.session?.access_token
    ? encodeSecret(data.session.access_token)
    : undefined;
  const refreshToken = data.session?.refresh_token
    ? encodeSecret(data.session.refresh_token)
    : undefined;

  if (data.session && data.user) {
    try {
      const { mergeCvDraft } = await import("./cv-profile-parser");
      const merged = mergeCvDraft({ fullName: cleanName, email: cleanEmail }, cvDraft, true);
      await client.from("hrwala_candidate_profiles").upsert(
        {
          id: data.user.id,
          payload: {
            ...merged,
            cvFetched: cvDraft.cvFetched || "",
            fullName: cleanName,
            email: cleanEmail,
          },
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );
    } catch {
      // Initial draft is still synced when entering dashboard
    } finally {
      await client.auth.signOut({ scope: "local" }).catch(() => {});
    }
  }

  const account: ManagedAccount = {
    id: crypto.randomUUID(),
    userId: data.user?.id || "",
    email: cleanEmail,
    name: cleanName,
    type: "candidate",
    createdAt: new Date().toISOString(),
    secret: encodeSecret(password),
    ...(accessToken ? { accessToken } : {}),
    ...(refreshToken ? { refreshToken } : {}),
    emailConfirmed: Boolean(data.user?.email_confirmed_at || data.session),
  };
  saveManagedAccount(account);
  await pushAccountUpsert(account);
  return account;
}

export async function createManagedCompany({
  companyName,
  email,
  password,
  captchaToken,
}: {
  companyName: string;
  email: string;
  password: string;
  captchaToken?: string;
}): Promise<ManagedAccount> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = companyName.trim();
  const client = createEphemeralClient();
  const { data, error } = await client.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: { portal_role: "employer", company_name: cleanName, full_name: cleanName },
      emailRedirectTo: `${window.location.origin}/login?intent=post`,
      ...(captchaToken ? { captchaToken } : {}),
    },
  });

  const alreadyRegistered =
    (error && /already.*(registered|exists|in use)/i.test(error.message)) ||
    (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0);
  if (alreadyRegistered) {
    throw new Error("An account already exists with this email. Use Import to add it.");
  }
  if (error) {
    if (isCaptchaError(error)) {
      throw new Error(
        "Security verification failed or expired. Please complete the verification and try again.",
      );
    }
    throw new Error(error.message || "Could not create company account.");
  }

  const accessToken = data.session?.access_token
    ? encodeSecret(data.session.access_token)
    : undefined;
  const refreshToken = data.session?.refresh_token
    ? encodeSecret(data.session.refresh_token)
    : undefined;

  if (data.session && data.user) {
    try {
      await client.from("hrwala_employer_profiles").upsert(
        {
          id: data.user.id,
          payload: {
            companyName: cleanName,
            email: cleanEmail,
            accountEmail: cleanEmail,
            profileComplete: "false",
          },
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );
    } catch {
      // Initial draft is still synced when entering dashboard
    } finally {
      await client.auth.signOut({ scope: "local" }).catch(() => {});
    }
  }

  const account: ManagedAccount = {
    id: crypto.randomUUID(),
    userId: data.user?.id || "",
    email: cleanEmail,
    name: cleanName,
    type: "company",
    createdAt: new Date().toISOString(),
    secret: encodeSecret(password),
    ...(accessToken ? { accessToken } : {}),
    ...(refreshToken ? { refreshToken } : {}),
    emailConfirmed: Boolean(data.user?.email_confirmed_at || data.session),
  };
  saveManagedAccount(account);
  await pushAccountUpsert(account);
  return account;
}

export async function importManagedAccount({
  email,
  password,
  captchaToken,
}: {
  email: string;
  password: string;
  captchaToken?: string;
}): Promise<ManagedAccount> {
  const cleanEmail = email.trim().toLowerCase();
  const client = createEphemeralClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: cleanEmail,
    password,
    ...(captchaToken ? { options: { captchaToken } } : {}),
  });
  if (error || !data.user) {
    if (error?.code === "email_not_confirmed") {
      throw new Error("This account email is not confirmed yet.");
    }
    if (isCaptchaError(error)) {
      throw new Error(
        "Security verification failed or expired. Please complete the verification and try again.",
      );
    }
    if (/invalid login credentials/i.test(error?.message || "")) {
      throw new Error("Invalid email or password.");
    }
    throw new Error(
      error?.message || "Could not import account. Please check your credentials and try again.",
    );
  }

  try {
    const accessToken = data.session?.access_token
      ? encodeSecret(data.session.access_token)
      : undefined;
    const refreshToken = data.session?.refresh_token
      ? encodeSecret(data.session.refresh_token)
      : undefined;

    const [employerRes, candidateRes] = await Promise.all([
      client
        .from("hrwala_employer_profiles")
        .select("id, payload")
        .eq("id", data.user.id)
        .maybeSingle(),
      client
        .from("hrwala_candidate_profiles")
        .select("id, payload")
        .eq("id", data.user.id)
        .maybeSingle(),
    ]);

    const roleHint = resolveUserRole(data.user);
    const hasEmployer = Boolean(employerRes.data?.id);
    const hasCandidate = Boolean(candidateRes.data?.id);
    const type: ManagedAccountType =
      roleHint === "employer" || (hasEmployer && !hasCandidate) ? "company" : "candidate";

    const employerPayload = (employerRes.data?.payload || {}) as Record<string, unknown>;
    const candidatePayload = (candidateRes.data?.payload || {}) as Record<string, unknown>;

    const name =
      type === "company"
        ? String(
            employerPayload.companyName ||
              data.user.user_metadata?.company_name ||
              data.user.user_metadata?.full_name ||
              cleanEmail,
          )
        : String(
            candidatePayload.fullName ||
              data.user.user_metadata?.full_name ||
              data.user.user_metadata?.name ||
              cleanEmail,
          );

    const account: ManagedAccount = {
      id: crypto.randomUUID(),
      userId: data.user.id,
      email: cleanEmail,
      name,
      type,
      createdAt: data.user.created_at || new Date().toISOString(),
      secret: encodeSecret(password),
      ...(accessToken ? { accessToken } : {}),
      ...(refreshToken ? { refreshToken } : {}),
      emailConfirmed: Boolean(data.user.email_confirmed_at),
    };
    saveManagedAccount(account);
    await pushAccountUpsert(account);
    return account;
  } finally {
    await client.auth.signOut({ scope: "local" }).catch(() => {});
  }
}

export async function enterManagedAccount(
  account: ManagedAccount,
  captchaToken?: string,
): Promise<void> {
  await syncActiveBrowserSessionToManagedAccounts();

  const targetEmail = account.email.trim().toLowerCase();
  let user: { id: string; user_metadata?: Record<string, unknown> } | null = null;

  const {
    data: { session: currentSession },
  } = await supabase.auth.getSession();
  const currentEmail = (currentSession?.user?.email || "").trim().toLowerCase();
  if (
    currentSession?.user &&
    ((account.userId && currentSession.user.id === account.userId) || currentEmail === targetEmail)
  ) {
    user = currentSession.user;
  }

  if (!user && !captchaToken) {
    const storedRefresh = findStoredRefreshToken(account);
    if (storedRefresh) {
      const refreshed = await supabase.auth.refreshSession({ refresh_token: storedRefresh });
      if (!refreshed.error && refreshed.data.session && refreshed.data.user) {
        updateManagedAccountTokens(
          { id: account.id, userId: refreshed.data.user.id, email: targetEmail },
          refreshed.data.session,
        );
        user = refreshed.data.user;
      }
    }
  }

  if (!user) {
    const password = decodeSecret(account.secret);
    if (!password) {
      throw new Error("Account credentials are missing. Please re-import this account.");
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: targetEmail,
      password,
      ...(captchaToken ? { options: { captchaToken } } : {}),
    });
    if (error || !data.user) {
      if (isCaptchaError(error)) {
        throw new CaptchaRequiredError(
          "Please complete the security verification to enter this account.",
        );
      }
      if (error?.code === "email_not_confirmed") {
        throw new Error(
          "This account still needs email confirmation in Supabase before opening its dashboard.",
        );
      }
      throw new Error(error?.message || "Could not log in to this account.");
    }
    updateManagedAccountTokens(
      { id: account.id, userId: data.user.id, email: targetEmail },
      data.session,
    );
    user = data.user;
  }

  const portalRole = account.type === "company" ? "employer" : "candidate";
  localStorage.setItem("hrwala-portal-role", portalRole);

  if (account.type === "company") {
    let existing: Record<string, string> = {};
    try {
      const parsed = JSON.parse(localStorage.getItem("hrwala-employer-draft") || "{}");
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) existing = parsed;
    } catch {
      existing = {};
    }
    const existingOwner = String(existing.accountEmail || existing.email || "").toLowerCase();
    const same = existingOwner === account.email.toLowerCase();
    localStorage.setItem(
      "hrwala-employer-draft",
      JSON.stringify({
        ...(same ? existing : {}),
        companyName:
          (same && existing.companyName) ||
          account.name ||
          String(user.user_metadata?.company_name || ""),
        email: (same && existing.email) || account.email,
        accountEmail: account.email.toLowerCase(),
      }),
    );
    window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
    setManagementReturnFlag(true);
    history.pushState({}, "", "/employer-dashboard");
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "auto" });
  } else {
    let existing: Record<string, string> = {};
    try {
      const parsed = JSON.parse(localStorage.getItem("hrwala-candidate-draft") || "{}");
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) existing = parsed;
    } catch {
      existing = {};
    }
    const same = String(existing.email || "").toLowerCase() === account.email.toLowerCase();
    localStorage.setItem(
      "hrwala-candidate-draft",
      JSON.stringify({
        ...(same ? existing : {}),
        fullName:
          (same && existing.fullName) ||
          account.name ||
          String(user.user_metadata?.full_name || ""),
        email: account.email,
      }),
    );
    window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
    setManagementReturnFlag(true);
    history.pushState({}, "", "/dashboard");
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

async function authenticateForProgress(
  account: ManagedAccount,
  captchaToken?: string,
): Promise<{ client: SupabaseClient; userId: string; shared: boolean }> {
  const targetEmail = account.email.trim().toLowerCase();

  const {
    data: { session: activeSession },
  } = await supabase.auth.getSession();
  const activeEmail = (activeSession?.user?.email || "").trim().toLowerCase();
  if (
    activeSession?.user &&
    ((account.userId && activeSession.user.id === account.userId) || activeEmail === targetEmail)
  ) {
    return { client: supabase, userId: activeSession.user.id, shared: true };
  }

  const client = createEphemeralClient();
  if (!captchaToken) {
    const storedRefresh = findStoredRefreshToken(account);
    if (storedRefresh) {
      const refreshed = await client.auth.refreshSession({ refresh_token: storedRefresh });
      if (!refreshed.error && refreshed.data.session && refreshed.data.user) {
        updateManagedAccountTokens(
          { id: account.id, userId: refreshed.data.user.id, email: targetEmail },
          refreshed.data.session,
        );
        return { client, userId: refreshed.data.user.id, shared: false };
      }
    }
  }

  const password = decodeSecret(account.secret);
  if (!password) {
    throw new Error("Account credentials are missing. Re-import this account.");
  }
  const { data: authData, error: authError } = await client.auth.signInWithPassword({
    email: targetEmail,
    password,
    ...(captchaToken ? { options: { captchaToken } } : {}),
  });
  if (authError || !authData.user) {
    if (isCaptchaError(authError)) {
      throw new CaptchaRequiredError(
        "Please complete the security verification to load progress for this account.",
      );
    }
    if (authError?.code === "email_not_confirmed") {
      throw new Error("This account email is not confirmed yet.");
    }
    throw new Error(authError?.message || "Could not access progress for this account.");
  }
  updateManagedAccountTokens(
    { id: account.id, userId: authData.user.id, email: targetEmail },
    authData.session,
  );
  return { client, userId: authData.user.id, shared: false };
}

async function fetchMessagesForApps(
  client: SupabaseClient,
  appIds: string[],
): Promise<Array<{ id: string; application_id: string; sender_id: string; created_at: string }>> {
  const results: Array<{
    id: string;
    application_id: string;
    sender_id: string;
    created_at: string;
  }> = [];
  for (let i = 0; i < appIds.length; i += 100) {
    const batch = appIds.slice(i, i + 100);
    const { data } = await client
      .from("hrwala_messages")
      .select("id, application_id, sender_id, created_at")
      .in("application_id", batch);
    if (Array.isArray(data)) results.push(...data);
  }
  return results;
}

async function fetchDirectMessagesForThreads(
  client: SupabaseClient,
  threadIds: string[],
): Promise<Array<{ id: string; thread_id: string; sender_id: string; created_at: string }>> {
  const results: Array<{ id: string; thread_id: string; sender_id: string; created_at: string }> =
    [];
  for (let i = 0; i < threadIds.length; i += 100) {
    const batch = threadIds.slice(i, i + 100);
    const { data } = await client
      .from("hrwala_direct_messages")
      .select("id, thread_id, sender_id, created_at")
      .in("thread_id", batch);
    if (Array.isArray(data)) results.push(...data);
  }
  return results;
}

export async function fetchCompanyProgress(
  account: ManagedAccount,
  captchaToken?: string,
): Promise<CompanyProgressReport> {
  const { client, userId, shared } = await authenticateForProgress(account, captchaToken);

  try {
    const { data: jobsData, error: jobsError } = await client
      .from("hrwala_jobs")
      .select("id, status, created_at, payload")
      .eq("employer_id", userId)
      .order("created_at", { ascending: false });
    if (jobsError) throw new Error("Could not load company jobs.");
    const jobs = jobsData || [];
    const jobIds = jobs.map((job) => String(job.id));

    let apps: Array<{
      id: string;
      job_id: string;
      status: string;
      created_at: string;
      payload?: Record<string, unknown>;
    }> = [];
    for (let i = 0; i < jobIds.length; i += 100) {
      const batch = jobIds.slice(i, i + 100);
      const { data: appsData } = await client
        .from("hrwala_job_applications")
        .select("id, job_id, status, created_at, payload")
        .in("job_id", batch);
      if (Array.isArray(appsData)) apps = apps.concat(appsData);
    }

    const appIds = apps.map((app) => String(app.id));
    const appMessages = appIds.length ? await fetchMessagesForApps(client, appIds) : [];

    const { data: directThreads } = await client
      .from("hrwala_direct_threads")
      .select("id")
      .eq("employer_id", userId);
    const threadIds = (directThreads || []).map((t) => String(t.id));
    const directMessages = threadIds.length
      ? await fetchDirectMessagesForThreads(client, threadIds)
      : [];

    const appToJob = new Map<string, string>();
    apps.forEach((app) => appToJob.set(String(app.id), String(app.job_id)));

    const msgCountByJob = new Map<string, number>();
    const activeAppThreads = new Set<string>();
    for (const msg of appMessages) {
      activeAppThreads.add(String(msg.application_id));
      const jobId = appToJob.get(String(msg.application_id));
      if (jobId) msgCountByJob.set(jobId, (msgCountByJob.get(jobId) || 0) + 1);
    }
    const activeDirectThreads = new Set(directMessages.map((msg) => String(msg.thread_id)));

    const countStatus = (status: string) => apps.filter((app) => app.status === status).length;

    const jobBreakdown: JobProgressRow[] = jobs.map((job) => {
      const payload = (job.payload || {}) as Record<string, unknown>;
      const jobApps = apps.filter((app) => String(app.job_id) === String(job.id));
      return {
        id: String(job.id),
        title: String(payload.jobTitle || "Untitled Job"),
        status: String(job.status || "Open"),
        location: String(payload.location || "—"),
        createdAt: String(job.created_at || ""),
        candidates: jobApps.length,
        viewed: jobApps.filter((a) => a.status === "Viewed").length,
        shortlisted: jobApps.filter((a) => a.status === "Shortlisted").length,
        interviewed: jobApps.filter((a) => a.status === "Interviewed").length,
        hired: jobApps.filter((a) => a.status === "Hired").length,
        rejected: jobApps.filter((a) => a.status === "Rejected").length,
        messages: msgCountByJob.get(String(job.id)) || 0,
      };
    });

    const months = buildLastSixMonths();
    const monthlyMap = new Map<string, MonthlyActivityPoint>(
      months.map((m) => [m.key, { label: m.label, jobs: 0, applications: 0, messages: 0 }]),
    );
    for (const job of jobs) {
      const bucket = monthlyMap.get(toMonthKey(String(job.created_at || "")));
      if (bucket) bucket.jobs += 1;
    }
    for (const app of apps) {
      const bucket = monthlyMap.get(toMonthKey(String(app.created_at || "")));
      if (bucket) bucket.applications += 1;
    }
    for (const msg of [...appMessages, ...directMessages]) {
      const bucket = monthlyMap.get(toMonthKey(String(msg.created_at || "")));
      if (bucket) bucket.messages += 1;
    }

    return {
      accountEmail: account.email,
      accountName: account.name,
      updatedAt: new Date().toISOString(),
      totalJobs: jobs.length,
      openJobs: jobs.filter((job) => job.status === "Open").length,
      closedJobs: jobs.filter((job) => job.status === "Closed").length,
      totalCandidates: apps.length,
      applied: countStatus("Applied"),
      viewed: countStatus("Viewed"),
      shortlisted: countStatus("Shortlisted"),
      interviewed: countStatus("Interviewed"),
      hired: countStatus("Hired"),
      rejected: countStatus("Rejected"),
      totalMessages: appMessages.length + directMessages.length,
      activeConversations: activeAppThreads.size + activeDirectThreads.size,
      jobBreakdown,
      monthlyActivity: months.map((m) => monthlyMap.get(m.key)!),
    };
  } finally {
    if (!shared) await client.auth.signOut({ scope: "local" }).catch(() => {});
  }
}

export async function fetchCandidateProgress(
  account: ManagedAccount,
  captchaToken?: string,
): Promise<CandidateProgressReport> {
  const { client, userId, shared } = await authenticateForProgress(account, captchaToken);

  try {
    const [appsRes, profileRes, directThreadsRes] = await Promise.all([
      client
        .from("hrwala_job_applications")
        .select("id, job_id, status, created_at, payload")
        .eq("candidate_id", userId)
        .order("created_at", { ascending: false }),
      client
        .from("hrwala_candidate_profiles")
        .select("payload, updated_at")
        .eq("id", userId)
        .maybeSingle(),
      client.from("hrwala_direct_threads").select("id").eq("candidate_id", userId),
    ]);

    if (appsRes.error) throw new Error("Could not load candidate applications.");
    const apps = appsRes.data || [];
    const appIds = apps.map((app) => String(app.id));
    const appMessages = appIds.length ? await fetchMessagesForApps(client, appIds) : [];

    const threadIds = (directThreadsRes.data || []).map((t) => String(t.id));
    const directMessages = threadIds.length
      ? await fetchDirectMessagesForThreads(client, threadIds)
      : [];

    const msgCountByApp = new Map<string, number>();
    const activeAppThreads = new Set<string>();
    for (const msg of appMessages) {
      activeAppThreads.add(String(msg.application_id));
      msgCountByApp.set(
        String(msg.application_id),
        (msgCountByApp.get(String(msg.application_id)) || 0) + 1,
      );
    }
    const activeDirectThreads = new Set(directMessages.map((msg) => String(msg.thread_id)));

    const profilePayload = (profileRes.data?.payload || {}) as Record<string, unknown>;
    const countStatus = (status: string) => apps.filter((app) => app.status === status).length;

    const applications: CandidateApplicationRow[] = apps.map((app) => {
      const payload = (app.payload || {}) as Record<string, unknown>;
      return {
        id: String(app.id),
        jobId: String(app.job_id),
        jobTitle: String(payload.jobTitle || "Job Application"),
        companyName: String(payload.companyName || "—"),
        location: String(payload.jobLocation || payload.location || "—"),
        status: (app.status as ApplicationStatus) || "Applied",
        createdAt: String(app.created_at || ""),
        messages: msgCountByApp.get(String(app.id)) || 0,
      };
    });

    const months = buildLastSixMonths();
    const monthlyMap = new Map<string, MonthlyActivityPoint>(
      months.map((m) => [m.key, { label: m.label, jobs: 0, applications: 0, messages: 0 }]),
    );
    for (const app of apps) {
      const bucket = monthlyMap.get(toMonthKey(String(app.created_at || "")));
      if (bucket) bucket.applications += 1;
    }
    for (const msg of [...appMessages, ...directMessages]) {
      const bucket = monthlyMap.get(toMonthKey(String(msg.created_at || "")));
      if (bucket) bucket.messages += 1;
    }

    return {
      accountEmail: account.email,
      accountName: account.name,
      updatedAt: new Date().toISOString(),
      totalApplied: apps.length,
      applied: countStatus("Applied"),
      viewed: countStatus("Viewed"),
      shortlisted: countStatus("Shortlisted"),
      interviewed: countStatus("Interviewed"),
      hired: countStatus("Hired"),
      rejected: countStatus("Rejected"),
      totalMessages: appMessages.length + directMessages.length,
      activeConversations: activeAppThreads.size + activeDirectThreads.size,
      profileComplete: profilePayload.profileComplete === "true",
      hasCv: Boolean(profilePayload.cvFetched === "true" || apps.some((a) => Boolean(a.payload))),
      applications,
      monthlyActivity: months.map((m) => monthlyMap.get(m.key)!),
    };
  } finally {
    if (!shared) await client.auth.signOut({ scope: "local" }).catch(() => {});
  }
}

export type PortalDirectoryUser = {
  id: string;
  name: string;
  email: string;
  type: ManagedAccountType;
  city: string;
  createdAt: string;
  jobsPosted?: number;
  openJobs?: number;
};

export type PortalUsersDirectoryResult = {
  source: "portal" | "managed";
  stats: { total: number; companies: number; candidates: number; totalJobs?: number };
  users: PortalDirectoryUser[];
};

function buildManagedDirectoryFallback(): PortalUsersDirectoryResult {
  const users: PortalDirectoryUser[] = readManagedAccounts().map((acc) => ({
    id: acc.id,
    name: (acc.name || acc.email).trim(),
    email: acc.email.trim().toLowerCase(),
    type: acc.type,
    city: "",
    createdAt: acc.createdAt || "",
  }));
  let companies = 0;
  let candidates = 0;
  for (const user of users) {
    if (user.type === "company") companies += 1;
    else candidates += 1;
  }
  return {
    source: "managed",
    stats: { total: companies + candidates, companies, candidates },
    users,
  };
}

export async function fetchPortalUsersDirectory(): Promise<PortalUsersDirectoryResult> {
  const token = readManagementSessionToken();
  if (token && !token.startsWith("local-offline-")) {
    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/management-users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: "list" }),
      });
      if (response.status === 401) {
        setManagementSession(false);
        throw new ManagementSessionExpiredError();
      }
      if (response.ok) {
        const data = (await response.json().catch(() => null)) as {
          ok?: boolean;
          stats?: { total?: number; companies?: number; candidates?: number; totalJobs?: number };
          users?: PortalDirectoryUser[];
        } | null;
        if (data?.ok && Array.isArray(data.users)) {
          const cleanUsers: PortalDirectoryUser[] = data.users
            .filter((u): u is PortalDirectoryUser =>
              Boolean(
                u &&
                typeof u.email === "string" &&
                (u.type === "company" || u.type === "candidate"),
              ),
            )
            .map((u) => ({
              id: String(u.id || u.email),
              name: String(u.name || u.email).trim() || u.email,
              email: u.email.trim().toLowerCase(),
              type: u.type,
              city: String(u.city || "").trim(),
              createdAt: String(u.createdAt || ""),
              ...(typeof u.jobsPosted === "number" && Number.isFinite(u.jobsPosted)
                ? { jobsPosted: Math.max(0, Math.floor(u.jobsPosted)) }
                : {}),
              ...(typeof u.openJobs === "number" && Number.isFinite(u.openJobs)
                ? { openJobs: Math.max(0, Math.floor(u.openJobs)) }
                : {}),
            }));
          let companies = 0;
          let candidates = 0;
          for (const u of cleanUsers) {
            if (u.type === "company") companies += 1;
            else candidates += 1;
          }
          return {
            source: "portal",
            stats: {
              total:
                typeof data.stats?.total === "number" ? data.stats.total : companies + candidates,
              companies:
                typeof data.stats?.companies === "number" ? data.stats.companies : companies,
              candidates:
                typeof data.stats?.candidates === "number" ? data.stats.candidates : candidates,
              totalJobs:
                typeof data.stats?.totalJobs === "number" && Number.isFinite(data.stats.totalJobs)
                  ? Math.max(0, Math.floor(data.stats.totalJobs))
                  : cleanUsers
                        .filter((u) => u.type === "company")
                        .every((u) => typeof u.jobsPosted === "number")
                    ? cleanUsers.reduce(
                        (total, u) => total + (u.type === "company" ? u.jobsPosted || 0 : 0),
                        0,
                      )
                    : undefined,
            },
            users: cleanUsers,
          };
        }
      }
    } catch (err) {
      if (err instanceof ManagementSessionExpiredError) throw err;
      // Fall back to locally synced managed accounts if Edge Function is not deployed or offline.
    }
  }
  return buildManagedDirectoryFallback();
}
