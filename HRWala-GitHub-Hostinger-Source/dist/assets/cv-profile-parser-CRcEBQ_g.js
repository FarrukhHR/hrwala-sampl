var e = {
    academics: [`degree`, `fieldOfStudy`, `institution`, `completionYear`],
    certifications: [`degree`, `fieldOfStudy`, `institution`, `completionYear`],
    experiences: [`designation`, `organization`, `city`, `country`, `from`, `to`],
    expertiseEntries: [`responsibility`, `details`],
    skillEntries: [`skill`, `tools`, `practiced`, `level`],
    professionEntries: [`profession`, `sector`, `experience`],
  },
  t = [
    [/^(?:personal (?:details|information)|contact(?: details| information)?)$/i, `personal`],
    [
      /^(?:education|academic(?:s| qualifications| background)?|qualifications|educational background|education and qualifications|academic details)$/i,
      `academics`,
    ],
    [
      /^(?:(?:professional )?(?:certifications?|certificates?|licenses?|courses?|training)(?:\s*(?:,|&|and)\s*(?:certifications?|certificates?|licenses?|courses?|training|achievements?))*)$/i,
      `certifications`,
    ],
    [
      /^(?:(?:professional|work|employment|career|relevant) (?:experience|history)|experience)$/i,
      `experiences`,
    ],
    [
      /^(?:expertise|(?:areas of |core )?expertise|responsibilities|key responsibilities|competencies)$/i,
      `expertiseEntries`,
    ],
    [/^(?:(?:technical|professional|key|core|soft|hard) )?skills?(?: set)?$/i, `skillEntries`],
    [/^(?:profession|professional details|industry)$/i, `professionEntries`],
    [/^(?:summary|profile|objective|professional summary|career objective|about me)$/i, `summary`],
    [
      /^(?:executive profile|core technology based competencies|core competencies|creations? (?:&|and) innovations?|experience (?:&|and) expertise|early career|certifications?, training (?:&|and) achievements|memberships?|additional information|people strategy and structure|capacity building|people performance and success|total rewards|people services|hr technology(?:,? gen-ai (?:&|and) leadership)?)$/i,
      `ignore`,
    ],
    [
      /^(?:references?|projects?|achievements?|awards?|languages?|interests?|hobbies|publications?|volunteering)$/i,
      `ignore`,
    ],
  ],
  n = {
    personal: {
      name: `fullName`,
      "full name": `fullName`,
      email: `email`,
      "email address": `email`,
      phone: `contact`,
      "phone number": `contact`,
      mobile: `contact`,
      "mobile no": `contact`,
      "mobile number": `contact`,
      telephone: `contact`,
      tel: `contact`,
      contact: `contact`,
      "contact #": `contact`,
      "contact number": `contact`,
      city: `city`,
      location: `city`,
      "current city": `city`,
      gender: `gender`,
      dob: `dob`,
      "date of birth": `dob`,
      cnic: `cnic`,
      "marital status": `maritalStatus`,
      "number of dependents": `dependents`,
      "no of dependents": `dependents`,
      "no. of dependents": `dependents`,
      dependents: `dependents`,
    },
    academics: {
      degree: `degree`,
      qualification: `degree`,
      "field of study": `fieldOfStudy`,
      major: `fieldOfStudy`,
      institution: `institution`,
      university: `institution`,
      school: `institution`,
      "completion year": `completionYear`,
      "graduation year": `completionYear`,
    },
    certifications: {
      certification: `degree`,
      certificate: `degree`,
      course: `degree`,
      title: `degree`,
      "field of study": `fieldOfStudy`,
      specialization: `fieldOfStudy`,
      issuer: `institution`,
      provider: `institution`,
      "issued by": `institution`,
      institution: `institution`,
      "issuing organization": `institution`,
      year: `completionYear`,
      "completion year": `completionYear`,
    },
    experiences: {
      designation: `designation`,
      "job title": `designation`,
      position: `designation`,
      role: `designation`,
      organization: `organization`,
      organisation: `organization`,
      company: `organization`,
      employer: `organization`,
      city: `city`,
      location: `city`,
      from: `from`,
      start: `from`,
      "start date": `from`,
      to: `to`,
      end: `to`,
      "end date": `to`,
    },
    expertiseEntries: {
      responsibility: `responsibility`,
      responsibilities: `responsibility`,
      expertise: `responsibility`,
      details: `details`,
      description: `details`,
    },
    skillEntries: {
      skill: `skill`,
      tools: `tools`,
      "tools and technologies": `tools`,
      level: `level`,
      proficiency: `level`,
      practiced: `practiced`,
      "years practiced": `practiced`,
      duration: `practiced`,
    },
    professionEntries: {
      profession: `profession`,
      sector: `sector`,
      industry: `sector`,
      experience: `experience`,
      "experience years": `experience`,
      "years of experience": `experience`,
    },
  };
function r(e) {
  return e
    .replace(/^[\s\u2022\u25cf\u25aa\u25e6*-]+/, ``)
    .replace(/\s+/g, ` `)
    .trim();
}
var i =
  /\b(?:universit(?:y|ies)|colleges?|institutes?|institutions?|schools?|academ(?:y|ies)|boards?|polytechnics?)\b/i;
function a(e) {
  return (
    (
      /\bin\s+(.+)$/i.exec(e) ||
      /^(?:B\.?S\.?C?|M\.?S\.?C?|BBA|MBA|PhD|ICS|ICom|F\.?Sc)\s*\(([^)]+)\)$/i.exec(e) ||
      /^(?:B\.?S\.?C?|M\.?S\.?C?|BBA|MBA|PhD)\s+(.+)$/i.exec(e)
    )?.[1]
      .replace(/\)$/, ``)
      .trim() || ``
  );
}
function o(e) {
  return !e.institution.trim() && i.test(e.fieldOfStudy)
    ? { ...e, institution: e.fieldOfStudy, fieldOfStudy: a(e.degree) }
    : e;
}
function s(e) {
  e = e
    .trim()
    .replace(/\./g, ``)
    .replace(/([A-Za-z])\s*[,/-]\s*(?=\d{4}$)/, `$1 `);
  let t = /^(\d{1,2})[/-](\d{4})$/.exec(e);
  if (t && +t[1] >= 1 && +t[1] <= 12) return `${t[2]}-${t[1].padStart(2, `0`)}`;
  let n = /^(\d{4})[-/](\d{1,2})$/.exec(e);
  if (n && +n[2] >= 1 && +n[2] <= 12) return `${n[1]}-${n[2].padStart(2, `0`)}`;
  let r =
    /^(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{4})$/i.exec(
      e.trim(),
    );
  if (!r) return ``;
  let i = [
    `jan`,
    `feb`,
    `mar`,
    `apr`,
    `may`,
    `jun`,
    `jul`,
    `aug`,
    `sep`,
    `oct`,
    `nov`,
    `dec`,
  ].indexOf(r[1].slice(0, 3).toLowerCase());
  return `${r[2]}-${String(i + 1).padStart(2, `0`)}`;
}
var c = /\b(?:present|current|ongoing|pursuing|expected|till date|to date|now)\b/i;
function l(e) {
  return c.test(e) ? `` : e.match(/\b(?:19|20)\d{2}\b/g)?.at(-1) || ``;
}
var u = `(?:[A-Za-z]{3,9}\\.?[\\s,/-]+\\d{4}|\\d{4}[-/]\\d{1,2}|\\d{1,2}[/-]\\d{4})`,
  d = RegExp(
    `(${u})\\s*(?:[-\\u2013\\u2014]|to)\\s*(${u}|present|current|till date|to date|ongoing|now)`,
    `i`,
  ),
  f =
    /^(?:managed|developed|led|responsible|created|worked|assisted|supported|built|tracked|introduced|set|implemented|designed|delivered|coordinated|maintained|handled|achieved|improved|reduced|increased|oversaw|supervised|trained|hr |hris|board|multi)\b/i,
  p =
    /\b(?:engineer|developer|manager|officer|executive|assistant|intern|analyst|accountant|designer|director|consultant|specialist|supervisor|teacher|lead|coordinator|recruiter|administrator|technician|nurse|chef|associate|head|president|ceo|cfo|coo)\b/i,
  m =
    /\b(?:responsible for|reporting to|reported to|reports to|worked with|working with|worked as|serving as|served as|collaborat\w*|liais\w*|ensur\w*|supporting|managing|including|which|where|duties|responsibilities)\b/i;
function h(e) {
  let t = e.replace(/^\d+[.)]\s*/, ``).trim();
  return (
    p.test(t) &&
    t.length < 115 &&
    t.split(/\s+/).length <= 12 &&
    !f.test(t.replace(/^HR\s+/i, ``)) &&
    !m.test(t) &&
    !/\b(?:I|we|our|was|were|have|has|had|the manager|the director)\b/i.test(t) &&
    !/[.!?](?:\s|$)/.test(t) &&
    !/\b(?:Ltd|Limited|Inc|Corporation|Pvt)\b/i.test(t)
  );
}
function g(e) {
  let t = e.trim(),
    n = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(t);
  n && (t = `${n[3]}-${n[2].padStart(2, `0`)}-${n[1].padStart(2, `0`)}`);
  let r = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(t);
  if (r) {
    let e = s(`${r[2]} ${r[3]}`);
    e && (t = `${e}-${r[1].padStart(2, `0`)}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return ``;
  let i = new Date(`${t}T12:00:00Z`);
  return Number.isFinite(i.getTime()) &&
    i.toISOString().slice(0, 10) === t &&
    t >= `1900-01-01` &&
    i <= new Date()
    ? t
    : ``;
}
function _(e, t) {
  return e === `from` || e === `to`
    ? s(t)
    : e === `dob`
      ? g(t)
      : e === `gender`
        ? /^(male|female|prefer not to say)$/i.test(t)
          ? t[0].toUpperCase() + t.slice(1).toLowerCase()
          : ``
        : e === `completionYear`
          ? l(t)
          : e === `level`
            ? /^(beginner|intermediate|advanced|expert)$/i.test(t)
              ? t[0].toUpperCase() + t.slice(1).toLowerCase()
              : ``
            : t;
}
function v(o, u = [], p = !1) {
  let g = {},
    v = {},
    y = `personal`,
    b = {},
    x = 0;
  function S() {
    (e[y] &&
      Object.values(b).some(Boolean) &&
      ((v[y] ||= []).push(b),
      p &&
        y === `experiences` &&
        (v.expertiseEntries ||= []).push({
          responsibility: b.responsibilities || ``,
          details: ``,
        })),
      (b = {}));
  }
  function C(t, n) {
    ((n =
      p && t === `to` && /^(?:present|current|till date|ongoing)$/i.test(n.trim())
        ? `Present`
        : _(t, r(n))),
      n && (e[y] ? (b[t] && S(), (b[t] = n)) : g[t] || (g[t] = n)));
  }
  let w = o
      .normalize(`NFKC`)
      .replace(/\r/g, ``)
      .replace(/\t/g, ` | `)
      .replace(
        /\s*\|\s*(?=(?:(?:current|present|permanent|home|postal|mailing|residential)\s+)?address\s*\d*\s*:)/gi,
        `
`,
      )
      .split(`
`)
      .filter((e) => e.trim()),
    T = w.map(r);
  for (let e = 0; e < T.length; e++) {
    let o = T[e],
      v = /^([^:]{2,45}):\s*(.*)$/.exec(o),
      E = t.find(([e]) => e.test((v?.[1] || o).replace(/\s*[:|]$/, ``).trim()));
    if (y === `experiences` && b.designation && /^(?:key )?responsibilities$/i.test(v?.[1] || o)) {
      p &&
        v?.[2] &&
        (b.responsibilities = [b.responsibilities, v[2]].filter(Boolean).join(`
`));
      continue;
    }
    if (
      E &&
      (!v || !v[2] || [`skillEntries`, `expertiseEntries`, `professionEntries`].includes(E[1])) &&
      (S(), (y = E[1]), !v?.[2])
    )
      continue;
    let D = E && v?.[2] ? v[2] : o;
    if (y === `personal`) {
      let e =
        /^(?:(?:current|present|permanent|home|postal|mailing|residential)\s+)?address\s*(\d+)?\s*[:\-]\s*(.+)$/i.exec(
          D,
        );
      if (e) {
        let t = e[1] ? Number(e[1]) : x + 1;
        x = Math.max(x, t);
        let n = t === 1 ? `city` : `address${t}`;
        (t !== 1 && g[n]) || (g[n] = e[2].trim());
        continue;
      }
    }
    let O = /^\s*[\u2022\u25cf\u25aa\u25e6*\-]\s+/.test(w[e]);
    if (!p && ![`personal`, `academics`, `experiences`].includes(y)) continue;
    let k = /^([^:]{2,45}):\s*(.+)$/.exec(D),
      A = k?.[1].toLowerCase().replace(/\.$/, ``).trim(),
      j =
        A &&
        (n[y]?.[A] ||
          (/^country(?:\s*[12])?$/.test(A) && [`personal`, `experiences`].includes(y)
            ? /2$/.test(A)
              ? `country2`
              : `country`
            : void 0) ||
          ([`academics`, `certifications`].includes(y) &&
          /^(?:graduated|completed|year of completion|year of graduation|passing year|year|dates?|duration)$/.test(
            A,
          )
            ? `completionYear`
            : void 0) ||
          (y === `academics` &&
          /^(?:college|institute|school name|university name|college name)$/.test(A)
            ? `institution`
            : void 0) ||
          (y === `experiences` && /^(?:company name|organization name)$/.test(A)
            ? `organization`
            : void 0));
    if (j && k) C(j, k[2]);
    else if (y === `personal`) {
      let t = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.exec(D)?.[0];
      t && (g.email ||= t);
      let n = /(?:\+92[\s-]?3\d{2}|03\d{2})[\s-]?\d{3}[\s-]?\d{4}\b/.exec(D)?.[0];
      n && (g.contact ||= n);
      let r = /\b\d{5}-\d{7}-\d\b/.exec(D)?.[0];
      r && (g.cnic ||= r);
      let i = D.replace(/^(?:address|based in|location)\s*:?\s*/i, ``)
          .split(/[,|•]/)
          .map((e) => e.trim().toLowerCase()),
        a = u.find(
          (e) =>
            i.includes(e.toLowerCase()) ||
            D.toLowerCase().endsWith(`, ` + e.toLowerCase() + `, pakistan`),
        );
      (a && (g.city ||= a),
        e < 3 &&
          /^[\p{L}][\p{L}.'-]*(?: [\p{L}][\p{L}.'-]*){1,4}$/u.test(D) &&
          !/curriculum vitae|resume|cv|engineer|manager|developer|designer|accountant|officer/i.test(
            D,
          ) &&
          (g.fullName ||= D));
    } else if (y === `skillEntries`)
      for (let e of D.split(/[,;|•]/)
        .map(r)
        .filter(Boolean)) {
        let t = /\s*\((Beginner|Intermediate|Advanced|Expert)\)$/i.exec(e);
        (b.skill && S(),
          (b.skill = t ? e.slice(0, t.index).trim() : e),
          t && (b.level = _(`level`, t[1])));
      }
    else if (y === `expertiseEntries`) {
      S();
      let e = D.split(/:\s+/, 2);
      ((b = { responsibility: e[0], details: e[1] || `` }), S());
    } else if (y === `professionEntries`) C(`profession`, D);
    else if (y === `certifications`) {
      let e = D.split(/\s*[|;]\s*|\s+[\u2013\u2014]\s+/)
          .map(r)
          .filter(Boolean),
        t = l(D),
        n = (e) => e.replace(/\s*[-,:(]?\s*\b(?:19|20)\d{2}\b\)?\s*$/, ``).trim(),
        a = n(e[0]);
      if (!a) {
        b.degree && t && (b.completionYear = t);
        continue;
      }
      let o =
        i.test(a) ||
        /^(?:issued by|issuer|provider|awarded by|coursera|udemy|linkedin learning|google|microsoft|cisco|aws|ahla|undp)\b/i.test(
          a,
        );
      if (b.degree && e.length === 1 && (o || (!t && !O && /[,]/.test(a)))) {
        ((b.institution = [b.institution, a.replace(/^(?:issued|awarded) by\s*:?\s*/i, ``)]
          .filter(Boolean)
          .join(`; `)),
          t && (b.completionYear = t));
        continue;
      }
      (b.degree && S(), (b.degree = a));
      let s = e.slice(1).map(n).filter(Boolean),
        c = s.findIndex(
          (e) => i.test(e) || /^(?:coursera|udemy|google|microsoft|cisco|aws|ahla|undp)\b/i.test(e),
        );
      (c >= 0 && (b.institution = s.splice(c, 1)[0]),
        s.length && (b.fieldOfStudy = s.join(`; `)),
        t && (b.completionYear = t));
    } else if (y === `academics`) {
      let e = D.split(/\s*[|;]\s*|\s+[\u2013\u2014]\s+/)
          .map(r)
          .filter(Boolean),
        t =
          /\b(?:bachelor(?:s|'s)?|master(?:s|'s)?|ph\.?d|m\.?\s?phil|doctorate|b\.?s\.?c?|m\.?s\.?c?|bba|mba|b\.?com|m\.?com|b\.?a\.?|m\.?a\.?|b\.?ed|m\.?ed|f\.?sc|fa|ics|icom|d\.?a\.?e|mbbs|bds|intermediate|matric(?:ulation)?|a[- ]levels?|o[- ]levels?|diploma|hssc|ssc)\b/i,
        n = i,
        o = e.find((e) => t.test(e) && !n.test(e));
      if (o) {
        (b.degree && S(),
          (b.degree = o
            .replace(
              /^\(?\b(?:19|20)\d{2}(?:\s*[-\u2013\u2014]\s*(?:19|20)\d{2})?\)?\s*[-:,]?\s*/,
              ``,
            )
            .replace(/\s*\(?\b(?:19|20)\d{2}.*$/, ``)
            .trim()));
        let e = a(b.degree);
        e && (b.fieldOfStudy = e);
      }
      let s = e.find((e) => n.test(e) && (!o || e !== o));
      s &&
        (b.institution && b.degree && !o && S(),
        (b.institution = s.replace(/\s*\(?\b(?:19|20)\d{2}.*$/, ``).trim()));
      let c =
        o &&
        e.find(
          (e) =>
            e !== o &&
            e !== s &&
            !n.test(e) &&
            !/\b\d{4}\b|^(?:gpa|cgpa|grade|marks|percentage)\b/i.test(e),
        );
      (c && !b.fieldOfStudy && (b.fieldOfStudy = c),
        b.degree &&
          !b.fieldOfStudy &&
          !s &&
          !o &&
          !/\d{4}|^(?:gpa|cgpa|grade|marks|percentage)\b/i.test(D) &&
          D.length < 80 &&
          (b.fieldOfStudy = D),
        /\b(?:19|20)\d{2}\b/.test(D) &&
          !/^(?:gpa|cgpa|grade|marks|percentage)\b/i.test(D) &&
          (b.completionYear = l(D)));
    } else if (y === `experiences`) {
      let e = D.replace(d, ``).replace(
          /^[|,\s\u2013\u2014()\[\]-]+|[|,\s\u2013\u2014()\[\]-]+$/g,
          ``,
        ),
        t = /^(.+?)\s+(?:at|@)\s+(.+)$/i.exec(e),
        n = e.split(/\s*\|\s*|\s+[\u2013\u2014]\s+/),
        r = h(t?.[1] || n[0]);
      if (p && b.designation && !r && (O || f.test(D) || m.test(D))) {
        b.responsibilities = [b.responsibilities, D].filter(Boolean).join(`
`);
        continue;
      }
      let i = !m.test(D) && d.exec(D);
      if (i) {
        (b.from && S(), (b.from = s(i[1])), (b.to = p && c.test(i[2]) ? `Present` : s(i[2])));
        let e = [D.slice(0, i.index), D.slice(i.index + i[0].length)]
          .map((e) => e.replace(/^[|,\s\u2013\u2014()\[\]-]+|[|,\s\u2013\u2014()\[\]-]+$/g, ``))
          .filter(Boolean)
          .join(` | `);
        if (e) {
          let t = e.split(/\s*(?:\||\bat\b|@)\s*/i);
          (b.designation
            ? !b.organization && t[0] !== b.designation && (b.organization = t[0])
            : (b.designation = t[0]),
            t[1] && (b.organization = t[1]),
            t[2] && (b.city = t[2]));
        }
        continue;
      }
      let a = u.find((e) => e.toLowerCase() === D.replace(/,?\s*Pakistan$/i, ``).toLowerCase());
      if (a) {
        b.city = a;
        continue;
      }
      r
        ? (b.designation && S(),
          (b.designation = t?.[1] || n[0]),
          (t?.[2] || n[1]) && (b.organization = t?.[2] || n[1]),
          n[2] && (b.city = n[2]))
        : p && b.designation && (b.organization || b.from)
          ? (b.responsibilities = [b.responsibilities, D].filter(Boolean).join(`
`))
          : b.designation &&
            !b.organization &&
            D.length < 100 &&
            !/^(?:managed|developed|led|responsible|created|worked|assisted|supported)\b/i.test(
              D,
            ) &&
            !/\b\d{4}\b/.test(D) &&
            (b.organization = D);
    }
  }
  S();
  for (let [t, n] of Object.entries(v)) {
    let r = e[t];
    if (!r || (!p && ![`academics`, `experiences`].includes(t))) continue;
    let i = n.map((e) =>
        Object.fromEntries(
          r.filter((t) => t !== `country` || e.country).map((t) => [t, e[t] || ``]),
        ),
      ),
      a = i.filter((e, t) => i.findIndex((t) => JSON.stringify(e) === JSON.stringify(t)) === t);
    a.length && (g[t] = JSON.stringify(a));
  }
  return g;
}
function y(t, n, r = !1) {
  let i = { ...t };
  for (let [t, a] of Object.entries(n)) {
    if (
      !a.trim() ||
      !(
        r
          ? [
              `fullName`,
              `contact`,
              `country`,
              `country2`,
              `city`,
              `address2`,
              `gender`,
              `dob`,
              `cnic`,
              `academics`,
              `experiences`,
              `certifications`,
              `skillEntries`,
              `expertiseEntries`,
              `cvSections`,
            ]
          : [
              `fullName`,
              `contact`,
              `country`,
              `country2`,
              `city`,
              `address2`,
              `gender`,
              `dob`,
              `cnic`,
              `academics`,
              `experiences`,
            ]
      ).includes(t)
    )
      continue;
    let n = !i[t]?.trim();
    if (e[t] && !n)
      try {
        let e = JSON.parse(i[t]);
        n =
          Array.isArray(e) &&
          e.every((e) => e && typeof e == `object` && Object.values(e).every((e) => !e));
      } catch {}
    n && (i[t] = a);
  }
  return i;
}
export { y as mergeCvDraft, v as parseCvText, o as repairCvAcademicRow };
