export function monthlySalary(minimum: string, maximum: string): string {
  const values = [minimum, maximum].map((value) => value.trim()).filter(Boolean);
  const unique = values.filter(
    (value, index) =>
      values.findIndex((other) => other.replace(/,/g, "") === value.replace(/,/g, "")) === index,
  );
  return unique.length ? `PKR ${unique.join(" – ")} / month` : "";
}
export const salaryPeriodOptions = [
  "Monthly",
  "Yearly",
  "Quarterly",
  "Half-yearly",
  "Weekly",
  "Daily",
  "Hourly",
  "Per project",
  "None",
];
export function formatSalary(minimum: string, maximum: string, period = "", currency = "") {
  const values = [minimum, maximum].map((value) => value.trim()).filter(Boolean);
  const amounts = values.filter(
    (value, index) =>
      values.findIndex((other) => other.replace(/,/g, "") === value.replace(/,/g, "")) === index,
  );
  if (!amounts.length) return "";
  const units: Record<string, string> = {
    Monthly: "month",
    Yearly: "year",
    Quarterly: "quarter",
    "Half-yearly": "6 months",
    Weekly: "week",
    Daily: "day",
    Hourly: "hour",
    "Per project": "project",
  };
  return `${currency ? currency + " " : ""}${amounts.join(" \u2013 ")}${units[period] ? " / " + units[period] : ""}`;
}
export function salaryPeriodFromValue(value = "") {
  const periods: Record<string, string> = {
    month: "Monthly",
    year: "Yearly",
    quarter: "Quarterly",
    "6 months": "Half-yearly",
    week: "Weekly",
    day: "Daily",
    hour: "Hourly",
    project: "Per project",
  };
  return periods[value.split("/").at(-1)?.trim() || ""] || "";
}
export function salaryIsOptional(jobType = "") {
  return /^(internship|contract)$/i.test(jobTypeLabel(jobType));
}
export function salaryLabel(value?: string, jobType?: string): string {
  if (!value?.trim()) {
    const type = jobTypeLabel(jobType);
    return /^internship$/i.test(type) ? "Internship" : /^contract$/i.test(type) ? "Contract" : "";
  }
  return (value || "").replace(
    /([\d,]+)\s*[–—-]\s*([\d,]+)/,
    (match, first: string, second: string) =>
      first.replace(/,/g, "") === second.replace(/,/g, "") ? first : match,
  );
}
export function jobTypeLabel(value?: string) {
  return (value || "")
    .replace(/\s*[,\-–—/·]\s*(on[- ]site|hybrid|remote)\s*$/i, "")
    .replace(/\s+(on[- ]site|hybrid|remote)\s*$/i, "")
    .trim();
}

export function jobWorkMode(jobType?: string, location?: string) {
  const normalizedType = jobType?.toLowerCase() || "";
  if (normalizedType.includes("hybrid")) return "Hybrid";
  if (normalizedType.includes("remote") || location?.trim().toLowerCase() === "remote") {
    return "Remote";
  }
  return "On-site";
}
