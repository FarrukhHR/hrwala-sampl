// Deterministic relevance remains available while an AI provider is not configured.
const groups = [
  [
    "hr",
    "human resources",
    "recruitment",
    "recruiter",
    "talent acquisition",
    "payroll",
    "people operations",
  ],
  [
    "developer",
    "development",
    "programmer",
    "software",
    "coding",
    "frontend",
    "backend",
    "fullstack",
    "react",
    "javascript",
    "typescript",
  ],
  ["designer", "design", "graphic", "graphics", "ui", "ux", "figma", "creative"],
  ["accountant", "accounting", "accounts", "finance", "bookkeeping", "audit"],
  ["sales", "selling", "business development", "account executive"],
  ["marketing", "digital marketing", "seo", "social media", "advertising"],
  ["hospitality", "hotel", "hotels", "restaurant", "chef", "kitchen"],
  ["customer support", "customer service", "call center", "call centre", "helpdesk"],
  ["teacher", "teaching", "education", "tutor", "lecturer"],
  ["nurse", "nursing", "healthcare", "medical", "hospital"],
];
const stop = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "for",
  "in",
  "of",
  "to",
  "with",
  "job",
  "jobs",
  "find",
  "show",
  "me",
  "looking",
  "work",
  "i",
  "want",
]);
export function terms(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#. ]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !stop.has(w));
}
export function relatedMatch(query: string, text: string): boolean {
  const q = terms(query);
  if (!q.length) return true;
  const lower = text.toLowerCase();
  const words = terms(text);
  return q.every(
    (term) =>
      words.some((word) => word === term || (term.length >= 4 && word.startsWith(term))) ||
      groups.some(
        (group) =>
          group.some((item) => item === term || item.split(" ").includes(term)) &&
          group.some((item) =>
            new RegExp(
              `(^|[^a-z])${item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`,
              "i",
            ).test(lower),
          ),
      ),
  );
}
export type AlertRule = {
  keywords: string;
  city: string;
  country: string;
  jobType: string;
  minSalary: string;
  maxSalary: string;
  frequency: "Instant" | "Daily" | "Weekly";
  profileBased: boolean;
  enabled: boolean;
  email: boolean;
  whatsapp: boolean;
  phone: string;
};
export const defaultAlertRule: AlertRule = {
  keywords: "",
  city: "",
  country: "",
  jobType: "",
  minSalary: "",
  maxSalary: "",
  frequency: "Daily",
  profileBased: false,
  enabled: false,
  email: false,
  whatsapp: false,
  phone: "",
};
export function normalizeAlertRule(value: unknown): AlertRule {
  const raw = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const result = { ...defaultAlertRule };
  for (const key of ["keywords", "city", "country", "jobType", "phone"] as const)
    result[key] =
      typeof raw[key] === "string" ? raw[key].trim().slice(0, key === "keywords" ? 160 : 80) : "";
  for (const key of ["minSalary", "maxSalary"] as const)
    result[key] = typeof raw[key] === "string" && /^\d{1,10}$/.test(raw[key]) ? raw[key] : "";
  for (const key of ["enabled", "email", "whatsapp", "profileBased"] as const)
    result[key] = raw[key] === true;
  result.frequency =
    raw.frequency === "Instant" ? "Instant" : raw.frequency === "Weekly" ? "Weekly" : "Daily";
  return result;
}
export function matchesAlert(job: Record<string, unknown>, rule: AlertRule) {
  if (!rule.enabled) return false;
  // A rule must carry an explicit targeting criterion; never silently send every job.
  if (
    !rule.profileBased &&
    ![rule.keywords, rule.city, rule.country, rule.jobType, rule.minSalary, rule.maxSalary].some(
      Boolean,
    )
  )
    return false;
  if (
    !relatedMatch(
      rule.keywords,
      [job.jobTitle, job.industry, job.skills, job.technicalSkills, job.roleSpecs].join(" "),
    )
  )
    return false;
  if (
    rule.city &&
    !String(job.location || "")
      .toLowerCase()
      .includes(rule.city.toLowerCase())
  )
    return false;
  if (
    rule.country &&
    String(job.country || "Pakistan").toLowerCase() !== rule.country.toLowerCase()
  )
    return false;
  if (
    rule.jobType &&
    !String(job.jobType || "")
      .toLowerCase()
      .includes(rule.jobType.toLowerCase())
  )
    return false;
  const amounts =
    String(job.salaryRange || "")
      .match(/[0-9][0-9,]*/g)
      ?.map((value) => Number(value.replace(/,/g, ""))) || [];
  if ((rule.minSalary || rule.maxSalary) && !amounts.length) return false;
  if (rule.minSalary && Math.max(...amounts) < Number(rule.minSalary)) return false;
  if (rule.maxSalary && Math.min(...amounts) > Number(rule.maxSalary)) return false;
  return true;
}
