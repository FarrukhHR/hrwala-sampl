import { localToday } from "./personal-details";
import { supabase } from "../supabase";
import type { PostedJobRecord } from "./EmployerJobPost";
import type { Job } from "./jobs";
import type { JobApplication, ApplicationStatus } from "./applications";

export const JOBS_EVENT = "hrwala-jobs-updated";
const excludedPublicJobIds = new Set([
  "a5dfe0bc-c1ba-481c-8e18-a76eed355088",
]);

export function jobFromRecord(record: PostedJobRecord, featured = false): Job {
  return {
    id: record.id,
    title: record.jobTitle,
    company: record.companyName,
    city: record.country
      ? `${record.country}${record.location ? ` · ${record.location}` : ""}`
      : record.location,
    featured,
    sector: record.industry,
    role: record.jobTitle,
    type: record.jobType,
    experience: record.experienceYears,
    remote: record.location === "Remote",
    description: record.roleSpecs,
    record,
  };
}
export async function listPublicJobs(signal?: AbortSignal): Promise<Job[]> {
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
    if (signal) query = query.abortSignal(signal);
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
      if (record.timeline && record.timeline < localToday()) continue;
      rows.push(jobFromRecord(record, row.featured));
    }
    if (!data || data.length < 500) break;
  }
  return rows;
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
  const { error } = await supabase
    .from("hrwala_jobs")
    .insert({
      id: job.id,
      employer_id: user.id,
      payload: job,
      status: job.status,
      created_at: job.postedAt,
    });
  if (error) {
    if (error.code === '23505') {
      const { data: existing } = await supabase.from('hrwala_jobs').select('id').eq('id', job.id).eq('employer_id', user.id).maybeSingle();
      if (existing) return job;
    }
    throw new Error("Your job could not be published. Please try again.");
  }
  window.dispatchEvent(new CustomEvent(JOBS_EVENT));
  return job;
}
export async function loadEmployerJobs(): Promise<PostedJobRecord[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from("hrwala_jobs")
    .select("*")
    .eq("employer_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Unable to load your posted jobs.");
  return (data || []).map((row) => ({
    ...row.payload,
    id: row.id,
    status: row.status,
    postedAt: row.created_at,
  }));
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
export async function migrateLocalJobs(records: PostedJobRecord[]) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  const existing = await loadEmployerJobs();
  const ids = new Set(existing.map((j) => j.id));
  // Publish only records belonging to this employer's locally saved company.
  const draft = JSON.parse(localStorage.getItem("hrwala-employer-draft") || "{}");
  if (String(draft.email || "").toLowerCase() !== user.email?.toLowerCase()) return;
  for (const record of records)
    if (!ids.has(record.id) && record.companyName === draft.companyName) await publishJob(record);
}
export async function loadRemoteApplications(): Promise<JobApplication[]> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) return [];
  const { data, error } = await supabase
    .from("hrwala_job_applications")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error("Applications could not be loaded.");
  return (data || []).map((row) => ({
    ...row.payload,
    id: row.id,
    jobId: row.job_id,
    status: row.status,
    submissionKind: row.kind,
    cvPath: row.cv_path,
    candidateSource: "self",
    remote: true,
  }));
}
export async function setRemoteApplicationStatus(id: string, status: ApplicationStatus) {
  const { data, error } = await supabase
    .from("hrwala_job_applications")
    .update({ status })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) throw new Error("Unable to update application status.");
  window.dispatchEvent(new CustomEvent("hrwala-messages-updated"));
  window.dispatchEvent(new CustomEvent("hrwala-applications-updated"));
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
 const user=await requirePublishingUser();
 const {data,error}=await supabase.from("hrwala_jobs").update({payload:job,status:job.status}).eq("id",job.id).eq("employer_id",user.id).select("id").single();
 if(error || !data)throw new Error("Your job could not be updated. Please try again.");
 window.dispatchEvent(new CustomEvent(JOBS_EVENT));
}
