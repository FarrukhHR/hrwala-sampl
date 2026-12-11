import type { CvDraft } from './cv-profile-parser';
import type { CvSection } from './cv-extra-sections';

/** Extract a short factual draft after the entire CV has been parsed.
 * Never invent tenure, industries, results, or a promise about the next role.
 * Sparse CVs can yield fewer lines: factual accuracy takes priority.
 */
export function buildExecutiveProfile(text: string, draft: CvDraft, sections: CvSection[]): string {
  function rows(key: string): Array<Record<string, string>> {
    try { const value = JSON.parse(draft[key] || '[]'); return Array.isArray(value) ? value : []; } catch { return []; }
  }
  const clean = (value: string) => value.replace(/^[\s•●▪◦*\-]+/, '').replace(/\s+/g, ' ').trim();
  const personal = /\b(?:@|cnic|passport|date of birth|marital|address|phone|contact number|nationality)\b/i;
  const vague = /\b(?:hard[- ]working|team player|go[- ]getter|self[- ]motivated|results[- ]driven|passionate|dynamic individual)\b/i;
  const summary = sections.filter(section => /^(?:executive profile|professional profile|professional summary|summary|profile|objective|career objective|about me)$/i.test(section.title))
    .flatMap(section => section.fields.map(field => field.value)).join('\n');
  const sentences = (value: string) => value.split(/\n|(?<=[.!?])\s+(?=[A-Z])/).map(clean).filter(value => value && !personal.test(value) && !vague.test(value));
  const all = sentences(text);
  const intro = sentences(summary);
  const jobs = rows('experiences').filter(row => row.designation?.trim()).sort((a, b) => (b.from || '').localeCompare(a.from || ''));
  const identity = jobs.find(row => row.to === 'Present') || jobs[0];
  const lines: string[] = [];
  const add = (value?: string) => {
    if (!value) return;
    value = clean(value);
    if (value.split(/\s+/).length > 36 || personal.test(value) || vague.test(value)) return;
    if ([...lines, value].join(' ').split(/\s+/).length > 100) return;
    if (!lines.some(line => line.toLowerCase() === value!.toLowerCase())) lines.push(value);
  };
  if (identity) add(`${identity.designation}${identity.organization ? ` at ${identity.organization}` : ''}.`);
  // Use explicitly stated total experience; never sum overlapping jobs.
  add(intro.find(line => /\b\d+(?:\.\d+)?\+?\s+years?(?:\s+of)?\s+(?:national|international|professional|industry|work|experience)|\b\d+\+?\s+years? of .*experience/i.test(line)));
  const skills = rows('skillEntries').map(row => row.skill?.trim()).filter(Boolean);
  const competencies = sections.filter(section => /competenc|areas of expertise/i.test(section.title))
    .flatMap(section => section.fields.flatMap(field => field.value.split(/\n|\|/).map(clean)))
    .filter(value => value && value.split(/\s+/).length <= 8 && !personal.test(value) && !vague.test(value));
  const strengths = [...new Set([...skills, ...competencies])].slice(0, 4);
  if (strengths.length) add(`Key skills: ${strengths.join('; ')}.`);
  // Quantified results only, excluding dates, qualifications and responsibilities without results.
  const achievements = all.filter(line => /\b(?:increased|reduced|raised|cut|improved|grew|saved|generated|achieved|launched|built|led|introduced)\b/i.test(line)
    && /\b\d[\d,.]*\s*(?:%|percent|million|billion|employees|people|staff|teams?|projects?|customers|users)\b|\d[\d,.]*%/i.test(line));
  for (const achievement of achievements.slice(0, 2)) add(achievement);
  // Preserve an explicitly described contribution; do not invent future value.
  add(intro.find(line => /\b(?:bring|offer|help|speciali[sz]|expertise|combines?|building|deliver)\b/i.test(line)));
  for (const sentence of intro) { if (lines.length >= 6) break; add(sentence); }
  return lines.slice(0, 6).join('\n');
}

export function applyExecutiveProfile(text: string, draft: CvDraft, sections: CvSection[]): CvSection[] {
  const value = buildExecutiveProfile(text, draft, sections);
  if (!value) return sections;
  const isSummary = (title: string) => /^(?:executive profile|professional profile|professional summary|summary|profile|objective|career objective|about me)$/i.test(title);
  const original = sections.find(section => isSummary(section.title));
  const id = original?.id || 'cv-executive-profile';
  return [{ id, title: 'Executive Profile', fields: [{ id: `${id}-summary`, label: 'Details', value, multiline: true }] }, ...sections.filter(section => !isSummary(section.title))];
}
