export type CareerPreferences = {
  roles: string[];
  skills: string[];
  sectors: string[];
  interests: string[];
  city: string;
  experience: string[];
};
function text(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, 140) : "";
}
function rows(value: unknown): Record<string, unknown>[] {
  try {
    const parsed = typeof value === "string" ? JSON.parse(value) : value;
    return Array.isArray(parsed)
      ? parsed.filter((v) => v && typeof v === "object").slice(0, 8)
      : [];
  } catch {
    return [];
  }
}
const sensitive =
  /\b(female|male|women|woman|men|gender|age|religion|muslim|christian|hindu|ethnic|married|disab|pregnan|cnic)\b/i;
const values = (items: unknown[]) =>
  [...new Set(items.map(text).filter((v) => v && !sensitive.test(v)))].slice(0, 8);
export function careerPreferences(
  payload: Record<string, unknown> = {},
  queries: unknown = [],
): CareerPreferences {
  const professions = rows(payload.professionEntries),
    experience = rows(payload.experiences),
    skills = rows(payload.skillEntries);
  return {
    roles: values([
      payload.profession,
      ...professions.map((v) => v.profession),
      ...experience.slice(0, 2).map((v) => v.designation),
    ]),
    skills: values(skills.flatMap((v) => [v.skill, v.tools])),
    sectors: values(professions.map((v) => v.sector)),
    experience: values(professions.map((v) => v.experience)),
    city: text(payload.city),
    interests: values(Array.isArray(queries) ? queries.slice(0, 5) : []),
  };
}
function tokens(value: string) {
  return new Set(
    value
      .toLowerCase()
      .match(/[a-z]{3,}/g)
      ?.filter(
        (v) =>
          ![
            "jobs",
            "job",
            "find",
            "want",
            "mein",
            "mujhe",
            "looking",
            "work",
            "years",
            "experience",
          ].includes(v),
      ) || [],
  );
}
export function rankCareerJobs<T extends { title: string; skills: string; industry: string }>(
  jobs: T[],
  preferences: CareerPreferences,
): T[] {
  const weighted = [
    ...preferences.roles.map((v) => [v, 5] as const),
    ...preferences.skills.map((v) => [v, 3] as const),
    ...preferences.interests.map((v) => [v, 2] as const),
    ...preferences.sectors.map((v) => [v, 1] as const),
  ];
  const score = (job: T) => {
    const words = tokens(`${job.title} ${job.skills} ${job.industry}`);
    return weighted.reduce(
      (sum, [value, weight]) =>
        sum + [...tokens(value)].filter((v) => words.has(v)).length * weight,
      0,
    );
  };
  return jobs
    .map((job, index) => ({ job, index, score: score(job) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((v) => v.job);
}
