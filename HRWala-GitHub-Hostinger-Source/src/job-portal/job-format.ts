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
