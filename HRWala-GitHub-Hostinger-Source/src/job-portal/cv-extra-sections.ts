export type CvField = {
  id: string;
  label: string;
  value: string;
  multiline: boolean;
  options?: string[];
};
export type CvSection = { id: string; title: string; fields: CvField[] };
export function readCvSections(draft: Record<string, string>): CvSection[] {
  try {
    const sections: unknown = JSON.parse(draft.cvSections || "[]");
    if (!Array.isArray(sections)) return [];
    return sections.filter(
      (section): section is CvSection =>
        section &&
        typeof section.id === "string" &&
        typeof section.title === "string" &&
        Array.isArray(section.fields) &&
        section.fields.every(
          (field: CvField) =>
            field &&
            typeof field.id === "string" &&
            typeof field.label === "string" &&
            typeof field.value === "string",
        ),
    );
  } catch {
    return [];
  }
}
/** Preserve additional, explicitly headed CV content as editable fields. Never infer facts. */
export function extractCvSections(text: string): CvSection[] {
  const sections: CvSection[] = [];
  let active: CvSection | undefined;
  let standard = true;
  const existing =
    /^(?:personal (?:details|information)|contact(?: details| information)?|education|academics?|academic qualifications|qualifications|educational background|education and qualifications|academic details|certifications?|certificates?|licenses?(?: and certifications?)?|courses(?: and certifications?)?|training|(?:professional|work|employment|career|relevant) (?:experience|history)|experience|(?:technical|professional|key|core|soft|hard)?\s*skills?(?: set)?|expertise|(?:areas of |core )?expertise|responsibilities|key responsibilities|competencies)$/i;
  const extra =
    /^(?:executive profile|professional profile|professional summary|summary|profile|objective|career objective|about me|core technology based competencies|core competencies|creations? (?:&|and) innovations?|projects?(?: and achievements)?|achievements?|awards?|languages?|interests?|hobbies|publications?|volunteer(?:ing| experience)?|references?|early career|experience (?:&|and) expertise|certifications?, training (?:&|and) achievements|memberships?|additional information|personal projects|research|leadership|people strategy and structure|capacity building|people performance and success|total rewards|people services|hr technology(?:,? gen-ai (?:&|and) leadership)?)$/i;
  const knownLabels =
    /^(?:country(?:\s*[12])?|name|full name|email(?: address)?|phone(?: number)?|mobile(?: number| no)?|telephone|tel|contact(?: number| #)?|city|location|current city|gender|dob|date of birth|cnic|marital status|(?:number|no\.?) of dependents|dependents|address [12]|degree|qualification|field of study|major|institution|university|school|completion year|graduation year|designation|job title|position|role|organization|organisation|company|employer|from|to|start(?: date)?|end(?: date)?|skill|tools|level|proficiency|duration|years practiced|certification|certificate|course|title|specialization|issuer|provider|issued by|issuing organization|year)$/i;
  const newSection = (title: string) => {
    const found = sections.find((section) => section.title.toLowerCase() === title.toLowerCase());
    if (found) return found;
    const section = { id: `cv-section-${sections.length + 1}`, title, fields: [] as CvField[] };
    sections.push(section);
    return section;
  };
  const lines = text
    .normalize("NFKC")
    .replace(/\r/g, "")
    .replace(
      /\s*\|\s*(?=(?:(?:current|present|permanent|home|postal|mailing|residential)\s+)?address\s*\d*\s*:)/gi,
      "\n",
    )
    .split("\n");
  let addressCount = 0;
  for (const [index, raw] of lines.entries()) {
    const line = raw.trim();
    if (!line || /^page \d+(?: of \d+)?$/i.test(line)) continue;
    const address =
      /^(?:(?:current|present|permanent|home|postal|mailing|residential)\s+)?address\s*(\d+)?\s*[:\-]\s*(.+)$/i.exec(
        line,
      );
    if (address) {
      const number = address[1] ? Number(address[1]) : addressCount + 1;
      addressCount = Math.max(addressCount, number);
      if (number > 2) {
        const addresses = newSection("Additional Addresses");
        addresses.fields.push({
          id: `${addresses.id}-field-${addresses.fields.length + 1}`,
          label: `Address ${number}`,
          value: address[2].trim(),
          multiline: address[2].length > 100,
        });
      }
      continue;
    }
    const clean = line.replace(/[:|]$/, "").trim();
    if (
      existing.test(clean) ||
      /^(?:(?:professional )?(?:certifications?|certificates?|licenses?|courses?|training)(?:\s*(?:,|&|and)\s*(?:certifications?|certificates?|licenses?|courses?|training|achievements?))*)$/i.test(
        clean,
      )
    ) {
      active = undefined;
      standard = true;
      continue;
    }
    const separatedTitle =
      clean.length < 65 &&
      /^(?:[A-Z][a-zA-Z]*|[&/])(?: (?:[A-Z][a-zA-Z]*|and|of|in|the|[&/])){1,7}$/.test(clean) &&
      index > 2 &&
      !lines[index - 1]?.trim() &&
      !lines[index + 1]?.trim();
    const heading =
      extra.test(clean) ||
      separatedTitle ||
      (clean.length < 65 &&
        /^[A-Z][A-Z &/,-]{3,}$/.test(clean) &&
        !/^(?:CV|RESUME|CURRICULUM VITAE)$/.test(clean));
    if (heading) {
      active = newSection(clean);
      standard = false;
      continue;
    }
    const labelled = /^(?:https?:|www\.)/i.test(line) ? null : /^([^:]{2,50}):\s*(.+)$/.exec(line);
    if (standard) {
      if (!labelled || knownLabels.test(labelled[1])) continue;
      active = newSection("Additional CV Information");
    }
    if (!active) continue;
    if (labelled) {
      active.fields.push({
        id: `${active.id}-field-${active.fields.length + 1}`,
        label: labelled[1].trim(),
        value: /^(yes|no)$/i.test(labelled[2])
          ? labelled[2][0].toUpperCase() + labelled[2].slice(1).toLowerCase()
          : labelled[2].trim(),
        multiline: labelled[2].length > 100,
        ...(/^(yes|no)$/i.test(labelled[2]) ? { options: ["Yes", "No"] } : {}),
      });
    } else {
      const previous = active.fields[active.fields.length - 1];
      if (previous?.label === "Details") {
        previous.value += "\n" + line;
        previous.multiline = true;
      } else
        active.fields.push({
          id: `${active.id}-field-${active.fields.length + 1}`,
          label: "Details",
          value: line,
          multiline: true,
        });
    }
  }
  return sections.filter((section) => section.fields.length);
}
