const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "assets/jspdf.es.min-DMTqWtjs.js",
      "assets/browser-CP6Mlmhy.js",
      "assets/index-DVvFCWxS.js",
      "assets/index-CceuICSx.css",
    ]),
) => i.map((i) => d[i]);
import {
  $t as e,
  N as t,
  P as n,
  S as r,
  Tn as i,
  _n as a,
  at as o,
  bn as s,
  o as c,
  ot as l,
  rt as u,
  st as d,
  tn as f,
  vn as p,
  wn as m,
  x as h,
  xn as g,
  yn as _,
} from "./index-DVvFCWxS.js";
import { t as v } from "./ProfileVideoPlayer-B4gwF_kz.js";
import { n as y } from "./cv-extra-sections-CudWEstB.js";
function b(e, t = ``) {
  let n = e.profile,
    i = n.draft;
  function a(e, t, n) {
    try {
      let n = JSON.parse(i[e] || `null`);
      if (
        Array.isArray(n) &&
        n.length &&
        n.every((e) => e && typeof e == `object` && !Array.isArray(e))
      )
        return n.map((e) => t(e)).filter((e) => e.some((e) => e?.trim()));
    } catch {}
    return n;
  }
  let o = (e) => [
    e.degree || ``,
    e.fieldOfStudy || ``,
    e.institution || ``,
    e.completionYear || e.completionTo || e.completionFrom || ``,
  ];
  return {
    draft: i,
    photoUrl: t || n.photoUrl || e.avatarUrl || ``,
    videoUrl: n.videoUrl || i.videoUrl || void 0,
    academics: a(`academics`, o, n.academics),
    certifications: a(`certifications`, o, n.certifications),
    professions: a(
      `professionEntries`,
      (e) => [e.profession || ``, e.sector || ``, e.experience || ``],
      n.professions,
    ),
    experiences: a(
      `experiences`,
      (e) => [
        e.designation || ``,
        e.organization || ``,
        e.city || ``,
        r(e.from || ``),
        r(e.to || ``),
        h(e.from || ``, e.to || ``),
        e.expertise || ``,
        e.country || ``,
      ],
      n.experiences,
    ),
    expertise: a(`expertiseEntries`, (e) => [e.responsibility || ``, e.details || ``], n.expertise),
    skills: a(
      `skillEntries`,
      (e) => [e.skill || ``, e.tools || ``, e.level || ``, e.practiced || ``, e.company || ``],
      n.skills,
    ),
    readOnly: !0,
  };
}
function x(e, t, n) {
  if (!(e > 0) || !(t >= 1)) return [];
  let r = Math.floor(t),
    i = n
      .map((t) => ({
        top: Math.max(0, Math.floor(t.top)),
        bottom: Math.min(e, Math.ceil(t.bottom)),
      }))
      .filter((e) => e.bottom > e.top && e.bottom - e.top <= r),
    a = [],
    o = 0;
  for (; o < e;) {
    let t = Math.min(e, o + r);
    for (; t < e;) {
      let e = i.filter((e) => e.top > o && e.top < t && e.bottom > t);
      if (!e.length) break;
      t = Math.min(...e.map((e) => e.top));
    }
    ((t = Math.max(o + 1, t)), a.push({ start: o, end: t }), (o = t));
  }
  return a;
}
function S(e) {
  let t = e.ownerDocument,
    n = e.getBoundingClientRect().top,
    r = [],
    i = t.createTreeWalker(e, NodeFilter.SHOW_TEXT),
    a;
  for (; (a = i.nextNode());) {
    if (!a.textContent?.trim()) continue;
    let e = t.createRange();
    e.selectNodeContents(a);
    for (let t of Array.from(e.getClientRects()))
      t.width && t.height && r.push({ top: t.top - n, bottom: t.bottom - n });
  }
  r.sort((e, t) => e.top - t.top);
  let o = r.map((e) => ({ top: e.top - 1, bottom: e.bottom + 1 }));
  return (
    e
      .querySelectorAll(
        `p,li,tr,.candidate-resume-job,.candidate-academic-entry,.candidate-cv-career,.candidate-skillset-item,.candidate-profile-personal dl>div,.candidate-profile-identity,.employee-profile-entry`,
      )
      .forEach((e) => {
        let t = e.getBoundingClientRect();
        t.height && o.push({ top: t.top - n - 1, bottom: t.bottom - n + 1 });
      }),
    e
      .querySelectorAll(`h2,h3,h4,.candidate-exec-subheading,.candidate-cv-field-heading`)
      .forEach((e) => {
        let t = e.getBoundingClientRect();
        if (!t.height) return;
        let i = r.find((e) => e.top >= t.bottom - n - 0.5);
        o.push({ top: t.top - n - 1, bottom: Math.max(t.bottom - n, i?.bottom || 0) + 1 });
      }),
    o
  );
}
var C = m({ profileDocumentPdf: () => j, safeDownloadName: () => D, saveDownload: () => O }),
  w = i(_(), 1),
  T = s(),
  E = p();
function D(e) {
  return (
    e
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, `-`)
      .replace(/[. ]+$/g, ``)
      .trim()
      .slice(0, 100) || `Candidate`
  );
}
function O(e, t) {
  let n = URL.createObjectURL(e),
    r = document.createElement(`a`);
  ((r.href = n),
    (r.download = t),
    document.body.append(r),
    r.click(),
    r.remove(),
    window.setTimeout(() => URL.revokeObjectURL(n), 6e4));
}
function k(e) {
  return j((0, E.jsx)(K, { ...e, onEdit: void 0, exportMode: !0 }));
}
async function A(e, t = 8e3) {
  let n;
  try {
    await Promise.race([
      e.catch(() => {}),
      new Promise((e) => {
        n = setTimeout(e, t);
      }),
    ]);
  } finally {
    n && clearTimeout(n);
  }
}
async function j(e, t = `.candidate-profile-card`) {
  let [{ default: n }, { jsPDF: r }] = await Promise.all([
      c(() => import(`./html2canvas-pro.esm-CBReJiV4.js`), []),
      c(() => import(`./jspdf.es.min-DMTqWtjs.js`).then((e) => e.t), __vite__mapDeps([0, 1, 2, 3])),
    ]),
    i = document.createElement(`div`);
  ((i.className = `candidate-pdf-stage`),
    i.setAttribute(`aria-hidden`, `true`),
    (i.style.cssText = `position:fixed;left:-100000px;top:0;width:850px;background:white;font-family:DashboardPoppins,sans-serif;pointer-events:none;z-index:-1`),
    document.body.append(i));
  let a = (0, w.createRoot)(i);
  try {
    ((0, T.flushSync)(() => a.render(e)),
      i.querySelectorAll(`*`).forEach((e) => {
        e.style.boxSizing = `border-box`;
      }));
    let o = i.querySelector(t);
    if (!o) throw Error(`The profile could not be prepared for download. Please try again.`);
    (Object.assign(o.style, { border: `0`, borderRadius: `0`, boxShadow: `none`, padding: `0` }),
      await A(document.fonts.ready),
      await Promise.all(
        Array.from(i.querySelectorAll(`img`)).map((e) =>
          typeof e.decode == `function` ? A(e.decode()) : Promise.resolve(),
        ),
      ));
    let s = [],
      c = await n(i, {
        scale: Math.min(
          2,
          16384 / Math.max(1, i.scrollHeight),
          Math.sqrt(16e6 / (850 * Math.max(1, i.scrollHeight))),
        ),
        imageTimeout: 8e3,
        useCORS: !0,
        backgroundColor: `#ffffff`,
        windowWidth: 1600,
        windowHeight: 1e3,
        logging: !1,
        onclone: (e, t) => {
          s = S(t);
        },
      }),
      l = new r({ unit: `mm`, format: `a4`, compress: !0 }),
      u = c.width / 850,
      d = (277 / 186) * c.width,
      f = x(
        c.height,
        d,
        s.map((e) => ({ top: e.top * u, bottom: e.bottom * u })),
      );
    for (let [e, { start: t, end: n }] of f.entries()) {
      let r = document.createElement(`canvas`);
      ((r.width = c.width),
        (r.height = n - t),
        r.getContext(`2d`).drawImage(c, 0, t, c.width, r.height, 0, 0, r.width, r.height),
        e && l.addPage(),
        l.addImage(
          r.toDataURL(`image/jpeg`, 0.95),
          `JPEG`,
          12,
          8,
          186,
          (r.height / r.width) * 186,
        ));
    }
    return l.output(`blob`);
  } finally {
    (a.unmount(), i.remove());
  }
}
async function ee(e) {
  O(await k(e), `${D(e.draft.fullName || `Candidate`)}-Profile.pdf`);
}
async function M(e, t = ``, n = `profile`) {
  if (n === `cv`) {
    if (!e.cvPath) throw Error(`Submitted CV is unavailable.`);
    let { data: t, error: n } = await a.storage.from(`hrwala-application-cvs`).download(e.cvPath);
    if (n || !t) throw Error(`Submitted CV could not be downloaded.`);
    return t;
  }
  return k(b(e, t));
}
async function N(e, t, n, r = !1) {
  if (e.length === 1 && !r) {
    let r = e[0];
    return (O(await M(r, t(r)), `${D(r.candidateName)}-Profile.pdf`), n(1), 0);
  }
  let { zipSync: i, strToU8: a } = await c(async () => {
      let { zipSync: e, strToU8: t } = await import(`./browser-CP6Mlmhy.js`);
      return { zipSync: e, strToU8: t };
    }, []),
    o = {},
    s = [];
  for (let [r, i] of e.entries()) {
    try {
      let e = await M(i, t(i)),
        n = `${r + 1}-${D(i.candidateName)}-${D(i.jobTitle)}-Profile.pdf`;
      o[n] = new Uint8Array(await e.arrayBuffer());
    } catch (e) {
      s.push(
        `${i.candidateName} (${i.jobTitle}): ${e instanceof Error ? e.message : `Download failed`}`,
      );
    }
    n(r + 1);
  }
  if (!Object.keys(o).length) throw Error(`No files could be downloaded. Please try again.`);
  s.length &&
    (o[`DOWNLOAD_ERRORS.txt`] = a(
      s.join(`
`),
    ));
  let l = i(o, { level: 0 });
  return (
    O(new Blob([new Uint8Array(l)], { type: `application/zip` }), `Selected-Candidates.zip`),
    s.length
  );
}
async function P(e) {
  let t = /\.(pdf|docx|doc)$/i.exec(e.cvPath || ``)?.[1].toLowerCase() || `pdf`;
  O(await M(e, ``, `cv`), `${D(e.candidateName)}-CV.${t}`);
}
var F = /^(?:executive|professional)?\s*(?:profile|summary)$|objective|about me/i,
  I = /^[^.;:]{2,70}\s+at\s+[^.;:]{2,70}\.?$/i,
  L = /^key skills\s*:\s*(.+)$/i,
  R =
    /^(?:led|increased|reduced|raised|cut|improved|grew|saved|generated|achieved|launched|built|introduced|delivered|managed|oversaw|directed|spearheaded|established|drove)\b/i;
function z(e) {
  let t = e
    .replace(/\s+/g, ` `)
    .replace(/\s+([,.;:!?])/g, `$1`)
    .trim();
  return t
    ? (/[.!?]["')\]]*$/.test(t) ||
        ((t = t
          .replace(
            /\s+(?:with\s+a\s+proven|with\s+an?|and\s+a|in|of|at|to|for|with|and|or|the|a|an|across|from|by|into|including)\s*$/i,
            ``,
          )
          .trim()),
        (t = t.replace(/[,;:\-–—]+$/, ``).trim()),
        t && !/[.!?]["')\]]*$/.test(t) && (t = `${t}.`)),
      t)
    : ``;
}
function B({ text: e }) {
  let t = e
      .split(/\r?\n/)
      .flatMap((e) => e.split(/\s*\|\s*(?=[•●▪◦]\s*)/))
      .map((e) => e.trim())
      .filter(Boolean),
    n = /^(?:[•●▪◦*\-]\s*|\d+[.)]\s+)/,
    r = ``,
    i = [],
    a = [],
    o = [];
  for (let e of t) {
    let t = n.test(e),
      s = z(t ? e.replace(n, ``) : e);
    if (!s) continue;
    let c = L.exec(s);
    if (c)
      for (let e of c[1].split(/[;|]+/)) {
        let t = e.replace(/\.+$/, ``).trim();
        t && !o.some((e) => e.toLowerCase() === t.toLowerCase()) && o.push(t);
      }
    else
      !r && !i.length && !a.length && !t && I.test(s) && s.split(/\s+/).length <= 14
        ? (r = s.replace(/\.$/, ``))
        : t || (R.test(s) && /\d/.test(s))
          ? a.push(s)
          : i.push(s);
  }
  let s = [];
  if (i.length === 1) s.push(i[0]);
  else if (i.length === 2) s.push(i.join(` `));
  else if (i.length > 2) {
    let e = Math.ceil(i.length / 2);
    (s.push(i.slice(0, e).join(` `)), s.push(i.slice(e).join(` `)));
  }
  return (0, E.jsxs)(`div`, {
    className: `candidate-cv-copy is-executive`,
    children: [
      r && (0, E.jsx)(`p`, { className: `candidate-exec-lead`, children: r }),
      s.length > 0 &&
        (0, E.jsx)(`div`, {
          className: `candidate-exec-overview`,
          children: s.map((e, t) => (0, E.jsx)(`p`, { children: e }, t)),
        }),
      a.length > 0 &&
        (0, E.jsxs)(`div`, {
          className: `candidate-exec-block`,
          children: [
            (0, E.jsx)(`span`, {
              className: `candidate-exec-subheading`,
              children: `Key Highlights`,
            }),
            (0, E.jsx)(`ul`, {
              className: `candidate-exec-highlights`,
              children: a.map((e, t) => (0, E.jsx)(`li`, { children: e }, t)),
            }),
          ],
        }),
      o.length > 0 &&
        (0, E.jsxs)(`div`, {
          className: `candidate-exec-block`,
          children: [
            (0, E.jsx)(`span`, { className: `candidate-exec-subheading`, children: `Key Skills` }),
            (0, E.jsx)(`div`, {
              className: `candidate-exec-skills`,
              children: o.map((e, t) =>
                (0, E.jsx)(`span`, { className: `candidate-exec-skill-pill`, children: e }, t),
              ),
            }),
          ],
        }),
    ],
  });
}
function te({ text: e, title: n, paragraph: r = !1 }) {
  if (/<(?:p|div|ul|ol|li|strong|b|span|h[1-6])(?:\s|>)/i.test(e))
    return (0, E.jsx)(`div`, {
      className: `candidate-cv-copy`,
      children: (0, E.jsx)(t, {
        html: e,
        alignYearColumns: /^creations?\s*(?:&|and)\s*innovations?$/i.test(n),
      }),
    });
  if (r)
    return (0, E.jsx)(`div`, {
      className: `candidate-cv-copy is-paragraph`,
      children: e
        .split(/\r?\n\s*\r?\n/)
        .filter((e) => e.trim())
        .map((e, t) =>
          (0, E.jsx)(
            `p`,
            {
              children: e
                .split(/\r?\n/)
                .map((e) => e.replace(/^\s*[•●▪◦*\-]\s*/, ``).trim())
                .filter(Boolean)
                .join(` `),
            },
            t,
          ),
        ),
    });
  if (F.test(n)) return (0, E.jsx)(B, { text: e });
  let i = e
      .split(/\r?\n/)
      .flatMap((e) => e.split(/\s*\|\s*(?=[•●▪◦]\s*)/))
      .map((e) => e.trim())
      .filter(Boolean),
    a = /^(?:[•●▪◦*\-]\s*|\d+[.)]\s+)/,
    o = [];
  for (let e of i) {
    let t = a.test(e),
      n = o.at(-1);
    t && n?.list
      ? n.values.push(e.replace(a, ``))
      : !t && n?.list && !e.includes(`|`)
        ? (n.values[n.values.length - 1] += ` ` + e)
        : o.push({ list: t, values: [t ? e.replace(a, ``) : e] });
  }
  return (0, E.jsx)(`div`, {
    className: `candidate-cv-copy${/competenc/i.test(n) ? ` is-competencies` : ``}`,
    children: o.map((e, t) =>
      e.list
        ? (0, E.jsx)(
            `ul`,
            { children: e.values.map((e, t) => (0, E.jsx)(`li`, { children: e }, t)) },
            t,
          )
        : e.values.map((e, r) => {
            let i = e.split(/\s*\|\s*/).filter(Boolean);
            if (/^early career$/i.test(n) && i.length >= 3) {
              let e = i.at(-1)?.trim() || ``,
                n = /^(?:19|20)\d{2}$/.test(e) ? `Year ${e}` : e;
              return (0, E.jsxs)(
                `div`,
                {
                  className: `candidate-cv-career`,
                  children: [
                    (0, E.jsxs)(`div`, {
                      children: [
                        (0, E.jsx)(`h3`, { children: i[0] }),
                        (0, E.jsx)(`p`, { children: i.slice(1, -1).join(` · `) }),
                      ],
                    }),
                    (0, E.jsx)(`span`, { children: n }),
                  ],
                },
                `${t}-${r}`,
              );
            }
            return (0, E.jsx)(`p`, { children: e }, `${t}-${r}`);
          }),
    ),
  });
}
function V(e) {
  let t = e?.trim() || ``;
  return t ? (/\byear\b/i.test(t) ? t : `Year ${t}`) : ``;
}
function H({ title: e, subtitle: t, detail: n, year: r }) {
  let i = e?.trim() || ``,
    a = t?.trim() || ``,
    o = n?.trim() || ``,
    s = r?.trim() || ``;
  return !i && !a && !o && !s
    ? null
    : (0, E.jsxs)(`article`, {
        className: `candidate-academic-entry`,
        children: [
          (0, E.jsx)(`div`, {
            className: `candidate-academic-qualification`,
            children:
              (i || a) &&
              (0, E.jsxs)(`h3`, {
                children: [
                  i && (0, E.jsx)(`strong`, { children: i }),
                  i &&
                    a &&
                    (0, E.jsx)(`span`, {
                      className: `candidate-academic-separator`,
                      "aria-hidden": `true`,
                      children: ` · `,
                    }),
                  a && (0, E.jsx)(`span`, { children: a }),
                ],
              }),
          }),
          (0, E.jsx)(`div`, {
            className: `candidate-academic-detail`,
            children: o ? (0, E.jsx)(`p`, { children: o }) : null,
          }),
          (0, E.jsx)(`div`, {
            className: `candidate-academic-year`,
            children: s
              ? (0, E.jsx)(`span`, { className: `candidate-academic-year-value`, children: V(s) })
              : null,
          }),
        ],
      });
}
function ne({ rows: e, extraContent: t }) {
  let n = e.filter((e) => e.some((e) => e?.trim()));
  return !n.length && !t
    ? null
    : (0, E.jsxs)(`section`, {
        className: `candidate-profile-section candidate-profile-academics`,
        "aria-label": `Academics`,
        children: [
          (0, E.jsx)(`h2`, { children: `Academics` }),
          n.map((e, t) =>
            (0, E.jsx)(H, { title: e[0], subtitle: e[1], detail: e[2], year: e[3] }, t),
          ),
          t,
        ],
      });
}
var U = i(g(), 1),
  re = `approved-2026-12-13`,
  W = (e) => e?.trim() || ``;
function G(e) {
  return e
    .trim()
    .toLowerCase()
    .replace(/^(?:no\.?|number)\s+of\s+dependents$/, `number of dependents`)
    .replace(/^dependents$/, `number of dependents`);
}
function ie({ rows: e, extraContent: t }) {
  let n = e.filter((e) => e.some((e) => e?.trim()));
  return !n.length && !t
    ? null
    : (0, E.jsxs)(`section`, {
        className: `candidate-profile-section candidate-profile-certifications`,
        "aria-label": `Certifications`,
        children: [
          (0, E.jsx)(`h2`, { children: `Certifications` }),
          n.map((e, t) =>
            (0, E.jsx)(H, { title: e[0], subtitle: e[1], detail: e[2], year: e[3] }, t),
          ),
          t,
        ],
      });
}
function K(e) {
  let {
      draft: r,
      photoUrl: i,
      videoUrl: a,
      academics: s,
      certifications: c,
      professions: f,
      experiences: p,
      expertise: m,
      skills: h,
      onEdit: g,
      headerActions: _,
      readOnly: b = !1,
      exportMode: x = !1,
      hideActions: S = !1,
    } = e,
    [C, w] = (0, U.useState)(!1),
    [T, D] = (0, U.useState)(``);
  async function O() {
    (w(!0), D(``));
    try {
      await ee(e);
    } catch (e) {
      D(e instanceof Error ? e.message : `Profile download failed. Please try again.`);
    } finally {
      w(!1);
    }
  }
  let k = W(r.fullName),
    A =
      r.fullName
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((e) => e[0])
        .join(``)
        .toUpperCase() || `HR`,
    j = [
      p[0]?.[0] || f[0]?.[0] || r.headline,
      ...f.map((e) => e[1]).filter(Boolean),
      r.sector,
    ].filter(Boolean),
    M = Array.from(new Set(j)).join(` • `),
    N = d(r.contact || ``, r.contactCountry || r.country || `PK`),
    P = r.email?.trim() || ``,
    F = [
      [`Gender`, r.gender],
      [`CNIC`, l(r.cnic || ``)],
      [`Date of birth`, o(r.dob || ``)],
      [`Age`, u(r.dob || ``) || r.age],
      [`Marital Status`, r.maritalStatus],
      [`Number of Dependents`, r.dependents],
    ].filter(([, e]) => e?.trim()),
    I = p.filter((e) => e.some((e) => e?.trim())),
    L = h.filter((e) => e.some((e) => e?.trim())),
    R = m.slice(I.length).filter((e) => e.some((e) => n(e || ``).trim())),
    z = (e) =>
      /^(?:executive|professional)?\s*(?:profile|summary)$|objective|about me/i.test(e)
        ? `executive`
        : /^creations?\s*(?:&|and)\s*innovations?$/i.test(e)
          ? `innovations`
          : /competenc|skills?|tools|proficiency/i.test(e)
            ? `core`
            : /early career|work history|employment|job title|designation|employer|company/i.test(e)
              ? `experience`
              : /certificat|training.*achievement|licenses?/i.test(e)
                ? `certifications`
                : /academic|education|degree|institution|university|college|graduation|field of study/i.test(
                      e,
                    )
                  ? `academics`
                  : /address|additional (?:cv )?information|personal|contact|phone|email|linkedin|nationality|marital|dependents?|passport|gender|birth|cnic|languages?|interests?|hobbies|references?/i.test(
                        e,
                      )
                    ? `personal`
                    : `expertise`,
    B = y(r)
      .filter((e) => e.fields.some((e) => n(e.value).trim()))
      .flatMap((e) =>
        /^additional (?:cv )?information$/i.test(e.title)
          ? e.fields
              .filter((e) => n(e.value).trim())
              .map((t) => ({ ...e, id: `${e.id}-${t.id}`, title: t.label, fields: [t], flat: !0 }))
          : [{ ...e, flat: !1 }],
      ),
    K = B.filter((e) => e.flat && z(e.title) === `personal`).flatMap((e) => e.fields);
  for (let e of K) {
    let t = G(e.label);
    !F.some(([n, r]) => {
      let i = G(n || ``);
      return !(
        i !== t ||
        (i !== `marital status` && i !== `number of dependents` && r?.trim() !== e.value.trim())
      );
    }) &&
      ![r.city, r.address2].some((t) => t?.trim() === e.value.trim()) &&
      F.push([e.label, e.value]);
  }
  function q(e) {
    let t = e === `certifications` || e === `academics`;
    return B.filter((t) => z(t.title) === e && !(t.flat && e === `personal`)).map((r) =>
      (0, E.jsxs)(
        `div`,
        {
          className: `candidate-profile-cv-section candidate-cv-subsection candidate-cv-group-${e}${t ? ` is-credential-subsection` : ``}`,
          children: [
            !t &&
              !r.flat &&
              !/^(?:executive profile|summary|professional summary|profile|core competencies|core technology based competencies|areas of expertise|experience & expertise|creations?\s*(?:&|and)\s*innovations?)$/i.test(
                r.title,
              ) &&
              (0, E.jsx)(`h3`, { className: `candidate-cv-subsection-title`, children: r.title }),
            r.fields
              .filter((e) => e.value.trim())
              .map((i) => {
                if (t) {
                  if (i.label !== `Details` && !/<(?:ul|ol|li)\b/i.test(i.value)) {
                    let e = /\|\s*((?:19|20)\d{2})\s*$/.exec(i.label)?.[1] || ``,
                      t = i.label.replace(/\s*\|\s*(?:19|20)\d{2}\s*$/, ``).trim(),
                      r = n(i.value).trim();
                    if (!/^\s*(?:[•●▪◦*\-]\s*|\d+[.)]\s+)/m.test(r)) {
                      let n = e ? `` : /\|\s*((?:19|20)\d{2})\s*$/.exec(r)?.[1] || ``,
                        a = (n ? r.replace(/\s*\|\s*(?:19|20)\d{2}\s*$/, ``) : r)
                          .replace(/\s+/g, ` `)
                          .trim();
                      return (0, E.jsx)(H, { title: t, detail: a, year: e || n }, i.id);
                    }
                  }
                  if (i.label === `Details` && !/<(?:ul|ol|li)\b/i.test(i.value)) {
                    let e = n(i.value)
                      .split(/\r?\n/)
                      .map((e) => e.trim())
                      .filter(Boolean);
                    if (e.length > 0 && e.every((e) => e.includes(`|`)))
                      return (0, E.jsx)(
                        `div`,
                        {
                          className: `candidate-credential-lines`,
                          children: e.map((e, t) => {
                            let n = e.split(/\s*\|\s*/).filter(Boolean),
                              r = n.at(-1) || ``,
                              a = /^(?:year\s+)?(?:19|20)\d{2}$/i.test(r),
                              o = a ? r : ``,
                              s = a ? n.slice(0, -1) : n;
                            return (0, E.jsx)(
                              H,
                              { title: s[0] || ``, detail: s.slice(1).join(` · `), year: o },
                              `${i.id}-${t}`,
                            );
                          }),
                        },
                        i.id,
                      );
                  }
                }
                return (0, E.jsxs)(
                  `div`,
                  {
                    className: `candidate-resume-extra-field`,
                    children: [
                      i.label !== `Details` &&
                        (0, E.jsxs)(`div`, {
                          className: `candidate-cv-field-heading`,
                          children: [
                            (0, E.jsx)(`h3`, {
                              children: i.label.replace(/\s*\|\s*(?:19|20)\d{2}\s*$/, ``),
                            }),
                            /\|\s*((?:19|20)\d{2})\s*$/.exec(i.label)?.[1] &&
                              (0, E.jsx)(`span`, {
                                children: V(/\|\s*((?:19|20)\d{2})\s*$/.exec(i.label)[1]),
                              }),
                          ],
                        }),
                      (0, E.jsx)(te, {
                        text: i.value,
                        title: r.title,
                        paragraph: e === `expertise`,
                      }),
                    ],
                  },
                  i.id,
                );
              }),
          ],
        },
        r.id,
      ),
    );
  }
  return (0, E.jsxs)(`section`, {
    className: `candidate-profile-card candidate-profile-resume`,
    "aria-label": `Profile`,
    "data-profile-layout": re,
    "data-node-id": `709:1119`,
    children: [
      (0, E.jsxs)(`header`, {
        className: `candidate-profile-identity`,
        children: [
          (0, E.jsxs)(`div`, {
            className: `candidate-profile-person`,
            children: [
              i
                ? (0, E.jsx)(`img`, {
                    className: `candidate-profile-photo`,
                    src: i,
                    alt: `${k} profile`,
                  })
                : (0, E.jsx)(`div`, {
                    className: `candidate-profile-initials`,
                    "aria-label": `Profile photo not provided`,
                    children: A,
                  }),
              (0, E.jsxs)(`div`, {
                className: `candidate-profile-name`,
                children: [
                  (0, E.jsxs)(`div`, {
                    className: `candidate-profile-title-row`,
                    children: [
                      (0, E.jsx)(`h1`, { children: k }),
                      !x &&
                        !S &&
                        (0, E.jsxs)(`div`, {
                          className: `candidate-profile-quick-actions`,
                          children: [
                            (0, E.jsx)(`button`, {
                              type: `button`,
                              title: C ? `Preparing download...` : `Download profile`,
                              "aria-label": C ? `Preparing download` : `Download profile`,
                              disabled: C,
                              onClick: () => void O(),
                              children: (0, E.jsx)(`svg`, {
                                width: `18`,
                                height: `18`,
                                viewBox: `0 0 24 24`,
                                fill: `none`,
                                stroke: `currentColor`,
                                strokeWidth: `1.8`,
                                strokeLinecap: `round`,
                                strokeLinejoin: `round`,
                                "aria-hidden": `true`,
                                children: (0, E.jsx)(`path`, {
                                  d: `M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4`,
                                }),
                              }),
                            }),
                            _,
                            !b &&
                              g &&
                              (0, E.jsx)(`button`, {
                                type: `button`,
                                title: `Edit profile`,
                                "aria-label": `Edit profile`,
                                onClick: g,
                                children: (0, E.jsx)(`svg`, {
                                  width: `18`,
                                  height: `18`,
                                  viewBox: `0 0 24 24`,
                                  fill: `none`,
                                  stroke: `currentColor`,
                                  strokeWidth: `1.8`,
                                  strokeLinecap: `round`,
                                  strokeLinejoin: `round`,
                                  "aria-hidden": `true`,
                                  children: (0, E.jsx)(`path`, {
                                    d: `m15 4 5 5M4 20l5-1L21 7a2.1 2.1 0 0 0-5-5L4 14z`,
                                  }),
                                }),
                              }),
                          ],
                        }),
                    ],
                  }),
                  M &&
                    (0, E.jsx)(`p`, { className: `candidate-profile-headline-tags`, children: M }),
                  (0, E.jsxs)(`div`, {
                    className: `candidate-profile-contact`,
                    children: [
                      (N || P) &&
                        (0, E.jsxs)(`p`, {
                          className: `candidate-profile-contact-line`,
                          children: [
                            N &&
                              (0, E.jsxs)(`span`, {
                                className: `candidate-profile-contact-item`,
                                children: [
                                  (0, E.jsx)(`strong`, { children: `Contact:` }),
                                  ` `,
                                  (0, E.jsx)(`a`, {
                                    href: `tel:${N.replace(/\s/g, ``)}`,
                                    children: N,
                                  }),
                                ],
                              }),
                            N &&
                              P &&
                              (0, E.jsx)(`span`, {
                                className: `candidate-profile-contact-separator`,
                                "aria-hidden": `true`,
                                children: `•`,
                              }),
                            P &&
                              (0, E.jsx)(`a`, {
                                href: `mailto:${P}`,
                                "aria-label": `Email ${P}`,
                                children: P,
                              }),
                          ],
                        }),
                      (r.city?.trim() || r.address2?.trim()) &&
                        (0, E.jsxs)(`p`, {
                          className: `candidate-profile-address-line`,
                          children: [
                            r.city?.trim() &&
                              (0, E.jsxs)(`span`, {
                                children: [
                                  (0, E.jsx)(`strong`, { children: `Address 1:` }),
                                  ` `,
                                  [r.country?.trim(), r.city.trim()].filter(Boolean).join(` · `),
                                ],
                              }),
                            r.address2?.trim() &&
                              (0, E.jsxs)(`span`, {
                                children: [
                                  (0, E.jsx)(`strong`, { children: `Address 2:` }),
                                  ` `,
                                  [r.country2?.trim(), r.address2.trim()]
                                    .filter(Boolean)
                                    .join(` · `),
                                ],
                              }),
                          ],
                        }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          a &&
            !x &&
            (0, E.jsx)(`div`, {
              className: `candidate-profile-header-video`,
              children: (0, E.jsx)(v, {
                src: a,
                label: `${k} profile video`,
                className: `candidate-profile-video-preview`,
              }),
            }),
        ],
      }),
      T && (0, E.jsx)(`p`, { role: `alert`, children: T }),
      B.some((e) => z(e.title) === `executive`) &&
        (0, E.jsxs)(`section`, {
          className: `candidate-profile-section`,
          "aria-label": `Executive Profile`,
          children: [(0, E.jsx)(`h2`, { children: `Executive Profile` }), q(`executive`)],
        }),
      B.some((e) => z(e.title) === `innovations`) &&
        (0, E.jsxs)(`section`, {
          className: `candidate-profile-section`,
          "aria-label": `Creations & Innovations`,
          children: [(0, E.jsx)(`h2`, { children: `Creations & Innovations` }), q(`innovations`)],
        }),
      L.length > 0 &&
        (0, E.jsxs)(`section`, {
          className: `candidate-profile-section candidate-profile-skillset-sec`,
          "aria-label": `Skill Set`,
          children: [
            (0, E.jsx)(`h2`, { children: `Skill Set` }),
            (0, E.jsx)(`div`, {
              className: `candidate-skillset-list`,
              children: L.map((e, t) => {
                let n = (e[0] || ``)
                    .split(`,`)
                    .map((e) => e.trim())
                    .filter(Boolean),
                  r = e[1]?.trim(),
                  i = e[2]?.trim(),
                  a = e[3]?.trim(),
                  o = e[4]?.trim(),
                  s = [
                    ...(i ? [[`Skills Level`, i]] : []),
                    ...(a ? [[`Years Practiced`, a]] : []),
                    ...(r ? [[`Tools`, r]] : []),
                    ...(o ? [[`Companies`, o]] : []),
                  ];
                return (0, E.jsxs)(
                  `article`,
                  {
                    className: `candidate-skillset-item`,
                    children: [
                      n.length > 0 &&
                        (0, E.jsx)(`ul`, {
                          className: `candidate-skillset-bullets${n.length === 1 ? ` is-single` : ``}`,
                          children: n.map((e, t) => (0, E.jsx)(`li`, { children: e }, t)),
                        }),
                      s.length > 0 &&
                        (0, E.jsx)(`p`, {
                          className: `candidate-skillset-meta`,
                          children: s.map(([e, t], n) =>
                            (0, E.jsxs)(
                              `span`,
                              {
                                children: [
                                  n > 0 &&
                                    (0, E.jsx)(`span`, {
                                      className: `candidate-skillset-dot`,
                                      "aria-hidden": `true`,
                                      children: ` · `,
                                    }),
                                  (0, E.jsxs)(`strong`, { children: [e, `:`] }),
                                  ` `,
                                  t,
                                ],
                              },
                              e,
                            ),
                          ),
                        }),
                    ],
                  },
                  t,
                );
              }),
            }),
          ],
        }),
      B.some((e) => z(e.title) === `core`) &&
        (0, E.jsxs)(`section`, {
          className: `candidate-profile-section candidate-profile-competencies-sec`,
          "aria-label": `Core Competencies`,
          children: [(0, E.jsx)(`h2`, { children: `Core Competencies` }), q(`core`)],
        }),
      (I.length > 0 || r.experienceYears?.trim() || B.some((e) => z(e.title) === `experience`)) &&
        (0, E.jsxs)(`section`, {
          className: `candidate-profile-section candidate-profile-experience`,
          "aria-label": `Professional Experience`,
          children: [
            (0, E.jsx)(`h2`, { children: `Professional Experience` }),
            !I.length &&
              r.experienceYears?.trim() &&
              (0, E.jsxs)(`p`, {
                className: `candidate-resume-description`,
                children: [
                  (0, E.jsx)(`strong`, { children: `Total experience:` }),
                  ` `,
                  r.experienceYears.trim(),
                ],
              }),
            I.length
              ? I.map((e, r) => {
                  let i = [e[7]?.trim(), e[2]?.trim()].filter(Boolean).join(` · `),
                    a = i ? ` (${i})` : ``,
                    o = [e[3], e[4]].filter(Boolean).join(` – `),
                    s = e[5]?.trim() ? ` · ${e[5].trim()}` : ``,
                    c = m[r]?.[0] || ``,
                    l = m[r]?.[1] || ``,
                    u = !!(n(c).trim() || l.trim());
                  return (0, E.jsxs)(
                    `article`,
                    {
                      className: `candidate-resume-job`,
                      children: [
                        (0, E.jsxs)(`div`, {
                          className: `candidate-resume-job-heading`,
                          children: [
                            (0, E.jsxs)(`div`, {
                              className: `candidate-resume-job-identity`,
                              children: [
                                e[0]?.trim() && (0, E.jsx)(`h3`, { children: e[0].trim() }),
                                (e[1]?.trim() || a) &&
                                  (0, E.jsxs)(`p`, {
                                    className: `candidate-resume-job-company`,
                                    children: [e[1]?.trim(), a],
                                  }),
                              ],
                            }),
                            (o || s) &&
                              (0, E.jsxs)(`div`, {
                                className: `candidate-resume-job-dates`,
                                children: [
                                  (0, E.jsx)(`span`, {
                                    children: /^(?:19|20)\d{2}$/.test(o.trim()) ? V(o) : o,
                                  }),
                                  e[5]?.trim() && (0, E.jsx)(`small`, { children: e[5].trim() }),
                                ],
                              }),
                          ],
                        }),
                        u &&
                          (0, E.jsxs)(`div`, {
                            className: `candidate-resume-description`,
                            children: [
                              n(c).trim() ? (0, E.jsx)(t, { html: c }) : null,
                              l.trim() ? (0, E.jsx)(`p`, { children: l.trim() }) : null,
                            ],
                          }),
                      ],
                    },
                    r,
                  );
                })
              : null,
            q(`experience`),
          ],
        }),
      (R.length > 0 || B.some((e) => z(e.title) === `expertise`)) &&
        (0, E.jsxs)(`section`, {
          className: `candidate-profile-section candidate-profile-expertise`,
          "aria-label": `Areas of Expertise`,
          children: [
            (0, E.jsx)(`h2`, { children: `Areas of Expertise` }),
            R.map((e, r) =>
              (0, E.jsxs)(
                `div`,
                {
                  className: `candidate-resume-extra-field`,
                  children: [
                    n(e[0] || ``).trim() ? (0, E.jsx)(t, { html: e[0] }) : null,
                    e[1]?.trim() ? (0, E.jsx)(`p`, { children: e[1].trim() }) : null,
                  ],
                },
                r,
              ),
            ),
            q(`expertise`),
          ],
        }),
      (0, E.jsx)(ne, {
        rows: s,
        extraContent: B.some((e) => z(e.title) === `academics`) ? q(`academics`) : void 0,
      }),
      (0, E.jsx)(ie, {
        rows: c,
        extraContent: B.some((e) => z(e.title) === `certifications`) ? q(`certifications`) : void 0,
      }),
      (F.length > 0 || B.some((e) => !e.flat && z(e.title) === `personal`)) &&
        (0, E.jsxs)(`section`, {
          className: `candidate-profile-section candidate-profile-personal`,
          "aria-label": `Personal Details`,
          children: [
            (0, E.jsx)(`h2`, { children: `Personal Details` }),
            F.length > 0 &&
              (0, E.jsx)(`dl`, {
                children: F.map(([e, t]) =>
                  (0, E.jsxs)(
                    `div`,
                    {
                      children: [
                        (0, E.jsx)(`dt`, { children: e }),
                        (0, E.jsx)(`dd`, { children: W(t) }),
                      ],
                    },
                    e,
                  ),
                ),
              }),
            q(`personal`),
          ],
        }),
    ],
  });
}
var q = `hrwala-candidate-directory`,
  J = `hrwala-candidates-updated`,
  Y = `hrwala-employee-cards-v1`;
function ae() {
  try {
    let e = sessionStorage.getItem(Y) || localStorage.getItem(Y),
      t = JSON.parse(e || `null`);
    return !t ||
      !Array.isArray(t.records) ||
      ((typeof navigator > `u` || navigator.onLine !== !1) && Date.now() - t.savedAt > 36e5)
      ? []
      : t.records.filter(
          (e) =>
            e &&
            typeof e.id == `string` &&
            typeof e.fullName == `string` &&
            [
              e.academics,
              e.certifications,
              e.professions,
              e.experiences,
              e.expertise,
              e.skills,
            ].every(Array.isArray),
        );
  } catch {
    return [];
  }
}
function oe(e) {
  try {
    let t = e.map((e) => ({
        ...e,
        email: ``,
        contact: ``,
        dob: ``,
        cnic: ``,
        address2: ``,
        country2: ``,
        cvSections: void 0,
      })),
      n = JSON.stringify({ savedAt: Date.now(), records: t });
    sessionStorage.setItem(Y, n);
    try {
      let e = t.slice(0, 200).map((e) => ({
        ...e,
        photoUrl:
          e.photoUrl && e.photoUrl.startsWith(`data:`) && e.photoUrl.length > 35e3
            ? ``
            : e.photoUrl,
      }));
      localStorage.setItem(Y, JSON.stringify({ savedAt: Date.now(), records: e }));
    } catch {}
  } catch {}
}
function X(e, t = ``) {
  let n = e;
  if (typeof e == `string`)
    try {
      n = JSON.parse(e);
    } catch {
      return [];
    }
  return Array.isArray(n)
    ? n.map((e) => {
        if (Array.isArray(e)) return e.map((e) => String(e ?? ``));
        if (!e || typeof e != `object`) return [];
        let n = e;
        if (t === `academic`)
          return [
            n.degree,
            n.fieldOfStudy,
            n.institution,
            n.completionYear || n.completionTo || n.completionFrom,
          ].map((e) => String(e || ``));
        if (t === `profession`)
          return [n.profession, n.sector, n.experience].map((e) => String(e || ``));
        if (t === `experience`) {
          let e = new Date(),
            t = /^(\d{4})-(\d{2})$/.exec(n.from || ``),
            r =
              n.to === `Present`
                ? [String(e.getFullYear()), String(e.getFullYear()), String(e.getMonth() + 1)]
                : /^(\d{4})-(\d{2})$/.exec(n.to || ``),
            i =
              t && r
                ? Math.max(0, (Number(r[1]) - Number(t[1])) * 12 + Number(r[2]) - Number(t[2]))
                : 0,
            a = n.period || (t && r ? `${Math.floor(i / 12)} years ${i % 12} months` : ``);
          return [
            n.designation,
            n.organization,
            n.city,
            n.from,
            n.to,
            a,
            n.expertise,
            n.country,
          ].map((e) => String(e || ``));
        }
        return t === `expertise`
          ? [n.responsibility, n.details].map((e) => String(e || ``))
          : t === `skill`
            ? [n.skill, n.tools, n.level, n.practiced, n.company].map((e) => String(e || ``))
            : [];
      })
    : [];
}
function se(e) {
  return (e || ``)
    .replace(/\u200B/g, ``)
    .replace(/<[^>]+>/g, ` `)
    .replace(/\s+/g, ` `)
    .trim();
}
function Z(e) {
  return e.filter((e) => e.some((e) => se(e || ``).length > 0));
}
function Q(e, t, n = ``, r = new Date().toISOString(), i = !1) {
  if (!i && String(t.profileComplete || ``) !== `true`) return null;
  let a = String(t.fullName || ``).trim();
  if (!a) return null;
  let s = Z(X(t.academics, `academic`)),
    c = Z(X(t.certifications, `academic`)),
    f = Z(X(t.professionEntries, `profession`)),
    p = Z(X(t.experiences, `experience`)),
    m = Z(X(t.expertiseEntries, `expertise`)),
    h = Z(X(t.skillEntries, `skill`)),
    g = String(t.dob || ``).trim(),
    _ = p[0]?.[0]?.trim() || f[0]?.[0]?.trim() || s[0]?.[1]?.trim() || `Candidate`,
    v = f[0]?.[1]?.trim() || ``,
    y = f[0]?.[2]?.trim() || p[0]?.[5]?.trim() || ``,
    b = s[0]?.[0]?.trim() || ``;
  return {
    id: e,
    fullName: a,
    email: String(t.email || ``).trim(),
    contact: d(String(t.contact || ``).trim(), String(t.contactCountry || t.country || `PK`)),
    city: String(t.city || ``).trim(),
    country: String(t.country || ``).trim(),
    address2: String(t.address2 || ``).trim(),
    country2: String(t.country2 || ``).trim(),
    contactCountry: String(t.contactCountry || ``).trim(),
    cvSections:
      typeof t.cvSections == `string`
        ? t.cvSections
        : Array.isArray(t.cvSections)
          ? JSON.stringify(t.cvSections)
          : void 0,
    gender: String(t.gender || ``).trim(),
    maritalStatus: String(t.maritalStatus || ``).trim() || void 0,
    dependents: String(t.dependents || ``).trim() || void 0,
    dob: o(g),
    age: g ? u(g) : String(t.age || ``),
    license: String(t.license || t.licenseRegistration || ``),
    cnic: l(String(t.cnic || ``).trim()),
    photoUrl: n || String(t.photoUrl || ``).trim(),
    videoUrl: String(t.videoUrl || ``).trim() || void 0,
    headline: _,
    sector: v,
    experienceYears: y,
    educationLevel: b,
    academics: s,
    certifications: c,
    professions: f,
    experiences: p,
    expertise: m,
    skills: h,
    updatedAt: r,
    profileComplete: String(t.profileComplete || ``) === `true`,
  };
}
function ce() {
  try {
    let e = JSON.parse(localStorage.getItem(q) || `[]`),
      t = Array.isArray(e) ? e : [],
      n = JSON.parse(localStorage.getItem(`hrwala-candidate-draft`) || `{}`),
      r =
        n && typeof n == `object`
          ? Q(String(n.email || `local-candidate`), n, String(n.photoUrl || ``))
          : null;
    return r
      ? [r, ...t.filter((e) => e.id !== r.id && e.email.toLowerCase() !== r.email.toLowerCase())]
      : t;
  } catch {
    return [];
  }
}
function le(e) {
  try {
    let t = ce().filter((t) => t.id !== e.id && t.email.toLowerCase() !== e.email.toLowerCase());
    localStorage.setItem(q, JSON.stringify([e, ...t].slice(0, 100)));
  } catch {}
}
async function $(e, t, n) {
  let r = { payload: t, photo_data: n, updated_at: new Date().toISOString() },
    i = await a.from(`hrwala_candidate_profiles`).insert({ id: e, ...r });
  return i.error?.code === `23505`
    ? (await a.from(`hrwala_candidate_profiles`).update(r).eq(`id`, e)).error
    : i.error;
}
async function ue(e, t = ``) {
  let n = new Date().toISOString(),
    {
      data: { session: r },
    } = await a.auth.getSession().catch(() => ({ data: { session: null } })),
    i = r?.user ?? null,
    o = Q(i?.id || e.email || `local-candidate`, e, t, n);
  if ((o && le(o), !i || i.email?.toLowerCase() !== e.email?.toLowerCase()))
    throw Error(`Please sign in to save your profile.`);
  if (await $(i.id, e, t || null))
    throw Error(
      `Your profile could not be saved online. Please try again so it is available on your other devices.`,
    );
  window.dispatchEvent(new CustomEvent(J));
}
async function de(e, t) {
  let n = [];
  for (let r = 0; ; r += 500) {
    let i = a
      .from(`hrwala_employee_directory`)
      .select(`id,payload,photo_data,updated_at`)
      .order(`updated_at`, { ascending: !1 })
      .order(`id`)
      .range(r, r + 499);
    e && (i = i.abortSignal(e));
    let { data: o, error: s } = await i;
    if (s) throw Error(`Employee profiles could not be loaded. Please try again.`);
    for (let e of o || []) {
      let t = Q(String(e.id), e.payload || {}, e.photo_data || ``, e.updated_at || ``, !0);
      t && n.push(t);
    }
    if ((e?.aborted || t?.([...n]), !o || o.length < 500)) break;
  }
  return n;
}
async function fe(t) {
  let { data: n, error: r } = await a
    .from(`hrwala_candidate_profiles`)
    .select(`payload, photo_data`)
    .eq(`id`, t)
    .maybeSingle();
  if (r)
    throw Error(
      `Your saved profile could not be loaded. Please retry before creating a new profile.`,
    );
  let i = n;
  if (String(i?.payload?.profileComplete) === `true`)
    return { ...i, payload: { ...i.payload, profileComplete: `true` } };
  let {
      data: { session: o },
    } = await a.auth.getSession(),
    s = {};
  try {
    s = JSON.parse(localStorage.getItem(`hrwala-candidate-draft`) || `{}`);
  } catch {}
  if (
    o?.user.id === t &&
    s?.profileComplete === `true` &&
    s.email?.toLowerCase() === o.user.email?.toLowerCase()
  ) {
    let t = await e(s.email),
      n = t ? await f(t) : ``;
    return (await ue(s, n), { payload: s, photo_data: n || null });
  }
  for (let e = 0; ; e += 50) {
    let { data: n, error: r } = await a
      .from(`hrwala_job_applications`)
      .select(`payload`)
      .eq(`candidate_id`, t)
      .eq(`kind`, `profile`)
      .order(`created_at`, { ascending: !1 })
      .range(e, e + 49);
    if (r) throw Error(`Unable to check your existing profile. Please try again.`);
    for (let e of n || []) {
      let n = e.payload?.profile,
        r = n?.draft;
      if (!r || String(r.profileComplete) !== `true` || !r.fullName) continue;
      let i = { ...r, profileComplete: `true` },
        a = typeof n.photoUrl == `string` && !n.photoUrl.startsWith(`blob:`) ? n.photoUrl : null;
      if (await $(t, i, a))
        throw Error(`Your existing profile was found but could not be restored. Please try again.`);
      return { payload: i, photo_data: a };
    }
    if (!n || n.length < 50) break;
  }
  return i;
}
export {
  fe as a,
  K as c,
  C as d,
  b as f,
  de as i,
  P as l,
  Q as n,
  ae as o,
  oe as r,
  ue as s,
  J as t,
  N as u,
};
