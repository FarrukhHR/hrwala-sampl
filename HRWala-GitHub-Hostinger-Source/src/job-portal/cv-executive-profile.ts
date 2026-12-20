import type { CvDraft } from "./cv-profile-parser";
import type { CvSection } from "./cv-extra-sections";

/** Extract a short factual draft after the entire CV has been parsed.
 * Never invent tenure, industries, results, or a promise about the next role.
 * Sparse CVs can yield fewer lines: factual accuracy takes priority.
 */
export function buildExecutiveProfile(text: string, draft: CvDraft, sections: CvSection[]): string {
  function rows(key: string): Array<Record<string, string>> {
    try {
      const value = JSON.parse(draft[key] || "[]");
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }
  const clean = (value: string) =>
    value
      .replace(/^[\s•●▪◦*\-]+/, "")
      .replace(/\s+/g, " ")
      .replace(/\s+([,.;:!?])/g, "$1")
      .replace(/([(\[])\s+/g, "$1")
      .replace(/\s+([)\]])/g, "$1")
      .trim();
  const personal =
    /\b(?:@|cnic|passport|date of birth|marital|address|phone|contact number|nationality)\b/i;
  const vague =
    /\b(?:hard[- ]working|team player|go[- ]getter|self[- ]motivated|results[- ]driven|passionate|dynamic individual)\b/i;
  const headingLine =
    /^(?:executive profile|professional profile|professional summary|summary|profile|objective|career objective|about me|core(?: technology based)? competencies|areas of expertise|creations?\s*(?:&|and)\s*innovations?|(?:professional|work|employment)?\s*experience|early career|education|academics?|certifications?(?:,\s*training\s*(?:&|and)\s*achievements)?|skills?(?:\s*set)?|personal details|languages?|references?)$/i;
  const fieldLine =
    /^(?:name|full name|email|phone|mobile|contact|cnic|passport|address(?:\s*[12])?|dob|date of birth|gender|marital|nationality)\s*:/i;
  const bulletLine = /^\s*(?:[•●▪◦*\-]|\d+[.)])\s+/;
  const endsSentence = /[.!?]["')\]]*$/;
  const danglingEnding =
    /(?:[,;:\-–—]|\b(?:in|of|at|to|for|with|and|or|the|a|an|across|from|by|as|into|onto|on|proven|including|such|their|our|his|her))\s*$/i;

  const unwrapLines = (raw: string): string[] => {
    const blocks: string[] = [];
    for (const rawLine of raw.replace(/\r/g, "").split("\n")) {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        if (blocks.length && blocks[blocks.length - 1] !== "") blocks.push("");
        continue;
      }
      if (
        bulletLine.test(trimmed) ||
        headingLine.test(trimmed.replace(/[:|]+$/, "")) ||
        fieldLine.test(trimmed)
      ) {
        blocks.push(trimmed);
        continue;
      }
      const prev = blocks[blocks.length - 1];
      const prevIsBreak =
        prev === undefined ||
        prev === "" ||
        headingLine.test(prev.replace(/[:|]+$/, "")) ||
        fieldLine.test(prev);
      if (!prevIsBreak && !endsSentence.test(prev)) {
        if (/[a-zA-Z]-$/.test(prev) && /^[a-z]/.test(trimmed)) {
          blocks[blocks.length - 1] = `${prev.slice(0, -1)}${trimmed}`;
        } else {
          blocks[blocks.length - 1] = `${prev} ${trimmed}`;
        }
      } else {
        blocks.push(trimmed);
      }
    }
    return blocks.filter(Boolean);
  };

  const splitSentences = (block: string): string[] => {
    const out: string[] = [];
    let current = "";
    for (const part of block.split(/(?<=[.!?])\s+(?=[A-Z])/)) {
      if (!current) {
        current = part;
      } else if (/(?:org|e\.g|i\.e|vs|etc|dr|mr|ms|mrs|inc|ltd|pvt|co)\.$/i.test(current.trim())) {
        current = `${current} ${part}`;
      } else {
        out.push(current);
        current = part;
      }
    }
    if (current) out.push(current);
    return out;
  };

  const isIncompleteFragment = (value: string) => {
    if (!value) return true;
    if (endsSentence.test(value)) return false;
    return danglingEnding.test(value);
  };

  const ensurePunctuation = (value: string) => (/[.!?]["')\]]*$/.test(value) ? value : `${value}.`);

  const sentences = (value: string) =>
    unwrapLines(value)
      .flatMap((block) =>
        headingLine.test(block.replace(/[:|]+$/, "")) ? [] : splitSentences(block),
      )
      .map(clean)
      .filter(
        (line) => line && !personal.test(line) && !vague.test(line) && !isIncompleteFragment(line),
      );

  const summary = sections
    .filter((section) =>
      /^(?:executive profile|professional profile|professional summary|summary|profile|objective|career objective|about me)$/i.test(
        section.title,
      ),
    )
    .flatMap((section) => section.fields.map((field) => field.value))
    .join("\n");

  const all = sentences(text);
  const intro = sentences(summary);
  const jobs = rows("experiences")
    .filter((row) => row.designation?.trim())
    .sort((a, b) => (b.from || "").localeCompare(a.from || ""));
  const identity = jobs.find((row) => row.to === "Present") || jobs[0];

  const skills = rows("skillEntries")
    .map((row) => row.skill?.trim())
    .filter(Boolean);
  const competencies = sections
    .filter((section) => /competenc|areas of expertise/i.test(section.title))
    .flatMap((section) => section.fields.flatMap((field) => field.value.split(/\n|\|/).map(clean)))
    .filter(
      (value) =>
        value && value.split(/\s+/).length <= 8 && !personal.test(value) && !vague.test(value),
    );
  const strengths = [...new Set([...skills, ...competencies])].slice(0, 4);
  const skillsLine = strengths.length ? `Key skills: ${strengths.join("; ")}.` : "";
  const reservedWords = skillsLine ? skillsLine.split(/\s+/).length : 0;

  const lines: string[] = [];
  const wordCount = (items: string[]) => items.join(" ").split(/\s+/).filter(Boolean).length;
  const add = (
    value?: string,
    { prefix = "", reserveForSkills = true }: { prefix?: string; reserveForSkills?: boolean } = {},
  ) => {
    if (!value) return false;
    const body = ensurePunctuation(clean(value));
    if (!body || body.split(/\s+/).length > 45 || personal.test(body) || vague.test(body))
      return false;
    const candidate = prefix ? `${prefix}${body}` : body;
    const maxWords = reserveForSkills ? 100 - reservedWords : 100;
    if (wordCount([...lines, candidate]) > maxWords) return false;
    const normalized = clean(candidate).toLowerCase();
    if (lines.some((line) => clean(line).toLowerCase() === normalized)) return false;
    lines.push(candidate);
    return true;
  };

  if (identity) {
    add(`${identity.designation}${identity.organization ? ` at ${identity.organization}` : ""}.`);
  }

  // Keep Executive Overview narrative sentences together in readable order.
  const expSentence = intro.find((line) =>
    /\b\d+(?:\.\d+)?\+?\s+years?(?:\s+of)?\s+(?:national|international|professional|industry|work|experience)|\b\d+\+?\s+years? of .*experience/i.test(
      line,
    ),
  );
  if (expSentence) add(expSentence);
  const contribSentence = intro.find((line) =>
    /\b(?:bring|offer|help|speciali[sz]|expertise|combines?|building|deliver)\b/i.test(line),
  );
  if (contribSentence) add(contribSentence);
  for (const sentence of intro) {
    if (lines.length >= 3) break;
    add(sentence);
  }

  // Quantified results only, presented as clean highlight bullets.
  const achievements = all.filter(
    (line) =>
      /\b(?:increased|reduced|raised|cut|improved|grew|saved|generated|achieved|launched|built|led|introduced)\b/i.test(
        line,
      ) &&
      /\b\d[\d,.]*\s*(?:%|percent|million|billion|employees|people|staff|teams?|projects?|customers|users)\b|\d[\d,.]*%/i.test(
        line,
      ),
  );
  let addedAchievements = 0;
  for (const achievement of achievements) {
    if (addedAchievements >= 2 || lines.length >= (skillsLine ? 5 : 6)) break;
    if (add(achievement, { prefix: "• " })) addedAchievements++;
  }

  for (const sentence of intro) {
    if (lines.length >= (skillsLine ? 5 : 6)) break;
    add(sentence);
  }

  if (skillsLine) {
    add(skillsLine, { reserveForSkills: false });
  }

  return lines.slice(0, 6).join("\n");
}

export function applyExecutiveProfile(
  text: string,
  draft: CvDraft,
  sections: CvSection[],
): CvSection[] {
  const value = buildExecutiveProfile(text, draft, sections);
  if (!value) return sections;
  const isSummary = (title: string) =>
    /^(?:executive profile|professional profile|professional summary|summary|profile|objective|career objective|about me)$/i.test(
      title,
    );
  const original = sections.find((section) => isSummary(section.title));
  const id = original?.id || "cv-executive-profile";
  return [
    {
      id,
      title: "Executive Profile",
      fields: [{ id: `${id}-summary`, label: "Details", value, multiline: true }],
    },
    ...sections.filter((section) => !isSummary(section.title)),
  ];
}
