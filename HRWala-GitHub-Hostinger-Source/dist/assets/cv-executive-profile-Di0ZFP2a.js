function e(e, t, n) {
  function r(e) {
    try {
      let n = JSON.parse(t[e] || `[]`);
      return Array.isArray(n) ? n : [];
    } catch {
      return [];
    }
  }
  let i = (e) =>
      e
        .replace(/^[\s•●▪◦*\-]+/, ``)
        .replace(/\s+/g, ` `)
        .replace(/\s+([,.;:!?])/g, `$1`)
        .replace(/([(\[])\s+/g, `$1`)
        .replace(/\s+([)\]])/g, `$1`)
        .trim(),
    a = /\b(?:@|cnic|passport|date of birth|marital|address|phone|contact number|nationality)\b/i,
    o =
      /\b(?:hard[- ]working|team player|go[- ]getter|self[- ]motivated|results[- ]driven|passionate|dynamic individual)\b/i,
    s =
      /^(?:executive profile|professional profile|professional summary|summary|profile|objective|career objective|about me|core(?: technology based)? competencies|areas of expertise|creations?\s*(?:&|and)\s*innovations?|(?:professional|work|employment)?\s*experience|early career|education|academics?|certifications?(?:,\s*training\s*(?:&|and)\s*achievements)?|skills?(?:\s*set)?|personal details|languages?|references?)$/i,
    c =
      /^(?:name|full name|email|phone|mobile|contact|cnic|passport|address(?:\s*[12])?|dob|date of birth|gender|marital|nationality)\s*:/i,
    l = /^\s*(?:[•●▪◦*\-]|\d+[.)])\s+/,
    u = /[.!?]["')\]]*$/,
    d =
      /(?:[,;:\-–—]|\b(?:in|of|at|to|for|with|and|or|the|a|an|across|from|by|as|into|onto|on|proven|including|such|their|our|his|her))\s*$/i,
    f = (e) => {
      let t = [];
      for (let n of e.replace(/\r/g, ``).split(`
`)) {
        let e = n.trim();
        if (!e) {
          t.length && t[t.length - 1] !== `` && t.push(``);
          continue;
        }
        if (l.test(e) || s.test(e.replace(/[:|]+$/, ``)) || c.test(e)) {
          t.push(e);
          continue;
        }
        let r = t[t.length - 1];
        !(r === void 0 || r === `` || s.test(r.replace(/[:|]+$/, ``)) || c.test(r)) && !u.test(r)
          ? /[a-zA-Z]-$/.test(r) && /^[a-z]/.test(e)
            ? (t[t.length - 1] = `${r.slice(0, -1)}${e}`)
            : (t[t.length - 1] = `${r} ${e}`)
          : t.push(e);
      }
      return t.filter(Boolean);
    },
    p = (e) => {
      let t = [],
        n = ``;
      for (let r of e.split(/(?<=[.!?])\s+(?=[A-Z])/))
        n
          ? /(?:org|e\.g|i\.e|vs|etc|dr|mr|ms|mrs|inc|ltd|pvt|co)\.$/i.test(n.trim())
            ? (n = `${n} ${r}`)
            : (t.push(n), (n = r))
          : (n = r);
      return (n && t.push(n), t);
    },
    m = (e) => !e || (!u.test(e) && d.test(e)),
    h = (e) => (/[.!?]["')\]]*$/.test(e) ? e : `${e}.`),
    g = (e) =>
      f(e)
        .flatMap((e) => (s.test(e.replace(/[:|]+$/, ``)) ? [] : p(e)))
        .map(i)
        .filter((e) => e && !a.test(e) && !o.test(e) && !m(e)),
    _ = n
      .filter((e) =>
        /^(?:executive profile|professional profile|professional summary|summary|profile|objective|career objective|about me)$/i.test(
          e.title,
        ),
      )
      .flatMap((e) => e.fields.map((e) => e.value)).join(`
`),
    v = g(e),
    y = g(_),
    b = r(`experiences`)
      .filter((e) => e.designation?.trim())
      .sort((e, t) => (t.from || ``).localeCompare(e.from || ``)),
    x = b.find((e) => e.to === `Present`) || b[0],
    S = r(`skillEntries`)
      .map((e) => e.skill?.trim())
      .filter(Boolean),
    C = n
      .filter((e) => /competenc|areas of expertise/i.test(e.title))
      .flatMap((e) => e.fields.flatMap((e) => e.value.split(/\n|\|/).map(i)))
      .filter((e) => e && e.split(/\s+/).length <= 8 && !a.test(e) && !o.test(e)),
    w = [...new Set([...S, ...C])].slice(0, 4),
    T = w.length ? `Key skills: ${w.join(`; `)}.` : ``,
    E = T ? T.split(/\s+/).length : 0,
    D = [],
    O = (e) => e.join(` `).split(/\s+/).filter(Boolean).length,
    k = (e, { prefix: t = ``, reserveForSkills: n = !0 } = {}) => {
      if (!e) return !1;
      let r = h(i(e));
      if (!r || r.split(/\s+/).length > 45 || a.test(r) || o.test(r)) return !1;
      let s = t ? `${t}${r}` : r,
        c = n ? 100 - E : 100;
      if (O([...D, s]) > c) return !1;
      let l = i(s).toLowerCase();
      return !D.some((e) => i(e).toLowerCase() === l) && (D.push(s), !0);
    };
  x && k(`${x.designation}${x.organization ? ` at ${x.organization}` : ``}.`);
  let A = y.find((e) =>
    /\b\d+(?:\.\d+)?\+?\s+years?(?:\s+of)?\s+(?:national|international|professional|industry|work|experience)|\b\d+\+?\s+years? of .*experience/i.test(
      e,
    ),
  );
  A && k(A);
  let j = y.find((e) =>
    /\b(?:bring|offer|help|speciali[sz]|expertise|combines?|building|deliver)\b/i.test(e),
  );
  j && k(j);
  for (let e of y) {
    if (D.length >= 3) break;
    k(e);
  }
  let M = v.filter(
      (e) =>
        /\b(?:increased|reduced|raised|cut|improved|grew|saved|generated|achieved|launched|built|led|introduced)\b/i.test(
          e,
        ) &&
        /\b\d[\d,.]*\s*(?:%|percent|million|billion|employees|people|staff|teams?|projects?|customers|users)\b|\d[\d,.]*%/i.test(
          e,
        ),
    ),
    N = 0;
  for (let e of M) {
    if (N >= 2 || D.length >= (T ? 5 : 6)) break;
    k(e, { prefix: `• ` }) && N++;
  }
  for (let e of y) {
    if (D.length >= (T ? 5 : 6)) break;
    k(e);
  }
  return (
    T && k(T, { reserveForSkills: !1 }),
    D.slice(0, 6).join(`
`)
  );
}
function t(t, n, r) {
  let i = e(t, n, r);
  if (!i) return r;
  let a = (e) =>
      /^(?:executive profile|professional profile|professional summary|summary|profile|objective|career objective|about me)$/i.test(
        e,
      ),
    o = r.find((e) => a(e.title))?.id || `cv-executive-profile`;
  return [
    {
      id: o,
      title: `Executive Profile`,
      fields: [{ id: `${o}-summary`, label: `Details`, value: i, multiline: !0 }],
    },
    ...r.filter((e) => !a(e.title)),
  ];
}
export { t as applyExecutiveProfile, e as buildExecutiveProfile };
