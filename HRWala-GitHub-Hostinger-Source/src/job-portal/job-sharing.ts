import { jobPath } from "./job-seo";
import type { Job } from "./jobs";

export function jobSharePath(job: Pick<Job, "id" | "title" | "company" | "city">) {
  return jobPath({ id: job.id, jobTitle: job.title, companyName: job.company, location: job.city });
}
export function jobShareImagePath(id: string) {
  return `/og/jobs/${encodeURIComponent(id)}.png`;
}
