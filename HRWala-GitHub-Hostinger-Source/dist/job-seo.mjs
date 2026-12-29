// src/job-portal/job-deadline.ts
/** Past deadlines do not close a published job. Only display current deadlines. */
function visibleJobDeadline(value, now = /* @__PURE__ */ new Date()) {
	if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Karachi",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).formatToParts(now);
	const part = (type) => parts.find((item) => item.type === type)?.value || "";
	return value >= `${part("year")}-${part("month")}-${part("day")}` ? value : "";
}
// src/job-portal/job-format.ts
function salaryPeriodFromValue(value = "") {
	return {
		month: "Monthly",
		year: "Yearly",
		quarter: "Quarterly",
		"6 months": "Half-yearly",
		week: "Weekly",
		day: "Daily",
		hour: "Hourly",
		project: "Per project"
	}[value.split("/").at(-1)?.trim() || ""] || "";
}
function jobTypeLabel(value) {
	return (value || "").replace(/\s*[,\-–—/·]\s*(on[- ]site|hybrid|remote)\s*$/i, "").replace(/\s+(on[- ]site|hybrid|remote)\s*$/i, "").trim();
}
// src/job-portal/job-seo.ts
function cleanJobTitle(title) {
	return title.replace(/\bR&M Engineeer\b/gi, "R&M Engineer").replace(/\bAl Automation Specialist\b/g, "AI Automation Specialist");
}
function jobPath(job) {
	return `/jobs/${[
		cleanJobTitle(job.jobTitle),
		job.companyName,
		job.location
	].join("-").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 150)}--${encodeURIComponent(job.id)}`;
}
function jobIdFromPath(path) {
	try {
		return decodeURIComponent(path.split("--").at(-1) || "");
	} catch {
		return "";
	}
}
function jobSchema(job) {
	const html = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
	const description = [
		job.roleSpecs && (/<[a-z][^>]*>/i.test(job.roleSpecs) ? job.roleSpecs : `<p>${html(job.roleSpecs)}</p>`),
		job.experienceYears && `<p>Experience: ${html(job.experienceYears)}</p>`,
		job.education && `<p>Education: ${html(job.education)}</p>`,
		job.skills && `<p>Skills: ${html(job.skills)}</p>`
	].filter(Boolean).join("");
	const salary = job.salaryRange?.split("/")[0].replace(/,/g, "").match(/\d+(?:\.\d+)?/g)?.map(Number);
	const salaryUnit = {
		Monthly: {
			unit: "MONTH",
			divisor: 1
		},
		Yearly: {
			unit: "YEAR",
			divisor: 1
		},
		Quarterly: {
			unit: "MONTH",
			divisor: 3
		},
		"Half-yearly": {
			unit: "MONTH",
			divisor: 6
		},
		Weekly: {
			unit: "WEEK",
			divisor: 1
		},
		Daily: {
			unit: "DAY",
			divisor: 1
		},
		Hourly: {
			unit: "HOUR",
			divisor: 1
		}
	}[job.salaryPeriod || salaryPeriodFromValue(job.salaryRange)];
	const type = {
		"Full-time": "FULL_TIME",
		"Part-time": "PART_TIME",
		Contract: "CONTRACTOR",
		Internship: "INTERN",
		Temporary: "TEMPORARY",
		Freelance: "CONTRACTOR"
	};
	return {
		"@context": "https://schema.org",
		"@type": "JobPosting",
		title: cleanJobTitle(job.jobTitle),
		description,
		datePosted: job.postedAt,
		...visibleJobDeadline(job.timeline) ? { validThrough: `${job.timeline}T23:59:59+05:00` } : {},
		hiringOrganization: {
			"@type": "Organization",
			name: job.companyName
		},
		...job.location === "Remote" ? {
			jobLocationType: "TELECOMMUTE",
			applicantLocationRequirements: {
				"@type": "Country",
				name: "Pakistan"
			}
		} : { jobLocation: {
			"@type": "Place",
			address: {
				"@type": "PostalAddress",
				addressLocality: job.location || void 0,
				addressCountry: !job.country || job.country.toLowerCase() === "pakistan" ? "PK" : job.country
			}
		} },
		...type[jobTypeLabel(job.jobType)] ? { employmentType: type[jobTypeLabel(job.jobType)] } : {},
		...salaryUnit && salary?.length === 2 && salary[0] > 0 && salary[1] >= salary[0] ? { baseSalary: {
			"@type": "MonetaryAmount",
			currency: job.salaryCurrency || job.salaryRange.match(/^[A-Z]{3}\b/)?.[0] || "PKR",
			value: {
				"@type": "QuantitativeValue",
				minValue: salary[0] / salaryUnit.divisor,
				maxValue: salary[1] / salaryUnit.divisor,
				unitText: salaryUnit.unit
			}
		} } : {},
		url: `https://www.hrwala.net${jobPath(job)}`,
		identifier: {
			"@type": "PropertyValue",
			name: job.companyName,
			value: job.id
		}
	};
}
export { cleanJobTitle, jobIdFromPath, jobPath, jobSchema };
