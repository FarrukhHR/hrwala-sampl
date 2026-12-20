export function monthlySalary(minimum: string, maximum: string): string {
  const values = [minimum, maximum].map((value) => value.trim()).filter(Boolean);
  const unique = values.filter(
    (value, index) =>
      values.findIndex((other) => other.replace(/,/g, "") === value.replace(/,/g, "")) === index,
  );
  return unique.length ? `PKR ${unique.join(" – ")} / month` : "";
}
export function salaryLabel(value?: string): string {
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
