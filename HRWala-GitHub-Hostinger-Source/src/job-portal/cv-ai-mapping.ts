import { normalizeCvFieldValue, type CvDraft } from "./cv-profile-parser";
import type { CvAIExtraction } from "../../supabase/functions/_shared/cv-extraction";
type Row = Record<string, string>;
const normalize = (value: string) =>
  value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
function rows(value?: string): Row[] {
  try {
    const data = JSON.parse(value || "[]");
    return Array.isArray(data) ? data.filter((row) => row && typeof row === "object") : [];
  } catch {
    return [];
  }
}
function matches(a: Row, b: Row, keys: string[]): boolean {
  const equal = keys.filter(
    (key) =>
      a[key] &&
      b[key] &&
      normalize(normalizeCvFieldValue(key, a[key])) ===
        normalize(normalizeCvFieldValue(key, b[key])),
  );
  return equal.length >= 2 || (equal.includes(keys[0]) && keys.slice(1).every((key) => !a[key]));
}
/** Refine parser output only; user-entered signup/profile values are merged separately. */
export function applyAiCvExtraction(local: CvDraft, ai: CvAIExtraction): CvDraft {
  const result = { ...local };
  for (const [key, value] of Object.entries(ai.personal || {})) {
    if (
      ![
        "fullName",
        "contact",
        "city",
        "country",
        "address2",
        "country2",
        "gender",
        "dob",
        "cnic",
      ].includes(key) ||
      !value.trim()
    )
      continue;
    const normalized = normalizeCvFieldValue(key, value);
    if (normalized) result[key] = normalized;
  }
  const definitions: [keyof CvAIExtraction, string, string[]][] = [
    ["academics", "academics", ["degree", "institution", "completionYear"]],
    ["certifications", "certifications", ["degree", "institution", "completionYear"]],
    ["skills", "skillEntries", ["skill"]],
  ];
  for (const [source, target, keys] of definitions) {
    const extracted = ai[source];
    if (!Array.isArray(extracted) || !extracted.length) continue;
    const old = rows(local[target]);
    const remaining = new Set(old.map((_, index) => index));
    const mapped = extracted.map((row) => {
      const index = old.findIndex(
        (previous, index) =>
          remaining.has(index) &&
          (keys.length === 1
            ? normalize(previous[keys[0]] || "") === normalize(row[keys[0]] || "")
            : matches(previous, row, keys)),
      );
      if (index >= 0) remaining.delete(index);
      return Object.fromEntries(
        Object.entries(row).map(([key, value]) => [key, normalizeCvFieldValue(key, value)]),
      );
    });
    result[target] = JSON.stringify([...mapped, ...Array.from(remaining, (index) => old[index])]);
  }
  if (ai.experiences?.length) {
    const old = rows(local.experiences);
    const notes = rows(local.expertiseEntries);
    const remaining = new Set(old.map((_, index) => index));
    const experiences: Row[] = [];
    const expertise: Row[] = [];
    for (const row of ai.experiences) {
      const index = old.findIndex(
        (previous, index) =>
          remaining.has(index) && matches(previous, row, ["designation", "organization", "from"]),
      );
      if (index >= 0) remaining.delete(index);
      const { responsibilities, ...fields } = row;
      experiences.push(
        Object.fromEntries(
          Object.entries(fields).map(([key, value]) => [key, normalizeCvFieldValue(key, value)]),
        ),
      );
      expertise.push({
        responsibility: responsibilities || (index >= 0 ? notes[index]?.responsibility || "" : ""),
        details: index >= 0 ? notes[index]?.details || "" : "",
      });
    }
    for (const index of remaining) {
      experiences.push(old[index]);
      expertise.push(notes[index] || { responsibility: "", details: "" });
    }
    result.experiences = JSON.stringify(experiences);
    result.expertiseEntries = JSON.stringify([...expertise, ...notes.slice(old.length)]);
  }
  return result;
}
