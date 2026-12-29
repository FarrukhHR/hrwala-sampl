import { visibleJobDeadline } from "./job-deadline.ts";
import type { PostedJobRecord } from "./EmployerJobPost";
import { jobTypeLabel, salaryPeriodFromValue } from "./job-format.ts";
export function cleanJobTitle(title: string) {
  return title
    .replace(/\bR&M Engineeer\b/gi, "R&M Engineer")
    .replace(/\bAl Automation Specialist\b/g, "AI Automation Specialist");
}
export function jobPath(
  job: Pick<PostedJobRecord, "id" | "jobTitle" | "companyName" | "location">,
) {
  const slug = [cleanJobTitle(job.jobTitle), job.companyName, job.location]
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 150);
  return `/jobs/${slug}--${encodeURIComponent(job.id)}`;
}
export function jobIdFromPath(path: string) {
  try {
    return decodeURIComponent(path.split("--").at(-1) || "");
  } catch {
    return "";
  }
}
export function jobSchema(job: PostedJobRecord) {
  const html = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
  const description = [
    job.roleSpecs &&
      (/<[a-z][^>]*>/i.test(job.roleSpecs) ? job.roleSpecs : `<p>${html(job.roleSpecs)}</p>`),
    job.experienceYears && `<p>Experience: ${html(job.experienceYears)}</p>`,
    job.education && `<p>Education: ${html(job.education)}</p>`,
    job.skills && `<p>Skills: ${html(job.skills)}</p>`,
  ]
    .filter(Boolean)
    .join("");
  const salary = job.salaryRange
    ?.split("/")[0]
    .replace(/,/g, "")
    .match(/\d+(?:\.\d+)?/g)
    ?.map(Number);
  const period = job.salaryPeriod || salaryPeriodFromValue(job.salaryRange);
  const salaryUnits: Record<string, { unit: string; divisor: number }> = {
    Monthly: { unit: "MONTH", divisor: 1 },
    Yearly: { unit: "YEAR", divisor: 1 },
    Quarterly: { unit: "MONTH", divisor: 3 },
    "Half-yearly": { unit: "MONTH", divisor: 6 },
    Weekly: { unit: "WEEK", divisor: 1 },
    Daily: { unit: "DAY", divisor: 1 },
    Hourly: { unit: "HOUR", divisor: 1 },
  };
  const salaryUnit = salaryUnits[period];
  const type: Record<string, string> = {
    "Full-time": "FULL_TIME",
    "Part-time": "PART_TIME",
    Contract: "CONTRACTOR",
    Internship: "INTERN",
    Temporary: "TEMPORARY",
    Freelance: "CONTRACTOR",
  };
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: cleanJobTitle(job.jobTitle),
    description,
    datePosted: job.postedAt,
    ...(visibleJobDeadline(job.timeline) ? { validThrough: `${job.timeline}T23:59:59+05:00` } : {}),
    hiringOrganization: { "@type": "Organization", name: job.companyName },
    ...(job.location === "Remote"
      ? {
          jobLocationType: "TELECOMMUTE",
          applicantLocationRequirements: { "@type": "Country", name: "Pakistan" },
        }
      : {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              addressLocality: job.location || undefined,
              addressCountry:
                !job.country || job.country.toLowerCase() === "pakistan" ? "PK" : job.country,
            },
          },
        }),
    ...(type[jobTypeLabel(job.jobType)] ? { employmentType: type[jobTypeLabel(job.jobType)] } : {}),
    ...(salaryUnit && salary?.length === 2 && salary[0] > 0 && salary[1] >= salary[0]
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: job.salaryCurrency || job.salaryRange.match(/^[A-Z]{3}\b/)?.[0] || "PKR",
            value: {
              "@type": "QuantitativeValue",
              minValue: salary[0] / salaryUnit.divisor,
              maxValue: salary[1] / salaryUnit.divisor,
              unitText: salaryUnit.unit,
            },
          },
        }
      : {}),
    url: `https://www.hrwala.net${jobPath(job)}`,
    identifier: { "@type": "PropertyValue", name: job.companyName, value: job.id },
  };
}
