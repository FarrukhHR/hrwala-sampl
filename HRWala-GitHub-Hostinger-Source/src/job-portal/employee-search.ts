import { relatedMatch } from "./job-relevance";
import type { PostedJobRecord } from "./EmployerJobPost";
import type { CandidateDirectoryRecord } from "./live-candidates";

const plainCell = (v?: string) => (v || "").replace(/<[^>]+>/g, " ");

export type EmployeeFilters = Record<
  | "role"
  | "city"
  | "sector"
  | "experience"
  | "skills"
  | "technical"
  | "education"
  | "certification"
  | "license"
  | "age"
  | "keywords"
  | "availability",
  string
>;

export const emptyEmployeeFilters: EmployeeFilters = {
  role: "",
  city: "",
  sector: "",
  experience: "",
  skills: "",
  technical: "",
  education: "",
  certification: "",
  license: "",
  age: "",
  keywords: "",
  availability: "",
};

export type JobMatchSpec = {
  jobId: string;
  jobTitle: string;
  role: string;
  city: string;
  sector: string;
  experience: string;
  skills: string;
  technical: string;
  education: string;
  certification: string;
  age: string;
  keywords: string;
};

export type JobMatchResult = {
  score: number;
  tier: "top" | "related" | "none";
  reasons: string[];
};

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "has",
  "have",
  "in",
  "into",
  "is",
  "it",
  "junior",
  "lead",
  "head",
  "of",
  "on",
  "or",
  "our",
  "senior",
  "should",
  "that",
  "the",
  "their",
  "this",
  "to",
  "we",
  "will",
  "with",
  "you",
  "your",
]);

const text = (value: string) =>
  (value || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#]+/gu, " ")
    .trim();

const has = (source: string, value: string) => !value || text(source).includes(text(value));

const commaMatch = (source: string, value: string) =>
  !value ||
  value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .every((part) => has(source, part));

const years = (value: string) => Number(value.match(/\d+(?:\.\d+)?/)?.[0] || 0);

function educationRank(value: string) {
  const normalized = text(value);
  if (/phd|doctor|post doc/.test(normalized)) return 5;
  if (/master|mphil|m phil|\bms\b|mba|m sc|msc|emba|mpa|llm|mph|med/.test(normalized)) return 4;
  if (
    /bachelor|\bbs\b|bsc|b sc|bba|bcom|\bbe\b|\bba\b|barch|bds|bed|llb|mbbs|pharmd|dpt|dvm|undergrad|associate/.test(
      normalized,
    )
  )
    return 3;
  if (
    /intermediate|a level|fsc|\bfa\b|ics|icom|diploma|dae|polytechnic|higher secondary/.test(
      normalized,
    )
  )
    return 2;
  if (/matric|o level|igcse|secondary|middle school/.test(normalized)) return 1;
  return 0;
}

function extractRoleKeywords(roleSpecs?: string): string {
  const tokens = text(roleSpecs || "")
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
  const unique = [...new Set(tokens)].slice(0, 10);
  const joined = unique.join(" ");
  return joined.slice(0, 120).trim();
}

function meaningfulTokens(value: string): string[] {
  return text(value)
    .split(/\s+/)
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word));
}

function tokenMatchesSource(
  sourceNormalized: string,
  sourceTokens: string[],
  term: string,
): boolean {
  if (!term) return false;
  if (sourceNormalized.includes(term)) return true;
  if (term.length >= 4) {
    return sourceTokens.some((tok) => tok.startsWith(term) || term.startsWith(tok));
  }
  return sourceTokens.includes(term);
}

export function readEmployeeFilters(params: URLSearchParams): EmployeeFilters {
  return Object.fromEntries(
    Object.keys(emptyEmployeeFilters).map((key) => [key, params.get(key) || ""]),
  ) as EmployeeFilters;
}

export function employeeSearchHref(job: PostedJobRecord) {
  const keywords = extractRoleKeywords(job.roleSpecs);
  const values: Record<string, string> = {
    jobId: job.id || "",
    jobTitle: job.jobTitle || "",
    role: job.jobTitle || "",
    city: job.location === "Remote" ? "" : job.location || "",
    sector: job.industry || "",
    experience: job.experienceYears || "",
    skills: job.skills || "",
    technical: job.technicalSkills || "",
    education: job.education || "",
    certification: job.certification || "",
    license: job.licenseRegistration || "",
    age: job.ageRange || "",
    keywords,
  };
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value.trim()) params.set(key, value.trim());
  });
  params.set("related", "1");
  return `/candidates?${params}`;
}

export function readJobMatchSpec(params: URLSearchParams): JobMatchSpec | null {
  if (params.get("related") !== "1") return null;
  const spec: JobMatchSpec = {
    jobId: params.get("jobId") || "",
    jobTitle: params.get("jobTitle") || params.get("role") || "",
    role: params.get("role") || params.get("jobTitle") || "",
    city: params.get("city") || "",
    sector: params.get("sector") || "",
    experience: params.get("experience") || "",
    skills: params.get("skills") || "",
    technical: params.get("technical") || "",
    education: params.get("education") || "",
    certification: params.get("certification") || "",
    age: params.get("age") || "",
    keywords: params.get("keywords") || "",
  };
  const hasAny = [
    spec.jobTitle,
    spec.role,
    spec.city,
    spec.sector,
    spec.experience,
    spec.skills,
    spec.technical,
    spec.education,
    spec.certification,
    spec.keywords,
  ].some((value) => value.trim().length > 0);
  return hasAny ? spec : null;
}

export function scoreEmployeeForJobSpec(
  c: CandidateDirectoryRecord,
  spec: JobMatchSpec,
): JobMatchResult {
  let score = 0;
  const reasons: string[] = [];

  const rolesRaw = [
    c.headline,
    ...c.professions.map((row) => row[0] || ""),
    ...c.experiences.map((row) => row[0] || ""),
  ].join(" ");
  const rolesNorm = text(rolesRaw);
  const rolesTokens = rolesNorm.split(/\s+/).filter(Boolean);

  const skillsRaw = [
    ...c.skills.flatMap((row) => [row[0] || "", row[1] || ""]),
    ...c.expertise.flatMap((row) => [plainCell(row[0]), plainCell(row[1])]),
    c.headline,
  ].join(" ");
  const skillsNorm = text(skillsRaw);
  const skillsTokens = skillsNorm.split(/\s+/).filter(Boolean);

  const sectorRaw = [c.sector, ...c.professions.map((row) => row[1] || "")].join(" ");
  const sectorNorm = text(sectorRaw);
  const sectorTokens = sectorNorm.split(/\s+/).filter(Boolean);

  const allRaw = [
    c.fullName,
    rolesRaw,
    c.city,
    sectorRaw,
    skillsRaw,
    c.educationLevel,
    ...c.academics.flat(),
    ...c.certifications.flat(),
  ].join(" ");
  const allNorm = text(allRaw);
  const allTokens = allNorm.split(/\s+/).filter(Boolean);

  // 1. Role / Title relevance (up to 35 pts)
  const rolePhrase = text(spec.role || spec.jobTitle);
  const roleTerms = meaningfulTokens(rolePhrase);
  if (rolePhrase) {
    if (rolesNorm && (rolesNorm.includes(rolePhrase) || rolePhrase.includes(rolesNorm))) {
      score += 35;
      reasons.push("Role");
    } else if (roleTerms.length > 0) {
      const matchedTerms = roleTerms.filter(
        (term) =>
          tokenMatchesSource(rolesNorm, rolesTokens, term) ||
          tokenMatchesSource(allNorm, allTokens, term),
      );
      if (matchedTerms.length > 0) {
        const ratio = matchedTerms.length / roleTerms.length;
        const roleHits = roleTerms.filter((term) =>
          tokenMatchesSource(rolesNorm, rolesTokens, term),
        );
        const pts = Math.round((roleHits.length > 0 ? 30 : 18) * ratio);
        if (pts > 0) {
          score += Math.max(10, pts);
          reasons.push("Role");
        }
      }
    }
  }

  // 2. Skills & Technical Tools relevance (up to 25 pts)
  const requestedSkillItems = [spec.skills, spec.technical]
    .join(",")
    .split(",")
    .map((item) => text(item))
    .filter(Boolean);
  const uniqueRequestedSkills = [...new Set(requestedSkillItems)];
  if (uniqueRequestedSkills.length > 0) {
    const matchedSkills = uniqueRequestedSkills.filter((skillTerm) => {
      if (skillsNorm.includes(skillTerm) || allNorm.includes(skillTerm)) return true;
      const parts = meaningfulTokens(skillTerm);
      return parts.length > 0 && parts.some((p) => tokenMatchesSource(skillsNorm, skillsTokens, p));
    });
    if (matchedSkills.length > 0) {
      const ratio = matchedSkills.length / uniqueRequestedSkills.length;
      score += Math.max(8, Math.round(25 * ratio));
      reasons.push("Skills");
    }
  }

  // 3. Sector / Industry match (up to 15 pts)
  const requestedSector = text(spec.sector);
  if (requestedSector && sectorNorm) {
    if (sectorNorm.includes(requestedSector) || requestedSector.includes(sectorNorm)) {
      score += 15;
      reasons.push("Sector");
    } else {
      const sectorTerms = meaningfulTokens(requestedSector);
      const matchedSector = sectorTerms.filter((term) =>
        tokenMatchesSource(sectorNorm, sectorTokens, term),
      );
      if (matchedSector.length > 0) {
        score += 10;
        reasons.push("Sector");
      }
    }
  }

  // 4. City match (10 pts)
  const requestedCity = text(spec.city);
  if (requestedCity && c.city && has(c.city, requestedCity)) {
    score += 10;
    reasons.push("City");
  }

  // 5. Education match (8 pts)
  const requestedEdu = text(spec.education);
  if (requestedEdu) {
    const candidateEduText = [
      c.educationLevel,
      ...c.academics.map((row) => [row[0], row[1]].filter(Boolean).join(" ")),
    ].join(" ");
    const reqRank = educationRank(requestedEdu);
    const candRank = educationRank(candidateEduText);
    if ((reqRank > 0 && candRank >= reqRank) || has(candidateEduText, requestedEdu)) {
      score += 8;
      reasons.push("Education");
    }
  }

  // 6. Experience match (up to 8 pts)
  const requestedExp = spec.experience.trim();
  if (requestedExp && c.experienceYears) {
    const reqYears = years(requestedExp);
    const candYears = years(c.experienceYears);
    if (reqYears > 0) {
      if (candYears >= reqYears) {
        score += 8;
        reasons.push("Experience");
      } else if (candYears >= Math.max(0, reqYears - 2) && candYears > 0) {
        score += 4;
        reasons.push("Experience");
      }
    } else if (has(c.experienceYears, requestedExp)) {
      score += 8;
      reasons.push("Experience");
    }
  }

  // 7. Certification match (6 pts)
  const requestedCert = spec.certification.trim();
  if (requestedCert && c.certifications.length > 0) {
    const certText = c.certifications.map((row) => [row[0], row[1]].join(" ")).join(" ");
    const certTerms = requestedCert
      .split(",")
      .map((item) => text(item))
      .filter(Boolean);
    if (certTerms.some((term) => has(certText, term))) {
      score += 6;
      reasons.push("Certification");
    }
  }

  // 8. Age range match (4 pts)
  const ageNumbers = spec.age.match(/\d+/g)?.map(Number) || [];
  if (
    ageNumbers.length > 0 &&
    c.age &&
    Number(c.age) >= ageNumbers[0] &&
    (ageNumbers.length < 2 || Number(c.age) <= ageNumbers[1])
  ) {
    score += 4;
  }

  // 9. Role specification keyword overlap (up to 6 pts)
  const specKeywords = meaningfulTokens(spec.keywords);
  if (specKeywords.length > 0) {
    const hits = specKeywords.filter((kw) => tokenMatchesSource(allNorm, allTokens, kw));
    if (hits.length > 0) {
      score += Math.min(6, Math.max(2, Math.round((hits.length / specKeywords.length) * 6)));
      if (!reasons.includes("Keywords") && reasons.length < 3) {
        reasons.push("Job Specs");
      }
    }
  }

  const tier: JobMatchResult["tier"] =
    score >= 30 || (reasons.length >= 2 && score >= 20) ? "top" : score > 0 ? "related" : "none";

  return { score, tier, reasons };
}

export function rankEmployeesForJobSpec(
  candidates: CandidateDirectoryRecord[],
  spec: JobMatchSpec,
): Array<{ candidate: CandidateDirectoryRecord; match: JobMatchResult }> {
  return candidates
    .map((candidate) => ({
      candidate,
      match: scoreEmployeeForJobSpec(candidate, spec),
    }))
    .sort((a, b) => {
      if (b.match.score !== a.match.score) return b.match.score - a.match.score;
      if (b.match.reasons.length !== a.match.reasons.length) {
        return b.match.reasons.length - a.match.reasons.length;
      }
      return (b.candidate.updatedAt || "").localeCompare(a.candidate.updatedAt || "");
    });
}

export function matchesEmployee(
  c: CandidateDirectoryRecord,
  filter: EmployeeFilters,
  query = "",
  city = "",
) {
  const roles = [
    c.headline,
    ...c.professions.map((row) => row[0]),
    ...c.experiences.map((row) => row[0]),
  ].join(" ");
  const all = [
    c.fullName,
    roles,
    c.city,
    c.sector,
    ...c.expertise.flat().map(plainCell),
    ...c.skills.flat(),
    ...c.academics.flat(),
    ...c.certifications.flat(),
  ].join(" ");
  const roleTerms = text(filter.role)
    .split(" ")
    .filter((word) => !["senior", "junior", "lead", "head", "of", "the", "and"].includes(word));
  const ageNumbers = filter.age.match(/\d+/g)?.map(Number) || [];
  const ageMatches =
    !ageNumbers.length ||
    (!!c.age &&
      Number(c.age) >= ageNumbers[0] &&
      (ageNumbers.length < 2 || Number(c.age) <= ageNumbers[1]));
  const requestedEducation = text(filter.education);
  const educationText = c.academics.map((row) => row[0]).join(" ");
  const requiredRank = educationRank(requestedEducation);
  return (
    relatedMatch(query, all) &&
    has(c.city, city) &&
    roleTerms.every((word) => has(roles, word)) &&
    has(c.city, filter.city) &&
    has(c.sector, filter.sector) &&
    (!filter.experience ||
      (/\d/.test(filter.experience)
        ? (years(filter.experience) === 0 || !!c.experienceYears) &&
          years(c.experienceYears) >= years(filter.experience)
        : has(c.experienceYears, filter.experience))) &&
    commaMatch(c.skills.map((row) => row[0]).join(" "), filter.skills) &&
    commaMatch(
      [
        ...c.skills.flatMap((row) => [row[0], row[1]]),
        ...c.expertise.map((row) => plainCell(row[1])),
      ].join(" "),
      filter.technical,
    ) &&
    (!filter.education ||
      (requiredRank
        ? educationRank(educationText) >= requiredRank
        : has(educationText, filter.education))) &&
    commaMatch(c.certifications.map((row) => row[0]).join(" "), filter.certification) &&
    has(c.license || "", filter.license) &&
    ageMatches &&
    has(c.availability || "Not specified", filter.availability || "") &&
    filter.keywords
      .split(/\s+/)
      .filter(Boolean)
      .every((word) => has(all, word))
  );
}
