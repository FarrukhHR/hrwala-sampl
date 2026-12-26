/** Conservative CV mapping. Empty/unknown values are never invented. */
export type CvDraft = Record<string, string>;
type Row = Record<string, string>;
const layouts: Record<string, string[]> = {
  academics: ["degree", "fieldOfStudy", "institution", "completionYear"],
  certifications: ["degree", "fieldOfStudy", "institution", "completionYear"],
  experiences: ["designation", "organization", "city", "country", "from", "to"],
  expertiseEntries: ["responsibility", "details"],
  skillEntries: ["skill", "tools", "practiced", "level"],
  professionEntries: ["profession", "sector", "experience"],
};
const headings: Array<[RegExp, string]> = [
  [/^(?:personal (?:details|information)|contact(?: details| information)?)$/i, "personal"],
  [
    /^(?:education|academic(?:s| qualifications| background)?|qualifications|educational background|education and qualifications|academic details)$/i,
    "academics",
  ],
  [
    /^(?:(?:professional )?(?:certifications?|certificates?|licenses?|courses?|training)(?:\s*(?:,|&|and)\s*(?:certifications?|certificates?|licenses?|courses?|training|achievements?))*)$/i,
    "certifications",
  ],
  [
    /^(?:(?:professional|work|employment|career|relevant) (?:experience|history)|experience)$/i,
    "experiences",
  ],
  [
    /^(?:expertise|(?:areas of |core )?expertise|responsibilities|key responsibilities|competencies)$/i,
    "expertiseEntries",
  ],
  [/^(?:(?:technical|professional|key|core|soft|hard) )?skills?(?: set)?$/i, "skillEntries"],
  [/^(?:profession|professional details|industry)$/i, "professionEntries"],
  [/^(?:summary|profile|objective|professional summary|career objective|about me)$/i, "summary"],
  [
    /^(?:executive profile|core technology based competencies|core competencies|creations? (?:&|and) innovations?|experience (?:&|and) expertise|early career|certifications?, training (?:&|and) achievements|memberships?|additional information|people strategy and structure|capacity building|people performance and success|total rewards|people services|hr technology(?:,? gen-ai (?:&|and) leadership)?)$/i,
    "ignore",
  ],
  [
    /^(?:references?|projects?|achievements?|awards?|languages?|interests?|hobbies|publications?|volunteering)$/i,
    "ignore",
  ],
];
const aliases: Record<string, Record<string, string>> = {
  personal: {
    name: "fullName",
    "full name": "fullName",
    email: "email",
    "email address": "email",
    phone: "contact",
    "phone number": "contact",
    mobile: "contact",
    "mobile no": "contact",
    "mobile number": "contact",
    telephone: "contact",
    tel: "contact",
    contact: "contact",
    "contact #": "contact",
    "contact number": "contact",
    city: "city",
    location: "city",
    "current city": "city",
    gender: "gender",
    dob: "dob",
    "date of birth": "dob",
    cnic: "cnic",
    "marital status": "maritalStatus",
    "number of dependents": "dependents",
    "no of dependents": "dependents",
    "no. of dependents": "dependents",
    dependents: "dependents",
  },
  academics: {
    degree: "degree",
    qualification: "degree",
    "field of study": "fieldOfStudy",
    major: "fieldOfStudy",
    institution: "institution",
    university: "institution",
    school: "institution",
    "completion year": "completionYear",
    "graduation year": "completionYear",
  },
  certifications: {
    certification: "degree",
    certificate: "degree",
    course: "degree",
    title: "degree",
    "field of study": "fieldOfStudy",
    specialization: "fieldOfStudy",
    issuer: "institution",
    provider: "institution",
    "issued by": "institution",
    institution: "institution",
    "issuing organization": "institution",
    year: "completionYear",
    "completion year": "completionYear",
  },
  experiences: {
    designation: "designation",
    "job title": "designation",
    position: "designation",
    role: "designation",
    organization: "organization",
    organisation: "organization",
    company: "organization",
    employer: "organization",
    city: "city",
    location: "city",
    from: "from",
    start: "from",
    "start date": "from",
    to: "to",
    end: "to",
    "end date": "to",
  },
  expertiseEntries: {
    responsibility: "responsibility",
    responsibilities: "responsibility",
    expertise: "responsibility",
    details: "details",
    description: "details",
  },
  skillEntries: {
    skill: "skill",
    tools: "tools",
    "tools and technologies": "tools",
    level: "level",
    proficiency: "level",
    practiced: "practiced",
    "years practiced": "practiced",
    duration: "practiced",
  },
  professionEntries: {
    profession: "profession",
    sector: "sector",
    industry: "sector",
    experience: "experience",
    "experience years": "experience",
    "years of experience": "experience",
  },
};
function clean(line: string) {
  return line
    .replace(/^[\s\u2022\u25cf\u25aa\u25e6*-]+/, "")
    .replace(/\s+/g, " ")
    .trim();
}
const institutionPattern =
  /\b(?:universit(?:y|ies)|colleges?|institutes?|institutions?|schools?|academ(?:y|ies)|boards?|polytechnics?)\b/i;
function degreeSubject(degree: string): string {
  const match =
    /\bin\s+(.+)$/i.exec(degree) ||
    /^(?:B\.?S\.?C?|M\.?S\.?C?|BBA|MBA|PhD|ICS|ICom|F\.?Sc)\s*\(([^)]+)\)$/i.exec(degree) ||
    /^(?:B\.?S\.?C?|M\.?S\.?C?|BBA|MBA|PhD)\s+(.+)$/i.exec(degree);
  return match?.[1].replace(/\)$/, "").trim() || "";
}
/** Repair the old CV-only mapping without replacing a supplied institution. */
export function repairCvAcademicRow<
  T extends { degree: string; fieldOfStudy: string; institution: string },
>(entry: T): T {
  if (!entry.institution.trim() && institutionPattern.test(entry.fieldOfStudy)) {
    return { ...entry, institution: entry.fieldOfStudy, fieldOfStudy: degreeSubject(entry.degree) };
  }
  return entry;
}
function month(value: string): string {
  value = value
    .trim()
    .replace(/\./g, "")
    .replace(/([A-Za-z])\s*[,/-]\s*(?=\d{4}$)/, "$1 ");
  const reverse = /^(\d{1,2})[/-](\d{4})$/.exec(value);
  if (reverse && +reverse[1] >= 1 && +reverse[1] <= 12)
    return `${reverse[2]}-${reverse[1].padStart(2, "0")}`;
  const iso = /^(\d{4})[-/](\d{1,2})$/.exec(value);
  if (iso && +iso[2] >= 1 && +iso[2] <= 12) return `${iso[1]}-${iso[2].padStart(2, "0")}`;
  const named =
    /^(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{4})$/i.exec(
      value.trim(),
    );
  if (!named) return "";
  const index = [
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
  ].indexOf(named[1].slice(0, 3).toLowerCase());
  return `${named[2]}-${String(index + 1).padStart(2, "0")}`;
}
const currentPattern = /\b(?:present|current|ongoing|pursuing|expected|till date|to date|now)\b/i;
function completionYear(value: string): string {
  if (currentPattern.test(value)) return "";
  const years = value.match(/\b(?:19|20)\d{2}\b/g);
  return years?.at(-1) || "";
}
const dateToken = "(?:[A-Za-z]{3,9}\\.?[\\s,/-]+\\d{4}|\\d{4}[-/]\\d{1,2}|\\d{1,2}[/-]\\d{4})";
const experienceRange = new RegExp(
  `(${dateToken})\\s*(?:[-\\u2013\\u2014]|to)\\s*(${dateToken}|present|current|till date|to date|ongoing|now)`,
  "i",
);
const dutyPattern =
  /^(?:managed|developed|led|responsible|created|worked|assisted|supported|built|tracked|introduced|set|implemented|designed|delivered|coordinated|maintained|handled|achieved|improved|reduced|increased|oversaw|supervised|trained|hr |hris|board|multi)\b/i;
const roleWord =
  /\b(?:engineer|developer|manager|officer|executive|assistant|intern|analyst|accountant|designer|director|consultant|specialist|supervisor|teacher|lead|coordinator|recruiter|administrator|technician|nurse|chef|associate|head|president|ceo|cfo|coo)\b/i;
const narrativePattern =
  /\b(?:responsible for|reporting to|reported to|reports to|worked with|working with|worked as|serving as|served as|collaborat\w*|liais\w*|ensur\w*|supporting|managing|including|which|where|duties|responsibilities)\b/i;
function isRoleHeading(value: string): boolean {
  const title = value.replace(/^\d+[.)]\s*/, "").trim();
  return (
    roleWord.test(title) &&
    title.length < 115 &&
    title.split(/\s+/).length <= 12 &&
    !dutyPattern.test(title.replace(/^HR\s+/i, "")) &&
    !narrativePattern.test(title) &&
    !/\b(?:I|we|our|was|were|have|has|had|the manager|the director)\b/i.test(title) &&
    !/[.!?](?:\s|$)/.test(title) &&
    !/\b(?:Ltd|Limited|Inc|Corporation|Pvt)\b/i.test(title)
  );
}
function birthDate(value: string): string {
  let result = value.trim();
  const numeric = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(result);
  if (numeric)
    result = `${numeric[3]}-${numeric[2].padStart(2, "0")}-${numeric[1].padStart(2, "0")}`;
  const named = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(result);
  if (named) {
    const ym = month(`${named[2]} ${named[3]}`);
    if (ym) result = `${ym}-${named[1].padStart(2, "0")}`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(result)) return "";
  const date = new Date(`${result}T12:00:00Z`);
  return Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === result &&
    result >= "1900-01-01" &&
    date <= new Date()
    ? result
    : "";
}
function valueFor(key: string, value: string): string {
  if (key === "from" || key === "to") return month(value);
  if (key === "dob") return birthDate(value);
  if (key === "gender")
    return /^(male|female|prefer not to say)$/i.test(value)
      ? value[0].toUpperCase() + value.slice(1).toLowerCase()
      : "";
  if (key === "completionYear") return completionYear(value);
  if (key === "level")
    return /^(beginner|intermediate|advanced|expert)$/i.test(value)
      ? value[0].toUpperCase() + value.slice(1).toLowerCase()
      : "";
  return value;
}

export function parseCvText(
  text: string,
  cities: readonly string[] = [],
  includeAllSections = false,
): CvDraft {
  const result: CvDraft = {};
  const rows: Record<string, Row[]> = {};
  let section = "personal";
  let row: Row = {};
  let addressCount = 0;
  function flush() {
    if (layouts[section] && Object.values(row).some(Boolean)) {
      (rows[section] ||= []).push(row);
      if (includeAllSections && section === "experiences")
        (rows.expertiseEntries ||= []).push({
          responsibility: row.responsibilities || "",
          details: "",
        });
    }
    row = {};
  }
  function assign(key: string, value: string) {
    value =
      includeAllSections &&
      key === "to" &&
      /^(?:present|current|till date|ongoing)$/i.test(value.trim())
        ? "Present"
        : valueFor(key, clean(value));
    if (!value) return;
    if (!layouts[section]) {
      if (!result[key]) result[key] = value;
      return;
    }
    if (row[key]) flush();
    row[key] = value;
  }
  const rawLines = text
    .normalize("NFKC")
    .replace(/\r/g, "")
    .replace(/\t/g, " | ")
    .replace(
      /\s*\|\s*(?=(?:(?:current|present|permanent|home|postal|mailing|residential)\s+)?address\s*\d*\s*:)/gi,
      "\n",
    )
    .split("\n")
    .filter((line) => line.trim());
  const lines = rawLines.map(clean);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const colon = /^([^:]{2,45}):\s*(.*)$/.exec(line);
    const heading = headings.find(([pattern]) =>
      pattern.test((colon?.[1] || line).replace(/\s*[:|]$/, "").trim()),
    );
    if (
      section === "experiences" &&
      row.designation &&
      /^(?:key )?responsibilities$/i.test(colon?.[1] || line)
    ) {
      if (includeAllSections && colon?.[2])
        row.responsibilities = [row.responsibilities, colon[2]].filter(Boolean).join("\n");
      continue;
    }
    if (
      heading &&
      (!colon ||
        !colon[2] ||
        ["skillEntries", "expertiseEntries", "professionEntries"].includes(heading[1]))
    ) {
      flush();
      section = heading[1];
      if (!colon?.[2]) continue;
    }
    const content = heading && colon?.[2] ? colon[2] : line;
    if (section === "personal") {
      const address =
        /^(?:(?:current|present|permanent|home|postal|mailing|residential)\s+)?address\s*(\d+)?\s*[:\-]\s*(.+)$/i.exec(
          content,
        );
      if (address) {
        const number = address[1] ? Number(address[1]) : addressCount + 1;
        addressCount = Math.max(addressCount, number);
        const key = number === 1 ? "city" : `address${number}`;
        if (number === 1 || !result[key]) result[key] = address[2].trim();
        continue;
      }
    }
    const bullet = /^\s*[\u2022\u25cf\u25aa\u25e6*\-]\s+/.test(rawLines[i]);
    if (!includeAllSections && !["personal", "academics", "experiences"].includes(section))
      continue;
    const label = /^([^:]{2,45}):\s*(.+)$/.exec(content);
    const labelName = label?.[1].toLowerCase().replace(/\.$/, "").trim();
    const key =
      labelName &&
      (aliases[section]?.[labelName] ||
        (/^country(?:\s*[12])?$/.test(labelName) && ["personal", "experiences"].includes(section)
          ? /2$/.test(labelName)
            ? "country2"
            : "country"
          : undefined) ||
        (["academics", "certifications"].includes(section) &&
        /^(?:graduated|completed|year of completion|year of graduation|passing year|year|dates?|duration)$/.test(
          labelName,
        )
          ? "completionYear"
          : undefined) ||
        (section === "academics" &&
        /^(?:college|institute|school name|university name|college name)$/.test(labelName)
          ? "institution"
          : undefined) ||
        (section === "experiences" && /^(?:company name|organization name)$/.test(labelName)
          ? "organization"
          : undefined));
    if (key && label) {
      assign(key, label[2]);
      continue;
    }
    // Personal fields can also appear as unlabelled contact lines.
    if (section === "personal") {
      const email = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.exec(content)?.[0];
      if (email) result.email ||= email;
      const phone = /(?:\+92[\s-]?3\d{2}|03\d{2})[\s-]?\d{3}[\s-]?\d{4}\b/.exec(content)?.[0];
      if (phone) result.contact ||= phone;
      const cnic = /\b\d{5}-\d{7}-\d\b/.exec(content)?.[0];
      if (cnic) result.cnic ||= cnic;
      const locationParts = content
        .replace(/^(?:address|based in|location)\s*:?\s*/i, "")
        .split(/[,|•]/)
        .map((part) => part.trim().toLowerCase());
      const city = cities.find(
        (city) =>
          locationParts.includes(city.toLowerCase()) ||
          content.toLowerCase().endsWith(", " + city.toLowerCase() + ", pakistan"),
      );
      if (city) result.city ||= city;
      // Only a simple standalone name near the top; never infer gender/DOB.
      if (
        i < 3 &&
        /^[\p{L}][\p{L}.'-]*(?: [\p{L}][\p{L}.'-]*){1,4}$/u.test(content) &&
        !/curriculum vitae|resume|cv|engineer|manager|developer|designer|accountant|officer/i.test(
          content,
        )
      )
        result.fullName ||= content;
      continue;
    }
    if (section === "skillEntries") {
      for (const skill of content
        .split(/[,;|•]/)
        .map(clean)
        .filter(Boolean)) {
        const level = /\s*\((Beginner|Intermediate|Advanced|Expert)\)$/i.exec(skill);
        if (row.skill) flush();
        row.skill = level ? skill.slice(0, level.index).trim() : skill;
        if (level) row.level = valueFor("level", level[1]);
      }
    } else if (section === "expertiseEntries") {
      flush();
      const parts = content.split(/:\s+/, 2);
      row = { responsibility: parts[0], details: parts[1] || "" };
      flush();
    } else if (section === "professionEntries") {
      // A profession heading is explicit evidence, but no industry/duration is inferred.
      assign("profession", content);
    } else if (section === "certifications") {
      const parts = content
        .split(/\s*[|;]\s*|\s+[\u2013\u2014]\s+/)
        .map(clean)
        .filter(Boolean);
      const year = completionYear(content);
      const withoutYear = (value: string) =>
        value.replace(/\s*[-,:(]?\s*\b(?:19|20)\d{2}\b\)?\s*$/, "").trim();
      const title = withoutYear(parts[0]);
      if (!title) {
        if (row.degree && year) row.completionYear = year;
        continue;
      }
      // A provider/detail line belongs to the preceding certificate, not a new title.
      const provider =
        institutionPattern.test(title) ||
        /^(?:issued by|issuer|provider|awarded by|coursera|udemy|linkedin learning|google|microsoft|cisco|aws|ahla|undp)\b/i.test(
          title,
        );
      if (
        row.degree &&
        parts.length === 1 &&
        (provider || (!year && !bullet && /[,]/.test(title)))
      ) {
        row.institution = [row.institution, title.replace(/^(?:issued|awarded) by\s*:?\s*/i, "")]
          .filter(Boolean)
          .join("; ");
        if (year) row.completionYear = year;
        continue;
      }
      if (row.degree) flush();
      row.degree = title;
      const details = parts.slice(1).map(withoutYear).filter(Boolean);
      const providerIndex = details.findIndex(
        (part) =>
          institutionPattern.test(part) ||
          /^(?:coursera|udemy|google|microsoft|cisco|aws|ahla|undp)\b/i.test(part),
      );
      if (providerIndex >= 0) row.institution = details.splice(providerIndex, 1)[0];
      if (details.length) row.fieldOfStudy = details.join("; ");
      if (year) row.completionYear = year;
    } else if (section === "academics") {
      const parts = content
        .split(/\s*[|;]\s*|\s+[\u2013\u2014]\s+/)
        .map(clean)
        .filter(Boolean);
      const degreePattern =
        /\b(?:bachelor(?:s|'s)?|master(?:s|'s)?|ph\.?d|m\.?\s?phil|doctorate|b\.?s\.?c?|m\.?s\.?c?|bba|mba|b\.?com|m\.?com|b\.?a\.?|m\.?a\.?|b\.?ed|m\.?ed|f\.?sc|fa|ics|icom|d\.?a\.?e|mbbs|bds|intermediate|matric(?:ulation)?|a[- ]levels?|o[- ]levels?|diploma|hssc|ssc)\b/i;
      const institution = institutionPattern;
      const degreePart = parts.find((part) => degreePattern.test(part) && !institution.test(part));
      if (degreePart) {
        if (row.degree) flush();
        row.degree = degreePart
          .replace(
            /^\(?\b(?:19|20)\d{2}(?:\s*[-\u2013\u2014]\s*(?:19|20)\d{2})?\)?\s*[-:,]?\s*/,
            "",
          )
          .replace(/\s*\(?\b(?:19|20)\d{2}.*$/, "")
          .trim();
        const field = degreeSubject(row.degree);
        if (field) row.fieldOfStudy = field;
      }
      const school = parts.find(
        (part) => institution.test(part) && (!degreePart || part !== degreePart),
      );
      if (school) {
        if (row.institution && row.degree && !degreePart) flush();
        row.institution = school.replace(/\s*\(?\b(?:19|20)\d{2}.*$/, "").trim();
      }
      // Separate subject column: degree | subject | institution | dates.
      const subject =
        degreePart &&
        parts.find(
          (part) =>
            part !== degreePart &&
            part !== school &&
            !institution.test(part) &&
            !/\b\d{4}\b|^(?:gpa|cgpa|grade|marks|percentage)\b/i.test(part),
        );
      if (subject && !row.fieldOfStudy) row.fieldOfStudy = subject;
      if (
        row.degree &&
        !row.fieldOfStudy &&
        !school &&
        !degreePart &&
        !/\d{4}|^(?:gpa|cgpa|grade|marks|percentage)\b/i.test(content) &&
        content.length < 80
      )
        row.fieldOfStudy = content;
      if (
        /\b(?:19|20)\d{2}\b/.test(content) &&
        !/^(?:gpa|cgpa|grade|marks|percentage)\b/i.test(content)
      )
        row.completionYear = completionYear(content);
    } else if (section === "experiences") {
      const headerText = content
        .replace(experienceRange, "")
        .replace(/^[|,\s\u2013\u2014()\[\]-]+|[|,\s\u2013\u2014()\[\]-]+$/g, "");
      const at = /^(.+?)\s+(?:at|@)\s+(.+)$/i.exec(headerText);
      const parts = headerText.split(/\s*\|\s*|\s+[\u2013\u2014]\s+/);
      const title = isRoleHeading(at?.[1] || parts[0]);
      if (
        includeAllSections &&
        row.designation &&
        !title &&
        (bullet || dutyPattern.test(content) || narrativePattern.test(content))
      ) {
        row.responsibilities = [row.responsibilities, content].filter(Boolean).join("\n");
        continue;
      }
      const date = !narrativePattern.test(content) && experienceRange.exec(content);
      if (date) {
        if (row.from) flush();
        row.from = month(date[1]);
        row.to = includeAllSections && currentPattern.test(date[2]) ? "Present" : month(date[2]);
        const prefix = [content.slice(0, date.index), content.slice(date.index + date[0].length)]
          .map((value) =>
            value.replace(/^[|,\s\u2013\u2014()\[\]-]+|[|,\s\u2013\u2014()\[\]-]+$/g, ""),
          )
          .filter(Boolean)
          .join(" | ");
        if (prefix) {
          const header = prefix.split(/\s*(?:\||\bat\b|@)\s*/i);
          if (!row.designation) row.designation = header[0];
          else if (!row.organization && header[0] !== row.designation) row.organization = header[0];
          if (header[1]) row.organization = header[1];
          if (header[2]) row.city = header[2];
        }
        continue;
      }
      const knownCity = cities.find(
        (city) => city.toLowerCase() === content.replace(/,?\s*Pakistan$/i, "").toLowerCase(),
      );
      if (knownCity) {
        row.city = knownCity;
        continue;
      }
      if (title) {
        if (row.designation) flush();
        row.designation = at?.[1] || parts[0];
        if (at?.[2] || parts[1]) row.organization = at?.[2] || parts[1];
        if (parts[2]) row.city = parts[2];
      } else if (includeAllSections && row.designation && (row.organization || row.from)) {
        row.responsibilities = [row.responsibilities, content].filter(Boolean).join("\n");
      } else if (
        row.designation &&
        !row.organization &&
        content.length < 100 &&
        !/^(?:managed|developed|led|responsible|created|worked|assisted|supported)\b/i.test(
          content,
        ) &&
        !/\b\d{4}\b/.test(content)
      ) {
        row.organization = content;
      }
    }
  }
  flush();
  for (const [sectionKey, entries] of Object.entries(rows)) {
    const fields = layouts[sectionKey];
    if (!fields || (!includeAllSections && !["academics", "experiences"].includes(sectionKey)))
      continue;
    const normalized = entries.map((entry) =>
      Object.fromEntries(
        fields
          .filter((key) => key !== "country" || entry.country)
          .map((key) => [key, entry[key] || ""]),
      ),
    );
    const unique = normalized.filter(
      (entry, i) =>
        normalized.findIndex((other) => JSON.stringify(entry) === JSON.stringify(other)) === i,
    );
    if (unique.length) result[sectionKey] = JSON.stringify(unique);
  }
  return result;
}

/** Fill only blank fields; never replace an edited row or another account's data. */
export function mergeCvDraft(
  existing: CvDraft,
  extracted: CvDraft,
  includeAllSections = false,
): CvDraft {
  const merged = { ...existing };
  for (const [key, value] of Object.entries(extracted)) {
    if (
      !value.trim() ||
      !(
        includeAllSections
          ? [
              "fullName",
              "contact",
              "country",
              "country2",
              "city",
              "address2",
              "gender",
              "dob",
              "cnic",
              "academics",
              "experiences",
              "certifications",
              "skillEntries",
              "expertiseEntries",
              "cvSections",
            ]
          : [
              "fullName",
              "contact",
              "country",
              "country2",
              "city",
              "address2",
              "gender",
              "dob",
              "cnic",
              "academics",
              "experiences",
            ]
      ).includes(key)
    )
      continue;
    let blank = !merged[key]?.trim();
    if (layouts[key] && !blank) {
      try {
        const rows = JSON.parse(merged[key]);
        blank =
          Array.isArray(rows) &&
          rows.every(
            (row) => row && typeof row === "object" && Object.values(row).every((v) => !v),
          );
      } catch {
        /* Preserve an existing value. */
      }
    }
    if (blank) merged[key] = value;
  }
  return merged;
}

/** Apply the same date and field normalization to grounded AI extraction. */
export function normalizeCvFieldValue(key: string, value: string): string {
  if (key === "to" && /^(present|current|till date|ongoing)$/i.test(value.trim())) return "Present";
  return valueFor(key, value.trim());
}
