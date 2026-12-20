import type { CandidateProfileProps } from "./CandidateProfile";
import { formatProfileMonth, experiencePeriod, type JobApplication } from "./applications";

/** Use only this application's shared snapshot; never another signed-in user's cache. */
export function applicationProfileProps(app: JobApplication, photoUrl = ""): CandidateProfileProps {
  const profile = app.profile;
  const draft = profile.draft;
  function savedRows(
    key: string,
    map: (row: Record<string, string>) => string[],
    fallback: string[][],
  ) {
    try {
      const rows: unknown = JSON.parse(draft[key] || "null");
      if (
        Array.isArray(rows) &&
        rows.length &&
        rows.every((row) => row && typeof row === "object" && !Array.isArray(row))
      ) {
        return rows
          .map((row) => map(row as Record<string, string>))
          .filter((row) => row.some((value) => value?.trim()));
      }
    } catch {
      /* Older application snapshots already carry rendered rows. */
    }
    return fallback;
  }
  const academics = (row: Record<string, string>) => [
    row.degree || "",
    row.fieldOfStudy || "",
    row.institution || "",
    row.completionYear || row.completionTo || row.completionFrom || "",
  ];
  return {
    draft,
    photoUrl: photoUrl || profile.photoUrl || app.avatarUrl || "",
    videoUrl: profile.videoUrl || draft.videoUrl || undefined,
    academics: savedRows("academics", academics, profile.academics),
    certifications: savedRows("certifications", academics, profile.certifications),
    professions: savedRows(
      "professionEntries",
      (row) => [row.profession || "", row.sector || "", row.experience || ""],
      profile.professions,
    ),
    experiences: savedRows(
      "experiences",
      (row) => [
        row.designation || "",
        row.organization || "",
        row.city || "",
        formatProfileMonth(row.from || ""),
        formatProfileMonth(row.to || ""),
        experiencePeriod(row.from || "", row.to || ""),
        row.expertise || "",
        row.country || "",
      ],
      profile.experiences,
    ),
    expertise: savedRows(
      "expertiseEntries",
      (row) => [row.responsibility || "", row.details || ""],
      profile.expertise,
    ),
    skills: savedRows(
      "skillEntries",
      (row) => [
        row.skill || "",
        row.tools || "",
        row.level || "",
        row.practiced || "",
        row.company || "",
      ],
      profile.skills,
    ),
    readOnly: true,
  };
}
