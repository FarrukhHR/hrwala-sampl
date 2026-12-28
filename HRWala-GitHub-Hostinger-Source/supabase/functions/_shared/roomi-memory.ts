import type { CareerPreferences } from "./roomi-recommendations.ts";
export { roomiShortName } from "../../../src/job-portal/roomi-name.ts";
export type RoomiMemory = {
  version: 1;
  career: CareerPreferences;
  search_terms: string[];
  topics: string[];
  language: string;
  preferred_city: string;
  work_mode: string;
  job_type: string;
};
const topicNames = ["job_search", "cv_help", "interview", "cover_letter", "career_guidance"];
const sensitive =
  /@|\b(?:female|male|women|men|religion|muslim|hindu|christian|married|age|cnic|passport|phone|email|pregnan|disab)\b|\d{4,}/i;
function value(v: unknown, max = 80) {
  return typeof v === "string" && !sensitive.test(v) ? v.trim().slice(0, max) : "";
}
function list(v: unknown) {
  return Array.isArray(v) ? [...new Set(v.map((x) => value(x)).filter(Boolean))].slice(0, 8) : [];
}
export function readRoomiMemory(raw: unknown): Omit<RoomiMemory, "career"> {
  const row = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    version: 1,
    search_terms: list(row.search_terms),
    topics: list(row.topics).filter((x) => topicNames.includes(x)),
    language: ["English", "Roman Urdu", "Urdu"].includes(String(row.language))
      ? String(row.language)
      : "",
    preferred_city: value(row.preferred_city),
    work_mode: value(row.work_mode),
    job_type: value(row.job_type),
  };
}
export function updateRoomiMemory(
  raw: unknown,
  career: CareerPreferences,
  message: string,
  filters?: Record<string, unknown>,
): RoomiMemory {
  const memory = readRoomiMemory(raw);
  const topics = [...memory.topics];
  if (/job|vacanc|opening|naukri|nokri|hiring|position/i.test(message))
    topics.unshift("job_search");
  if (/\bcv\b|resume/i.test(message)) topics.unshift("cv_help");
  if (/interview/i.test(message)) topics.unshift("interview");
  if (/cover.?letter/i.test(message)) topics.unshift("cover_letter");
  if (/career|promotion|profession/i.test(message)) topics.unshift("career_guidance");
  const keyword = value(filters?.keyword_query);
  const city = value(filters?.city);
  const mode = value(filters?.work_mode);
  const type = value(filters?.job_type);
  return {
    ...memory,
    career: {roles:list(career.roles),skills:list(career.skills),sectors:list(career.sectors),experience:list(career.experience),interests:list(career.interests),city:value(career.city)},
    topics: [...new Set(topics)].slice(0, 5),
    language: /[\u0600-\u06ff]/.test(message)
      ? "Urdu"
      : /\b(mein|mujhe|mujhy|chahiye|karo|hain|naukri|nokri|batao|meri|mera|liye)\b/i.test(message)
        ? "Roman Urdu"
        : memory.language || "English",
    search_terms: list([...(keyword ? [keyword] : []), ...memory.search_terms]),
    preferred_city:
      city && message.toLowerCase().includes(city.toLowerCase()) ? city : memory.preferred_city,
    work_mode: mode && message.toLowerCase().includes(mode.toLowerCase()) ? mode : memory.work_mode,
    job_type: type && message.toLowerCase().includes(type.toLowerCase()) ? type : memory.job_type,
  };
}

export function roomiSearchQuery(message: string, career: CareerPreferences): string {
  const generic = /^(?:(?:please\s+)?(?:recommend|suggest|find|show)(?:\s+me)?(?:\s+some)?\s+jobs(?:\s+for\s+me)?|jobs\s+for\s+me|mere\s+liye\s+jobs|mujh[ey]\s+jobs(?:\s+(?:dikhao|chahiye))?)[.!?\s]*$/i.test(message.trim());
  const role = career.roles[0];
  return generic && role ? `${role} jobs${career.city ? ` in ${career.city}` : ""}` : message;
}
