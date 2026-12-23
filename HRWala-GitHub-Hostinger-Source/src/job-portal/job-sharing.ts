import { jobPath } from "./job-seo";
import type { Job } from "./jobs";

export function jobSharePath(job: Pick<Job, "id" | "title" | "company" | "city" | "record">) {
  const path = jobPath(
    job.record || { id: job.id, jobTitle: job.title, companyName: job.company, location: job.city },
  );
  return `${path}?share=hrwala-v4`;
}
export function jobShareUrl(job: Pick<Job, "id" | "title" | "company" | "city" | "record">) {
  const origin =
    typeof window === "undefined" ||
    window.location.hostname === "hrwala.net" ||
    window.location.hostname === "www.hrwala.net"
      ? "https://www.hrwala.net"
      : window.location.origin;
  return new URL(jobSharePath(job), origin).toString();
}
export function jobShareImagePath(_id: string) {
  return "/job-share-logo.png";
}
