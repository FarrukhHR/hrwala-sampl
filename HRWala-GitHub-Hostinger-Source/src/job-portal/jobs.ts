import { relatedMatch } from "./job-relevance";
import type { PostedJobRecord } from "./EmployerJobPost";
export type Job = {
  id: string;
  title: string;
  company: string;
  city: string;
  featured: boolean;
  sector: string;
  role: string;
  type: string;
  experience: string;
  remote?: boolean;
  description?: string;
  apply_url?: string;
  record?: PostedJobRecord;
};
export function filterJobs(
  jobs: Job[],
  query: string,
  city: string,
  browse?: { tab: string; value: string } | null,
) {
  const q = query.trim().toLowerCase(),
    location = city.trim().toLowerCase();
  return jobs.filter((job) => {
    const text = [job.title, job.company, job.role, job.sector, job.type, job.city]
      .join(" ")
      .toLowerCase();
    const queryMatch = relatedMatch(
      q,
      `${text} ${job.description || ""} ${job.record?.skills || ""} ${job.record?.technicalSkills || ""}`,
    );
    const cityMatch =
      !location ||
      (location === "remote"
        ? job.remote === true
        : job.city.toLowerCase().includes(location) ||
          ["pakistan", "multiple cities"].includes(job.city.toLowerCase()));
    const value = browse?.value.toLowerCase();
    const map: Record<string, string> = {
      Role: job.role,
      City: job.city,
      Company: job.company,
      Sector: job.sector,
      "Job Type": job.type,
      Experience: job.experience,
    };
    const browseMatch =
      !browse ||
      (browse.tab === "Role"
        ? [job.role, job.sector].some((v) => v.toLowerCase() === value)
        : (map[browse.tab] || "").toLowerCase() === value);
    return queryMatch && cityMatch && browseMatch;
  });
}
