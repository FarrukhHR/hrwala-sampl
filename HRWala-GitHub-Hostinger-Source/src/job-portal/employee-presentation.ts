import type { CandidateDirectoryRecord } from "./live-candidates";

export function qualificationRank(value: string) {
  const degree = value
    .toLowerCase()
    .replace(/[.()-]/g, " ")
    .replace(/\s+/g, " ");
  if (/\b(ph\s?d|dphil|doctorate|doctoral)\b/.test(degree)) return 8;
  if (/\b(master|masters|mphil|m phil|ms|msc|m sc|mba|ma|mcom|m com|meng|med)\b/.test(degree))
    return 7;
  if (
    /\b(bachelor|bachelors|bs|bsc|b sc|ba|bba|bcom|b com|beng|b ed|mbbs|bds|acca|aca|ca)\b/.test(
      degree,
    )
  )
    return 6;
  if (/diploma|associate|hnd/.test(degree)) return 5;
  if (/a levels?|intermediate|hssc|fsc|f sc|ics|icom|fa\b/.test(degree)) return 4;
  if (/o levels?|matric|secondary|ssc/.test(degree)) return 3;
  if (/certificate|certification/.test(degree)) return 2;
  return value.trim() ? 1 : 0;
}
export function highestQualification(candidate: CandidateDirectoryRecord): string[] {
  const rows = [...candidate.academics];
  if (candidate.educationLevel && !rows.some((row) => row[0] === candidate.educationLevel))
    rows.push([candidate.educationLevel]);
  return rows.reduce<string[]>(
    (highest, row) =>
      qualificationRank(row[0] || "") > qualificationRank(highest[0] || "") ? row : highest,
    [],
  );
}
export function employeeSkills(candidate: CandidateDirectoryRecord) {
  const skills = candidate.skills
    .flatMap((row) => (row[0] || "").split(","))
    .map((value) => value.trim())
    .filter(Boolean);
  return skills.filter(
    (skill, index) =>
      skills.findIndex((value) => value.toLowerCase() === skill.toLowerCase()) === index,
  );
}
export function employeeSummary(candidate: CandidateDirectoryRecord) {
  return [
    candidate.fullName,
    [candidate.city, candidate.age ? `${candidate.age} years old` : ""].filter(Boolean).join(" · "),
    `Highest qualification: ${highestQualification(candidate)[0] || "Not provided"}`,
    `Skills: ${employeeSkills(candidate).join(", ") || "Not provided"}`,
    candidate.experienceYears ? `Experience: ${candidate.experienceYears}` : "",
    candidate.email,
    candidate.contact,
  ]
    .filter(Boolean)
    .join("\n");
}
