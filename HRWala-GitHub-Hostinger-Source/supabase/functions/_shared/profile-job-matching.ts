// Matching uses only professional roles, explicit skills and relevant experience. No education or protected traits.
export type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 1000) : "");
function rows(v: unknown): Row[] {
  try {
    const a = typeof v === "string" ? JSON.parse(v) : v;
    return Array.isArray(a) ? a.filter((x) => x && typeof x === "object").slice(0, 80) : [];
  } catch {
    return [];
  }
}
const aliases: [RegExp, string][] = [
  [/\bhuman resources?\b|\bhr\b/g, "humanresources"],
  [/\btalent acquisition\b|\brecruit(?:ment|er|ing)\b/g, "recruitment"],
  [/\baccounts?\b|\baccountant\b|\baccountancy\b|\bbookkeeping\b/g, "accounting"],
  [/\bgraphic(?:s)? designer?\b|\bgraphic design\b/g, "graphicdesign"],
  [/\bfront[ -]?end\b/g, "frontend"],
  [/\bback[ -]?end\b/g, "backend"],
  [/\bsoftware engineer\b|\bprogrammer\b/g, "software developer"],
  [/\bdeveloper\b|\bdevelopment\b/g, "development"],
  [/\breact(?:\.js|js)?\b/g, "react"],
  [/\bjavascript\b|\bjs\b/g, "javascript"],
  [/\btypescript\b|\bts\b/g, "typescript"],
  [/\bnode(?:\.js|js)?\b/g, "nodejs"],
  [/\badobe photoshop\b/g, "photoshop"],
  [/\badobe illustrator\b/g, "illustrator"],
  [/\bms excel\b|\bmicrosoft excel\b/g, "excel"],
  [/\bms office\b|\bmicrosoft office\b/g, "microsoftoffice"],
  [/\bsearch engine optimi[sz]ation\b/g, "seo"],
  [/\bcustomer service\b/g, "customer support"],
  [/\bfull[ -]?stack\b/g, "fullstack"],
];
const stop = new Set(
  "a an the and or of for to in with at by job jobs senior junior lead head manager assistant officer executive specialist associate intern trainee supervisor director chief required skill skills experience years year month months professional good excellent strong basic knowledge proficiency proficient advanced".split(
    " ",
  ),
);
function canonical(value: string) {
  let s = value.toLowerCase().normalize("NFKC");
  for (const [pattern, replacement] of aliases) s = s.replace(pattern, replacement);
  return s
    .replace(/[^a-z0-9+#. ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function tokens(value: string) {
  return [
    ...new Set(
      canonical(value)
        .split(" ")
        .filter((t) => t.length > 1 && !stop.has(t)),
    ),
  ];
}
function overlap(a: string, b: string) {
  const left = tokens(a),
    right = new Set(tokens(b));
  return left.length ? left.filter((t) => right.has(t)).length / left.length : 0;
}
function roleMatch(job: string, candidate: string) {
  return Math.min(overlap(job, candidate), overlap(candidate, job)) >= 0.5;
}
function months(value: unknown): number | null {
  const s = str(value).toLowerCase();
  if (!s) return null;
  if (
    /no experience|fresher|fresh graduate|entry[ -]level|less than 1|under 1|^0(?:\s*(?:years?|months?|yrs?))?$/.test(
      s,
    )
  )
    return 0;
  const range = s.match(
    /(\d+(?:\.\d+)?)\s*(?:[-–—]|to|\+)\s*(?:\d+(?:\.\d+)?)?\s*(years?|yrs?|months?)/,
  );
  if (range) return Math.floor(Number(range[1]) * (/month/.test(range[2]) ? 1 : 12));
  let total = 0,
    found = false;
  for (const m of s.matchAll(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?|saal|months?|mos?)/g)) {
    total += Number(m[1]) * (/year|yr|saal/.test(m[0]) ? 12 : 1);
    found = true;
  }
  if (found) return Math.floor(total);
  if (/^\d+(?:\.\d+)?$/.test(s)) return Math.floor(Number(s) * 12);
  return null;
}
export function requiredExperienceMonths(value: unknown): number | null {
  const s = str(value).toLowerCase();
  if (!s) return 0;
  const range = s.match(
    /(\d+(?:\.\d+)?)\s*(?:[-–—]|to|\+)\s*(?:\d+(?:\.\d+)?)?\s*(years?|yrs?|months?)/,
  );
  return range ? Math.floor(Number(range[1]) * (/month/.test(range[2]) ? 1 : 12)) : months(s);
}
function monthIndex(value: unknown, now: Date) {
  const s = str(value);
  if (/^(present|current|ongoing)$/i.test(s)) return now.getUTCFullYear() * 12 + now.getUTCMonth();
  const m = s.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
  return m && Number(m[2]) >= 1 && Number(m[2]) <= 12 ? Number(m[1]) * 12 + Number(m[2]) - 1 : null;
}
function unionMonths(intervals: [number, number][]) {
  let total = 0,
    end = -Infinity;
  for (const [a, b] of intervals.sort((x, y) => x[0] - y[0])) {
    total += Math.max(0, b - Math.max(a, end));
    end = Math.max(end, b);
  }
  return total;
}
const degree =
  /\b(?:bachelor|master|mba|bba|bsc|msc|phd|degree|diploma|matric|university|college)\b/i;
function phrases(value: unknown): string[] {
  const s = str(value);
  if (!s) return [];
  return s
    .split(/[,;|\n]+|\s+and\s+/i)
    .map((v) => v.trim())
    .filter((v) => v && !degree.test(v))
    .slice(0, 100);
}
export function professionalCandidate(payload: Row, now = new Date()) {
  const professions = rows(payload.professionEntries).map((v) => ({
    role: str(v.profession),
    months: months(v.experience),
  }));
  const experiences = rows(payload.experiences).map((v) => ({
    role: str(v.designation),
    from: monthIndex(v.from, now),
    to:
      monthIndex(v.to, now) === null
        ? null
        : Math.min(monthIndex(v.to, now)!, now.getUTCFullYear() * 12 + now.getUTCMonth()),
    months: months(v.duration),
  }));
  const skills = rows(payload.skillEntries).flatMap((v) =>
    [...phrases(v.skill), ...phrases(v.tools)].map((skill) => ({
      skill,
      months: months(v.practiced),
    })),
  );
  const roles = [
    ...new Set(
      [
        str(payload.profession),
        str(payload.role),
        ...professions.map((v) => v.role),
        ...experiences.map((v) => v.role),
      ].filter(Boolean),
    ),
  ];
  return { roles, skills, professions, experiences };
}
export function profileJobMatch(payload: Row, job: Row, now = new Date()) {
  const c = professionalCandidate(payload, now),
    title = str(job.jobTitle),
    minimum = requiredExperienceMonths(job.experienceYears);
  const needs = [...new Set([...phrases(job.skills), ...phrases(job.technicalSkills)])];
  // Explicit technologies in a title are requirements even when the skill field is empty.
  const titleTech = tokens(title).filter((t) =>
    [
      "java",
      "python",
      "php",
      "react",
      "javascript",
      "typescript",
      "nodejs",
      "angular",
      "vue",
      "laravel",
      "sql",
      "c#",
      "c++",
      "photoshop",
      "illustrator",
      "figma",
    ].includes(t),
  );
  for (const t of titleTech) if (!needs.some((s) => tokens(s).includes(t))) needs.push(t);
  const matched = needs.filter((required) =>
    c.skills.some((v) => overlap(required, v.skill) >= 0.8),
  );
  const role = c.roles.some((candidate) => roleMatch(title, candidate));
  const coverage = needs.length ? matched.length / needs.length : 0;
  const matchedSkills = [
    ...new Set(
      c.skills
        .filter((v) => matched.some((required) => overlap(required, v.skill) >= 0.8))
        .map((v) => v.skill),
    ),
  ].slice(0, 6);
  const roleMonths = c.professions
    .filter((v) => roleMatch(title, v.role))
    .map((v) => v.months ?? 0);
  const relevant = c.experiences.filter((v) => roleMatch(title, v.role));
  const dated = relevant
    .filter((v) => v.from !== null && v.to !== null && v.to >= v.from)
    .map((v) => [v.from!, v.to!] as [number, number]);
  const skillMonths = c.skills
    .filter((v) => matched.some((required) => overlap(required, v.skill) >= 0.8))
    .map((v) => v.months ?? 0);
  const available = Math.max(
    0,
    ...roleMonths,
    ...relevant.map((v) => v.months ?? 0),
    unionMonths(dated),
    ...skillMonths,
  );
  // No broad sector-only matches. Unknown required experience is held for manual review.
  const generic = new Set([
    "communication",
    "teamwork",
    "excel",
    "microsoftoffice",
    "english",
    "leadership",
  ]);
  const specific = matched.some((v) => tokens(v).some((t) => !generic.has(t)));
  const relevantSkills = needs.length
    ? coverage >= 0.75 && (role || (matched.length >= 2 && coverage >= 0.9 && specific))
    : role;
  const hardRequirements = [...phrases(job.technicalSkills), ...titleTech];
  const hardSkillsMet = hardRequirements.every((required) =>
    c.skills.some((v) => overlap(required, v.skill) >= 0.8),
  );
  const eligible = Boolean(
    title &&
    minimum !== null &&
    available >= minimum &&
    relevantSkills &&
    hardSkillsMet &&
    (c.skills.length || available > 0 || c.professions.some((v) => v.months === 0)),
  );
  const score = Math.round(
    (role ? 35 : 0) + coverage * 45 + Math.min(20, !minimum ? 10 : (available / minimum) * 10),
  );
  return {
    eligible,
    score,
    matchedSkills,
    experienceMonths: available,
    requiredMonths: minimum,
    roleMatch: role,
  };
}
