/** Conservative CV mapping. Empty/unknown values are never invented. */
export type CvDraft = Record<string, string>;
type Row = Record<string, string>;
const layouts: Record<string, string[]> = {
  academics: ["degree", "fieldOfStudy", "institution", "completionYear"],
  certifications: ["degree", "fieldOfStudy", "institution", "completionYear"],
  experiences: ["designation", "organization", "city", "from", "to"],
  expertiseEntries: ["responsibility", "details"],
  skillEntries: ["skill", "tools", "practiced", "level"],
  professionEntries: ["profession", "sector", "experience"],
};
const headings: Array<[RegExp, string]> = [
  [/^(?:personal (?:details|information)|contact(?: details| information)?)$/i, "personal"],
  [/^(?:education|academic(?:s| qualifications| background)?|qualifications|educational background|education and qualifications|academic details)$/i, "academics"],
  [/^(?:certifications?|certificates?|licenses?(?: and certifications?)?|courses(?: and certifications?)?|training)$/i, "certifications"],
  [/^(?:(?:professional|work|employment|career|relevant) (?:experience|history)|experience)$/i, "experiences"],
  [/^(?:expertise|(?:areas of |core )?expertise|responsibilities|key responsibilities|competencies)$/i, "expertiseEntries"],
  [/^(?:(?:technical|professional|key|core|soft|hard) )?skills?(?: set)?$/i, "skillEntries"],
  [/^(?:profession|professional details|industry)$/i, "professionEntries"],
  [/^(?:summary|profile|objective|professional summary|career objective|about me)$/i, "summary"],
  [/^(?:executive profile|core technology based competencies|core competencies|creations? (?:&|and) innovations?|experience (?:&|and) expertise|early career|certifications?, training (?:&|and) achievements|memberships?|additional information|people strategy and structure|capacity building|people performance and success|total rewards|people services|hr technology(?:,? gen-ai (?:&|and) leadership)?)$/i, "ignore"],
  [/^(?:references?|projects?|achievements?|awards?|languages?|interests?|hobbies|publications?|volunteering)$/i, "ignore"],
];
const aliases: Record<string, Record<string, string>> = {
  personal: { name: "fullName", "full name": "fullName", email: "email", "email address": "email", phone: "contact", "phone number": "contact", mobile: "contact", "mobile no": "contact", "mobile number": "contact", telephone: "contact", "tel": "contact", contact: "contact", "contact #": "contact", "contact number": "contact", city: "city", location: "city", "current city": "city", gender: "gender", dob: "dob", "date of birth": "dob", cnic: "cnic" },
  academics: { degree: "degree", qualification: "degree", "field of study": "fieldOfStudy", major: "fieldOfStudy", institution: "institution", university: "institution", school: "institution", "completion year": "completionYear", "graduation year": "completionYear" },
  certifications: { certification: "degree", certificate: "degree", course: "degree", title: "degree", "field of study": "fieldOfStudy", specialization: "fieldOfStudy", issuer: "institution", institution: "institution", "issuing organization": "institution", year: "completionYear", "completion year": "completionYear" },
  experiences: { designation: "designation", "job title": "designation", position: "designation", role: "designation", organization: "organization", organisation: "organization", company: "organization", employer: "organization", city: "city", location: "city", from: "from", start: "from", "start date": "from", to: "to", end: "to", "end date": "to" },
  expertiseEntries: { responsibility: "responsibility", responsibilities: "responsibility", expertise: "responsibility", details: "details", description: "details" },
  skillEntries: { skill: "skill", tools: "tools", "tools and technologies": "tools", level: "level", proficiency: "level", practiced: "practiced", "years practiced": "practiced", duration: "practiced" },
  professionEntries: { profession: "profession", sector: "sector", industry: "sector", experience: "experience", "experience years": "experience", "years of experience": "experience" },
};
function clean(line: string) { return line.replace(/^[\s\u2022\u25cf\u25aa\u25e6*-]+/, "").replace(/\s+/g, " ").trim(); }
const institutionPattern = /\b(?:universit(?:y|ies)|colleges?|institutes?|institutions?|schools?|academ(?:y|ies)|boards?|polytechnics?)\b/i;
function degreeSubject(degree: string): string {
  const match = /\bin\s+(.+)$/i.exec(degree)
    || /^(?:B\.?S\.?C?|M\.?S\.?C?|BBA|MBA|PhD|ICS|ICom|F\.?Sc)\s*\(([^)]+)\)$/i.exec(degree)
    || /^(?:B\.?S\.?C?|M\.?S\.?C?|BBA|MBA|PhD)\s+(.+)$/i.exec(degree);
  return match?.[1].replace(/\)$/, "").trim() || "";
}
/** Repair the old CV-only mapping without replacing a supplied institution. */
export function repairCvAcademicRow<T extends { degree: string; fieldOfStudy: string; institution: string }>(entry: T): T {
  if (!entry.institution.trim() && institutionPattern.test(entry.fieldOfStudy)) {
    return { ...entry, institution: entry.fieldOfStudy, fieldOfStudy: degreeSubject(entry.degree) };
  }
  return entry;
}
function month(value: string): string {
  value = value.trim().replace(/\./g, "").replace(/([A-Za-z])\s*[,/-]\s*(?=\d{4}$)/, "$1 ");
  const reverse = /^(\d{1,2})[/-](\d{4})$/.exec(value);
  if (reverse && +reverse[1] >= 1 && +reverse[1] <= 12) return `${reverse[2]}-${reverse[1].padStart(2, "0")}`;
  const iso = /^(\d{4})[-/](\d{1,2})$/.exec(value);
  if (iso && +iso[2] >= 1 && +iso[2] <= 12) return `${iso[1]}-${iso[2].padStart(2, "0")}`;
  const named = /^(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{4})$/i.exec(value.trim());
  if (!named) return "";
  const index = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].indexOf(named[1].slice(0, 3).toLowerCase());
  return `${named[2]}-${String(index + 1).padStart(2, "0")}`;
}
function birthDate(value: string): string {
  let result = value.trim();
  const numeric = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(result);
  if (numeric) result = `${numeric[3]}-${numeric[2].padStart(2, "0")}-${numeric[1].padStart(2, "0")}`;
  const named = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(result);
  if (named) {
    const ym = month(`${named[2]} ${named[3]}`);
    if (ym) result = `${ym}-${named[1].padStart(2, "0")}`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(result)) return "";
  const date = new Date(`${result}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === result && result >= "1900-01-01" && date <= new Date() ? result : "";
}
function valueFor(key: string, value: string): string {
  if (key === "from" || key === "to") return month(value);
  if (key === "dob") return birthDate(value);
  if (key === "gender") return /^(male|female|prefer not to say)$/i.test(value) ? value[0].toUpperCase() + value.slice(1).toLowerCase() : "";
  if (key === "completionYear") return /\b(?:19|20)\d{2}\b/.exec(value)?.[0] || "";
  if (key === "level") return /^(beginner|intermediate|advanced|expert)$/i.test(value) ? value[0].toUpperCase() + value.slice(1).toLowerCase() : "";
  return value;
}

export function parseCvText(text: string, cities: readonly string[] = [], includeAllSections = false): CvDraft {
  const result: CvDraft = {};
  const rows: Record<string, Row[]> = {};
  let section = "personal";
  let row: Row = {};
  function flush() {
    if (layouts[section] && Object.values(row).some(Boolean)) {
      (rows[section] ||= []).push(row);
      if (includeAllSections && section === "experiences") (rows.expertiseEntries ||= []).push({ responsibility: row.responsibilities || "", details: "" });
    }
    row = {};
  }
  function assign(key: string, value: string) {
    value = includeAllSections && key === "to" && /^(?:present|current|till date|ongoing)$/i.test(value.trim()) ? "Present" : valueFor(key, clean(value));
    if (!value) return;
    if (!layouts[section]) { if (!result[key]) result[key] = value; return; }
    if (row[key]) flush();
    row[key] = value;
  }
  const lines = text.replace(/\r/g, "").replace(/\t/g, " | ").split("\n").map(clean).filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const colon = /^([^:]{2,45}):\s*(.*)$/.exec(line);
    const heading = headings.find(([pattern]) => pattern.test((colon?.[1] || line).replace(/\s*[:|]$/, "").trim()));
    if (heading && (!colon || !colon[2] || ["skillEntries", "expertiseEntries", "professionEntries"].includes(heading[1]))) {
      flush(); section = heading[1];
      if (!colon?.[2]) continue;
    }
    const content = heading && colon?.[2] ? colon[2] : line;
    if (!includeAllSections && !["personal", "academics", "experiences"].includes(section)) continue;
    const label = /^([^:]{2,45}):\s*(.+)$/.exec(content);
    const key = label && aliases[section]?.[label[1].toLowerCase().replace(/\.$/, "").trim()];
    if (key && label) { assign(key, label[2]); continue; }
    // Personal fields can also appear as unlabelled contact lines.
    if (section === "personal") {
      const email = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.exec(content)?.[0];
      if (email) result.email ||= email;
      const phone = /(?:\+92[\s-]?3\d{2}|03\d{2})[\s-]?\d{3}[\s-]?\d{4}\b/.exec(content)?.[0];
      if (phone) result.contact ||= phone;
      const cnic = /\b\d{5}-\d{7}-\d\b/.exec(content)?.[0];
      if (cnic) result.cnic ||= cnic;
      const locationParts = content.replace(/^(?:address|based in|location)\s*:?\s*/i, "").split(/[,|•]/).map(part => part.trim().toLowerCase());
      const city = cities.find(city => locationParts.includes(city.toLowerCase()) || content.toLowerCase().endsWith(", " + city.toLowerCase() + ", pakistan"));
      if (city) result.city ||= city;
      // Only a simple standalone name near the top; never infer gender/DOB.
      if (i < 3 && /^[\p{L}][\p{L}.'-]*(?: [\p{L}][\p{L}.'-]*){1,4}$/u.test(content) && !/curriculum vitae|resume|cv|engineer|manager|developer|designer|accountant|officer/i.test(content)) result.fullName ||= content;
      continue;
    }
    if (section === "skillEntries") {
      for (const skill of content.split(/[,;|•]/).map(clean).filter(Boolean)) {
        const level = /\s*\((Beginner|Intermediate|Advanced|Expert)\)$/i.exec(skill);
        if (row.skill) flush();
        row.skill = level ? skill.slice(0, level.index).trim() : skill;
        if (level) row.level = valueFor("level", level[1]);
      }
    } else if (section === "expertiseEntries") {
      flush();
      const parts = content.split(/:\s+/, 2);
      row = { responsibility: parts[0], details: parts[1] || "" }; flush();
    } else if (section === "professionEntries") {
      // A profession heading is explicit evidence, but no industry/duration is inferred.
      assign("profession", content);
    } else if (section === "academics" || section === "certifications") {
      const parts = content.split(/\s*[|;]\s*|\s+[\u2013\u2014]\s+/).map(clean).filter(Boolean);
      const degreePattern = /\b(?:bachelor(?:s|'s)?|master(?:s|'s)?|ph\.?d|doctorate|b\.?s\.?c?|m\.?s\.?c?|bba|mba|b\.?com|m\.?com|b\.?a\.?|m\.?a\.?|b\.?ed|m\.?ed|f\.?sc|fa|ics|icom|d\.?a\.?e|mbbs|bds|intermediate|matric(?:ulation)?|a[- ]levels?|o[- ]levels?|diploma|hssc|ssc)\b/i;
      const institution = institutionPattern;
      const degreePart = parts.find(part => degreePattern.test(part) && !institution.test(part)) || (includeAllSections && section === "certifications" && !institution.test(content) && !/^\d{4}$/.test(content) ? parts[0] : undefined);
      if (degreePart) {
        if (row.degree) flush();
        row.degree = degreePart.replace(/\s*\(?\b(?:19|20)\d{2}.*$/, "").trim();
        const field = degreeSubject(row.degree);
        if (field) row.fieldOfStudy = field;
      }
      const school = parts.find(part => institution.test(part) && (!degreePart || part !== degreePart));
      if (school) {
        if (row.institution && row.degree && !degreePart) flush();
        row.institution = school.replace(/\s*\(?\b(?:19|20)\d{2}.*$/, "").trim();
      }
      if (row.degree && !row.fieldOfStudy && !school && !degreePart && !/\d{4}|^(?:gpa|cgpa|grade|marks|percentage)\b/i.test(content) && content.length < 80) row.fieldOfStudy = content;
      const years = content.match(/\b(?:19|20)\d{2}\b/g);
      if (years && !/\b(?:present|current|ongoing|pursuing|expected)\b/i.test(content)) row.completionYear = years[years.length - 1];
    } else if (section === "experiences") {
      const date = /((?:[A-Za-z]{3,9}\.?[\s,/-]+\d{4})|(?:\d{4}[-/]\d{1,2})|(?:\d{1,2}[/-]\d{4}))\s*(?:[-\u2013\u2014]|to)\s*((?:[A-Za-z]{3,9}\.?[\s,/-]+\d{4})|(?:\d{4}[-/]\d{1,2})|(?:\d{1,2}[/-]\d{4})|present|current|till date|ongoing)/i.exec(content);
      if (date) {
        if (row.from) flush();
        row.from = month(date[1]); row.to = includeAllSections && /^(?:present|current|till date|ongoing)$/i.test(date[2]) ? "Present" : month(date[2]);
        const prefix = content.slice(0, date.index).replace(/[|,\s\u2013\u2014-]+$/, "");
        if (prefix) {
          const header = prefix.split(/\s*(?:\||\bat\b|@)\s*/i);
          if (!row.designation) row.designation = header[0];
          else if (!row.organization && header[0] !== row.designation) row.organization = header[0];
          if (header[1]) row.organization = header[1];
          if (header[2]) row.city = header[2];
        }
        continue;
      }
      const knownCity = cities.find(city => city.toLowerCase() === content.replace(/,?\s*Pakistan$/i, "").toLowerCase());
      if (knownCity) { row.city = knownCity; continue; }
      const at = /^(.+?)\s+(?:at|@)\s+(.+)$/i.exec(content);
      const parts = content.split(/\s*\|\s*|\s+[\u2013\u2014]\s+/);
      const title = /\b(?:engineer|developer|manager|officer|executive|assistant|intern|analyst|accountant|designer|director|consultant|specialist|supervisor|teacher|lead|coordinator|recruiter|administrator|technician|nurse|chef|associate)\b/i.test(content);
      if (at || (title && content.length < 140 && !/^(?:managed|developed|led|responsible|created|worked|assisted|supported)\b/i.test(content))) {
        if (row.designation) flush();
        row.designation = at?.[1] || parts[0];
        if (at?.[2] || parts[1]) row.organization = at?.[2] || parts[1];
        if (parts[2]) row.city = parts[2];
      } else if (includeAllSections && row.designation && /^(?:managed|developed|led|responsible|created|worked|assisted|supported|built|tracked|introduced|set|hr |hris|board|multi)/i.test(content)) {
        row.responsibilities = [row.responsibilities, content].filter(Boolean).join("\n");
      } else if (row.designation && !row.organization && content.length < 100 && !/^(?:managed|developed|led|responsible|created|worked|assisted|supported)\b/i.test(content) && !/\b\d{4}\b/.test(content)) {
        row.organization = content;

      }
    }
  }
  flush();
  for (const [sectionKey, entries] of Object.entries(rows)) {
    const fields = layouts[sectionKey];
    if (!fields || (!includeAllSections && !["academics", "experiences"].includes(sectionKey))) continue;
    const normalized = entries.map(entry => Object.fromEntries(fields.map(key => [key, entry[key] || ""])));
    const unique = normalized.filter((entry, i) => normalized.findIndex(other => JSON.stringify(entry) === JSON.stringify(other)) === i);
    if (unique.length) result[sectionKey] = JSON.stringify(unique);
  }
  return result;
}

/** Fill only blank fields; never replace an edited row or another account's data. */
export function mergeCvDraft(existing: CvDraft, extracted: CvDraft, includeAllSections = false): CvDraft {
  const merged = { ...existing };
  for (const [key, value] of Object.entries(extracted)) {
    if (!value.trim() || !(includeAllSections ? ["fullName", "contact", "city", "gender", "dob", "cnic", "academics", "experiences", "certifications", "skillEntries", "expertiseEntries", "cvSections"] : ["fullName", "contact", "city", "gender", "dob", "cnic", "academics", "experiences"]).includes(key)) continue;
    let blank = !merged[key]?.trim();
    if (layouts[key] && !blank) {
      try { const rows = JSON.parse(merged[key]); blank = Array.isArray(rows) && rows.every(row => row && typeof row === "object" && Object.values(row).every(v => !v)); } catch { /* Preserve an existing value. */ }
    }
    if (blank) merged[key] = value;
  }
  return merged;
}
