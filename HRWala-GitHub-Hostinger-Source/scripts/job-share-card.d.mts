export function renderJobShareSvg(job: {
  jobTitle: string;
  companyName: string;
  location?: string;
  country?: string;
  workMode?: string;
  jobType?: string;
  salaryRange?: string;
}): string;
export function renderJobShareCard(job: Parameters<typeof renderJobShareSvg>[0]): Buffer;
