export const CV_PERSONAL_FIELDS = [
  "fullName",
  "contact",
  "city",
  "country",
  "address2",
  "country2",
  "gender",
  "dob",
  "cnic",
] as const;
const strings = (fields: readonly string[]) =>
  Object.fromEntries(fields.map((key) => [key, { type: "string" }]));
const rowSchema = (fields: string[]) => ({
  type: "object",
  additionalProperties: false,
  required: [...fields, "evidence"],
  properties: strings([...fields, "evidence"]),
});
export const CV_AI_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["is_cv", "personal", "academics", "experiences", "certifications", "skills"],
  properties: {
    is_cv: { type: "boolean" },
    personal: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["field", "value", "evidence"],
        properties: {
          field: { type: "string", enum: CV_PERSONAL_FIELDS },
          value: { type: "string" },
          evidence: { type: "string" },
        },
      },
    },
    academics: {
      type: "array",
      items: rowSchema(["degree", "fieldOfStudy", "institution", "completionYear"]),
    },
    experiences: {
      type: "array",
      items: rowSchema([
        "designation",
        "organization",
        "city",
        "country",
        "from",
        "to",
        "responsibilities",
      ]),
    },
    certifications: {
      type: "array",
      items: rowSchema(["degree", "fieldOfStudy", "institution", "completionYear"]),
    },
    skills: { type: "array", items: rowSchema(["skill", "tools", "practiced", "level"]) },
  },
} as const;
export type CvAIExtraction = {
  personal: Record<string, string>;
  academics: Record<string, string>[];
  experiences: Record<string, string>[];
  certifications: Record<string, string>[];
  skills: Record<string, string>[];
};
const normalize = (value: string) =>
  value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
function grounded(value: unknown, evidence: unknown, source: string): string {
  if (
    typeof value !== "string" ||
    typeof evidence !== "string" ||
    !value.trim() ||
    !evidence.trim()
  )
    return "";
  const quote = normalize(evidence);
  if (!source.includes(quote) || !quote.includes(normalize(value))) return "";
  return value
    .trim()
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .slice(0, 4000);
}
export function sanitizeCvExtraction(raw: unknown, cvText: string): CvAIExtraction {
  const result: CvAIExtraction = {
    personal: {},
    academics: [],
    experiences: [],
    certifications: [],
    skills: [],
  };
  if (!raw || typeof raw !== "object" || (raw as Record<string, unknown>).is_cv !== true)
    return result;
  const data = raw as Record<string, unknown>;
  const source = normalize(cvText);
  if (Array.isArray(data.personal))
    for (const row of data.personal.slice(0, 20)) {
      if (!row || typeof row !== "object" || !CV_PERSONAL_FIELDS.includes(row.field)) continue;
      const value = grounded(row.value, row.evidence, source);
      if (row.field === "gender") {
        const explicit = /\bgender\s*[:=-]\s*(male|female|prefer not to say)\b/i.exec(
          String(row.evidence),
        );
        if (!explicit || normalize(explicit[1]) !== normalize(value)) continue;
      }
      if (row.field === "dob" && !/\b(dob|date of birth|birth date)\b/i.test(String(row.evidence)))
        continue;
      if (row.field === "cnic" && !/\b(cnic|national id|identity)\b/i.test(String(row.evidence)))
        continue;
      if (
        ["city", "address2"].includes(row.field) &&
        (/\d/.test(value) ||
          value.length > 80 ||
          /\b(street|road|house|avenue|lane|plot|flat)\b/i.test(value))
      )
        continue;
      if (value) result.personal[row.field] = value;
    }
  const fields: Record<string, string[]> = {
    academics: ["degree", "fieldOfStudy", "institution", "completionYear"],
    experiences: [
      "designation",
      "organization",
      "city",
      "country",
      "from",
      "to",
      "responsibilities",
    ],
    certifications: ["degree", "fieldOfStudy", "institution", "completionYear"],
    skills: ["skill", "tools", "practiced", "level"],
  };
  for (const section of ["academics", "experiences", "certifications", "skills"] as const) {
    const input = data[section];
    if (!Array.isArray(input)) continue;
    const seen = new Set<string>();
    for (const row of input.slice(0, 40)) {
      if (!row || typeof row !== "object") continue;
      const clean = Object.fromEntries(
        fields[section].map((key) => [key, grounded(row[key], row.evidence, source)]),
      );
      if (!Object.values(clean).some(Boolean)) continue;
      if (section === "experiences" && !clean.designation && !clean.organization) continue;
      if (section === "skills" && !clean.skill) continue;
      const key = JSON.stringify(clean);
      if (seen.has(key)) continue;
      seen.add(key);
      result[section].push(clean);
    }
  }
  return result;
}
