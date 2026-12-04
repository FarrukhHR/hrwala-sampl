import { jobTypeLabel } from "./job-format";
export function jobPath(job) {
    const slug = [job.jobTitle, job.companyName, job.location]
        .join("-")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 150);
    return `/jobs/${slug}--${encodeURIComponent(job.id)}`;
}
export function jobIdFromPath(path) {
    try {
        return decodeURIComponent(path.split("--").at(-1) || "");
    }
    catch {
        return "";
    }
}
export function jobSchema(job) {
    const salary = job.salaryRange
        ?.replace(/,/g, "")
        .match(/\d+(?:\.\d+)?/g)
        ?.map(Number);
    const type = {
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
        title: job.jobTitle,
        description: job.roleSpecs,
        datePosted: job.postedAt,
        ...(job.timeline ? { validThrough: `${job.timeline}T23:59:59+05:00` } : {}),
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
                        addressCountry: job.country || "Pakistan",
                    },
                },
            }),
        ...(type[jobTypeLabel(job.jobType)] ? { employmentType: type[jobTypeLabel(job.jobType)] } : {}),
        ...(salary?.length === 2 && salary[0] > 0 && salary[1] >= salary[0]
            ? {
                baseSalary: {
                    "@type": "MonetaryAmount",
                    currency: "PKR",
                    value: {
                        "@type": "QuantitativeValue",
                        minValue: salary[0],
                        maxValue: salary[1],
                        unitText: "MONTH",
                    },
                },
            }
            : {}),
        url: `https://hrwala.net${jobPath(job)}`,
        identifier: { "@type": "PropertyValue", name: job.companyName, value: job.id },
    };
}
