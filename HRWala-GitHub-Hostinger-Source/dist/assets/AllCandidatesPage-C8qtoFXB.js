const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "assets/live-candidates-DSLa6CT5.js",
      "assets/index-CNEeGKrp.js",
      "assets/index-BwKJAIC-.css",
      "assets/ProfileVideoPlayer-B7BdwBUe.js",
      "assets/cv-extra-sections-D1cNSnkM.js",
      "assets/live-candidates-CFNfgWUQ.css",
      "assets/direct-messages-DSVSbOPz.js",
    ]),
) => i.map((i) => d[i]);
import {
  Ft as e,
  It as t,
  O as n,
  Sn as r,
  Tn as i,
  Yt as a,
  Z as o,
  a as s,
  kn as c,
  o as l,
  q as u,
  s as d,
  sn as f,
  wn as p,
  xn as m,
  z as h,
} from "./index-CNEeGKrp.js";
import { c as g, i as _, o as v, r as y, t as b } from "./live-candidates-DSLa6CT5.js";
import { t as x } from "./candidate-profile-record-uYsfIhkF.js";
var S = c(i(), 1);
function C(e) {
  let t = e
    .toLowerCase()
    .replace(/[.()-]/g, ` `)
    .replace(/\s+/g, ` `);
  return /\b(ph\s?d|dphil|doctorate|doctoral)\b/.test(t)
    ? 8
    : /\b(master|masters|mphil|m phil|ms|msc|m sc|mba|ma|mcom|m com|meng|med)\b/.test(t)
      ? 7
      : /\b(bachelor|bachelors|bs|bsc|b sc|ba|bba|bcom|b com|beng|b ed|mbbs|bds|acca|aca|ca)\b/.test(
            t,
          )
        ? 6
        : /diploma|associate|hnd/.test(t)
          ? 5
          : /a levels?|intermediate|hssc|fsc|f sc|ics|icom|fa\b/.test(t)
            ? 4
            : /o levels?|matric|secondary|ssc/.test(t)
              ? 3
              : /certificate|certification/.test(t)
                ? 2
                : +!!e.trim();
}
function w(e) {
  let t = [...e.academics];
  return (
    e.educationLevel && !t.some((t) => t[0] === e.educationLevel) && t.push([e.educationLevel]),
    t.reduce((e, t) => (C(t[0] || ``) > C(e[0] || ``) ? t : e), [])
  );
}
function T(e) {
  let t = e.skills
    .flatMap((e) => (e[0] || ``).split(`,`))
    .map((e) => e.trim())
    .filter(Boolean);
  return t.filter((e, n) => t.findIndex((t) => t.toLowerCase() === e.toLowerCase()) === n);
}
function E(e) {
  return [
    e.fullName,
    [e.city, e.age ? `${e.age} years old` : ``].filter(Boolean).join(` · `),
    `Highest qualification: ${w(e)[0] || `Not provided`}`,
    `Skills: ${T(e).join(`, `) || `Not provided`}`,
    e.experienceYears ? `Experience: ${e.experienceYears}` : ``,
    e.email,
    e.contact,
  ].filter(Boolean).join(`
`);
}
var D = r();
function ee({ candidate: e, matchBadge: t, onOpen: n }) {
  let r = e.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((e) => e[0])
      .join(``)
      .toUpperCase(),
    i = w(e)[0],
    a = T(e);
  return (0, D.jsxs)(`button`, {
    type: `button`,
    className: `employee-card`,
    onClick: () => n(e),
    "aria-label": `View ${e.fullName} profile`,
    children: [
      t &&
        (0, D.jsxs)(`div`, {
          className: `emp-card-match-row`,
          children: [
            (0, D.jsx)(`span`, {
              className: `emp-card-match-pill${t.strong ? ` is-top` : ``}`,
              children: t.label,
            }),
            t.reasons.length > 0 &&
              (0, D.jsxs)(`span`, {
                className: `emp-card-match-reasons`,
                children: [`Matched: `, t.reasons.join(` · `)],
              }),
          ],
        }),
      (0, D.jsxs)(`div`, {
        className: `employee-card-person`,
        children: [
          e.photoUrl
            ? (0, D.jsx)(`img`, { src: e.photoUrl, alt: ``, loading: `lazy` })
            : (0, D.jsx)(`span`, { className: `employee-avatar-placeholder`, children: r }),
          (0, D.jsxs)(`div`, {
            children: [
              (0, D.jsx)(`h3`, { children: e.fullName }),
              (0, D.jsx)(`p`, { children: e.city || `City not provided` }),
            ],
          }),
        ],
      }),
      (0, D.jsxs)(`div`, {
        className: `employee-card-facts`,
        children: [
          (0, D.jsxs)(`div`, {
            children: [
              (0, D.jsx)(`span`, { children: `Qualification` }),
              (0, D.jsx)(`strong`, { children: i || `Not provided` }),
            ],
          }),
          (0, D.jsxs)(`div`, {
            children: [
              (0, D.jsx)(`span`, { children: `Age` }),
              (0, D.jsx)(`strong`, { children: e.age ? `${e.age} years` : `Not provided` }),
            ],
          }),
        ],
      }),
      (0, D.jsxs)(`div`, {
        className: `employee-card-skills`,
        children: [
          (0, D.jsx)(`span`, { className: `employee-field-label`, children: `Skills` }),
          (0, D.jsxs)(`p`, {
            children: [
              a.slice(0, 3).join(` · `) || `Not provided`,
              a.length > 3 ? ` +${a.length - 3}` : ``,
            ],
          }),
        ],
      }),
      (0, D.jsxs)(`span`, {
        className: `employee-card-open`,
        children: [`View profile `, (0, D.jsx)(`span`, { "aria-hidden": `true`, children: `→` })],
      }),
    ],
  });
}
var O = p();
function k({ candidate: e, exportMode: t = !1 }) {
  return (0, D.jsx)(`article`, {
    className: `employee-profile-document approved-profile-layout`,
    children: (0, D.jsx)(g, { ...x(e), exportMode: t }),
  });
}
function te({ candidate: e, onClose: t }) {
  let n = (0, S.useRef)(null),
    [r, i] = (0, S.useState)(``),
    [a, o] = (0, S.useState)(!1),
    [s, c] = (0, S.useState)(!1),
    [l, u] = (0, S.useState)(``),
    [d, p] = (0, S.useState)(``);
  (0, S.useEffect)(() => {
    let e = document.activeElement,
      r = document.body.style.overflow;
    ((document.body.style.overflow = `hidden`), n.current?.focus());
    let i = (e) => {
      if ((e.key === `Escape` && t(), e.key !== `Tab`)) return;
      let r = Array.from(
          n.current?.querySelectorAll(`button:not(:disabled),a[href],textarea,input`) || [],
        ).filter((e) => e.getClientRects().length),
        i = r[0],
        a = r[r.length - 1];
      e.shiftKey && (document.activeElement === i || document.activeElement === n.current)
        ? (e.preventDefault(), a?.focus())
        : !e.shiftKey && document.activeElement === a && (e.preventDefault(), i?.focus());
    };
    return (
      window.addEventListener(`keydown`, i),
      () => {
        ((document.body.style.overflow = r), window.removeEventListener(`keydown`, i), e?.focus());
      }
    );
  }, [e.id]);
  async function m() {
    (o(!0), i(``));
    try {
      let {
        profileDocumentPdf: t,
        saveDownload: n,
        safeDownloadName: r,
      } = await f(
        async () => {
          let {
            profileDocumentPdf: e,
            saveDownload: t,
            safeDownloadName: n,
          } = await import(`./live-candidates-DSLa6CT5.js`).then((e) => e.d);
          return { profileDocumentPdf: e, saveDownload: t, safeDownloadName: n };
        },
        __vite__mapDeps([0, 1, 2, 3, 4, 5]),
      );
      n(
        await t((0, D.jsx)(k, { candidate: e, exportMode: !0 }), `.employee-profile-document`),
        `${r(e.fullName)}-Profile.pdf`,
      );
    } catch {
      i(`Download failed. Please try again.`);
    } finally {
      o(!1);
    }
  }
  async function h() {
    try {
      (await navigator.clipboard.writeText(E(e)), i(`Profile summary copied.`));
    } catch {
      i(`Copy was blocked by your browser. You can select and copy the profile details.`);
    }
  }
  async function g() {
    (o(!0), i(``));
    try {
      let { startEmployeeConversation: t } = await f(
          async () => {
            let { startEmployeeConversation: e } = await import(
              `./direct-messages-DSVSbOPz.js`
            ).then((e) => e.t);
            return { startEmployeeConversation: e };
          },
          __vite__mapDeps([6, 1, 2]),
        ),
        n = await t(e.id, l);
      (p(n), u(``), c(!1), i(`Message sent. Continue the conversation in your portal inbox.`));
    } catch (e) {
      i(e instanceof Error ? e.message : `Message could not be sent.`);
    } finally {
      o(!1);
    }
  }
  return (0, O.createPortal)(
    (0, D.jsx)(`div`, {
      className: `employee-profile-backdrop`,
      onClick: (e) => {
        e.target === e.currentTarget && t();
      },
      children: (0, D.jsxs)(`div`, {
        className: `employee-profile-modal`,
        ref: n,
        role: `dialog`,
        "aria-modal": `true`,
        "aria-labelledby": `employee-profile-title`,
        tabIndex: -1,
        children: [
          (0, D.jsxs)(`div`, {
            className: `employee-profile-toolbar`,
            children: [
              (0, D.jsx)(`span`, { id: `employee-profile-title`, children: `Employee profile` }),
              (0, D.jsx)(`button`, {
                type: `button`,
                onClick: t,
                "aria-label": `Close employee profile`,
                children: `Close ×`,
              }),
            ],
          }),
          (0, D.jsxs)(`div`, {
            className: `employee-profile-actions`,
            children: [
              (0, D.jsx)(`button`, {
                type: `button`,
                className: `is-primary`,
                disabled: a,
                onClick: () => {
                  (c((e) => !e), i(``));
                },
                children: `Message`,
              }),
              e.email
                ? (0, D.jsx)(`a`, { href: `mailto:${e.email}`, children: `Email` })
                : (0, D.jsx)(`button`, {
                    type: `button`,
                    disabled: !0,
                    title: `Email is available to signed-in employers when provided`,
                    children: `Email`,
                  }),
              (0, D.jsx)(`button`, {
                type: `button`,
                onClick: () => void h(),
                children: `Copy Summary`,
              }),
              (0, D.jsx)(`button`, {
                type: `button`,
                disabled: a,
                onClick: () => void m(),
                children: a ? `Preparing...` : `Download`,
              }),
            ],
          }),
          r &&
            (0, D.jsx)(`p`, { className: `employee-profile-notice`, role: `status`, children: r }),
          d &&
            (0, D.jsx)(`a`, {
              className: `employee-inbox-link`,
              href: `/employer-dashboard?tab=messages&conversation=${encodeURIComponent(d)}`,
              children: `Open portal messages →`,
            }),
          s &&
            (0, D.jsxs)(`form`, {
              className: `employee-message-composer`,
              onSubmit: (e) => {
                (e.preventDefault(), g());
              },
              children: [
                (0, D.jsxs)(`label`, {
                  htmlFor: `employee-message`,
                  children: [`Message to `, e.fullName],
                }),
                (0, D.jsx)(`textarea`, {
                  id: `employee-message`,
                  value: l,
                  onChange: (e) => u(e.target.value),
                  maxLength: 5e3,
                  required: !0,
                  autoFocus: !0,
                  placeholder: `Introduce yourself and the opportunity...`,
                }),
                (0, D.jsx)(`button`, {
                  type: `submit`,
                  disabled: a || !l.trim(),
                  children: a ? `Sending...` : `Send Message`,
                }),
              ],
            }),
          (0, D.jsx)(k, { candidate: e }),
        ],
      }),
    }),
    document.body,
  );
}
var A = (e) => (e || ``).replace(/<[^>]+>/g, ` `),
  j = {
    role: ``,
    city: ``,
    sector: ``,
    experience: ``,
    skills: ``,
    technical: ``,
    education: ``,
    certification: ``,
    license: ``,
    age: ``,
    keywords: ``,
  },
  M = new Set(
    `a.an.and.are.as.at.be.by.for.from.has.have.in.into.is.it.junior.lead.head.of.on.or.our.senior.should.that.the.their.this.to.we.will.with.you.your`.split(
      `.`,
    ),
  ),
  N = (e) =>
    (e || ``)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}+#]+/gu, ` `)
      .trim(),
  P = (e, t) => !t || N(e).includes(N(t)),
  F = (e, t) =>
    !t ||
    t
      .split(`,`)
      .map((e) => e.trim())
      .filter(Boolean)
      .every((t) => P(e, t)),
  I = (e) => Number(e.match(/\d+(?:\.\d+)?/)?.[0] || 0);
function L(e) {
  let t = N(e);
  return /phd|doctor|post doc/.test(t)
    ? 5
    : /master|mphil|m phil|\bms\b|mba|m sc|msc|emba|mpa|llm|mph|med/.test(t)
      ? 4
      : /bachelor|\bbs\b|bsc|b sc|bba|bcom|\bbe\b|\bba\b|barch|bds|bed|llb|mbbs|pharmd|dpt|dvm|undergrad|associate/.test(
            t,
          )
        ? 3
        : /intermediate|a level|fsc|\bfa\b|ics|icom|diploma|dae|polytechnic|higher secondary/.test(
              t,
            )
          ? 2
          : +!!/matric|o level|igcse|secondary|middle school/.test(t);
}
function R(e) {
  return N(e)
    .split(/\s+/)
    .filter((e) => e.length >= 2 && !M.has(e));
}
function z(e, t, n) {
  return n
    ? e.includes(n)
      ? !0
      : n.length >= 4
        ? t.some((e) => e.startsWith(n) || n.startsWith(e))
        : t.includes(n)
    : !1;
}
function B(e) {
  return Object.fromEntries(Object.keys(j).map((t) => [t, e.get(t) || ``]));
}
function ne(e) {
  if (e.get(`related`) !== `1`) return null;
  let t = {
    jobId: e.get(`jobId`) || ``,
    jobTitle: e.get(`jobTitle`) || e.get(`role`) || ``,
    role: e.get(`role`) || e.get(`jobTitle`) || ``,
    city: e.get(`city`) || ``,
    sector: e.get(`sector`) || ``,
    experience: e.get(`experience`) || ``,
    skills: e.get(`skills`) || ``,
    technical: e.get(`technical`) || ``,
    education: e.get(`education`) || ``,
    certification: e.get(`certification`) || ``,
    age: e.get(`age`) || ``,
    keywords: e.get(`keywords`) || ``,
  };
  return [
    t.jobTitle,
    t.role,
    t.city,
    t.sector,
    t.experience,
    t.skills,
    t.technical,
    t.education,
    t.certification,
    t.keywords,
  ].some((e) => e.trim().length > 0)
    ? t
    : null;
}
function V(e, t) {
  let n = 0,
    r = [],
    i = [
      e.headline,
      ...e.professions.map((e) => e[0] || ``),
      ...e.experiences.map((e) => e[0] || ``),
    ].join(` `),
    a = N(i),
    o = a.split(/\s+/).filter(Boolean),
    s = [
      ...e.skills.flatMap((e) => [e[0] || ``, e[1] || ``]),
      ...e.expertise.flatMap((e) => [A(e[0]), A(e[1])]),
      e.headline,
    ].join(` `),
    c = N(s),
    l = c.split(/\s+/).filter(Boolean),
    u = [e.sector, ...e.professions.map((e) => e[1] || ``)].join(` `),
    d = N(u),
    f = d.split(/\s+/).filter(Boolean),
    p = N(
      [
        e.fullName,
        i,
        e.city,
        u,
        s,
        e.educationLevel,
        ...e.academics.flat(),
        ...e.certifications.flat(),
      ].join(` `),
    ),
    m = p.split(/\s+/).filter(Boolean),
    h = N(t.role || t.jobTitle),
    g = R(h);
  if (h) {
    if (a && (a.includes(h) || h.includes(a))) ((n += 35), r.push(`Role`));
    else if (g.length > 0) {
      let e = g.filter((e) => z(a, o, e) || z(p, m, e));
      if (e.length > 0) {
        let t = e.length / g.length,
          i = g.filter((e) => z(a, o, e)),
          s = Math.round((i.length > 0 ? 30 : 18) * t);
        s > 0 && ((n += Math.max(10, s)), r.push(`Role`));
      }
    }
  }
  let _ = [t.skills, t.technical]
      .join(`,`)
      .split(`,`)
      .map((e) => N(e))
      .filter(Boolean),
    v = [...new Set(_)];
  if (v.length > 0) {
    let e = v.filter((e) => {
      if (c.includes(e) || p.includes(e)) return !0;
      let t = R(e);
      return t.length > 0 && t.some((e) => z(c, l, e));
    });
    if (e.length > 0) {
      let t = e.length / v.length;
      ((n += Math.max(8, Math.round(25 * t))), r.push(`Skills`));
    }
  }
  let y = N(t.sector);
  y &&
    d &&
    (d.includes(y) || y.includes(d)
      ? ((n += 15), r.push(`Sector`))
      : R(y).filter((e) => z(d, f, e)).length > 0 && ((n += 10), r.push(`Sector`)));
  let b = N(t.city);
  b && e.city && P(e.city, b) && ((n += 10), r.push(`City`));
  let x = N(t.education);
  if (x) {
    let t = [
        e.educationLevel,
        ...e.academics.map((e) => [e[0], e[1]].filter(Boolean).join(` `)),
      ].join(` `),
      i = L(x),
      a = L(t);
    ((i > 0 && a >= i) || P(t, x)) && ((n += 8), r.push(`Education`));
  }
  let S = t.experience.trim();
  if (S && e.experienceYears) {
    let t = I(S),
      i = I(e.experienceYears);
    t > 0
      ? i >= t
        ? ((n += 8), r.push(`Experience`))
        : i >= Math.max(0, t - 2) && i > 0 && ((n += 4), r.push(`Experience`))
      : P(e.experienceYears, S) && ((n += 8), r.push(`Experience`));
  }
  let C = t.certification.trim();
  if (C && e.certifications.length > 0) {
    let t = e.certifications.map((e) => [e[0], e[1]].join(` `)).join(` `);
    C.split(`,`)
      .map((e) => N(e))
      .filter(Boolean)
      .some((e) => P(t, e)) && ((n += 6), r.push(`Certification`));
  }
  let w = t.age.match(/\d+/g)?.map(Number) || [];
  w.length > 0 &&
    e.age &&
    Number(e.age) >= w[0] &&
    (w.length < 2 || Number(e.age) <= w[1]) &&
    (n += 4);
  let T = R(t.keywords);
  if (T.length > 0) {
    let e = T.filter((e) => z(p, m, e));
    e.length > 0 &&
      ((n += Math.min(6, Math.max(2, Math.round((e.length / T.length) * 6)))),
      !r.includes(`Keywords`) && r.length < 3 && r.push(`Job Specs`));
  }
  let E = n >= 30 || (r.length >= 2 && n >= 20) ? `top` : n > 0 ? `related` : `none`;
  return { score: n, tier: E, reasons: r };
}
function re(e, t) {
  return e
    .map((e) => ({ candidate: e, match: V(e, t) }))
    .sort((e, t) =>
      t.match.score === e.match.score
        ? t.match.reasons.length === e.match.reasons.length
          ? (t.candidate.updatedAt || ``).localeCompare(e.candidate.updatedAt || ``)
          : t.match.reasons.length - e.match.reasons.length
        : t.match.score - e.match.score,
    );
}
function H(e, t, n = ``, r = ``) {
  let i = [e.headline, ...e.professions.map((e) => e[0]), ...e.experiences.map((e) => e[0])].join(
      ` `,
    ),
    a = [
      e.fullName,
      i,
      e.city,
      e.sector,
      ...e.expertise.flat().map(A),
      ...e.skills.flat(),
      ...e.academics.flat(),
      ...e.certifications.flat(),
    ].join(` `),
    o = N(t.role)
      .split(` `)
      .filter((e) => ![`senior`, `junior`, `lead`, `head`, `of`, `the`, `and`].includes(e)),
    s = t.age.match(/\d+/g)?.map(Number) || [],
    c = !s.length || (!!e.age && Number(e.age) >= s[0] && (s.length < 2 || Number(e.age) <= s[1])),
    l = N(t.education),
    u = e.academics.map((e) => e[0]).join(` `),
    d = L(l);
  return (
    h(n, a) &&
    P(e.city, r) &&
    o.every((e) => P(i, e)) &&
    P(e.city, t.city) &&
    P(e.sector, t.sector) &&
    (!t.experience ||
      (/\d/.test(t.experience)
        ? (I(t.experience) === 0 || !!e.experienceYears) && I(e.experienceYears) >= I(t.experience)
        : P(e.experienceYears, t.experience))) &&
    F(e.skills.map((e) => e[0]).join(` `), t.skills) &&
    F(
      [...e.skills.flatMap((e) => [e[0], e[1]]), ...e.expertise.map((e) => A(e[1]))].join(` `),
      t.technical,
    ) &&
    (!t.education || (d ? L(u) >= d : P(u, t.education))) &&
    F(e.certifications.map((e) => e[0]).join(` `), t.certification) &&
    P(e.license || ``, t.license) &&
    c &&
    t.keywords
      .split(/\s+/)
      .filter(Boolean)
      .every((e) => P(a, e))
  );
}
function U() {
  let [r, i] = (0, S.useState)(() => (a() && o().length > 0 ? `allowed` : `checking`)),
    c = new URLSearchParams(window.location.search),
    f = ne(c),
    [p, h] = (0, S.useState)(v),
    g = (0, S.useRef)(p.length > 0);
  g.current = p.length > 0;
  let x = (0, S.useRef)(null),
    [C, w] = (0, S.useState)(() => p.length === 0),
    [T, E] = (0, S.useState)(``),
    [O, k] = (0, S.useState)(null),
    [A, M] = (0, S.useState)(() => f),
    [N, P] = (0, S.useState)(() => (f ? `` : c.get(`q`) || ``)),
    [F, I] = (0, S.useState)(() => (f ? `` : c.get(`city`) || ``)),
    [L, R] = (0, S.useState)({ query: N, city: F }),
    [z, V] = (0, S.useState)(() => (f ? j : B(c))),
    [U, W] = (0, S.useState)(() => (f ? j : B(c))),
    [G, K] = (0, S.useState)(24);
  (0, S.useEffect)(() => {
    let e = !0;
    async function t() {
      let t = o();
      if (typeof navigator < `u` && navigator.onLine === !1) {
        e && i(a() && t.length > 0 ? `allowed` : `disabled`);
        return;
      }
      let {
        data: { session: n },
      } = await m.auth.getSession().catch(() => ({ data: { session: null } }));
      if (e) {
        if (!n?.user && !a()) i(`disabled`);
        else
          try {
            let t = await u();
            e && i(t.length > 0 ? `allowed` : `disabled`);
          } catch {
            e && i(t.length > 0 ? `allowed` : `disabled`);
          }
      }
    }
    t();
    let n = () => void t();
    return (
      window.addEventListener(`online`, n),
      () => {
        ((e = !1), window.removeEventListener(`online`, n));
      }
    );
  }, []);
  async function q() {
    if (typeof navigator < `u` && navigator.onLine === !1) {
      w(!1);
      return;
    }
    if (x.current && !x.current.signal.aborted) return;
    let e = new AbortController();
    x.current = e;
    let t = e.signal;
    (g.current || E(``), g.current || w(!0));
    try {
      let e = await _(t, (e) => {
        t.aborted || h(e);
      });
      t.aborted || (h(e), k((t) => (t ? e.find((e) => e.id === t.id) || t : null)), E(``), y(e));
    } catch (e) {
      !t?.aborted && !g.current && E(e instanceof Error ? e.message : `Unable to load candidates.`);
    } finally {
      (t?.aborted || w(!1), x.current === e && (x.current = null));
    }
  }
  (0, S.useEffect)(() => {
    if (r !== `allowed`) return;
    q();
    let e = () => {
      navigator.onLine !== !1 && q();
    };
    (window.addEventListener(`online`, e),
      window.addEventListener(b, e),
      window.addEventListener(`hrwala-profile-updated`, e),
      window.addEventListener(`focus`, e));
    let t = setInterval(() => {
      !document.hidden && navigator.onLine !== !1 && e();
    }, 15e3);
    return () => {
      (x.current?.abort(),
        clearInterval(t),
        window.removeEventListener(`online`, e),
        window.removeEventListener(b, e),
        window.removeEventListener(`hrwala-profile-updated`, e),
        window.removeEventListener(`focus`, e));
    };
  }, [r]);
  let J = s(L.query),
    Y = (0, S.useMemo)(() => {
      let e = p.filter((e) => H(e, U, L.query, L.city) || J.some((t) => H(e, U, t, L.city)));
      return A ? re(e, A) : e.map((e) => ({ candidate: e, match: null }));
    }, [p, L, U, A, J]),
    X = (0, S.useMemo)(() => Y.filter((e) => e.match && e.match.score > 0).length, [Y]),
    Z = (0, S.useMemo)(
      () =>
        A
          ? [A.sector, A.city, A.experience, A.education, A.skills, A.technical]
              .map((e) => e.trim())
              .filter(Boolean)
              .slice(0, 5)
          : [],
      [A],
    );
  function Q() {
    M(null);
    let e = new URL(window.location.href);
    e.search && history.replaceState({}, ``, e.pathname);
  }
  (0, S.useEffect)(() => K(24), [L, U, A]);
  let ie = [
      [`role`, `Role`, (e) => [e.headline, ...e.professions.map((e) => e[0] || ``)]],
      [`city`, `City`, (e) => [e.city]],
      [`sector`, `Sector`, (e) => [e.sector]],
      [`experience`, `Experience Range`, (e) => [e.experienceYears]],
    ],
    ae = [
      [`technical`, `Technical Skills`, (e) => e.skills.flatMap((e) => [e[0] || ``, e[1] || ``])],
      [`skills`, `General Skills`, (e) => e.skills.map((e) => e[0] || ``)],
      [`education`, `Minimum Education`, (e) => e.academics.map((e) => e[0] || ``)],
      [`certification`, `Certification`, (e) => e.certifications.map((e) => e[0] || ``)],
      [`license`, `License & Registration`, (e) => [e.license || ``]],
      [`age`, `Age Range`, (e) => [e.age ? `${e.age} years` : ``]],
    ],
    oe = Object.values(z).filter((e) => e.trim().length > 0).length,
    $ = ([t, r, i]) => {
      let a = `Any ${r.toLowerCase()}`,
        o =
          t === `city`
            ? [...(z.city && !e.includes(z.city) ? [z.city] : []), ...e]
            : [
                ...new Set(
                  [
                    z[t],
                    ...p
                      .flatMap((e) => i(e).flatMap((e) => e.split(`,`).map((e) => e.trim())))
                      .filter(Boolean),
                  ].filter(Boolean),
                ),
              ].sort();
      return (0, D.jsxs)(
        `label`,
        {
          children: [
            r,
            (0, D.jsx)(n, {
              label: r,
              value: z[t],
              options: o,
              placeholder: a,
              allowEmptyOption: a,
              customLabel: r.toLowerCase(),
              inputClassName: z[t] ? `is-active` : void 0,
              onChange: (e) => V((n) => ({ ...n, [t]: e })),
            }),
          ],
        },
        t,
      );
    };
  return r === `allowed`
    ? (0, D.jsxs)(`div`, {
        className: `all-jobs-page employee-directory`,
        children: [
          (0, D.jsx)(t, {}),
          (0, D.jsxs)(`main`, {
            className: `all-jobs-main`,
            children: [
              (0, D.jsxs)(`section`, {
                className: `all-jobs-search`,
                children: [
                  (0, D.jsxs)(`div`, {
                    children: [
                      (0, D.jsxs)(`h1`, {
                        children: [`Find Your `, (0, D.jsx)(`span`, { children: `Next Hire` })],
                      }),
                      (0, D.jsxs)(`form`, {
                        className: `jp-search`,
                        onSubmit: (e) => {
                          (e.preventDefault(), R({ query: N, city: F }));
                        },
                        children: [
                          (0, D.jsx)(`input`, {
                            "aria-label": `Role, skill or sector`,
                            placeholder: `AI-ready search: role, skill or sector`,
                            value: N,
                            onChange: (e) => P(e.target.value),
                          }),
                          (0, D.jsx)(l, {
                            value: F,
                            onChange: I,
                            allowRemote: !1,
                            placeholder: `City`,
                          }),
                          (0, D.jsx)(`button`, {
                            type: `submit`,
                            className: `jobs-primary`,
                            children: `Search Candidates`,
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, D.jsx)(`img`, {
                    className: `jobs-search-art`,
                    src: `/assets/job-listings/search-illustration.png`,
                    alt: `Hard hat, blueprint and stethoscope`,
                  }),
                ],
              }),
              (0, D.jsxs)(`div`, {
                className: `all-jobs-body`,
                children: [
                  (0, D.jsx)(d, {
                    coreFields: ie.map($),
                    qualificationFields: ae.map($),
                    keywords: z.keywords,
                    activeCount: oe,
                    onKeywordsChange: (e) => V((t) => ({ ...t, keywords: e })),
                    onApply: () => W({ ...z }),
                    onClear: () => {
                      (V(j), W(j), I(``), P(``), R({ query: ``, city: `` }), Q());
                    },
                  }),
                  (0, D.jsxs)(`section`, {
                    className: `all-jobs-results`,
                    "aria-label": `All candidates`,
                    "aria-busy": C && !p.length,
                    children: [
                      (0, D.jsxs)(`h2`, {
                        children: [`All `, (0, D.jsx)(`span`, { children: `Candidates` })],
                      }),
                      A &&
                        (0, D.jsxs)(`div`, {
                          className: `emp-job-match-banner`,
                          role: `status`,
                          children: [
                            (0, D.jsxs)(`div`, {
                              className: `emp-job-match-info`,
                              children: [
                                (0, D.jsxs)(`strong`, {
                                  children: [
                                    `Showing top matches for: `,
                                    (0, D.jsx)(`span`, { children: A.jobTitle }),
                                  ],
                                }),
                                (0, D.jsx)(`p`, {
                                  children:
                                    X > 0
                                      ? `${X} related ${X === 1 ? `profile` : `profiles`} prioritized at the top based on job specifications.`
                                      : `Showing all available candidates. Profiles matching your job specs automatically rank at the top.`,
                                }),
                                Z.length > 0 &&
                                  (0, D.jsx)(`div`, {
                                    className: `emp-job-match-pills`,
                                    children: Z.map((e) =>
                                      (0, D.jsx)(
                                        `span`,
                                        { className: `emp-job-match-pill`, children: e },
                                        e,
                                      ),
                                    ),
                                  }),
                              ],
                            }),
                            (0, D.jsx)(`button`, {
                              type: `button`,
                              className: `emp-job-match-clear`,
                              onClick: Q,
                              children: `Clear Job Match`,
                            }),
                          ],
                        }),
                      T &&
                        (0, D.jsxs)(`div`, {
                          role: `alert`,
                          children: [
                            (0, D.jsx)(`p`, { children: T }),
                            (0, D.jsx)(`button`, {
                              type: `button`,
                              onClick: () => void q(),
                              children: `Try again`,
                            }),
                          ],
                        }),
                      (0, D.jsxs)(`div`, {
                        className: `all-jobs-grid`,
                        children: [
                          C &&
                            !p.length &&
                            !T &&
                            Array.from({ length: 6 }, (e, t) =>
                              (0, D.jsxs)(
                                `div`,
                                {
                                  className: `employee-card-placeholder`,
                                  "aria-hidden": `true`,
                                  children: [
                                    (0, D.jsx)(`span`, {}),
                                    (0, D.jsx)(`div`, {}),
                                    (0, D.jsx)(`div`, {}),
                                  ],
                                },
                                `placeholder-${t}`,
                              ),
                            ),
                          Y.slice(0, G).map(({ candidate: e, match: t }) =>
                            (0, D.jsx)(
                              ee,
                              {
                                candidate: e,
                                matchBadge:
                                  t && t.score > 0
                                    ? {
                                        label: t.tier === `top` ? `Top Match` : `Related Profile`,
                                        reasons: t.reasons.slice(0, t.tier === `top` ? 3 : 2),
                                        strong: t.tier === `top`,
                                      }
                                    : void 0,
                                onOpen: k,
                              },
                              e.id,
                            ),
                          ),
                        ],
                      }),
                      !C &&
                        !T &&
                        !Y.length &&
                        (0, D.jsx)(`p`, {
                          className: `jobs-empty`,
                          children: p.length
                            ? `No candidates match your search. Try clearing the filters.`
                            : `No public candidate profiles available yet. Candidate accounts appear here automatically.`,
                        }),
                      G < Y.length &&
                        (0, D.jsx)(`button`, {
                          type: `button`,
                          className: `jobs-load-more`,
                          onClick: () => K((e) => e + 24),
                          children: `Load more candidates`,
                        }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          O && (0, D.jsx)(te, { candidate: O, onClose: () => k(null) }),
        ],
      })
    : (0, D.jsxs)(`div`, {
        className: `all-jobs-page employee-directory`,
        children: [
          (0, D.jsx)(t, {}),
          (0, D.jsx)(`main`, {
            className: `all-jobs-main`,
            children: (0, D.jsxs)(`section`, {
              className: `candidate-access-disabled`,
              role: `status`,
              "aria-live": `polite`,
              children: [
                (0, D.jsx)(`strong`, {
                  children:
                    r === `checking` ? `Checking candidate access...` : `Candidate access disabled`,
                }),
                r === `disabled` &&
                  (0, D.jsx)(`p`, {
                    children: `Post at least one job to unlock candidate search.`,
                  }),
              ],
            }),
          }),
        ],
      });
}
export { U as default };
