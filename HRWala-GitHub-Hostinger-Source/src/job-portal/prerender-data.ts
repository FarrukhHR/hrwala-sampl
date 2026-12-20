import type { Job } from "./jobs";
import type { PostedJobRecord } from "./EmployerJobPost";
import { readCachedPublicJobs } from "./live-jobs";
function read(id: string) {
  if (typeof document === "undefined") return null;
  try {
    return JSON.parse(document.getElementById(id)?.textContent || "null");
  } catch {
    return null;
  }
}
export function readPrerenderJobs(): Job[] {
  const data = read("hrwala-public-jobs");
  if (Array.isArray(data) && data.length > 0) return data;
  return readCachedPublicJobs();
}
export function readPrerenderJob(): PostedJobRecord | null {
  return read("hrwala-public-job");
}
