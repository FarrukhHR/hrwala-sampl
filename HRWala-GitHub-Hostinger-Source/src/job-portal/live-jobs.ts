import { sharedRead, invalidateSharedReads } from "./shared-read";
import { supabase, authStorageKey } from "../supabase";
import type { PostedJobRecord } from "./EmployerJobPost";
import type { Job } from "./jobs";
import type { JobApplication, ApplicationStatus } from "./applications";

export const JOBS_EVENT = "hrwala-jobs-updated";
const PUBLIC_JOBS_CACHE_KEY = "hrwala-public-jobs-cache-v1";
const EMPLOYER_JOBS_CACHE_PREFIX = "hrwala-employer-jobs-cache-v1:";
const REMOTE_APPS_CACHE_PREFIX = "hrwala-remote-apps-cache-v1:";

function readStoredSessionUser(): { id: string; email: string } | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const parsed = JSON.parse(localStorage.getItem(authStorageKey) || "null");
    const id = typeof parsed?.user?.id === "string" ? parsed.user.id : "";
    if (!id) return null;
    const email = typeof parsed?.user?.email === "string" ? parsed.user.email : "";
    return { id, email };
  } catch {
    return null;
  }
}

async function resolveCurrentUser(): Promise<{ id: string; email: string } | null> {
  const stored = readStoredSessionUser();
  if (stored) return stored;
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user?.id) {
      return { id: session.user.id, email: session.user.email || "" };
    }
  } catch {
    // Fall back cleanly when offline
  }
  return null;
}

export function readCachedPublicJobs(): Job[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(PUBLIC_JOBS_CACHE_KEY) || "null");
    if (!parsed || !Array.isArray(parsed.jobs)) return [];
    return parsed.jobs.filter(
      (job: Job) => job && typeof job.id === "string" && typeof job.title === "string",
    );
  } catch {
    return [];
  }
}

function writeCachedPublicJobs(jobs: Job[]) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(PUBLIC_JOBS_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), jobs }));
  } catch {
    // Ignore storage quota limits
  }
}

export function readCachedEmployerJobs(): PostedJobRecord[] {
  const user = readStoredSessionUser();
  if (!user || typeof localStorage === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(EMPLOYER_JOBS_CACHE_PREFIX + user.id) || "null");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (job: PostedJobRecord) =>
        job && typeof job.id === "string" && typeof job.jobTitle === "string",
    );
  } catch {
    return [];
  }
}

function writeCachedEmployerJobs(userId: string, jobs: PostedJobRecord[]) {
  if (!userId || typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(EMPLOYER_JOBS_CACHE_PREFIX + userId, JSON.stringify(jobs));
  } catch {
    // Ignore storage quota limits
  }
}

function stripLargeMediaFromApp(app: JobApplication): JobApplication {
  const cleanAvatar =
    app.avatarUrl && app.avatarUrl.startsWith("data:") && app.avatarUrl.length > 40000
      ? ""
      : app.avatarUrl;
  const cleanProfilePhoto =
    app.profile?.photoUrl &&
    app.profile.photoUrl.startsWith("data:") &&
    app.profile.photoUrl.length > 40000
      ? ""
      : app.profile?.photoUrl || "";
  return {
    ...app,
    ...(cleanAvatar !== undefined ? { avatarUrl: cleanAvatar } : {}),
    profile: app.profile
      ? {
          ...app.profile,
          photoUrl: cleanProfilePhoto,
          videoUrl: undefined,
        }
      : app.profile,
  };
}

export function readCachedRemoteApplications(): JobApplication[] {
  const user = readStoredSessionUser();
  if (!user || typeof localStorage === "undefined") return [];
  if (applicationOwner === user.id && applicationRows) return applicationRows;
  try {
    const raw =
      sessionStorage.getItem(REMOTE_APPS_CACHE_PREFIX + user.id) ||
      localStorage.getItem(REMOTE_APPS_CACHE_PREFIX + user.id);
    const parsed = JSON.parse(raw || "null");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (app: JobApplication) => app && typeof app.id === "string" && typeof app.jobId === "string",
    );
  } catch {
    return [];
  }
}

function writeCachedRemoteApplications(userId: string, apps: JobApplication[]) {
  if (!userId || typeof localStorage === "undefined") return;
  try {
    sessionStorage.setItem(REMOTE_APPS_CACHE_PREFIX + userId, JSON.stringify(apps));
  } catch {
    // Ignore sessionStorage quota limits
  }
  try {
    localStorage.setItem(
      REMOTE_APPS_CACHE_PREFIX + userId,
      JSON.stringify(apps.slice(0, 250).map(stripLargeMediaFromApp)),
    );
  } catch {
    // Ignore localStorage quota limits
  }
}
const excludedPublicJobIds = new Set(["a5dfe0bc-c1ba-481c-8e18-a76eed355088"]);

export function jobFromRecord(record: PostedJobRecord, featured = false): Job {
  return {
    id: record.id,
    title: record.jobTitle
      .replace(/\bR&M Engineeer\b/gi, "R&M Engineer")
      .replace(/\bAl Automation Specialist\b/g, "AI Automation Specialist"),
    company: record.companyName,
    city: record.country
      ? `${record.country}${record.location ? ` · ${record.location}` : ""}`
      : record.location,
    featured,
    sector: record.industry,
    role: record.jobTitle,
    type: record.jobType,
    experience: record.experienceYears,
    remote: record.workMode === "Remote" || record.location === "Remote",
    description: record.roleSpecs,
    record,
  };
}
async function fetchPublicJobs(): Promise<Job[]> {
  const rows: Job[] = [];
  // Range pages avoid the API's default 1000-row ceiling without limiting the listings page.
  for (let offset = 0; ; offset += 500) {
    let query = supabase
      .from("hrwala_jobs")
      .select("*")
      .eq("status", "Open")
      .order("created_at", { ascending: false })
      .order("id")
      .range(offset, offset + 499);

    const { data, error } = await query;
    if (error) throw new Error("Jobs could not be loaded. Please try again.");
    for (const row of data || []) {
      if (excludedPublicJobIds.has(row.id)) continue;
      const record = {
        ...row.payload,
        id: row.id,
        status: row.status,
        appliedAt: row.created_at,
        postedAt: row.created_at,
      } as PostedJobRecord;
      rows.push(jobFromRecord(record, row.featured));
    }
    if (!data || data.length < 500) break;
  }
  writeCachedPublicJobs(rows);
  return rows;
}
export async function listPublicJobs(signal?: AbortSignal): Promise<Job[]> {
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const jobs = await sharedRead("public-jobs", fetchPublicJobs, 15000);
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  return jobs;
}
if (typeof window !== "undefined") {
  window.addEventListener(JOBS_EVENT, () => {
    invalidateSharedReads("public-jobs");
    invalidateSharedReads("employer-jobs:");
  });
  window.addEventListener("hrwala-applications-updated", () =>
    invalidateSharedReads("applications:"),
  );
}

export class JobSessionExpiredError extends Error {
  constructor() {
    super("Your login session has expired. Sign in again to publish; your job draft is saved.");
    this.name = "JobSessionExpiredError";
  }
}

export async function requirePublishingUser() {
  let result = await supabase.auth.getUser();
  if (result.data.user && !result.error) return result.data.user;
  // A failed network request must not be reported as a logged-out account.
  if (result.error && (!result.error.status || result.error.status >= 500)) {
    throw new Error("Unable to verify your login. Check your connection and try again.");
  }
  const { data } = await supabase.auth.getSession();
  if (data.session?.refresh_token) {
    const refreshed = await supabase.auth.refreshSession();
    if (refreshed.error && (!refreshed.error.status || refreshed.error.status >= 500)) {
      throw new Error("Unable to refresh your login. Check your connection and try again.");
    }
    if (refreshed.data.session) {
      result = await supabase.auth.getUser();
      if (result.data.user && !result.error) return result.data.user;
    }
  }
  throw new JobSessionExpiredError();
}

export async function publishJob(job: PostedJobRecord): Promise<PostedJobRecord> {
  const user = await requirePublishingUser();
  const { error } = await supabase.from("hrwala_jobs").insert({
    id: job.id,
    employer_id: user.id,
    payload: job,
    status: job.status,
    created_at: job.postedAt,
  });
  if (error) {
    if (error.code === "23505") {
      const { data: existing } = await supabase
        .from("hrwala_jobs")
        .select("id")
        .eq("id", job.id)
        .eq("employer_id", user.id)
        .maybeSingle();
      if (existing) return job;
    }
    throw new Error("Your job could not be published. Please try again.");
  }
  window.dispatchEvent(new CustomEvent(JOBS_EVENT));
  return job;
}
export async function loadEmployerJobs(): Promise<PostedJobRecord[]> {
  const user = await resolveCurrentUser();
  if (!user) return [];
  return sharedRead(
    "employer-jobs:" + user.id,
    async () => {
      const { data, error } = await supabase
        .from("hrwala_jobs")
        .select("*")
        .eq("employer_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw new Error("Unable to load your posted jobs.");
      const jobs: PostedJobRecord[] = (data || [])
        .filter((row) => !row.payload?.deletedAt)
        .map((row) => ({
          ...row.payload,
          id: row.id,
          status: row.status,
          postedAt: row.created_at,
        }));
      writeCachedEmployerJobs(user.id, jobs);
      return jobs;
    },
    5000,
  );
}
export async function setPublishedJobStatus(id: string, status: "Open" | "Closed") {
  const { data, error } = await supabase
    .from("hrwala_jobs")
    .update({ status })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) throw new Error("Unable to update this job. Please try again.");
  window.dispatchEvent(new CustomEvent(JOBS_EVENT));
}
export async function deletePublishedJob(id: string) {
  const user = await requirePublishingUser();
  // Archive rather than cascading away candidates' application and message history.
  const { data: record, error: readError } = await supabase
    .from("hrwala_jobs")
    .select("payload")
    .eq("id", id)
    .eq("employer_id", user.id)
    .single();
  if (readError || !record) throw new Error("Unable to delete this job. Please try again.");
  const { data, error } = await supabase
    .from("hrwala_jobs")
    .update({
      status: "Closed",
      payload: { ...record.payload, status: "Closed", deletedAt: new Date().toISOString() },
    })
    .eq("id", id)
    .eq("employer_id", user.id)
    .select("id");
  if (error || !data?.length) throw new Error("Unable to delete this job. Please try again.");
  window.dispatchEvent(new CustomEvent(JOBS_EVENT));
}
export async function migrateLocalJobs(records: PostedJobRecord[]) {
  if (!records.length) return;
  const user = await resolveCurrentUser();
  if (!user) return;
  const { data: existing, error: existingError } = await supabase
    .from("hrwala_jobs")
    .select("id")
    .eq("employer_id", user.id);
  if (existingError) throw new Error("Unable to check previously published jobs.");
  const ids = new Set((existing || []).map((j) => j.id));
  // Publish only records belonging to this employer's locally saved company.
  const draft = JSON.parse(localStorage.getItem("hrwala-employer-draft") || "{}");
  const ownerEmail = String(draft.accountEmail || draft.email || "").toLowerCase();
  if (!ownerEmail || ownerEmail !== user.email.toLowerCase()) return;
  for (const record of records)
    if (!ids.has(record.id) && record.companyName === draft.companyName) await publishJob(record);
}
type ApplicationDatabaseRow = {
  candidate_id?: string;
  id: string;
  job_id: string;
  status: ApplicationStatus;
  kind: "profile" | "cv";
  cv_path?: string;
  payload: JobApplication;
};
let applicationOwner = "";
let applicationRequestVersion = 0;
let applicationRows: JobApplication[] | undefined;
const applicationStatusWrites = new Map<string, Promise<void>>();
function applicationFromRow(row: ApplicationDatabaseRow): JobApplication {
  return {
    ...row.payload,
    id: row.id,
    jobId: row.job_id,
    status: row.status,
    submissionKind: row.kind,
    cvPath: row.cv_path,
    candidateId: row.candidate_id,
    candidateSource: "self",
    remote: true,
  };
}
export async function loadRemoteApplications(): Promise<JobApplication[]> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw new Error(`Candidates could not be loaded: ${sessionError.message}`);
  const user = sessionData.session?.user;
  const owner = user?.id || "";
  if (owner !== applicationOwner) {
    applicationRows = undefined;
    applicationOwner = owner;
  }
  if (!owner)
    throw new Error("Your session could not be verified. Please sign in again to load candidates.");
  return sharedRead("applications:" + owner, async () => {
    const request = ++applicationRequestVersion;
    const known = applicationRows;
    const data: ApplicationDatabaseRow[] = [];
    // Profile payloads may contain embedded media; keep each response bounded.
    for (let offset = 0; ; offset += 25) {
      const result = await supabase
        .from("hrwala_job_applications")
        .select(known ? "id,job_id,status,kind,cv_path" : "*")
        .order("created_at", { ascending: false })
        .order("id")
        .range(offset, offset + 24)
        .abortSignal(AbortSignal.timeout(60000))
        .returns<ApplicationDatabaseRow[]>();
      if (result.error)
        throw new Error(`Applications could not be loaded: ${result.error.message}`);
      data.push(...(result.data || []));
      if ((result.data?.length || 0) < 25) break;
    }
    let rows: JobApplication[];
    if (!known) rows = (data || []).map(applicationFromRow);
    else {
      const cached = new Map(known.map((app) => [app.id, app]));
      const missing = (data || []).filter((row) => !cached.has(row.id)).map((row) => row.id);
      // Fetch full CV/profile payload only for newly added applications.
      for (let offset = 0; offset < missing.length; offset += 100) {
        const extra = await supabase
          .from("hrwala_job_applications")
          .select("*")
          .in("id", missing.slice(offset, offset + 100))
          .abortSignal(AbortSignal.timeout(60000))
          .returns<ApplicationDatabaseRow[]>();
        if (extra.error) throw new Error("Applications could not be loaded.");
        for (const row of extra.data || []) cached.set(row.id, applicationFromRow(row));
      }
      rows = (data || []).flatMap((row) => {
        const app = cached.get(row.id);
        return app
          ? [
              app.status === row.status &&
              app.submissionKind === row.kind &&
              app.cvPath === row.cv_path
                ? app
                : { ...app, status: row.status, submissionKind: row.kind, cvPath: row.cv_path },
            ]
          : [];
      });
    }
    if (known && rows.length === known.length && rows.every((row, index) => row === known[index]))
      rows = known;
    // A status write invalidates older reads before they can restore stale statuses.
    if (applicationOwner === owner && request !== applicationRequestVersion)
      return loadRemoteApplications();
    if (applicationOwner === owner && request === applicationRequestVersion) applicationRows = rows;
    writeCachedRemoteApplications(owner, rows);
    return rows;
  });
}
export async function setRemoteApplicationStatus(id: string, status: ApplicationStatus) {
  // Keep automatic Viewed and subsequent manual changes in the user's requested order.
  const previous = applicationStatusWrites.get(id) || Promise.resolve();
  const operation = previous
    .catch(() => {})
    .then(async () => {
      const owner = applicationOwner;
      const { data, error } = await supabase
        .from("hrwala_job_applications")
        .update({ status })
        .eq("id", id)
        .select("id");
      if (error || !data?.length) throw new Error("Unable to update application status.");
      applicationRequestVersion += 1;
      invalidateSharedReads("applications:");
      if (owner && applicationOwner === owner && applicationRows) {
        applicationRows = applicationRows.map((app) => (app.id === id ? { ...app, status } : app));
        writeCachedRemoteApplications(owner, applicationRows);
      }
      window.dispatchEvent(new CustomEvent("hrwala-messages-updated"));
      window.dispatchEvent(new CustomEvent("hrwala-applications-updated"));
    });
  applicationStatusWrites.set(id, operation);
  const cleanup = () => {
    if (applicationStatusWrites.get(id) === operation) applicationStatusWrites.delete(id);
  };
  void operation.then(cleanup, cleanup);
  return operation;
}

export async function openApplicationCv(path: string) {
  // Open synchronously so browsers do not block the tab while the signed URL loads.
  const tab = window.open("about:blank", "_blank");
  if (tab) tab.opener = null;
  try {
    const { data, error } = await supabase.storage
      .from("hrwala-application-cvs")
      .createSignedUrl(path, 120);
    if (error || !data) throw new Error("Unable to open this CV. Please try again.");
    if (tab) tab.location.href = data.signedUrl;
    else window.location.assign(data.signedUrl);
  } catch (error) {
    tab?.close();
    throw error;
  }
}

export async function updatePublishedJob(job: PostedJobRecord): Promise<void> {
  const user = await requirePublishingUser();
  const { data, error } = await supabase
    .from("hrwala_jobs")
    .update({ payload: job, status: job.status })
    .eq("id", job.id)
    .eq("employer_id", user.id)
    .select("id")
    .single();
  if (error || !data) throw new Error("Your job could not be updated. Please try again.");
  window.dispatchEvent(new CustomEvent(JOBS_EVENT));
}
