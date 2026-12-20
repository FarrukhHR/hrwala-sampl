import { On as e } from "./index-CNEeGKrp.js";
var t = e({ extractCvSections: () => r, readCvSections: () => n });
function n(e) {
  try {
    let t = JSON.parse(e.cvSections || `[]`);
    return Array.isArray(t)
      ? t.filter(
          (e) =>
            e &&
            typeof e.id == `string` &&
            typeof e.title == `string` &&
            Array.isArray(e.fields) &&
            e.fields.every(
              (e) =>
                e &&
                typeof e.id == `string` &&
                typeof e.label == `string` &&
                typeof e.value == `string`,
            ),
        )
      : [];
  } catch {
    return [];
  }
}
function r(e) {
  let t = [],
    n,
    r = !0,
    i =
      /^(?:personal (?:details|information)|contact(?: details| information)?|education|academics?|academic qualifications|qualifications|educational background|education and qualifications|academic details|certifications?|certificates?|licenses?(?: and certifications?)?|courses(?: and certifications?)?|training|(?:professional|work|employment|career|relevant) (?:experience|history)|experience|(?:technical|professional|key|core|soft|hard)?\s*skills?(?: set)?|expertise|(?:areas of |core )?expertise|responsibilities|key responsibilities|competencies)$/i,
    a =
      /^(?:executive profile|professional profile|professional summary|summary|profile|objective|career objective|about me|core technology based competencies|core competencies|creations? (?:&|and) innovations?|projects?(?: and achievements)?|achievements?|awards?|languages?|interests?|hobbies|publications?|volunteer(?:ing| experience)?|references?|early career|experience (?:&|and) expertise|certifications?, training (?:&|and) achievements|memberships?|additional information|personal projects|research|leadership|people strategy and structure|capacity building|people performance and success|total rewards|people services|hr technology(?:,? gen-ai (?:&|and) leadership)?)$/i,
    o =
      /^(?:country(?:\s*[12])?|name|full name|email(?: address)?|phone(?: number)?|mobile(?: number| no)?|telephone|tel|contact(?: number| #)?|city|location|current city|gender|dob|date of birth|cnic|marital status|(?:number|no\.?) of dependents|dependents|address [12]|degree|qualification|field of study|major|institution|university|school|completion year|graduation year|designation|job title|position|role|organization|organisation|company|employer|from|to|start(?: date)?|end(?: date)?|skill|tools|level|proficiency|duration|years practiced|certification|certificate|course|title|specialization|issuer|provider|issued by|issuing organization|year)$/i,
    s = (e) => {
      let n = t.find((t) => t.title.toLowerCase() === e.toLowerCase());
      if (n) return n;
      let r = { id: `cv-section-${t.length + 1}`, title: e, fields: [] };
      return (t.push(r), r);
    },
    c = e
      .normalize(`NFKC`)
      .replace(/\r/g, ``)
      .replace(
        /\s*\|\s*(?=(?:(?:current|present|permanent|home|postal|mailing|residential)\s+)?address\s*\d*\s*:)/gi,
        `
`,
      ).split(`
`),
    l = 0;
  for (let [e, t] of c.entries()) {
    let u = t.trim();
    if (!u || /^page \d+(?: of \d+)?$/i.test(u)) continue;
    let d =
      /^(?:(?:current|present|permanent|home|postal|mailing|residential)\s+)?address\s*(\d+)?\s*[:\-]\s*(.+)$/i.exec(
        u,
      );
    if (d) {
      let e = d[1] ? Number(d[1]) : l + 1;
      if (((l = Math.max(l, e)), e > 2)) {
        let t = s(`Additional Addresses`);
        t.fields.push({
          id: `${t.id}-field-${t.fields.length + 1}`,
          label: `Address ${e}`,
          value: d[2].trim(),
          multiline: d[2].length > 100,
        });
      }
      continue;
    }
    let f = u.replace(/[:|]$/, ``).trim();
    if (
      i.test(f) ||
      /^(?:(?:professional )?(?:certifications?|certificates?|licenses?|courses?|training)(?:\s*(?:,|&|and)\s*(?:certifications?|certificates?|licenses?|courses?|training|achievements?))*)$/i.test(
        f,
      )
    ) {
      ((n = void 0), (r = !0));
      continue;
    }
    let p =
      f.length < 65 &&
      /^(?:[A-Z][a-zA-Z]*|[&/])(?: (?:[A-Z][a-zA-Z]*|and|of|in|the|[&/])){1,7}$/.test(f) &&
      e > 2 &&
      !c[e - 1]?.trim() &&
      !c[e + 1]?.trim();
    if (
      a.test(f) ||
      p ||
      (f.length < 65 &&
        /^[A-Z][A-Z &/,-]{3,}$/.test(f) &&
        !/^(?:CV|RESUME|CURRICULUM VITAE)$/.test(f))
    ) {
      ((n = s(f)), (r = !1));
      continue;
    }
    let m = /^(?:https?:|www\.)/i.test(u) ? null : /^([^:]{2,50}):\s*(.+)$/.exec(u);
    if (r) {
      if (!m || o.test(m[1])) continue;
      n = s(`Additional CV Information`);
    }
    if (n) {
      if (m)
        n.fields.push({
          id: `${n.id}-field-${n.fields.length + 1}`,
          label: m[1].trim(),
          value: /^(yes|no)$/i.test(m[2])
            ? m[2][0].toUpperCase() + m[2].slice(1).toLowerCase()
            : m[2].trim(),
          multiline: m[2].length > 100,
          ...(/^(yes|no)$/i.test(m[2]) ? { options: [`Yes`, `No`] } : {}),
        });
      else {
        let e = n.fields[n.fields.length - 1];
        e?.label === `Details`
          ? ((e.value +=
              `
` + u),
            (e.multiline = !0))
          : n.fields.push({
              id: `${n.id}-field-${n.fields.length + 1}`,
              label: `Details`,
              value: u,
              multiline: !0,
            });
      }
    }
  }
  return t.filter((e) => e.fields.length);
}
export { n, t };
