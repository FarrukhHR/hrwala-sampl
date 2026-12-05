import type { JobApplication } from "./applications";
import type { PostedJobRecord } from "./EmployerJobPost";
import type { CandidateDirectoryRecord } from "./live-candidates";

export type EmployeeFilters = Record<"role" | "city" | "sector" | "experience" | "skills" | "technical" | "education" | "certification" | "license" | "age" | "keywords", string>;
export const emptyEmployeeFilters: EmployeeFilters = { role: "", city: "", sector: "", experience: "", skills: "", technical: "", education: "", certification: "", license: "", age: "", keywords: "" };
export function readEmployeeFilters(params: URLSearchParams): EmployeeFilters {
  return Object.fromEntries(Object.keys(emptyEmployeeFilters).map(key => [key, params.get(key) || ""])) as EmployeeFilters;
}
export function employeeSearchHref(app: JobApplication, job?: PostedJobRecord) {
  const values: Partial<EmployeeFilters> = {
    role: job?.jobTitle || app.jobTitle,
    city: job?.location === "Remote" ? "" : job?.location || app.candidateCity,
    sector: job?.industry || app.profile.sector,
    experience: job?.experienceYears || (app.profile.experienceYears ? `${app.profile.experienceYears} years` : ""),
    skills: job?.skills || app.profile.skills[0]?.[0],
    technical: job?.technicalSkills || app.profile.skills[0]?.[1],
    education: job?.education || app.profile.educationLevel,
    certification: job?.certification || "",
    license: job?.licenseRegistration || "",
    age: job?.ageRange || "",
  };
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => { if (value?.trim()) params.set(key, value.trim()); });
  params.set("related", "1");
  return `/candidates?${params}`;
}
const text = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, " ").trim();
const has = (source: string, value: string) => !value || text(source).includes(text(value));
const commaMatch = (source: string, value: string) => !value || value.split(",").map(part => part.trim()).filter(Boolean).every(part => has(source, part));
const years = (value: string) => Number(value.match(/\d+(?:\.\d+)?/)?.[0] || 0);
export function matchesEmployee(c: CandidateDirectoryRecord, filter: EmployeeFilters, query = "", city = "") {
  const roles = [c.headline, ...c.professions.map(row => row[0]), ...c.experiences.map(row => row[0])].join(" ");
  const all = [c.fullName, roles, c.city, c.sector, ...c.expertise.flat(), ...c.skills.flat(), ...c.academics.flat(), ...c.certifications.flat()].join(" ");
  const roleTerms = text(filter.role).split(" ").filter(word => !["senior", "junior", "lead", "head", "of", "the", "and"].includes(word));
  const ageNumbers = filter.age.match(/\d+/g)?.map(Number) || [];
  const ageMatches = !ageNumbers.length || (!!c.age && Number(c.age) >= ageNumbers[0] && (ageNumbers.length < 2 || Number(c.age) <= ageNumbers[1]));
  const requestedEducation = text(filter.education);
  const educationText = c.academics.map(row => row[0]).join(" ");
  const educationRank = (value: string) => /phd|doctor/.test(text(value)) ? 5 : /master|mphil|\bms\b|mba|m sc/.test(text(value)) ? 4 : /bachelor|\bbs\b|bsc|b sc|bba|bcom|undergrad/.test(text(value)) ? 3 : /intermediate|a level|higher secondary/.test(text(value)) ? 2 : /matric|o level|secondary/.test(text(value)) ? 1 : 0;
  const requiredRank = educationRank(requestedEducation);
  return query.split(/\s+/).filter(Boolean).every(word => has(all, word)) && has(c.city, city)
    && roleTerms.every(word => has(roles, word)) && has(c.city, filter.city) && has(c.sector, filter.sector)
    && (!filter.experience || (/\d/.test(filter.experience) ? (years(filter.experience) === 0 || !!c.experienceYears) && years(c.experienceYears) >= years(filter.experience) : has(c.experienceYears, filter.experience)))
    && commaMatch(c.skills.map(row => row[0]).join(" "), filter.skills)
    && commaMatch([...c.skills.flatMap(row => [row[0], row[1]]), ...c.expertise.map(row => row[1])].join(" "), filter.technical)
    && (!filter.education || (requiredRank ? educationRank(educationText) >= requiredRank : has(educationText, filter.education)))
    && commaMatch(c.certifications.map(row => row[0]).join(" "), filter.certification)
    && has(c.license || "", filter.license) && ageMatches
    && filter.keywords.split(/\s+/).filter(Boolean).every(word => has(all, word));
}
