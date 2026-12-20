import { jobPath } from "./job-seo";
import type { Job } from "./jobs";

export function jobSharePath(job: Pick<Job, "id" | "title" | "company" | "city" | "record">) {
  const path = jobPath(
    job.record || { id: job.id, jobTitle: job.title, companyName: job.company, location: job.city },
  );
  return `${path}?share=hrwala-logo-v2`;
}
export function jobShareImagePath(_id: string) {
  return "/job-share-logo.png";
}
