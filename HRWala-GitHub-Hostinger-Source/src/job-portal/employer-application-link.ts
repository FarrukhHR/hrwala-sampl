import type { JobApplication } from "./applications";

/** Resolve only within the signed-in employer's authorized application list. */
export function resolveEmployerApplicationLink(search: string, applications: JobApplication[]) {
  const params = new URLSearchParams(search);
  const id = params.get("application")?.trim();
  const jobId = params.get("job")?.trim();
  if (!id) return null;
  const application = applications.find((app) => app.id === id && (!jobId || app.jobId === jobId));
  if (!application) return null;
  return { application, key: `${application.jobId}:${application.id}` };
}
