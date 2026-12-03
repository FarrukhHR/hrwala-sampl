import type { Job } from "./jobs";
import type { PostedJobRecord } from "./EmployerJobPost";
function read(id: string) {
 if(typeof document === "undefined") return null;
 try { return JSON.parse(document.getElementById(id)?.textContent || "null"); } catch { return null; }
}
export function readPrerenderJobs(): Job[] { const data=read("hrwala-public-jobs"); return Array.isArray(data) ? data : []; }
export function readPrerenderJob(): PostedJobRecord | null { return read("hrwala-public-job"); }
