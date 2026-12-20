import {
  $ as e,
  $t as t,
  B as n,
  C as r,
  D as i,
  E as a,
  G as o,
  Gt as s,
  J as c,
  Jt as l,
  Lt as u,
  N as d,
  O as f,
  Q as p,
  Qt as m,
  S as h,
  Sn as g,
  T as _,
  Tn as v,
  Ut as y,
  V as b,
  W as x,
  X as ee,
  Xt as S,
  Y as C,
  Yt as w,
  Z as T,
  Zt as E,
  _ as D,
  bn as O,
  c as te,
  en as k,
  et as ne,
  f as re,
  h as A,
  hn as ie,
  j,
  kn as M,
  m as N,
  n as P,
  nn as F,
  nt as I,
  ot as L,
  pn as R,
  pt as z,
  q as B,
  rt as ae,
  t as V,
  tt as oe,
  v as se,
  w as ce,
  wn as H,
  xn as U,
  y as le,
} from "./index-CNEeGKrp.js";
import {
  _ as ue,
  a as W,
  c as de,
  d as fe,
  f as pe,
  g as me,
  i as he,
  l as ge,
  m as _e,
  n as ve,
  o as ye,
  r as be,
  s as xe,
  t as Se,
  u as Ce,
} from "./SquareImageEditor-BGA3wDjS.js";
import { t as we } from "./candidate-dashboard-C8DOFGpq.js";
import { c as G, f as K, i as Te, l as Ee, u as De } from "./live-candidates-DSLa6CT5.js";
import {
  a as Oe,
  c as ke,
  i as Ae,
  l as je,
  o as Me,
  r as Ne,
  s as Pe,
} from "./direct-messages-DSVSbOPz.js";
import { n as Fe, t as Ie } from "./AuthCaptcha-Dl6Maxib.js";
import { _ as Le, f as Re, o as ze, s as Be } from "./dashboard-support-D59mfhQK.js";
var q = M(v(), 1),
  Ve = H(),
  J = g(),
  Y = 2034,
  X = 254,
  He = 4194304;
function Ue(e, t, n) {
  return Math.min(n, Math.max(t, e));
}
function We({
  open: e,
  initialStep: t = `prompt`,
  existingBannerUrl: n = ``,
  companyName: r = ``,
  sector: i = ``,
  busy: a = !1,
  onClose: o,
  onSaveBanner: s,
}) {
  let [c, l] = (0, q.useState)(t),
    [u, d] = (0, q.useState)(``),
    [f, p] = (0, q.useState)({ w: 0, h: 0 }),
    [m, h] = (0, q.useState)({ w: 0, h: 0 }),
    [g, _] = (0, q.useState)(1),
    [v, y] = (0, q.useState)(0),
    [b, x] = (0, q.useState)(0),
    [ee, S] = (0, q.useState)(!1),
    [C, w] = (0, q.useState)(!1),
    [T, E] = (0, q.useState)(!1),
    [D, O] = (0, q.useState)(!1),
    [te, k] = (0, q.useState)(``),
    ne = (0, q.useRef)(null),
    re = (0, q.useRef)(null),
    A = (0, q.useRef)(null),
    ie = (0, q.useRef)(null),
    j = (0, q.useRef)(null),
    M = (0, q.useRef)(null),
    N = (0, q.useMemo)(
      () =>
        `Create a sleek, ultra-wide corporate company profile banner in exact 1017 x 127 px (8:1 aspect ratio) dimensions for ${r.trim() || `our company`} (${i.trim() || `our industry`}). Seamlessly integrate the attached company logo with balanced negative space, keeping the bottom-left corner (180 x 60 px) clean for the circular profile logo overlap. Style: modern executive corporate branding, refined color gradient and subtle geometric accents harmonized with the logo palette, crisp professional typography with a short brand tagline, high resolution, edge-to-edge full-bleed background with no white borders or margins.`,
      [r, i],
    );
  function P() {
    ie.current &&= (URL.revokeObjectURL(ie.current), null);
  }
  if (
    ((0, q.useEffect)(() => {
      e
        ? (k(``),
          E(!1),
          _(1),
          y(0),
          x(0),
          p({ w: 0, h: 0 }),
          t === `crop` && n ? (l(`crop`), d(n)) : (l(`prompt`), d(``)))
        : (P(), d(``), S(!1), (M.current = null));
    }, [e, t, n]),
    (0, q.useEffect)(() => {
      if (!e) return;
      let t = document.body.style.overflow;
      document.body.style.overflow = `hidden`;
      function n(e) {
        e.key === `Escape` && !D && !a && o();
      }
      return (
        document.addEventListener(`keydown`, n),
        () => {
          ((document.body.style.overflow = t), document.removeEventListener(`keydown`, n));
        }
      );
    }, [e, D, a, o]),
    (0, q.useEffect)(
      () => () => {
        (P(), j.current && window.clearTimeout(j.current));
      },
      [],
    ),
    (0, q.useEffect)(() => {
      let t = re.current;
      if (!e || c !== `crop` || !t) return;
      let n = () => {
        h({ w: t.clientWidth, h: t.clientHeight });
      };
      n();
      let r = new ResizeObserver(n);
      return (r.observe(t), () => r.disconnect());
    }, [e, c, u]),
    !e)
  )
    return null;
  let F = (m.w > 0 && m.h > 0 && f.w > 0 && f.h > 0 ? Math.max(m.w / f.w, m.h / f.h) : 1) * g,
    I = f.w * F,
    L = f.h * F,
    R = Math.max(0, (I - m.w) / 2),
    z = Math.max(0, (L - m.h) / 2),
    B = v * R,
    ae = b * z;
  function V(e) {
    if (!e) return;
    if ((k(``), !e.type.startsWith(`image/`))) {
      k(`Please select a valid image file (PNG, JPG, WebP).`);
      return;
    }
    if (e.size > He) {
      k(`Image must be 4 MB or smaller.`);
      return;
    }
    P();
    let t = URL.createObjectURL(e);
    ((ie.current = t), _(1), y(0), x(0), p({ w: 0, h: 0 }), d(t), l(`crop`));
  }
  function oe(e) {
    let t = e.target.files?.[0];
    ((e.target.value = ``), V(t));
  }
  function se(e) {
    (e.preventDefault(), w(!1), V(e.dataTransfer.files?.[0]));
  }
  async function ce() {
    k(``);
    let e = !1;
    try {
      navigator.clipboard &&
        typeof navigator.clipboard.writeText == `function` &&
        (await navigator.clipboard.writeText(N), (e = !0));
    } catch {
      e = !1;
    }
    if (!e)
      try {
        let t = document.createElement(`textarea`);
        ((t.value = N),
          t.setAttribute(`readonly`, ``),
          (t.style.position = `fixed`),
          (t.style.opacity = `0`),
          document.body.appendChild(t),
          t.select(),
          (e = document.execCommand(`copy`)),
          document.body.removeChild(t));
      } catch {
        e = !1;
      }
    e
      ? (E(!0),
        j.current && window.clearTimeout(j.current),
        (j.current = window.setTimeout(() => E(!1), 2e3)))
      : k(`Could not copy automatically. Please select and copy the prompt text.`);
  }
  function H(e) {
    (e.button === 0 || e.pointerType !== `mouse`) &&
      (e.currentTarget.setPointerCapture(e.pointerId),
      S(!0),
      (M.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startOffsetX: B,
        startOffsetY: ae,
      }));
  }
  function U(e) {
    let t = M.current;
    if (!t || t.pointerId !== e.pointerId) return;
    let n = e.clientX - t.startClientX,
      r = e.clientY - t.startClientY,
      i = Ue(t.startOffsetX + n, -R, R),
      a = Ue(t.startOffsetY + r, -z, z);
    (y(R > 0 ? i / R : 0), x(z > 0 ? a / z : 0));
  }
  function le(e) {
    M.current?.pointerId === e.pointerId && ((M.current = null), S(!1));
  }
  async function ue() {
    let e = A.current;
    if (!e || !f.w || !f.h) k(`Banner image is still loading. Please try again.`);
    else {
      (k(``), O(!0));
      try {
        let t = document.createElement(`canvas`);
        ((t.width = Y), (t.height = X));
        let n = t.getContext(`2d`);
        if (!n) throw Error(`Canvas context unavailable`);
        ((n.fillStyle = `#ffffff`), n.fillRect(0, 0, Y, X));
        let r = Math.max(Y / f.w, X / f.h) * g,
          i = f.w * r,
          a = f.h * r,
          c = Math.max(0, (i - Y) / 2),
          l = Math.max(0, (a - X) / 2),
          u = (Y - i) / 2 + v * c,
          d = (X - a) / 2 + b * l;
        n.drawImage(e, u, d, i, a);
        let p = await new Promise((e) => t.toBlob((t) => e(t), `image/jpeg`, 0.92));
        if (!p) throw Error(`Export failed`);
        (await s(new File([p], `company-banner.jpg`, { type: `image/jpeg` })), o());
      } catch {
        k(`Could not process this banner image. Please try another file.`);
      } finally {
        O(!1);
      }
    }
  }
  let W = D || a;
  return (0, Ve.createPortal)(
    (0, J.jsx)(`div`, {
      className: `ebm-backdrop`,
      role: `dialog`,
      "aria-modal": `true`,
      "aria-labelledby": `ebm-modal-title`,
      onClick: (e) => {
        e.target === e.currentTarget && !W && o();
      },
      children: (0, J.jsxs)(`div`, {
        className: `ebm-dialog`,
        children: [
          (0, J.jsxs)(`header`, {
            className: `ebm-header`,
            children: [
              (0, J.jsxs)(`div`, {
                className: `ebm-header-title`,
                children: [
                  (0, J.jsx)(`h2`, {
                    id: `ebm-modal-title`,
                    children: c === `prompt` ? `Upload Company Banner` : `Crop & Adjust Banner`,
                  }),
                  (0, J.jsx)(`span`, { className: `ebm-size-badge`, children: `1017 × 127 px` }),
                ],
              }),
              (0, J.jsx)(`button`, {
                type: `button`,
                className: `ebm-close-btn`,
                "aria-label": `Close banner modal`,
                disabled: W,
                onClick: o,
                children: `×`,
              }),
            ],
          }),
          (0, J.jsx)(`input`, {
            ref: ne,
            type: `file`,
            accept: `image/*`,
            className: `ebm-hidden-input`,
            onChange: oe,
          }),
          c === `prompt`
            ? (0, J.jsxs)(`div`, {
                className: `ebm-body`,
                children: [
                  (0, J.jsxs)(`div`, {
                    className: `ebm-prompt-card`,
                    children: [
                      (0, J.jsxs)(`div`, {
                        className: `ebm-prompt-head`,
                        children: [
                          (0, J.jsx)(`span`, {
                            children: `AI Banner Generator Prompt (1017 × 127)`,
                          }),
                          (0, J.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-copy-btn${T ? ` is-copied` : ``}`,
                            onClick: () => void ce(),
                            children: T
                              ? (0, J.jsxs)(J.Fragment, {
                                  children: [
                                    (0, J.jsx)(`svg`, {
                                      width: `15`,
                                      height: `15`,
                                      viewBox: `0 0 24 24`,
                                      fill: `none`,
                                      stroke: `currentColor`,
                                      strokeWidth: `2.4`,
                                      strokeLinecap: `round`,
                                      strokeLinejoin: `round`,
                                      "aria-hidden": `true`,
                                      children: (0, J.jsx)(`path`, { d: `M20 6 9 17l-5-5` }),
                                    }),
                                    (0, J.jsx)(`span`, { children: `Copied` }),
                                  ],
                                })
                              : (0, J.jsxs)(J.Fragment, {
                                  children: [
                                    (0, J.jsxs)(`svg`, {
                                      width: `15`,
                                      height: `15`,
                                      viewBox: `0 0 24 24`,
                                      fill: `none`,
                                      stroke: `currentColor`,
                                      strokeWidth: `2`,
                                      strokeLinecap: `round`,
                                      strokeLinejoin: `round`,
                                      "aria-hidden": `true`,
                                      children: [
                                        (0, J.jsx)(`rect`, {
                                          x: `9`,
                                          y: `9`,
                                          width: `13`,
                                          height: `13`,
                                          rx: `2`,
                                          ry: `2`,
                                        }),
                                        (0, J.jsx)(`path`, {
                                          d: `M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1`,
                                        }),
                                      ],
                                    }),
                                    (0, J.jsx)(`span`, { children: `Copy` }),
                                  ],
                                }),
                          }),
                        ],
                      }),
                      (0, J.jsx)(`p`, { className: `ebm-prompt-text`, children: N }),
                    ],
                  }),
                  (0, J.jsx)(`p`, {
                    className: `ebm-instruction`,
                    children: `Copy this prompt and paste it with your logo to your AI Agent`,
                  }),
                  (0, J.jsxs)(`div`, {
                    className: `ebm-dropzone${C ? ` is-drag-over` : ``}`,
                    onDragOver: (e) => {
                      (e.preventDefault(), w(!0));
                    },
                    onDragLeave: () => w(!1),
                    onDrop: se,
                    onClick: () => ne.current?.click(),
                    role: `button`,
                    tabIndex: 0,
                    onKeyDown: (e) => {
                      (e.key === `Enter` || e.key === ` `) &&
                        (e.preventDefault(), ne.current?.click());
                    },
                    children: [
                      (0, J.jsxs)(`svg`, {
                        width: `28`,
                        height: `28`,
                        viewBox: `0 0 24 24`,
                        fill: `none`,
                        stroke: `#0144ab`,
                        strokeWidth: `1.9`,
                        strokeLinecap: `round`,
                        strokeLinejoin: `round`,
                        "aria-hidden": `true`,
                        children: [
                          (0, J.jsx)(`path`, { d: `M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4` }),
                          (0, J.jsx)(`polyline`, { points: `17 8 12 3 7 8` }),
                          (0, J.jsx)(`line`, { x1: `12`, y1: `3`, x2: `12`, y2: `15` }),
                        ],
                      }),
                      (0, J.jsx)(`strong`, { children: `Drop your banner image here, or browse` }),
                      (0, J.jsx)(`span`, {
                        children: `Recommended 1017 × 127 px or wider · Max 4 MB (PNG, JPG, WebP)`,
                      }),
                    ],
                  }),
                  te
                    ? (0, J.jsx)(`p`, { className: `ebm-error`, role: `alert`, children: te })
                    : null,
                  (0, J.jsxs)(`div`, {
                    className: `ebm-footer`,
                    children: [
                      n
                        ? (0, J.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-outline-btn`,
                            onClick: () => {
                              (k(``), _(1), y(0), x(0), p({ w: 0, h: 0 }), d(n), l(`crop`));
                            },
                            children: `Adjust Current Banner`,
                          })
                        : (0, J.jsx)(`span`, {}),
                      (0, J.jsxs)(`div`, {
                        className: `ebm-footer-right`,
                        children: [
                          (0, J.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-cancel-btn`,
                            onClick: o,
                            children: `Cancel`,
                          }),
                          (0, J.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-primary-btn`,
                            onClick: () => ne.current?.click(),
                            children: `Upload Banner Image`,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              })
            : (0, J.jsxs)(`div`, {
                className: `ebm-body`,
                children: [
                  (0, J.jsxs)(`div`, {
                    ref: re,
                    className: `ebm-crop-stage${ee ? ` is-dragging` : ``}`,
                    onPointerDown: H,
                    onPointerMove: U,
                    onPointerUp: le,
                    onPointerCancel: le,
                    children: [
                      u
                        ? (0, J.jsx)(`img`, {
                            ref: A,
                            src: u,
                            alt: `Banner crop preview`,
                            draggable: !1,
                            style:
                              f.w > 0
                                ? {
                                    width: `${I}px`,
                                    height: `${L}px`,
                                    left: `50%`,
                                    top: `50%`,
                                    transform: `translate3d(calc(-50% + ${B}px), calc(-50% + ${ae}px), 0)`,
                                  }
                                : void 0,
                            onLoad: (e) => {
                              let t = e.currentTarget;
                              p({ w: t.naturalWidth, h: t.naturalHeight });
                            },
                          })
                        : null,
                      (0, J.jsx)(`div`, { className: `ebm-crop-grid`, "aria-hidden": `true` }),
                      (0, J.jsx)(`div`, {
                        className: `ebm-logo-safe-zone`,
                        "aria-hidden": `true`,
                        children: (0, J.jsx)(`span`, { children: `Logo overlap` }),
                      }),
                    ],
                  }),
                  (0, J.jsxs)(`div`, {
                    className: `ebm-crop-controls`,
                    children: [
                      (0, J.jsx)(`p`, {
                        className: `ebm-crop-hint`,
                        children: `Drag image to reposition · Use zoom to crop edges`,
                      }),
                      (0, J.jsxs)(`div`, {
                        className: `ebm-zoom-row`,
                        children: [
                          (0, J.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-zoom-step`,
                            "aria-label": `Zoom out`,
                            disabled: g <= 1 || W,
                            onClick: () => _((e) => Ue(Number((e - 0.1).toFixed(2)), 1, 4)),
                            children: `−`,
                          }),
                          (0, J.jsx)(`input`, {
                            type: `range`,
                            "aria-label": `Banner zoom`,
                            min: 1,
                            max: 4,
                            step: 0.05,
                            value: g,
                            disabled: W,
                            onChange: (e) => _(Number(e.target.value)),
                          }),
                          (0, J.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-zoom-step`,
                            "aria-label": `Zoom in`,
                            disabled: g >= 4 || W,
                            onClick: () => _((e) => Ue(Number((e + 0.1).toFixed(2)), 1, 4)),
                            children: `+`,
                          }),
                          (0, J.jsxs)(`span`, {
                            className: `ebm-zoom-badge`,
                            children: [Math.round(g * 100), `%`],
                          }),
                          (0, J.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-reset-btn`,
                            disabled: W,
                            onClick: () => {
                              (_(1), y(0), x(0));
                            },
                            children: `Reset`,
                          }),
                        ],
                      }),
                    ],
                  }),
                  te
                    ? (0, J.jsx)(`p`, { className: `ebm-error`, role: `alert`, children: te })
                    : null,
                  (0, J.jsxs)(`div`, {
                    className: `ebm-footer`,
                    children: [
                      (0, J.jsx)(`button`, {
                        type: `button`,
                        className: `ebm-outline-btn`,
                        disabled: W,
                        onClick: () => {
                          (k(``), l(`prompt`));
                        },
                        children: `Choose Another`,
                      }),
                      (0, J.jsxs)(`div`, {
                        className: `ebm-footer-right`,
                        children: [
                          (0, J.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-cancel-btn`,
                            disabled: W,
                            onClick: o,
                            children: `Cancel`,
                          }),
                          (0, J.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-primary-btn`,
                            disabled: W || f.w === 0,
                            onClick: () => void ue(),
                            children: W ? `Saving...` : `Save Banner`,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
        ],
      }),
    }),
    document.body,
  );
}
async function Ge(e) {
  let t = e.candidateId;
  if (!t && e.remote) {
    let { data: n, error: r } = await U.from(`hrwala_job_applications`)
      .select(`candidate_id`)
      .eq(`id`, e.id)
      .maybeSingle();
    if (r) throw Error(`Profile video could not be loaded. Please retry.`);
    t = n?.candidate_id;
  }
  if (!t) return e.profile.videoUrl || e.profile.draft.videoUrl || void 0;
  let n = await R(t, `video`);
  if (!n.length) return e.profile.videoUrl || e.profile.draft.videoUrl || void 0;
  let r = n.find((e) => e.object_key === `profile` && !e.deleted && e.path);
  return r?.path ? await ie(r.path) : void 0;
}
var Ke = {
    role: ``,
    experienceRange: ``,
    sector: ``,
    city: ``,
    technicalSkill: ``,
    generalSkill: ``,
    minEducation: ``,
    certification: ``,
    license: ``,
    ageRange: ``,
    keywords: ``,
  },
  qe = { Matric: 1, Intermediate: 2, "Bachelor's": 3, "Master's": 4, PhD: 5 },
  Je = [`0–2 years`, `2–5 years`, `5+ years`],
  Ye = [
    `Open to all ages`,
    `16–18`,
    `19–20`,
    `21–25`,
    `26–30`,
    `31–35`,
    `36–40`,
    `41–45`,
    `46–50`,
    `51–55`,
    `56–60`,
    `61+`,
  ],
  Xe = [`No license required`, `Driving License`];
function Z(e) {
  return (
    e
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((e) => e[0])
      .join(``)
      .toUpperCase() || `HR`
  );
}
function Ze(e, t) {
  return t
    ? t === `0–2 years`
      ? e >= 0 && e <= 2
      : t === `2–5 years`
        ? e > 2 && e <= 5
        : t === `5+ years`
          ? e > 5
          : t === `Open to all ages`
            ? !0
            : t === `16–18`
              ? e >= 16 && e <= 18
              : t === `19–20`
                ? e >= 19 && e <= 20
                : t === `21–25`
                  ? e >= 21 && e <= 25
                  : t === `26–30`
                    ? e >= 26 && e <= 30
                    : t === `31–35`
                      ? e >= 31 && e <= 35
                      : t === `36–40`
                        ? e >= 36 && e <= 40
                        : t === `41–45`
                          ? e >= 41 && e <= 45
                          : t === `46–50`
                            ? e >= 46 && e <= 50
                            : t === `51–55`
                              ? e >= 51 && e <= 55
                              : t === `56–60`
                                ? e >= 56 && e <= 60
                                : t !== `61+` || e >= 61
    : !0;
}
function Qe(e, t, n) {
  if (
    n &&
    ((n.jobId
      ? e.jobId !== n.jobId
      : e.jobTitle.trim().toLowerCase() !== n.jobTitle.trim().toLowerCase()) ||
      (n.newOnly && e.status !== `Applied`))
  )
    return !1;
  let r = (e) => e.trim().toLowerCase(),
    i =
      `${e.jobTitle} ${e.candidateHeadline} ${e.profile.experiences.map((e) => e[0]).join(` `)} ${e.profile.professions.map((e) => e[0]).join(` `)}`.toLowerCase();
  if (
    (t.role && !i.includes(r(t.role))) ||
    (t.experienceRange && !Ze(e.profile.experienceYears, t.experienceRange))
  )
    return !1;
  let a =
    `${e.profile.sector} ${e.jobCategory} ${e.profile.professions.map((e) => e[1]).join(` `)}`.toLowerCase();
  if (
    (t.sector && !a.includes(r(t.sector))) ||
    (t.city && e.candidateCity.trim().toLowerCase() !== r(t.city))
  )
    return !1;
  let o = e.profile.skills
    .map((e) => `${e[0]} ${e[1]}`)
    .join(` `)
    .toLowerCase();
  if (
    (t.technicalSkill && !o.includes(r(t.technicalSkill))) ||
    (t.generalSkill && !o.includes(r(t.generalSkill)))
  )
    return !1;
  if (t.minEducation) {
    let n = qe[t.minEducation] || 0;
    if ((qe[e.profile.educationLevel] || 0) < n) return !1;
  }
  let s = e.profile.certifications
    .map((e) => e.join(` `))
    .join(` `)
    .toLowerCase();
  if (
    (t.certification && !s.includes(r(t.certification))) ||
    (t.license && !e.profile.license.toLowerCase().includes(r(t.license)))
  )
    return !1;
  if (t.ageRange) {
    let n = Number(I(e.profile.draft.dob || ``));
    if (!Number.isFinite(n) || n <= 0 || !Ze(n, t.ageRange)) return !1;
  }
  if (t.keywords.trim()) {
    let n = r(t.keywords);
    if (
      ![
        e.candidateName,
        e.candidateCity,
        e.candidateHeadline,
        e.jobTitle,
        e.jobCategory,
        e.profile.skills.flat().join(` `),
        e.profile.expertise
          .flat()
          .map((e) => (e || ``).replace(/<[^>]+>/g, ` `))
          .join(` `),
        e.profile.experiences.flat().join(` `),
        e.profile.certifications.flat().join(` `),
      ]
        .join(` `)
        .toLowerCase()
        .includes(n)
    )
      return !1;
  }
  return !0;
}
function $e({ status: e, candidateName: t, onSelect: n }) {
  let [r, i] = (0, q.useState)(!1),
    a = (0, q.useRef)(null),
    o = (0, q.useRef)(null),
    [s, c] = (0, q.useState)({ top: 0, left: 0 }),
    l = le[e];
  return (
    (0, q.useEffect)(() => {
      if (!r) return;
      function e(e) {
        e.target instanceof Node &&
          !a.current?.contains(e.target) &&
          !o.current?.contains(e.target) &&
          i(!1);
      }
      function t(e) {
        e.key === `Escape` && i(!1);
      }
      function n(e) {
        (e.target instanceof Node && o.current?.contains(e.target)) || i(!1);
      }
      return (
        window.addEventListener(`scroll`, n, !0),
        window.addEventListener(`resize`, n),
        document.addEventListener(`pointerdown`, e),
        document.addEventListener(`keydown`, t),
        () => {
          (window.removeEventListener(`scroll`, n, !0),
            window.removeEventListener(`resize`, n),
            document.removeEventListener(`pointerdown`, e),
            document.removeEventListener(`keydown`, t));
        }
      );
    }, [r]),
    (0, J.jsxs)(`div`, {
      className: `ecand-status-wrap${r ? ` is-menu-open` : ``}`,
      ref: a,
      children: [
        (0, J.jsxs)(`button`, {
          type: `button`,
          className: `ecand-status-pill`,
          style: { backgroundColor: l.pillBg, color: l.pillText },
          "aria-haspopup": `menu`,
          "aria-expanded": r,
          "aria-label": `Change application status for ${t}, currently ${l.label}`,
          onClick: (e) => {
            let t = e.currentTarget.getBoundingClientRect(),
              n = se.length * 34 + 12;
            (c({
              left: Math.max(8, Math.min(t.right - 160, window.innerWidth - 168)),
              top: Math.max(
                8,
                t.bottom + 6 + n > window.innerHeight ? t.top - n - 6 : t.bottom + 6,
              ),
            }),
              i((e) => !e));
          },
          children: [
            (0, J.jsx)(`span`, { children: l.label }),
            l.caretSrc
              ? (0, J.jsx)(`img`, {
                  src: l.caretSrc,
                  alt: ``,
                  width: 17,
                  height: 17,
                  className: `ecand-status-caret`,
                  "aria-hidden": `true`,
                })
              : (0, J.jsx)(`svg`, {
                  width: `17`,
                  height: `17`,
                  viewBox: `0 0 17 17`,
                  fill: `none`,
                  className: `ecand-status-caret`,
                  "aria-hidden": `true`,
                  children: (0, J.jsx)(`path`, {
                    d: `M11.7088 9.93792C11.6091 10.0374 11.4741 10.0933 11.3333 10.0933C11.1926 10.0933 11.0575 10.0374 10.9579 9.93792L8.5 7.48L6.04208 9.93792C5.94138 10.0318 5.80818 10.0828 5.67055 10.0804C5.53292 10.078 5.4016 10.0222 5.30427 9.9249C5.20693 9.82756 5.15118 9.69625 5.14875 9.55862C5.14632 9.42099 5.19741 9.28779 5.29125 9.18708L8.12458 6.35375C8.22419 6.25426 8.35922 6.19838 8.5 6.19838C8.64078 6.19838 8.77581 6.25426 8.87542 6.35375L11.7088 9.18708C11.8082 9.28669 11.8641 9.42172 11.8641 9.5625C11.8641 9.70328 11.8082 9.83831 11.7088 9.93792Z`,
                    fill: `currentColor`,
                    fillRule: `evenodd`,
                    clipRule: `evenodd`,
                  }),
                }),
          ],
        }),
        r
          ? (0, Ve.createPortal)(
              (0, J.jsx)(`div`, {
                ref: o,
                className: `ecand-status-menu`,
                role: `menu`,
                style: {
                  position: `fixed`,
                  top: s.top,
                  left: s.left,
                  right: `auto`,
                  width: 160,
                  zIndex: 1600,
                  fontFamily: `DashboardPoppins,sans-serif`,
                },
                children: se.map((t) => {
                  let r = le[t];
                  return (0, J.jsxs)(
                    `button`,
                    {
                      type: `button`,
                      role: `menuitemradio`,
                      "aria-checked": e === t,
                      className: `ecand-status-option${e === t ? ` is-selected` : ``}`,
                      onClick: () => {
                        (n(t), i(!1));
                      },
                      children: [
                        (0, J.jsx)(`span`, {
                          className: `ecand-status-dot`,
                          style: { backgroundColor: r.dotColor },
                          "aria-hidden": `true`,
                        }),
                        (0, J.jsx)(`span`, { children: r.label }),
                      ],
                    },
                    t,
                  );
                }),
              }),
              document.body,
            )
          : null,
      ],
    })
  );
}
function et({
  profileRequest: e,
  applications: t,
  selfPhotoUrl: n,
  selectedJob: r,
  onClearJobFilter: i,
  onSelectJobFilter: a,
  onChangeStatus: o,
}) {
  let [s, c] = (0, q.useState)(Ke),
    [l, u] = (0, q.useState)([]),
    [d, p] = (0, q.useState)(!1),
    [m, h] = (0, q.useState)(``),
    [g, _] = (0, q.useState)(null),
    [v, y] = (0, q.useState)(!1),
    [b, x] = (0, q.useState)(null),
    [ee, S] = (0, q.useState)(0),
    [C, w] = (0, q.useState)(``),
    [T, E] = (0, q.useState)(!1),
    [D, O] = (0, q.useState)(``),
    te = (0, q.useRef)(null),
    [k, ne] = (0, q.useState)({}),
    re = Array.from(
      new Set(
        t
          .filter((e) => e.candidateId && !e.avatarUrl && !e.profile?.photoUrl)
          .map((e) => e.candidateId),
      ),
    )
      .sort()
      .join(`,`);
  (0, q.useEffect)(() => {
    let e = re.split(`,`).filter(Boolean);
    if (!e.length) return;
    let t = new AbortController(),
      n = [];
    for (let t = 0; t < e.length; t += 15) n.push(e.slice(t, t + 15));
    let r = 0;
    return (
      Promise.allSettled(
        Array.from({ length: Math.min(3, n.length) }, async () => {
          for (; r < n.length && !t.signal.aborted;) {
            let e = n[r++],
              { data: i, error: a } = await U.from(`hrwala_employee_directory`)
                .select(`id,photo_data`)
                .in(`id`, e)
                .abortSignal(t.signal);
            if (!a && i && !t.signal.aborted) {
              let e = Object.fromEntries(
                i.filter((e) => e.photo_data).map((e) => [e.id, String(e.photo_data)]),
              );
              ne((t) => ({ ...t, ...e }));
            }
          }
        }),
      ),
      () => t.abort()
    );
  }, [re]);
  let A = (0, q.useMemo)(() => t.find((e) => e.id === g) || (e?.id === g ? e : null), [t, g, e]);
  ((0, q.useEffect)(() => {
    if (!e) return;
    let n = t.find((t) => t.id === e.id) || e;
    (!n.id.startsWith(`direct:`) && n.status === `Applied` && o(n.id, `Viewed`), _(n.id));
  }, [e]),
    (0, q.useEffect)(() => {
      if (!A) return;
      let e = !0,
        t = A;
      return (
        x(null),
        Ge(t)
          .then((n) => {
            e && x({ id: t.id, url: n });
          })
          .catch((n) => {
            e && x({ id: t.id, error: n instanceof Error ? n.message : `Video unavailable.` });
          }),
        () => {
          e = !1;
        }
      );
    }, [A?.id, ee]),
    (0, q.useEffect)(() => {
      (y(!1), w(``), O(``));
    }, [g]),
    (0, q.useEffect)(() => {
      if (!A) return;
      let e = document.body.style.overflow;
      document.body.style.overflow = `hidden`;
      function t(e) {
        e.key === `Escape` && _(null);
      }
      return (
        document.addEventListener(`keydown`, t),
        () => {
          ((document.body.style.overflow = e), document.removeEventListener(`keydown`, t));
        }
      );
    }, [A]));
  let ie = (0, q.useMemo)(() => {
      let e = new Set();
      return (
        t.forEach((t) => {
          t.jobTitle.trim() && e.add(t.jobTitle.trim());
        }),
        Array.from(e)
      );
    }, [t]),
    j = (0, q.useMemo)(() => {
      let e = new Set([`Information Technology`, `Recruitment`, `Finance`, `Services`, `Design`]);
      return (
        t.forEach((t) => {
          (t.profile.sector.trim() && e.add(t.profile.sector.trim()),
            t.jobCategory.trim() && e.add(t.jobCategory.trim()));
        }),
        Array.from(e)
      );
    }, [t]),
    M = (0, q.useMemo)(() => {
      let e = new Set(z);
      return s.city && !e.has(s.city) ? [s.city, ...z] : Array.from(e);
    }, [s.city]),
    N = (0, q.useMemo)(() => {
      let e = new Set([`Payroll`, `React`, `Figma`, `HRIS`, `SAP`, `Excel`]);
      return (
        t.forEach((t) => {
          t.profile.skills.forEach((t) => {
            (t[1] || ``)
              .split(`,`)
              .map((e) => e.trim())
              .filter(Boolean)
              .forEach((t) => e.add(t));
          });
        }),
        Array.from(e)
      );
    }, [t]),
    P = (0, q.useMemo)(() => {
      let e = new Set([
        `MS Office`,
        `Recruitment`,
        `Payroll Administration`,
        `HR Operations`,
        `Web Design & UI`,
      ]);
      return (
        t.forEach((t) => {
          t.profile.skills.forEach((t) => {
            t[0]?.trim() && e.add(t[0].trim());
          });
        }),
        Array.from(e)
      );
    }, [t]),
    F = (0, q.useMemo)(() => {
      let e = new Set([`Google UX Design`, `SHRM-CP`, `PIPFA`, `CIPD Level 3`]);
      return (
        t.forEach((t) => {
          t.profile.certifications.forEach((t) => {
            t[0]?.trim() && e.add(t[0].trim());
          });
        }),
        Array.from(e)
      );
    }, [t]),
    I = (0, q.useMemo)(() => t.filter((e) => Qe(e, s, r)), [t, s, r]);
  function L(e) {
    return e.remote
      ? e.avatarUrl || e.profile.photoUrl || k[e.candidateId || ``] || ``
      : e.candidateSource === `self`
        ? n || e.avatarUrl || ``
        : e.avatarUrl || e.profile.photoUrl || ``;
  }
  async function R() {
    let e = t.filter((e) => l.includes(e.id));
    if (e.length && !d) {
      (p(!0), h(`Preparing 0 of ${e.length}...`));
      try {
        let t = await De(e, L, (t) => h(`Preparing ${t} of ${e.length}...`), !0);
        h(
          t
            ? `Downloaded ${e.length - t} files. ${t} failed; see DOWNLOAD_ERRORS.txt in the ZIP.`
            : `Downloaded ${e.length} files.`,
        );
      } catch (e) {
        h(e instanceof Error ? e.message : `Download failed. Please try again.`);
      } finally {
        p(!1);
      }
    }
  }
  function B(e) {
    d || u((t) => (t.includes(e) ? t.filter((t) => t !== e) : [...t, e]));
  }
  function ae(e) {
    (e.status === `Applied` && o(e.id, `Viewed`), _(e.id));
  }
  function V(e, t) {
    c((n) => ({ ...n, [e]: t }));
  }
  function oe() {
    (c(Ke), r && i());
  }
  async function se() {
    if (A && !T) {
      (E(!0), O(``));
      try {
        let e = je(C);
        (await Pe(A.id, C),
          w(``),
          e.blocked
            ? O(
                `This message is against our policies and has been blurred for both parties. View our Privacy Policy & Terms & Conditions.`,
              )
            : (O(`Message sent successfully.`), y(!1)));
      } catch (e) {
        O(e instanceof Error ? e.message : `Your message could not be sent.`);
      } finally {
        E(!1);
      }
    }
  }
  return (0, J.jsxs)(`section`, {
    className: `employer-candidates${l.length ? ` is-selecting` : ``}`,
    "aria-label": `Candidates`,
    children: [
      (0, J.jsxs)(`div`, {
        className: `employer-candidates-layout`,
        children: [
          (0, J.jsxs)(`div`, {
            className: `ecand-main`,
            children: [
              (0, J.jsx)(`header`, {
                className: `ecand-head`,
                children: (0, J.jsxs)(`div`, {
                  className: `ecand-head-text`,
                  children: [
                    (0, J.jsxs)(`h2`, {
                      children: [
                        r
                          ? `${r.jobTitle}${r.newOnly ? ` · New applicants` : ``}`
                          : `All Candidates`,
                        ` `,
                        (0, J.jsx)(`span`, {
                          className: `ecand-total`,
                          children:
                            I.length === t.length
                              ? `Total: ${t.length}`
                              : `${I.length} of ${t.length}`,
                        }),
                      ],
                    }),
                    r
                      ? (0, J.jsxs)(`div`, {
                          className: `ecand-job-filter-bar`,
                          children: [
                            (0, J.jsxs)(`span`, {
                              className: `ecand-job-category-badge`,
                              children: [
                                r.jobCategory || `Job Opening`,
                                ` · `,
                                I.length,
                                ` `,
                                I.length === 1 ? `candidate` : `candidates`,
                              ],
                            }),
                            (0, J.jsx)(`button`, {
                              type: `button`,
                              className: `ecand-show-all-btn`,
                              onClick: i,
                              children: `Show all candidates`,
                            }),
                          ],
                        })
                      : null,
                  ],
                }),
              }),
              (0, J.jsxs)(`div`, {
                className: `ecand-col-head`,
                role: `row`,
                children: [
                  (0, J.jsx)(`span`, { children: `Candidate` }),
                  (0, J.jsx)(`span`, { children: `Applied for` }),
                  (0, J.jsx)(`span`, { className: `ecand-col-download`, children: `Profile` }),
                  (0, J.jsx)(`span`, { className: `ecand-col-download`, children: `CV` }),
                  (0, J.jsx)(`span`, { className: `ecand-col-status`, children: `Status` }),
                ],
              }),
              (0, J.jsx)(`div`, {
                className: `ecand-list`,
                ref: te,
                children:
                  I.length === 0
                    ? (0, J.jsxs)(`div`, {
                        className: `ecand-empty`,
                        children: [
                          (0, J.jsx)(`h3`, { children: `No matching candidates` }),
                          (0, J.jsx)(`p`, {
                            children: r
                              ? `No candidates have applied to ${r.jobTitle} matching these filters yet.`
                              : `Try clearing one or more ATS filters to view all applicants.`,
                          }),
                          (0, J.jsx)(`button`, {
                            type: `button`,
                            className: `ecand-reset-empty-btn`,
                            onClick: oe,
                            children: `Reset filters`,
                          }),
                        ],
                      })
                    : I.map((e) => {
                        let t = L(e),
                          n = Z(e.candidateName),
                          r = [e.candidateCity, e.candidateHeadline].filter(Boolean).join(` · `);
                        return (0, J.jsxs)(
                          `article`,
                          {
                            className: `ecand-row${e.status === `Applied` ? ` is-new` : ` is-seen`}${l.includes(e.id) ? ` is-selected` : ``}`,
                            tabIndex: l.length > 0 ? 0 : void 0,
                            "aria-label": `${e.candidateName}, ${e.jobTitle}`,
                            onClick: (t) => {
                              l.length &&
                                !d &&
                                ((t.target instanceof Element &&
                                  t.target.closest(
                                    `button,input,a,select,textarea,[role="menu"]`,
                                  )) ||
                                  B(e.id));
                            },
                            onKeyDown: (t) => {
                              t.target === t.currentTarget &&
                                l.length > 0 &&
                                (t.key === ` ` || t.key === `Enter`) &&
                                (t.preventDefault(), B(e.id));
                            },
                            children: [
                              (0, J.jsxs)(`div`, {
                                className: `ecand-select-person`,
                                children: [
                                  (0, J.jsx)(`input`, {
                                    className: `ecand-row-checkbox`,
                                    type: `checkbox`,
                                    "aria-label": `Select ${e.candidateName} for ${e.jobTitle}`,
                                    disabled: d,
                                    checked: l.includes(e.id),
                                    onChange: (t) =>
                                      u((n) =>
                                        t.target.checked
                                          ? [...n, e.id]
                                          : n.filter((t) => t !== e.id),
                                      ),
                                  }),
                                  (0, J.jsxs)(`div`, {
                                    className: `ecand-person-details`,
                                    children: [
                                      (0, J.jsx)(`button`, {
                                        type: `button`,
                                        className: `ecand-avatar-button`,
                                        "aria-label": l.length
                                          ? `Select ${e.candidateName}`
                                          : `Open ${e.candidateName} profile`,
                                        onClick: () => (l.length ? B(e.id) : ae(e)),
                                        children: t
                                          ? (0, J.jsx)(`img`, {
                                              className: `ecand-avatar`,
                                              src: t,
                                              alt: e.candidateName,
                                              width: 72,
                                              height: 72,
                                            })
                                          : (0, J.jsx)(`span`, {
                                              className: `ecand-initials`,
                                              "aria-hidden": `true`,
                                              children: n,
                                            }),
                                      }),
                                      (0, J.jsxs)(`div`, {
                                        className: `ecand-person-text`,
                                        children: [
                                          (0, J.jsx)(`div`, {
                                            className: `ecand-name-row`,
                                            children: (0, J.jsx)(`button`, {
                                              type: `button`,
                                              className: `ecand-name-button`,
                                              onClick: () => ae(e),
                                              children: (0, J.jsx)(`strong`, {
                                                children: e.candidateName,
                                              }),
                                            }),
                                          }),
                                          (0, J.jsx)(`small`, {
                                            children: r || `Candidate profile`,
                                          }),
                                          (0, J.jsxs)(`span`, {
                                            className: `ecand-person-meta`,
                                            children: [
                                              (0, J.jsx)(`small`, {
                                                className: `ecand-submission-kind`,
                                                children:
                                                  e.submissionKind === `cv` ? `CV` : `Profile`,
                                              }),
                                              (0, J.jsx)(`small`, {
                                                className: `ecand-new-badge${e.status === `Applied` ? ` is-new` : ``}`,
                                                children: e.status === `Applied` ? `New` : `Seen`,
                                              }),
                                            ],
                                          }),
                                        ],
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                              (0, J.jsx)(`div`, {
                                className: `ecand-applied-cell`,
                                "data-label": `Applied for`,
                                children: (0, J.jsx)(`button`, {
                                  type: `button`,
                                  className: `ecand-applied-btn`,
                                  title: `Filter candidates who applied for ${e.jobTitle}`,
                                  onClick: () =>
                                    l.length
                                      ? B(e.id)
                                      : a({
                                          jobId: e.jobId,
                                          jobTitle: e.jobTitle,
                                          jobCategory: e.jobCategory,
                                        }),
                                  children: e.jobTitle,
                                }),
                              }),
                              (0, J.jsxs)(`div`, {
                                className: `ecand-status-cell`,
                                children: [
                                  (0, J.jsx)(`div`, {
                                    className: `ecand-profile-download-cell`,
                                    children: (0, J.jsx)(`button`, {
                                      type: `button`,
                                      className: `ecand-download-icon`,
                                      title: `Download profile`,
                                      "aria-label": `Download ${e.candidateName} profile`,
                                      disabled: d,
                                      onClick: async () => {
                                        p(!0);
                                        try {
                                          await De([e], L, () => {});
                                        } catch (e) {
                                          h(e instanceof Error ? e.message : `Download failed`);
                                        } finally {
                                          p(!1);
                                        }
                                      },
                                      children: (0, J.jsx)(`svg`, {
                                        width: `18`,
                                        height: `18`,
                                        viewBox: `0 0 24 24`,
                                        fill: `none`,
                                        stroke: `currentColor`,
                                        strokeWidth: `1.8`,
                                        strokeLinecap: `round`,
                                        strokeLinejoin: `round`,
                                        "aria-hidden": `true`,
                                        children: (0, J.jsx)(`path`, {
                                          d: `M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4`,
                                        }),
                                      }),
                                    }),
                                  }),
                                  (0, J.jsx)(`div`, {
                                    className: `ecand-cv-download-cell`,
                                    children:
                                      e.cvPath &&
                                      (0, J.jsx)(`button`, {
                                        type: `button`,
                                        className: `ecand-download-icon`,
                                        title: `Download CV`,
                                        "aria-label": `Download ${e.candidateName} CV`,
                                        onClick: async () => {
                                          p(!0);
                                          try {
                                            await Ee(e);
                                          } catch (e) {
                                            h(
                                              e instanceof Error
                                                ? e.message
                                                : `CV download failed.`,
                                            );
                                          } finally {
                                            p(!1);
                                          }
                                        },
                                        disabled: d,
                                        children: (0, J.jsx)(`svg`, {
                                          width: `18`,
                                          height: `18`,
                                          viewBox: `0 0 24 24`,
                                          fill: `none`,
                                          stroke: `currentColor`,
                                          strokeWidth: `1.8`,
                                          strokeLinecap: `round`,
                                          strokeLinejoin: `round`,
                                          "aria-hidden": `true`,
                                          children: (0, J.jsx)(`path`, {
                                            d: `M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4`,
                                          }),
                                        }),
                                      }),
                                  }),
                                  (0, J.jsx)($e, {
                                    status: e.status,
                                    candidateName: e.candidateName,
                                    onSelect: (t) => o(e.id, t),
                                  }),
                                ],
                              }),
                            ],
                          },
                          e.id,
                        );
                      }),
              }),
              (l.length > 0 || m) &&
                (0, J.jsxs)(`div`, {
                  className: `ecand-selection-footer`,
                  children: [
                    l.length > 0 &&
                      (0, J.jsx)(`div`, {
                        className: `ecand-download-toolbar`,
                        children: (0, J.jsxs)(J.Fragment, {
                          children: [
                            (0, J.jsxs)(`label`, {
                              children: [
                                (0, J.jsx)(`input`, {
                                  type: `checkbox`,
                                  disabled: d || !I.length,
                                  checked: I.length > 0 && I.every((e) => l.includes(e.id)),
                                  onChange: (e) =>
                                    u((t) =>
                                      e.target.checked
                                        ? Array.from(new Set([...t, ...I.map((e) => e.id)]))
                                        : t.filter((e) => !I.some((t) => t.id === e)),
                                    ),
                                }),
                                ` Select all shown`,
                              ],
                            }),
                            (0, J.jsxs)(`span`, {
                              children: [t.filter((e) => l.includes(e.id)).length, ` selected`],
                            }),
                            (0, J.jsx)(`button`, {
                              type: `button`,
                              disabled: d || !l.some((e) => t.some((t) => t.id === e)),
                              onClick: () => void R(),
                              children: d ? `Preparing downloads...` : `Download`,
                            }),
                            (0, J.jsx)(`button`, {
                              type: `button`,
                              disabled: d || !l.length,
                              onClick: () => u([]),
                              children: `Clear selection`,
                            }),
                          ],
                        }),
                      }),
                    m &&
                      (0, J.jsx)(`p`, {
                        className: `ecand-download-status`,
                        role: `status`,
                        children: m,
                      }),
                  ],
                }),
            ],
          }),
          (0, J.jsxs)(`aside`, {
            className: `ecand-filters`,
            "aria-label": `ATS Filters`,
            children: [
              (0, J.jsx)(`h3`, { children: `ATS Filters` }),
              (0, J.jsxs)(`form`, {
                className: `ecand-filter-form`,
                onSubmit: (e) => {
                  (e.preventDefault(), te.current?.scrollTo({ top: 0, behavior: `smooth` }));
                },
                children: [
                  (0, J.jsxs)(`div`, {
                    className: `ecand-filter-grid`,
                    children: [
                      (0, J.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, J.jsx)(`span`, { children: `Role` }),
                          (0, J.jsx)(f, {
                            label: `Role`,
                            value: s.role,
                            options: ie,
                            placeholder: `Any Role`,
                            allowEmptyOption: `Any Role`,
                            customLabel: `role`,
                            onChange: (e) => V(`role`, e),
                          }),
                        ],
                      }),
                      (0, J.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, J.jsx)(`span`, { children: `Experience Range` }),
                          (0, J.jsx)(f, {
                            label: `Experience Range`,
                            value: s.experienceRange,
                            options: Je,
                            placeholder: `Any Experience`,
                            allowEmptyOption: `Any Experience`,
                            customLabel: `experience`,
                            onChange: (e) => V(`experienceRange`, e),
                          }),
                        ],
                      }),
                      (0, J.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, J.jsx)(`span`, { children: `Sector` }),
                          (0, J.jsx)(f, {
                            label: `Sector`,
                            value: s.sector,
                            options: j,
                            placeholder: `Any Sector`,
                            allowEmptyOption: `Any Sector`,
                            customLabel: `sector`,
                            onChange: (e) => V(`sector`, e),
                          }),
                        ],
                      }),
                      (0, J.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, J.jsx)(`span`, { children: `City` }),
                          (0, J.jsx)(f, {
                            label: `City`,
                            value: s.city,
                            options: M,
                            placeholder: `Any City`,
                            allowEmptyOption: `Any City`,
                            customLabel: `city`,
                            onChange: (e) => V(`city`, e),
                          }),
                        ],
                      }),
                      (0, J.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, J.jsx)(`span`, { children: `Technical Skills` }),
                          (0, J.jsx)(f, {
                            label: `Technical Skills`,
                            value: s.technicalSkill,
                            options: N,
                            placeholder: `Any Technical Skill`,
                            allowEmptyOption: `Any Technical Skill`,
                            customLabel: `technical skill`,
                            onChange: (e) => V(`technicalSkill`, e),
                          }),
                        ],
                      }),
                      (0, J.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, J.jsx)(`span`, { children: `General Skills` }),
                          (0, J.jsx)(f, {
                            label: `General Skills`,
                            value: s.generalSkill,
                            options: P,
                            placeholder: `Any Skill`,
                            allowEmptyOption: `Any Skill`,
                            customLabel: `skill`,
                            onChange: (e) => V(`generalSkill`, e),
                          }),
                        ],
                      }),
                      (0, J.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, J.jsx)(`span`, { children: `Minimum Education` }),
                          (0, J.jsx)(f, {
                            label: `Minimum Education`,
                            value: s.minEducation,
                            options: Object.keys(qe),
                            placeholder: `Any Education`,
                            allowEmptyOption: `Any Education`,
                            customLabel: `education`,
                            onChange: (e) => V(`minEducation`, e),
                          }),
                        ],
                      }),
                      (0, J.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, J.jsx)(`span`, { children: `Certification` }),
                          (0, J.jsx)(f, {
                            label: `Certification`,
                            value: s.certification,
                            options: F,
                            placeholder: `Any Certification`,
                            allowEmptyOption: `Any Certification`,
                            customLabel: `certification`,
                            onChange: (e) => V(`certification`, e),
                          }),
                        ],
                      }),
                      (0, J.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, J.jsx)(`span`, { children: `License & Registration` }),
                          (0, J.jsx)(f, {
                            label: `License & Registration`,
                            value: s.license,
                            options: Xe,
                            placeholder: `Any License`,
                            allowEmptyOption: `Any License`,
                            customLabel: `license`,
                            onChange: (e) => V(`license`, e),
                          }),
                        ],
                      }),
                      (0, J.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, J.jsx)(`span`, { children: `Age range` }),
                          (0, J.jsx)(f, {
                            label: `Age range`,
                            value: s.ageRange,
                            options: Ye,
                            placeholder: `Any Age`,
                            allowEmptyOption: `Any Age`,
                            customLabel: `age range`,
                            onChange: (e) => V(`ageRange`, e),
                          }),
                        ],
                      }),
                      (0, J.jsxs)(`label`, {
                        className: `ecand-filter-field ecand-keywords`,
                        children: [
                          (0, J.jsx)(`span`, { children: `Role Keywords` }),
                          (0, J.jsx)(`input`, {
                            type: `text`,
                            "aria-label": `Role Keywords`,
                            value: s.keywords,
                            placeholder: `Search role, skills, or name`,
                            onChange: (e) => V(`keywords`, e.target.value),
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, J.jsxs)(`div`, {
                    className: `ecand-filter-actions`,
                    children: [
                      (0, J.jsxs)(`button`, {
                        type: `submit`,
                        className: `ecand-ats-btn`,
                        children: [
                          (0, J.jsx)(`img`, {
                            src: `/assets/portal-account/ats-search-icon.svg`,
                            alt: ``,
                            width: 14,
                            height: 14,
                            "aria-hidden": `true`,
                          }),
                          (0, J.jsx)(`span`, { children: `ATS Search` }),
                        ],
                      }),
                      (0, J.jsx)(`button`, {
                        type: `button`,
                        className: `ecand-clear-btn`,
                        onClick: oe,
                        children: `Clear filters`,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      A
        ? (0, Ve.createPortal)(
            (0, J.jsx)(`div`, {
              className: `ecand-modal-backdrop`,
              role: `dialog`,
              "aria-modal": `true`,
              "aria-label": `${A.candidateName} Profile`,
              onClick: (e) => {
                e.target === e.currentTarget && _(null);
              },
              children: (0, J.jsxs)(`div`, {
                className: `ecand-modal-dialog`,
                children: [
                  (0, J.jsx)(`button`, {
                    type: `button`,
                    className: `ecand-modal-close`,
                    "aria-label": `Close candidate profile`,
                    onClick: () => _(null),
                    children: (0, J.jsx)(`svg`, {
                      width: `22`,
                      height: `22`,
                      viewBox: `0 0 24 24`,
                      fill: `none`,
                      stroke: `currentColor`,
                      strokeWidth: `2`,
                      strokeLinecap: `round`,
                      "aria-hidden": `true`,
                      children: (0, J.jsx)(`path`, { d: `m6 6 12 12M18 6 6 18` }),
                    }),
                  }),
                  m &&
                    (0, J.jsx)(`p`, {
                      role: `status`,
                      className: `ecand-download-status`,
                      children: m,
                    }),
                  v
                    ? (0, J.jsxs)(`form`, {
                        className: `ecand-message-composer`,
                        onSubmit: (e) => {
                          (e.preventDefault(), se());
                        },
                        children: [
                          (0, J.jsxs)(`label`, {
                            children: [
                              (0, J.jsxs)(`span`, { children: [`Message to `, A.candidateName] }),
                              (0, J.jsx)(`textarea`, {
                                autoFocus: !0,
                                required: !0,
                                maxLength: 5e3,
                                value: C,
                                placeholder: `Write your message...`,
                                onChange: (e) => w(e.target.value),
                              }),
                            ],
                          }),
                          (0, J.jsxs)(`p`, {
                            style: { margin: `6px 0 0`, fontSize: 11.5, color: `#576780` },
                            children: [
                              `Sharing or requesting WhatsApp/phone numbers or emails is blurred automatically under our`,
                              ` `,
                              (0, J.jsx)(`a`, {
                                href: `/privacy-policy`,
                                target: `_blank`,
                                rel: `noopener noreferrer`,
                                style: { color: `#0144ab`, fontWeight: 700 },
                                children: `Privacy Policy`,
                              }),
                              ` `,
                              `&`,
                              ` `,
                              (0, J.jsx)(`a`, {
                                href: `/terms`,
                                target: `_blank`,
                                rel: `noopener noreferrer`,
                                style: { color: `#0144ab`, fontWeight: 700 },
                                children: `Terms & Conditions`,
                              }),
                              `.`,
                            ],
                          }),
                          (0, J.jsxs)(`div`, {
                            className: `ecand-message-actions`,
                            children: [
                              D ? (0, J.jsx)(`p`, { role: `status`, children: D }) : null,
                              (0, J.jsx)(`button`, {
                                type: `button`,
                                onClick: () => y(!1),
                                children: `Cancel`,
                              }),
                              (0, J.jsx)(`button`, {
                                type: `submit`,
                                disabled: T || !C.trim(),
                                children: T ? `Sending...` : `Send Message`,
                              }),
                            ],
                          }),
                        ],
                      })
                    : D
                      ? (0, J.jsx)(`p`, {
                          className: `ecand-message-notice`,
                          role: `status`,
                          children: D,
                        })
                      : null,
                  (0, J.jsxs)(`div`, {
                    className: `ecand-modal-body`,
                    children: [
                      (0, J.jsx)(G, {
                        ...K(A, L(A)),
                        videoUrl: b?.id === A.id ? b.url : K(A).videoUrl,
                        headerActions: (0, J.jsxs)(J.Fragment, {
                          children: [
                            (0, J.jsx)(`button`, {
                              type: `button`,
                              title: `Message candidate`,
                              "aria-label": `Message candidate`,
                              "aria-expanded": v,
                              onClick: () => {
                                (y((e) => !e), O(``));
                              },
                              children: (0, J.jsx)(`svg`, {
                                width: `18`,
                                height: `18`,
                                viewBox: `0 0 24 24`,
                                fill: `none`,
                                stroke: `currentColor`,
                                strokeWidth: `1.8`,
                                "aria-hidden": `true`,
                                children: (0, J.jsx)(`path`, {
                                  d: `M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2V11.5A8.5 8.5 0 0 1 10.5 3h2a8.5 8.5 0 0 1 8.5 8.5Z`,
                                }),
                              }),
                            }),
                            (0, J.jsx)($e, {
                              status: A.status,
                              candidateName: A.candidateName,
                              onSelect: (e) => o(A.id, e),
                            }),
                          ],
                        }),
                      }),
                      b?.id === A.id &&
                        b.error &&
                        (0, J.jsxs)(`p`, {
                          className: `ecand-video-error`,
                          role: `status`,
                          children: [
                            b.error,
                            ` `,
                            (0, J.jsx)(`button`, {
                              type: `button`,
                              onClick: () => S((e) => e + 1),
                              children: `Retry video`,
                            }),
                          ],
                        }),
                    ],
                  }),
                ],
              }),
            }),
            document.body,
          )
        : null,
    ],
  });
}
var tt = `/assets/portal-account/employer-status-caret.svg`;
function nt({
  jobs: e,
  loading: t = !1,
  applicationsReady: r = !0,
  applications: i,
  candidateAccessEnabled: a = !0,
  onEditJob: o,
  onViewJob: s,
  onDeleteJob: c,
  onPostJob: l,
  onSearchCandidates: u,
  onSelectJob: d,
  onChangeStatus: f,
}) {
  let [p, m] = (0, q.useState)(null),
    [h, g] = (0, q.useState)(null),
    [v, y] = (0, q.useState)(null),
    [x, ee] = (0, q.useState)(null),
    [S, C] = (0, q.useState)({}),
    w = (0, q.useRef)(null),
    T = (0, q.useRef)(null),
    E = (0, q.useRef)(null),
    D = (0, q.useRef)(null);
  return (
    (0, q.useLayoutEffect)(() => {
      let e = T.current,
        t = e?.closest(`.employer-dashboard`),
        n = t?.querySelector(`.dashboard-shared-header`),
        r = t?.querySelector(`.dashboard-shell`),
        i = e?.closest(`.dashboard-content-transition`);
      if (!e || !t || !n || !r || !i) return;
      let a = () => {
          let e = D.current,
            t = E.current;
          if (!e || !t) return;
          if (!window.matchMedia(`(min-width:801px)`).matches) {
            e.style.clipPath = ``;
            return;
          }
          let n = e.getBoundingClientRect(),
            r = Math.max(0, t.getBoundingClientRect().bottom - n.top),
            i = Math.max(0, n.bottom - (window.innerHeight - 40));
          e.style.clipPath = `inset(${r}px 0 ${i}px 0)`;
        },
        o = () => {
          let e = getComputedStyle(r),
            o = getComputedStyle(i),
            s = (e) => Number.parseFloat(e) || 0,
            c = n.getBoundingClientRect().height + s(e.marginTop) + s(e.paddingTop),
            l = i.getBoundingClientRect();
          (t.style.setProperty(`--employer-frame-top`, `${c}px`),
            t.style.setProperty(`--employer-frame-left`, `${l.left}px`),
            t.style.setProperty(`--employer-frame-width`, `${l.width}px`),
            t.style.setProperty(`--employer-sidebar-top`, `${c}px`),
            t.style.setProperty(
              `--employer-jobs-top`,
              `${c + s(o.paddingTop) + s(o.borderTopWidth)}px`,
            ),
            a());
        };
      o();
      let s = new ResizeObserver(o);
      return (
        s.observe(n),
        s.observe(r),
        s.observe(i),
        window.addEventListener(`scroll`, a, { passive: !0 }),
        () => {
          (s.disconnect(), window.removeEventListener(`scroll`, a));
        }
      );
    }, []),
    (0, q.useEffect)(() => {
      if (!p) return;
      function e(e) {
        e.target instanceof Node &&
          !w.current?.querySelector(`.ejobs-status-wrap.is-menu-open`)?.contains(e.target) &&
          m(null);
      }
      function t(e) {
        e.key === `Escape` && m(null);
      }
      return (
        document.addEventListener(`pointerdown`, e),
        document.addEventListener(`keydown`, t),
        () => {
          (document.removeEventListener(`pointerdown`, e),
            document.removeEventListener(`keydown`, t));
        }
      );
    }, [p]),
    (0, J.jsxs)(`section`, {
      ref: T,
      className: `employer-jobs`,
      "aria-label": `Jobs Posted`,
      children: [
        (0, J.jsxs)(`div`, {
          ref: E,
          className: `ejobs-fixed-top`,
          children: [
            (0, J.jsxs)(`header`, {
              className: `ejobs-head`,
              children: [
                (0, J.jsxs)(`h2`, {
                  children: [
                    `Jobs Posted `,
                    (0, J.jsxs)(`span`, {
                      className: `ejobs-total`,
                      children: [`Total: `, e.length],
                    }),
                  ],
                }),
                (0, J.jsxs)(`div`, {
                  className: `ejobs-head-actions`,
                  children: [
                    (0, J.jsx)(`button`, {
                      type: `button`,
                      className: `ejobs-search-btn`,
                      onClick: u,
                      disabled: !a,
                      title: a
                        ? `Search Candidates`
                        : `Post at least one job to unlock candidate search`,
                      children: `Search Candidates`,
                    }),
                    (0, J.jsx)(`button`, {
                      type: `button`,
                      className: `ejobs-post-btn`,
                      onClick: l,
                      children: `Post a job`,
                    }),
                  ],
                }),
              ],
            }),
            (0, J.jsxs)(`div`, {
              className: `ejobs-col-head`,
              "aria-hidden": `true`,
              children: [
                (0, J.jsx)(`span`, { className: `ejobs-col-title`, children: `Job title` }),
                (0, J.jsx)(`span`, { className: `ejobs-col-deadline`, children: `Deadline` }),
                (0, J.jsx)(`span`, { className: `ejobs-col-count`, children: `Applied` }),
                (0, J.jsx)(`span`, { className: `ejobs-col-count`, children: `New` }),
                (0, J.jsx)(`span`, { className: `ejobs-col-action`, children: `Action` }),
              ],
            }),
          ],
        }),
        (0, J.jsx)(`div`, {
          ref: D,
          className: `ejobs-table-wrap`,
          children: (0, J.jsx)(`div`, {
            className: `ejobs-list`,
            ref: w,
            children:
              e.length === 0
                ? t
                  ? (0, J.jsxs)(`div`, {
                      className: `ejobs-empty`,
                      role: `status`,
                      "aria-live": `polite`,
                      children: [
                        (0, J.jsx)(`h3`, { children: `Loading your jobs...` }),
                        (0, J.jsx)(`p`, {
                          children: `Fetching your published job listings and applicants.`,
                        }),
                      ],
                    })
                  : (0, J.jsxs)(`div`, {
                      className: `ejobs-empty`,
                      children: [
                        (0, J.jsx)(`h3`, { children: `No jobs posted yet` }),
                        (0, J.jsx)(`p`, {
                          children: `Jobs you publish from Job Post will appear here automatically.`,
                        }),
                        (0, J.jsx)(`button`, {
                          type: `button`,
                          className: `ejobs-post-btn`,
                          onClick: l,
                          children: `Post a job`,
                        }),
                      ],
                    })
                : e.map((e) => {
                    let t = S[e.id] || e.status,
                      r = t === `Open`,
                      a = p === e.id,
                      l = i.filter((t) => t.jobId === e.id),
                      u = l.length
                        ? l.filter((e) => e.status !== `Applied`).length
                        : (e.viewedApplicants ?? 0),
                      w = l.length
                        ? l.filter((e) => e.status === `Applied`).length
                        : (e.newApplicants ?? 0),
                      T = l.length || u + w,
                      E = e.workMode || b(e.jobType, e.location),
                      D = [n(e.jobType), E].filter(Boolean).join(` · `);
                    return (0, J.jsxs)(
                      `article`,
                      {
                        className: `ejobs-row`,
                        onClick: (t) => {
                          t.target.closest(`button,a`) || s(e);
                        },
                        children: [
                          (0, J.jsx)(`div`, {
                            className: `ejobs-title-cell`,
                            children: (0, J.jsxs)(`button`, {
                              type: `button`,
                              className: `ejobs-title-btn`,
                              onClick: () => s(e),
                              "aria-label": `View job ${e.jobTitle}`,
                              children: [
                                (0, J.jsx)(`h3`, { children: e.jobTitle }),
                                D && (0, J.jsx)(`p`, { className: `ejobs-meta`, children: D }),
                              ],
                            }),
                          }),
                          (0, J.jsx)(`div`, {
                            className: `ejobs-cell ejobs-cell-deadline`,
                            "data-label": `Deadline`,
                            children: (0, J.jsx)(`span`, { children: _(e.timeline) }),
                          }),
                          (0, J.jsx)(`div`, {
                            className: `ejobs-cell ejobs-cell-count`,
                            "data-label": `Applied`,
                            children: (0, J.jsx)(`button`, {
                              type: `button`,
                              className: `ejobs-count-btn`,
                              "aria-label": `View ${T} applications for ${e.jobTitle}`,
                              onClick: () => d(e, !1),
                              children: T,
                            }),
                          }),
                          (0, J.jsx)(`div`, {
                            className: `ejobs-cell ejobs-cell-count`,
                            "data-label": `New`,
                            children: (0, J.jsx)(`button`, {
                              type: `button`,
                              className: `ejobs-count-btn`,
                              "aria-label": `View ${w} new applicants for ${e.jobTitle}`,
                              onClick: () => d(e, !0),
                              children: w,
                            }),
                          }),
                          (0, J.jsx)(`div`, {
                            className: `ejobs-action-cell`,
                            children: (0, J.jsxs)(`div`, {
                              className: `ejobs-status-wrap${a ? ` is-menu-open` : ``}`,
                              children: [
                                (0, J.jsxs)(`button`, {
                                  type: `button`,
                                  className: `ejobs-status-pill ${r ? `is-open` : `is-closed`}`,
                                  "aria-haspopup": `menu`,
                                  "aria-expanded": a,
                                  "aria-label": `Action for ${e.jobTitle}`,
                                  disabled: v === e.id,
                                  onPointerDown: (e) => e.stopPropagation(),
                                  onClick: (t) => {
                                    (g(null), p === e.id ? m(null) : m(e.id));
                                  },
                                  children: [
                                    (0, J.jsx)(`span`, {
                                      children: v === e.id && x === `delete` ? `Deleting...` : t,
                                    }),
                                    (0, J.jsx)(`img`, {
                                      src: tt,
                                      alt: ``,
                                      width: 18,
                                      height: 18,
                                      className: `ejobs-status-caret`,
                                    }),
                                  ],
                                }),
                                a
                                  ? (0, J.jsxs)(`div`, {
                                      className: `ejobs-status-menu is-action-menu`,
                                      role: `menu`,
                                      "aria-label": `Actions for ${e.jobTitle}`,
                                      children: [
                                        [`Open`, `Closed`].map((n) =>
                                          (0, J.jsxs)(
                                            `button`,
                                            {
                                              type: `button`,
                                              role: `menuitemradio`,
                                              "aria-checked": t === n,
                                              className: `ejobs-status-option${t === n ? ` is-selected` : ``}`,
                                              onClick: () => {
                                                (C((t) => ({ ...t, [e.id]: n })),
                                                  m(null),
                                                  Promise.resolve(f(e.id, n)).catch(() =>
                                                    C((t) => ({ ...t, [e.id]: e.status })),
                                                  ));
                                              },
                                              children: [
                                                (0, J.jsx)(`span`, {
                                                  className: `ejobs-dot ${n === `Open` ? `is-open` : `is-closed`}`,
                                                  "aria-hidden": `true`,
                                                }),
                                                n,
                                              ],
                                            },
                                            n,
                                          ),
                                        ),
                                        (0, J.jsx)(`button`, {
                                          type: `button`,
                                          role: `menuitem`,
                                          className: `ejobs-status-option`,
                                          onClick: () => {
                                            (m(null), o(e));
                                          },
                                          children: `Edit`,
                                        }),
                                        (0, J.jsx)(`button`, {
                                          type: `button`,
                                          role: `menuitem`,
                                          className: `ejobs-status-option is-delete`,
                                          disabled: v === e.id,
                                          onClick: async () => {
                                            if (h !== e.id) g(e.id);
                                            else {
                                              (y(e.id), ee(`delete`));
                                              try {
                                                (await c(e.id), m(null));
                                              } catch {
                                              } finally {
                                                (y(null), ee(null), g(null));
                                              }
                                            }
                                          },
                                          children: h === e.id ? `Confirm delete` : `Delete`,
                                        }),
                                        h === e.id
                                          ? (0, J.jsx)(`button`, {
                                              type: `button`,
                                              role: `menuitem`,
                                              className: `ejobs-status-option`,
                                              onClick: () => g(null),
                                              children: `Cancel`,
                                            })
                                          : null,
                                      ],
                                    })
                                  : null,
                              ],
                            }),
                          }),
                        ],
                      },
                      e.id,
                    );
                  }),
          }),
        }),
      ],
    })
  );
}
var rt = `hrwala-employer-settings`,
  it = [
    {
      key: `newApplications`,
      title: `New applications`,
      description: `When someone applies to one of your jobs.`,
    },
    {
      key: `candidateMessages`,
      title: `Candidate messages`,
      description: `When a candidate sends you a message.`,
    },
    {
      key: `interviewUpdates`,
      title: `Interview updates`,
      description: `When a candidate responds to an interview invitation.`,
    },
    {
      key: `jobListingExpiry`,
      title: `Job listing expiry`,
      description: `Before a job listing closes to new applications.`,
    },
  ],
  at = _e;
function ot({ mode: e, employerEmail: t }) {
  let [n, r] = (0, q.useState)(at),
    [i, a] = (0, q.useState)(null),
    [o, s] = (0, q.useState)(!1),
    [c, l] = (0, q.useState)(!1),
    [u, d] = (0, q.useState)(``),
    [f, p] = (0, q.useState)(!1),
    [m, h] = (0, q.useState)(``),
    [g, _] = (0, q.useState)(0);
  function v(e, t = `Settings saved.`) {
    let n = { ...at(), ...e };
    r(n);
    try {
      (localStorage.setItem(rt, JSON.stringify(n)),
        window.dispatchEvent(new CustomEvent(pe)),
        a({ error: !1, text: t }));
    } catch {
      a({ error: !0, text: `Settings updated for this session.` });
    }
  }
  async function y() {
    if (o || (Fe && !m)) return;
    a(null);
    let e = ``;
    try {
      let t = JSON.parse(localStorage.getItem(`hrwala-employer-draft`) || `{}`);
      typeof t?.email == `string` && (e = t.email.trim());
    } catch {
      e = ``;
    }
    if (!(t.trim() || e))
      a({ error: !0, text: `Please add your email address in Company Profile first.` });
    else {
      s(!0);
      try {
        let { data: e, error: t } = await U.auth.getUser();
        if (t || !e.user?.email) {
          a({ error: !0, text: `Please sign in again to change your password.` });
          return;
        }
        let { error: n } = await U.auth.resetPasswordForEmail(e.user.email, {
          redirectTo: `${window.location.origin}/reset-password?intent=post`,
          captchaToken: m,
        });
        a(
          n
            ? { error: !0, text: n.message }
            : { error: !1, text: `Password reset link sent to your email.` },
        );
      } catch {
        a({ error: !0, text: `Could not send password reset email. Please try again.` });
      } finally {
        (h(``), _((e) => e + 1), s(!1));
      }
    }
  }
  async function b(e) {
    (e.preventDefault(), a(null));
    let t = u.trim();
    if (t) {
      s(!0);
      try {
        let { error: e } = await U.auth.updateUser({ email: t });
        if (e) {
          a({ error: !0, text: e.message });
          return;
        }
        (a({ error: !1, text: `Confirmation links sent to your old and new email addresses.` }),
          l(!1),
          d(``));
      } catch {
        a({ error: !0, text: `Could not update your email address. Please try again.` });
      } finally {
        s(!1);
      }
    }
  }
  async function x() {
    (a(null),
      await S(),
      history.pushState({}, ``, `/`),
      window.dispatchEvent(new PopStateEvent(`popstate`)));
  }
  async function ee() {
    p(!0);
  }
  return e === `privacy`
    ? (0, J.jsxs)(`section`, {
        className: `employer-settings is-privacy`,
        "aria-label": `Account and Privacy`,
        children: [
          (0, J.jsx)(`h2`, { children: `Account` }),
          (0, J.jsx)(`div`, { className: `esettings-divider`, "aria-hidden": `true` }),
          (0, J.jsx)(de, { role: `employer` }),
          (0, J.jsx)(`div`, { className: `esettings-divider`, "aria-hidden": `true` }),
          (0, J.jsxs)(`div`, {
            className: `esettings-email-section`,
            children: [
              (0, J.jsxs)(`div`, {
                className: `esettings-password-row is-email-header`,
                children: [
                  (0, J.jsxs)(`div`, {
                    children: [
                      (0, J.jsx)(`h3`, { children: `Change Your Email Address` }),
                      (0, J.jsx)(`p`, {
                        children: `Enter the new email address you’d like to use for your HRwala account.`,
                      }),
                    ],
                  }),
                  (0, J.jsx)(`button`, {
                    type: `button`,
                    className: `esettings-email-btn`,
                    "aria-expanded": c,
                    onClick: () => {
                      (l((e) => !e), a(null));
                    },
                    children: `Change Email`,
                  }),
                ],
              }),
              c
                ? (0, J.jsxs)(`form`, {
                    className: `esettings-email-form`,
                    onSubmit: (e) => void b(e),
                    children: [
                      (0, J.jsx)(`input`, {
                        type: `email`,
                        "aria-label": `New email address`,
                        value: u,
                        placeholder: `new-email@example.com`,
                        required: !0,
                        onChange: (e) => d(e.target.value),
                      }),
                      (0, J.jsx)(`button`, {
                        type: `submit`,
                        className: `esettings-email-save`,
                        disabled: o,
                        children: o ? `Sending...` : `Save Email`,
                      }),
                      (0, J.jsx)(`button`, {
                        type: `button`,
                        className: `esettings-email-cancel`,
                        onClick: () => {
                          (l(!1), d(``));
                        },
                        children: `Cancel`,
                      }),
                    ],
                  })
                : null,
            ],
          }),
          (0, J.jsxs)(`section`, {
            className: `esettings-section`,
            "aria-label": `Company Profile Visibility`,
            children: [
              (0, J.jsx)(`h3`, { children: `Company Profile Visibility` }),
              (0, J.jsx)(`p`, { children: `Choose who can view your company profile.` }),
              (0, J.jsx)(`div`, {
                className: `esettings-radio-group`,
                children: [
                  [`everyone`, `Everyone`],
                  [`candidates`, `Signed-in candidates`],
                ].map(([e, t]) =>
                  (0, J.jsxs)(
                    `label`,
                    {
                      className: `esettings-radio-option`,
                      children: [
                        (0, J.jsx)(`input`, {
                          type: `radio`,
                          name: `companyVisibility`,
                          checked: n.companyVisibility === e,
                          onChange: () =>
                            v({ companyVisibility: e }, `Visibility preference saved.`),
                        }),
                        (0, J.jsx)(`span`, { children: t }),
                      ],
                    },
                    e,
                  ),
                ),
              }),
            ],
          }),
          (0, J.jsxs)(`section`, {
            className: `esettings-manage`,
            "aria-label": `Manage Account`,
            children: [
              (0, J.jsx)(`h3`, { children: `Manage Account` }),
              (0, J.jsxs)(`div`, {
                className: `esettings-account-actions`,
                children: [
                  (0, J.jsx)(`button`, {
                    type: `button`,
                    className: `esettings-signout`,
                    onClick: () => void x(),
                    children: `Sign Out`,
                  }),
                  (0, J.jsx)(`button`, {
                    type: `button`,
                    className: `esettings-delete`,
                    onClick: () => void ee(),
                    children: `Delete Account`,
                  }),
                ],
              }),
              f
                ? (0, J.jsx)(`p`, {
                    className: `esettings-delete-warning`,
                    role: `alert`,
                    children: `You cannot delete your profile as this feature is disabled by HRwala Team.`,
                  })
                : null,
            ],
          }),
          i
            ? (0, J.jsx)(`p`, {
                className: `esettings-notice${i.error ? ` is-error` : ``}`,
                role: `status`,
                children: i.text,
              })
            : null,
        ],
      })
    : (0, J.jsxs)(`section`, {
        className: `employer-settings`,
        "aria-label": `Settings`,
        children: [
          (0, J.jsx)(`h2`, { children: `Settings` }),
          (0, J.jsx)(`div`, { className: `esettings-divider`, "aria-hidden": `true` }),
          (0, J.jsxs)(`div`, {
            className: `esettings-password-row`,
            children: [
              (0, J.jsxs)(`div`, {
                children: [
                  (0, J.jsx)(`h3`, { children: `Change Account Password` }),
                  (0, J.jsx)(`p`, {
                    children: `Enter the new password you’d like to use for your HRwala account.`,
                  }),
                ],
              }),
              (0, J.jsx)(`button`, {
                type: `button`,
                className: `esettings-password-btn`,
                disabled: o || (Fe && !m),
                onClick: () => void y(),
                children: o ? `Sending...` : `Change Password`,
              }),
            ],
          }),
          (0, J.jsx)(Ie, { onToken: h }, g),
          (0, J.jsxs)(`section`, {
            className: `esettings-notifications`,
            "aria-label": `Hiring Notifications`,
            children: [
              (0, J.jsxs)(`div`, {
                className: `esettings-notifications-head`,
                children: [
                  (0, J.jsx)(`h3`, { children: `Hiring Notifications` }),
                  (0, J.jsx)(`span`, { className: `esettings-email-col`, children: `Enabled` }),
                ],
              }),
              (0, J.jsx)(`div`, {
                className: `esettings-list`,
                children: it.map((e) =>
                  (0, J.jsxs)(
                    `label`,
                    {
                      className: `esettings-row`,
                      children: [
                        (0, J.jsxs)(`span`, {
                          className: `esettings-row-text`,
                          children: [
                            (0, J.jsx)(`strong`, { children: e.title }),
                            (0, J.jsx)(`small`, { children: e.description }),
                          ],
                        }),
                        (0, J.jsxs)(`span`, {
                          className: `esettings-toggle`,
                          children: [
                            (0, J.jsx)(`input`, {
                              type: `checkbox`,
                              role: `switch`,
                              checked: n[e.key],
                              "aria-label": `${e.title} email notifications`,
                              onChange: (t) => v({ [e.key]: t.target.checked }),
                            }),
                            (0, J.jsx)(`span`, { "aria-hidden": `true` }),
                          ],
                        }),
                      ],
                    },
                    e.key,
                  ),
                ),
              }),
            ],
          }),
          (0, J.jsx)(xe, {
            conversationNotifications: n.conversationNotifications,
            notificationSound: n.notificationSound,
            enterToSend: n.enterToSend,
            onChange: (e) => v(e),
          }),
          i
            ? (0, J.jsx)(`p`, {
                className: `esettings-notice${i.error ? ` is-error` : ``}`,
                role: `status`,
                children: i.text,
              })
            : null,
        ],
      });
}
var st = `/assets/portal-account/`,
  ct = [
    `Company Profile`,
    `Job Post`,
    `Jobs`,
    `Candidates`,
    `Messages`,
    `Settings`,
    `Account`,
    `Feedback`,
    `Help`,
    `My Communities`,
    `My Connections`,
    `Notifications`,
  ],
  lt = [0, 1, 2, 3, 4, 9, 10, 5, 6, 11, 7, 8],
  ut = [
    `company-profile`,
    `job-post`,
    `jobs`,
    `candidates`,
    `messages`,
    `settings`,
    `privacy`,
    `feedback`,
    `help`,
    `communities`,
    `connections`,
    `notifications`,
  ],
  dt =
    `Technology & Digital Services,Business Development,Information Technology,Manufacturing,Recruitment,Services,Education,Banking,Finance,Real Estate,Healthcare,Insurance,Marketing & Advertising,Telecommunications,Logistics & Supply Chain,N.G.O.,Retail,Accounting,Travel,Call Center,Construction,BPO,Consultants,Electronics,Hospitality,Other`.split(
      `,`,
    );
function ft(e) {
  let t = e
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, ``)
    .slice(0, 8);
  return t.length > 7 ? `${t.slice(0, 7)}-${t.slice(7)}` : t;
}
var pt = {
  country: ``,
  companyName: ``,
  contact: ``,
  whatsapp: ``,
  contactCountry: `PK`,
  whatsappCountry: `PK`,
  email: ``,
  city: ``,
  ntn: ``,
  sector: ``,
  address: ``,
  website: ``,
  overview: ``,
  profileComplete: ``,
};
function mt() {
  try {
    let e = JSON.parse(localStorage.getItem(`hrwala-employer-draft`) || `{}`),
      t = { ...pt, ...(e && typeof e == `object` ? e : {}) };
    return {
      ...t,
      contact: L(t.contact || ``, t.contactCountry || t.country || `PK`),
      whatsapp: L(t.whatsapp || ``, t.whatsappCountry || t.country || `PK`),
      ntn: ft(t.ntn || ``),
    };
  } catch {
    return pt;
  }
}
function ht(e) {
  if (e.profileComplete !== `true`) return !1;
  let t = (e.accountEmail || e.email || ``).trim().toLowerCase();
  if (!t) return !1;
  try {
    let e = JSON.parse(localStorage.getItem(O) || `null`);
    return !!(e?.user?.email && e.user.email.toLowerCase() === t);
  } catch {
    return !1;
  }
}
function gt(e) {
  let t = new URLSearchParams(e).get(`tab`);
  return !t || t === `dashboard`
    ? 0
    : t === `help`
      ? 8
      : t === `communities`
        ? 9
        : t === `connections`
          ? 10
          : t === `notifications`
            ? 11
            : t === `feedback`
              ? 7
              : t === `privacy`
                ? 6
                : t === `settings`
                  ? 5
                  : t === `messages`
                    ? 4
                    : t === `candidates`
                      ? 3
                      : t === `jobs`
                        ? 2
                        : +(t === `job-post`);
}
function _t() {
  let n = Ce(`employer`),
    g = mt(),
    [_, v] = (0, q.useState)(g),
    [b, S] = (0, q.useState)(g),
    O = _.profileComplete === `true`,
    [ie, M] = (0, q.useState)(
      () => new URLSearchParams(window.location.search).get(`ticket`) || ``,
    ),
    [I, R] = (0, q.useState)(() => {
      let e = gt(window.location.search);
      return e >= 5 || g.profileComplete === `true` ? e : 0;
    }),
    [se, H] = (0, q.useState)(
      () => ht(g) && sessionStorage.getItem(`hrwala-employer-profile-mode`) !== `edit`,
    ),
    [le, de] = (0, q.useState)(() => ht(g)),
    [pe, xe] = (0, q.useState)(``),
    [G, K] = (0, q.useState)(``),
    [Ee, De] = (0, q.useState)(null),
    [je, Pe] = (0, q.useState)(!1),
    [Fe, Ie] = (0, q.useState)(null),
    [Ve, Y] = (0, q.useState)(``);
  (0, q.useEffect)(() => {
    let e = !0;
    (Y(``), Ie(null));
    let t = b.accountEmail || b.email;
    return (
      t &&
        m(`employer-logo-original:${t}`)
          .then((e) => (e ? k(e) : ``))
          .then((t) => {
            e && Y(t);
          })
          .catch(() => {}),
      () => {
        e = !1;
      }
    );
  }, [b.accountEmail, b.email]);
  let [X, He] = (0, q.useState)(``),
    [Ue, Ge] = (0, q.useState)(!1),
    [Ke, qe] = (0, q.useState)(!1),
    [Je, Ye] = (0, q.useState)({ open: !1, step: `prompt` }),
    [Xe, Z] = (0, q.useState)(null),
    [Ze, Qe] = (0, q.useState)(null),
    [$e, tt] = (0, q.useState)(0),
    [rt, it] = (0, q.useState)(null),
    [at, _t] = (0, q.useState)(() => {
      let e = T();
      if (e.length > 0) return e;
      if (!ht(g)) return [];
      let t = g.companyName.trim().toLowerCase();
      return t ? a().filter((e) => e.companyName.trim().toLowerCase() === t) : [];
    }),
    [vt, yt] = (0, q.useState)(() => T().length === 0),
    [Q, bt] = (0, q.useState)(() => p()),
    [xt, St] = (0, q.useState)(``),
    [Ct, wt] = (0, q.useState)(``),
    [Tt, Et] = (0, q.useState)(null),
    [Dt, Ot] = (0, q.useState)(null),
    [kt, At] = (0, q.useState)(!1),
    [jt, Mt] = (0, q.useState)(!1),
    [Nt, Pt] = (0, q.useState)(!1),
    [Ft, It] = (0, q.useState)(null),
    [Lt, Rt] = (0, q.useState)(() => p().length > 0);
  (0, q.useEffect)(() => {
    document.querySelector(`.dashboard-content-transition`)?.scrollTo({ top: 0, behavior: `auto` });
  }, [I]);
  let $ = (0, q.useRef)(null),
    zt = (0, q.useRef)(null),
    Bt = (0, q.useRef)(null),
    Vt = (0, q.useRef)(null),
    Ht = (0, q.useRef)(null),
    Ut = (0, q.useRef)(null),
    Wt = (0, q.useRef)(I);
  Wt.current = I;
  let Gt = (0, q.useRef)(Q);
  Gt.current = Q;
  let Kt = (0, q.useRef)(Ct);
  Kt.current = Ct;
  let qt = (0, q.useRef)(() => {});
  ((0, q.useEffect)(() => {
    let e = () => {
        let e = new URLSearchParams(window.location.search);
        M(e.get(`ticket`) || ``);
        let t = gt(window.location.search);
        if (mt().profileComplete !== `true` && t > 0 && t < 5) {
          if ((R(0), e.has(`tab`))) {
            let e = new URL(window.location.href);
            (e.searchParams.delete(`tab`),
              history.replaceState({}, ``, e.pathname + e.search + e.hash));
          }
        } else R(t);
      },
      t = gt(window.location.search);
    if (!O && new URLSearchParams(window.location.search).has(`tab`) && t > 0 && t < 5) {
      let e = new URL(window.location.href);
      (e.searchParams.delete(`tab`), history.replaceState({}, ``, e.pathname + e.search + e.hash));
    }
    return (
      window.addEventListener(`popstate`, e), () => window.removeEventListener(`popstate`, e)
    );
  }, [O]),
    (0, q.useEffect)(() => {
      function e(e) {
        e.target instanceof Node &&
          !$.current?.contains(e.target) &&
          $.current &&
          ($.current.open = !1);
      }
      function t(e) {
        e.key === `Escape` &&
          $.current?.open &&
          (($.current.open = !1), $.current.querySelector(`summary`)?.focus());
      }
      return (
        document.addEventListener(`pointerdown`, e),
        document.addEventListener(`keydown`, t),
        () => {
          (document.removeEventListener(`pointerdown`, e),
            document.removeEventListener(`keydown`, t));
        }
      );
    }, []),
    (0, q.useEffect)(() => {
      let e = !0;
      if (ht(g)) {
        let t = Array.from(
          new Set(
            [g.email, g.accountEmail].map((e) => (e || ``).trim().toLowerCase()).filter(Boolean),
          ),
        );
        (async () => {
          for (let n of t) {
            let t = await m(`employer-logo:${n}`).catch(() => void 0);
            if (t && e) {
              let n = await k(t).catch(() => ``);
              if (n && e) {
                K((e) => e || n);
                break;
              }
            }
          }
          for (let n of t) {
            let t = await m(`employer-banner:${n}`).catch(() => void 0);
            if (t && e) {
              let n = await k(t).catch(() => ``);
              if (n && e) {
                He((e) => e || n);
                break;
              }
            }
          }
        })();
      }
      let t = mt();
      return (
        l().then(async (n) => {
          if (e) {
            if (n) {
              let r = await y(n, `employer`);
              if (!e) return;
              if (!r.ok) {
                (history.replaceState({}, ``, r.redirectTo),
                  window.setTimeout(() => window.dispatchEvent(new PopStateEvent(`popstate`)), 0));
                return;
              }
              let i = (n.email || ``).trim().toLowerCase(),
                a = (t.accountEmail || t.email || ``).trim().toLowerCase(),
                o = a && a === i ? t : {};
              try {
                let t = await re(n.id);
                if (!e) return;
                let r = n.user_metadata,
                  a = t?.payload || {},
                  s = Object.keys(a).length > 0,
                  c = s
                    ? {
                        ...pt,
                        ...o,
                        ...a,
                        profileComplete:
                          String(a.profileComplete || ``) === `true` || o.profileComplete === `true`
                            ? `true`
                            : ``,
                      }
                    : { ...pt, ...o },
                  l = ((s && a.email) || o.email || n.email || ``).trim(),
                  u = {
                    ...c,
                    contact: L(c.contact || ``, c.contactCountry || c.country || `PK`),
                    whatsapp: L(c.whatsapp || ``, c.whatsappCountry || c.country || `PK`),
                    ntn: ft(c.ntn || ``),
                    companyName:
                      c.companyName ||
                      (typeof r?.company_name == `string` ? r.company_name : ``) ||
                      (typeof r?.full_name == `string` ? r.full_name : ``) ||
                      (typeof r?.name == `string` ? r.name : ``),
                    email: l,
                    accountEmail: i || c.accountEmail || ``,
                  },
                  d = Array.from(
                    new Set(
                      [u.email, i].map((e) => (e || ``).trim().toLowerCase()).filter(Boolean),
                    ),
                  ),
                  f = t?.logo_data || ``;
                if (f.startsWith(`data:image/`)) {
                  let e = E(f, `employer-logo`);
                  e &&
                    (await Promise.all(d.map((t) => F(`employer-logo:${t}`, e).catch(() => {}))));
                } else if (!f)
                  for (let e of d) {
                    let t = await m(`employer-logo:${e}`).catch(() => void 0);
                    if (t && ((f = await k(t).catch(() => ``)), f)) break;
                  }
                let p = typeof a.bannerUrl == `string` ? a.bannerUrl : u.bannerUrl || ``;
                if (p.startsWith(`data:image/`)) {
                  let e = E(p, `employer-banner`);
                  e &&
                    (await Promise.all(d.map((t) => F(`employer-banner:${t}`, e).catch(() => {}))));
                } else if (!p)
                  for (let e of d) {
                    let t = await m(`employer-banner:${e}`).catch(() => void 0);
                    if (t && ((p = await k(t).catch(() => ``)), p)) break;
                  }
                if (!e) return;
                let h = { ...u, ...(p ? { bannerUrl: p } : {}) };
                localStorage.setItem(`hrwala-portal-role`, `employer`);
                try {
                  localStorage.setItem(`hrwala-employer-draft`, JSON.stringify(h));
                } catch {
                  try {
                    let { bannerUrl: e, ...t } = h;
                    localStorage.setItem(`hrwala-employer-draft`, JSON.stringify(t));
                  } catch {}
                }
                (K(f), He(p), v(h), S(h));
                let g = h.profileComplete === `true`;
                (sessionStorage.removeItem(`hrwala-employer-profile-mode`),
                  H(g),
                  xe(``),
                  de(!0),
                  g &&
                    (String(a.profileComplete || ``) !== `true` ||
                      (!t?.logo_data && f) ||
                      (!a.bannerUrl && p)) &&
                    N(h, f, p).catch(() => {}),
                  window.dispatchEvent(new CustomEvent(`hrwala-profile-updated`)));
              } catch (t) {
                if (!e) return;
                if (o.profileComplete === `true`) (de(!0), H(!0));
                else {
                  let e =
                    t instanceof Error && !/failed to fetch/i.test(t.message)
                      ? t.message
                      : `Unable to load your company profile right now. Please check your connection and try again.`;
                  xe(e);
                }
              }
            } else
              w() ||
                (history.replaceState({}, ``, `/login?intent=post`),
                window.setTimeout(() => window.dispatchEvent(new PopStateEvent(`popstate`)), 0));
          }
        }),
        () => {
          e = !1;
        }
      );
    }, []),
    (0, q.useEffect)(() => {
      let e = !0,
        t = 0,
        n = () => {
          if (typeof navigator < `u` && navigator.onLine === !1) return;
          let n = ++t;
          e &&
            c()
              .then((r) => {
                e && n === t && bt(r);
              })
              .catch(() => {});
        },
        i = () => {
          h().then((t) => {
            e && wt(t);
          });
        };
      (n(), i());
      let a = r(n);
      return (
        window.addEventListener(`hrwala-profile-updated`, i),
        () => {
          ((e = !1), a(), window.removeEventListener(`hrwala-profile-updated`, i));
        }
      );
    }, []),
    (0, q.useLayoutEffect)(() => {
      let e = zt.current,
        t = Bt.current;
      if (!e || !t || window.innerWidth <= 800) return;
      let n = e.querySelector(`button[aria-current="page"]`);
      if (!n) return;
      let r = () => {
        let e = t.dataset.positioned !== `true`;
        (e && (t.style.transition = `none`),
          (t.style.width = `${n.offsetWidth}px`),
          (t.style.height = `${n.offsetHeight}px`),
          (t.style.transform = `translate3d(${n.offsetLeft}px, ${n.offsetTop}px, 0)`),
          (t.style.visibility = `visible`),
          e &&
            (t.getBoundingClientRect(),
            (t.dataset.positioned = `true`),
            (t.style.transition = ``)));
      };
      r();
      let i = new ResizeObserver(r);
      return (
        i.observe(e),
        window.addEventListener(`resize`, r),
        () => {
          (i.disconnect(), window.removeEventListener(`resize`, r));
        }
      );
    }, [I]),
    (0, q.useEffect)(() => {
      let e = !0,
        t = !1,
        n = !1;
      async function r() {
        if (!t) {
          if (typeof navigator < `u` && navigator.onLine === !1) e && yt(!1);
          else {
            t = !0;
            try {
              n || ((n = !0), C(a()).catch(() => {}));
              let [t, r] = await Promise.allSettled([B(), c()]);
              if (e) {
                if ((t.status === `fulfilled` && _t(t.value), r.status === `fulfilled`)) {
                  St(``);
                  let e = r.value,
                    t = new Set(e.map((e) => e.id)),
                    n = Ht.current,
                    i = n ? e.find((e) => !n.has(e.id) && e.status === `Applied`) : null;
                  if (
                    (i &&
                      V(`employer`, `applications`) &&
                      (P(`employer`, `applications`),
                      It({
                        id: i.id,
                        senderName: i.candidateName,
                        photoUrl: i.avatarUrl || i.profile?.photoUrl,
                        action: `applied for your job`,
                        targetSection: 3,
                      })),
                    !Ht.current)
                  )
                    Ht.current = new Set(t);
                  else for (let e of t) Ht.current.add(e);
                  (bt(e), Rt(!0));
                } else
                  St(Gt.current.length ? `` : `Candidates could not be loaded. Please try again.`);
                yt(!1);
              }
            } catch {
              e && yt(!1);
            } finally {
              t = !1;
            }
          }
        }
      }
      r();
      let i = window.setInterval(() => {
          !document.hidden && navigator.onLine !== !1 && r();
        }, 3e4),
        o = () => {
          navigator.onLine !== !1 && r();
        },
        s = U.channel(`hrwala-employer-applications-${crypto.randomUUID()}`)
          .on(
            `postgres_changes`,
            { event: `INSERT`, schema: `public`, table: `hrwala_job_applications` },
            () => void r(),
          )
          .subscribe(),
        l = U.channel(`hrwala-employer-jobs-${crypto.randomUUID()}`)
          .on(
            `postgres_changes`,
            { event: `*`, schema: `public`, table: `hrwala_jobs` },
            () => void r(),
          )
          .subscribe();
      return (
        window.addEventListener(`online`, o),
        window.addEventListener(`focus`, o),
        window.addEventListener(`hrwala-jobs-updated`, o),
        () => {
          ((e = !1),
            clearInterval(i),
            U.removeChannel(s),
            U.removeChannel(l),
            window.removeEventListener(`online`, o),
            window.removeEventListener(`focus`, o),
            window.removeEventListener(`hrwala-jobs-updated`, o));
        }
      );
    }, [_.email]),
    (0, q.useEffect)(() => {
      let e = `hrwala-employer-candidates-seen-at`;
      if (I === 3) {
        (localStorage.setItem(e, new Date().toISOString()), At(!1));
        return;
      }
      let t = localStorage.getItem(e) || ``,
        n = Q.some((e) => (t ? !!(e.appliedAt && e.appliedAt > t) : e.status === `Applied`));
      At(n);
    }, [I, Q]),
    (0, q.useEffect)(() => {
      Lt && qt.current();
    }, [Lt, Q, I]),
    (0, q.useEffect)(() => {
      if (!Lt) return;
      let e = !0,
        t = !1,
        n = !1;
      async function r() {
        let i = Gt.current;
        if (!i.length) e && Mt(!1);
        else if (t) n = !0;
        else {
          t = !0;
          try {
            let {
                data: { user: t },
              } = await U.auth.getUser(),
              n = t?.id || ``,
              r = await Ae(i.map((e) => e.id));
            if (!e || !n) return;
            let a = {};
            try {
              a = JSON.parse(localStorage.getItem(`hrwala-read-messages`) || `{}`);
            } catch {}
            let o = new Map();
            for (let e of r) o.set(e.applicationId, e);
            let s = !1;
            for (let [e, t] of o)
              if (me(t, n, a)) {
                s = !0;
                break;
              }
            Mt(s);
            let c = new Set(r.map((e) => e.id));
            if (!Vt.current) Vt.current = c;
            else {
              let t = new Set(Vt.current);
              for (let e of c) Vt.current.add(e);
              let o = Me(n),
                s = r.filter(
                  (e) =>
                    !t.has(e.id) &&
                    e.senderId !== n &&
                    !o.has(e.id) &&
                    e.createdAt > (a[e.applicationId] || ``) &&
                    Ne(e.createdAt),
                ),
                l = s[s.length - 1],
                u = _e();
              if (l && Wt.current !== 4 && u.candidateMessages && u.conversationNotifications) {
                Oe(n, l.id);
                let t = i.find((e) => e.id === l.applicationId),
                  r = t?.avatarUrl || t?.profile?.photoUrl || ``;
                if (!r && t?.candidateEmail) {
                  let e = await Te().catch(() => []),
                    n = t.candidateEmail.toLowerCase();
                  r = e.find((e) => e.email.toLowerCase() === n)?.photoUrl || ``;
                }
                if (!e) return;
                (It({
                  id: l.id,
                  senderName: t?.candidateName || `Candidate`,
                  photoUrl: r || Kt.current || void 0,
                }),
                  P(`employer`, `messages`));
              }
            }
          } catch {
          } finally {
            ((t = !1), n && e && ((n = !1), r()));
          }
        }
      }
      ((qt.current = () => {
        r();
      }),
        r());
      let i = ke(() => void r()),
        a = (e) => {
          let t = e.detail;
          (t?.mode === `employer` && typeof t.unread == `boolean` && Mt(t.unread), r());
        };
      return (
        window.addEventListener(`hrwala-messages-read`, a),
        () => {
          ((e = !1), i(), window.removeEventListener(`hrwala-messages-read`, a));
        }
      );
    }, [Lt]),
    (0, q.useEffect)(() => {
      let e = !0;
      async function t() {
        try {
          let t = await Re();
          if (!e) return;
          Pt(ze(t));
          let n = {};
          for (let e of t) e.lastSender === `admin` && (n[e.id] = e.lastMessageAt);
          if (!Ut.current) Ut.current = n;
          else {
            let e = Ut.current;
            Ut.current = n;
            let r = t.find((t) => t.lastSender === `admin` && Be(t) && e[t.id] !== t.lastMessageAt);
            r &&
              Wt.current !== 8 &&
              (It({
                id: `support-${r.id}-${r.lastMessageAt}`,
                senderName: `HRwala Support`,
                action: `replied to your query`,
                targetSection: 8,
              }),
              P(`employer`, `messages`));
          }
        } catch {}
      }
      t();
      let n = Le(() => void t());
      return () => {
        ((e = !1), n());
      };
    }, []));
  function Jt(e) {
    if (!O && e > 0 && e < 5) return;
    if (
      (e === 0 &&
        _.profileComplete === `true` &&
        (sessionStorage.removeItem(`hrwala-employer-profile-mode`), H(!0)),
      e === 3 && Et(null),
      e === I)
    ) {
      $.current && ($.current.open = !1);
      return;
    }
    let t = new URL(window.location.href),
      n = e === -1 ? `dashboard` : ut[e];
    (n !== `help` && t.searchParams.delete(`ticket`),
      n === `company-profile`
        ? t.searchParams.set(`tab`, `company-profile`)
        : t.searchParams.set(`tab`, n),
      history.pushState({}, ``, t.pathname + t.search + t.hash),
      R(e),
      $.current && ($.current.open = !1));
  }
  function Yt() {
    (Z(null), sessionStorage.setItem(`hrwala-employer-profile-mode`, `edit`), S(_), H(!1), R(0));
  }
  async function Xt(e) {
    Ze?.id === e.id ? await oe(e) : await ee(e);
    let t = [e, ...at.filter((t) => t.id !== e.id)];
    (i(t), _t(t));
  }
  async function Zt(t, n) {
    try {
      (await e(t, n),
        _t((e) => {
          let r = e.map((e) => (e.id === t ? { ...e, status: n } : e));
          return (i(r), r);
        }));
    } catch (e) {
      throw (Z({ error: !0, text: e instanceof Error ? e.message : `Unable to update job.` }), e);
    }
  }
  async function Qt(e) {
    try {
      (await x(e),
        _t((t) => {
          let n = t.filter((t) => t.id !== e);
          return (i(n), n);
        }),
        Z({ error: !1, text: `Job deleted.` }));
    } catch (e) {
      throw (
        Z({ error: !0, text: e instanceof Error ? e.message : `Unable to delete this job.` }), e
      );
    }
  }
  async function $t(e, t) {
    try {
      (await ne(e, t), bt((n) => n.map((n) => (n.id === e ? { ...n, status: t } : n))));
    } catch (e) {
      Z({ error: !0, text: e instanceof Error ? e.message : `Unable to update application.` });
    }
  }
  function en(e, t = !1) {
    if ((Et({ jobId: e.id, jobTitle: e.jobTitle, jobCategory: e.industry, newOnly: t }), I !== 3)) {
      let e = new URL(window.location.href);
      (e.searchParams.set(`tab`, `candidates`),
        history.pushState({}, ``, e.pathname + e.search + e.hash),
        R(3));
    }
    $.current && ($.current.open = !1);
  }
  function tn(e, t) {
    return {
      onKeyDown: (e) => {
        let t = e.currentTarget,
          n = t.selectionStart;
        e.key === `Backspace` &&
          n &&
          n === t.selectionEnd &&
          /[ -]/.test(t.value[n - 1]) &&
          t.setSelectionRange(Math.max(0, n - 2), n);
      },
      onChange: (n) => {
        let r = n.currentTarget,
          i = r.value,
          a = r.selectionStart,
          o = a === null ? 0 : i.slice(0, a).replace(/\D/g, ``).length,
          s = t(i);
        (S((t) => ({ ...t, [e]: s })),
          a !== null &&
            requestAnimationFrame(() => {
              let e = 0,
                t = 0;
              for (; e < s.length && t < o;) (/\d/.test(s[e]) && t++, e++);
              document.activeElement === r && r.setSelectionRange(e, e);
            }));
      },
    };
  }
  async function nn(e, n) {
    if (!n) return;
    if ((Z(null), !n.type.startsWith(`image/`))) {
      Z({ error: !0, text: `Please choose a valid image file.` });
      return;
    }
    if (n.size > 4194304) {
      Z({ error: !0, text: `Image must be 4 MB or smaller.` });
      return;
    }
    let r = e === `logo` ? Ge : qe,
      i = e === `logo` ? K : He;
    r(!0);
    try {
      if (e === `logo`) {
        let e = await t(n, 1200, !1);
        (Ie(n), Y(await k(n)), K(await k(e)), De(e));
        return;
      }
      let r = Array.from(
        new Set(
          [b.email, b.accountEmail, `default`]
            .map((e) => (e || ``).trim().toLowerCase())
            .filter(Boolean),
        ),
      );
      await Promise.all(r.map((t) => F(`employer-${e}:${t}`, n).catch(() => {})));
      let a = await k(n);
      if ((i(a), _.profileComplete === `true`)) {
        let e = { ..._, bannerUrl: a };
        (await N(e, G, a), v(e));
      }
    } catch {
      Z({ error: !0, text: `Your company ${e} could not be saved. Please try again.` });
    } finally {
      r(!1);
    }
  }
  async function rn(e) {
    (e.preventDefault(), Z(null));
    let t = b.companyName.trim(),
      n = L(b.contact || ``, b.contactCountry || b.country || `PK`),
      r = b.email.trim(),
      i = ft(b.ntn || ``),
      a = b.address.trim(),
      o = b.website.trim(),
      c = D(b);
    if (b.whatsapp && !be(b.whatsapp)) {
      Z({ error: !0, text: `Enter a valid international WhatsApp number.` });
      return;
    }
    if (!t) {
      Z({ error: !0, text: `Please enter your company name.` });
      return;
    }
    if (!be(n)) {
      Z({ error: !0, text: `Please enter a valid international contact number.` });
      return;
    }
    let l = s(r, `employer`);
    if (!l.ok) {
      Z({ error: !0, text: l.message });
      return;
    }
    if (!b.city.trim()) {
      Z({ error: !0, text: `Please select your city.` });
      return;
    }
    if (i && !/^[A-Z0-9]{7}(-[A-Z0-9])?$/.test(i)) {
      Z({ error: !0, text: `Enter a 7-character NTN, optionally followed by a check character.` });
      return;
    }
    if (!b.sector.trim()) {
      Z({ error: !0, text: `Please select your sector.` });
      return;
    }
    if (!a) {
      Z({ error: !0, text: `Please enter your company address.` });
      return;
    }
    if (!o) {
      Z({ error: !0, text: `Please enter your company website.` });
      return;
    }
    if (!d(c).trim()) {
      Z({ error: !0, text: `Please write your company overview.` });
      return;
    }
    if (!G) {
      Z({ error: !0, text: `Please upload your company logo before creating your profile.` });
      return;
    }
    if (!X) {
      Z({ error: !0, text: `Please upload your company banner before creating your profile.` });
      return;
    }
    let u = {
        ...b,
        companyName: t,
        contact: n,
        whatsapp: L(b.whatsapp || ``, b.whatsappCountry || b.country || `PK`),
        email: r,
        ntn: i,
        address: a,
        website: o,
        overview: c,
        profileComplete: `true`,
      },
      f = G;
    try {
      if (Ee) {
        (Fe && (await F(`employer-logo-original:${u.accountEmail || u.email}`, Fe).catch(() => {})),
          Ge(!0));
        let e = Array.from(
          new Set(
            [u.email, u.accountEmail, `default`]
              .map((e) => (e || ``).trim().toLowerCase())
              .filter(Boolean),
          ),
        );
        (await Promise.all(e.map((e) => F(`employer-logo:${e}`, Ee).catch(() => {}))),
          (f = await k(Ee)),
          K(f),
          De(null));
      }
      (await N(u, f, X), localStorage.setItem(`hrwala-portal-role`, `employer`));
      try {
        let { bannerUrl: e, ...t } = u;
        localStorage.setItem(`hrwala-employer-draft`, JSON.stringify(t));
      } catch {}
      (v(u),
        S(u),
        sessionStorage.removeItem(`hrwala-employer-profile-mode`),
        H(!0),
        window.dispatchEvent(new CustomEvent(`hrwala-profile-updated`)),
        window.scrollTo({ top: 0, behavior: `smooth` }));
    } catch (e) {
      Z({
        error: !0,
        text:
          e instanceof Error
            ? e.message
            : `Your company profile could not be saved online. Please check your connection and try again.`,
      });
    } finally {
      Ge(!1);
    }
  }
  let an = ut[I] || `company-profile`,
    on = sessionStorage.getItem(`hrwala-employer-profile-mode`) === `edit`,
    sn = at.length > 0;
  return (0, J.jsxs)(`div`, {
    className: `candidate-dashboard employer-dashboard${se && I === 0 ? ` is-company-summary` : ``}`,
    "data-dashboard-section": an,
    children: [
      (0, J.jsx)(`div`, {
        className: `design-page dashboard-shared-header`,
        children: (0, J.jsx)(u, { logoSrc: `${st}dashboard-logo.png` }),
      }),
      (0, J.jsxs)(`main`, {
        className: `dashboard-shell`,
        children: [
          (0, J.jsxs)(`aside`, {
            className: `dashboard-sidebar`,
            children: [
              (0, J.jsx)(`h1`, { children: `My Dashboard` }),
              (0, J.jsxs)(`details`, {
                className: `dashboard-mobile-navigation`,
                ref: $,
                children: [
                  (0, J.jsxs)(`summary`, {
                    children: [
                      (0, J.jsx)(`span`, {
                        className: `dashboard-menu-current`,
                        children: (0, J.jsx)(`strong`, {
                          children: I === -1 ? `Dashboard` : ct[I],
                        }),
                      }),
                      (0, J.jsx)(`svg`, {
                        className: `dashboard-menu-chevron`,
                        "aria-hidden": `true`,
                        viewBox: `0 0 24 24`,
                        fill: `none`,
                        stroke: `currentColor`,
                        strokeWidth: `2`,
                        children: (0, J.jsx)(`path`, { d: `m6 9 6 6 6-6` }),
                      }),
                    ],
                  }),
                  (0, J.jsx)(`div`, {
                    className: `dashboard-menu-panel`,
                    children: lt.map((e) => {
                      let t = ct[e],
                        r = (!O && e > 0 && e < 5) || (e === 3 && !sn),
                        i =
                          (e === 11 && n.unread) ||
                          (e === 3 && kt) ||
                          (e === 4 && jt) ||
                          (e === 8 && Nt);
                      return (0, J.jsxs)(
                        `button`,
                        {
                          type: `button`,
                          disabled: r,
                          title: r
                            ? e === 3
                              ? `Post at least one job to unlock candidate search`
                              : `Complete Company Profile to unlock`
                            : t,
                          "aria-label": t,
                          className: e === I ? `is-active` : ``,
                          "aria-current": e === I ? `page` : void 0,
                          onClick: () => {
                            (e === 1 && (Qe(null), tt((e) => e + 1)), Jt(e));
                          },
                          children: [
                            (0, J.jsxs)(`span`, {
                              className: `dashboard-nav-label`,
                              children: [
                                (0, J.jsx)(we, { item: t }),
                                (0, J.jsx)(`span`, { children: t }),
                                i &&
                                  (0, J.jsx)(`span`, {
                                    className: `dashboard-nav-dot`,
                                    "aria-label": `New activity`,
                                  }),
                              ],
                            }),
                            e === I
                              ? (0, J.jsx)(`span`, {
                                  className: `dashboard-menu-check`,
                                  "aria-hidden": `true`,
                                  children: `✓`,
                                })
                              : r
                                ? (0, J.jsxs)(`svg`, {
                                    className: `dashboard-lock-icon`,
                                    "aria-hidden": `true`,
                                    viewBox: `0 0 16 16`,
                                    fill: `none`,
                                    stroke: `currentColor`,
                                    strokeWidth: `1.4`,
                                    children: [
                                      (0, J.jsx)(`rect`, {
                                        x: `3.5`,
                                        y: `7`,
                                        width: `9`,
                                        height: `7`,
                                        rx: `1.5`,
                                      }),
                                      (0, J.jsx)(`path`, { d: `M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7` }),
                                    ],
                                  })
                                : null,
                          ],
                        },
                        t,
                      );
                    }),
                  }),
                ],
              }),
              (0, J.jsxs)(`nav`, {
                "aria-label": `Dashboard navigation`,
                ref: zt,
                children: [
                  (0, J.jsx)(`span`, {
                    className: `dashboard-sidebar-indicator`,
                    ref: Bt,
                    "aria-hidden": `true`,
                  }),
                  lt.map((e) => {
                    let t = ct[e],
                      r = (!O && e > 0 && e < 5) || (e === 3 && !sn),
                      i =
                        (e === 11 && n.unread) ||
                        (e === 3 && kt) ||
                        (e === 4 && jt) ||
                        (e === 8 && Nt);
                    return (0, J.jsxs)(
                      `button`,
                      {
                        type: `button`,
                        disabled: r,
                        title: r
                          ? e === 3
                            ? `Post at least one job to unlock candidate search`
                            : `Complete Company Profile to unlock`
                          : t,
                        "aria-label": t,
                        className: e === I ? `is-active` : ``,
                        "aria-current": e === I ? `page` : void 0,
                        onClick: () => Jt(e),
                        children: [
                          (0, J.jsxs)(`span`, {
                            className: `dashboard-nav-label`,
                            children: [
                              (0, J.jsx)(we, { item: t }),
                              (0, J.jsx)(`span`, { children: t }),
                              i &&
                                (0, J.jsx)(`span`, {
                                  className: `dashboard-nav-dot`,
                                  "aria-label": `New activity`,
                                }),
                            ],
                          }),
                          r
                            ? (0, J.jsxs)(`svg`, {
                                className: `dashboard-lock-icon`,
                                "aria-hidden": `true`,
                                viewBox: `0 0 16 16`,
                                fill: `none`,
                                stroke: `currentColor`,
                                strokeWidth: `1.4`,
                                children: [
                                  (0, J.jsx)(`rect`, {
                                    x: `3.5`,
                                    y: `7`,
                                    width: `9`,
                                    height: `7`,
                                    rx: `1.5`,
                                  }),
                                  (0, J.jsx)(`path`, { d: `M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7` }),
                                ],
                              })
                            : null,
                        ],
                      },
                      t,
                    );
                  }),
                ],
              }),
            ],
          }),
          (0, J.jsxs)(`div`, {
            className: `dashboard-content-transition`,
            "data-section": I,
            children: [
              (I === 2 || I === 3) &&
                !Q.length &&
                xt &&
                (0, J.jsxs)(`div`, {
                  className: `employer-applications-error`,
                  role: `alert`,
                  children: [
                    (0, J.jsx)(`p`, { children: xt }),
                    (0, J.jsx)(`button`, {
                      type: `button`,
                      onClick: () => {
                        (St(``),
                          c()
                            .then((e) => {
                              (bt(e), Rt(!0));
                            })
                            .catch(() =>
                              St(
                                Gt.current.length
                                  ? ``
                                  : `Candidates could not be loaded. Please try again.`,
                              ),
                            ));
                      },
                      children: `Retry loading candidates`,
                    }),
                  ],
                }),
              (0, J.jsx)(`div`, {
                className: `dashboard-content-panel${I === 0 ? ` is-active` : ``}`,
                "aria-hidden": I !== 0,
                inert: I !== 0,
                children: le
                  ? se
                    ? (0, J.jsx)(A, {
                        profile: _,
                        logoUrl: G,
                        bannerUrl: X,
                        onEdit: Yt,
                        onAdjustBanner: () => Ye({ open: !0, step: X ? `crop` : `prompt` }),
                      })
                    : (0, J.jsxs)(`section`, {
                        className: `employer-profile-section`,
                        "aria-label": `Company Profile`,
                        children: [
                          (0, J.jsx)(`h2`, { children: on ? `Edit Profile` : `Create Profile` }),
                          (0, J.jsxs)(`form`, {
                            className: `employer-profile-form`,
                            onSubmit: rn,
                            children: [
                              (0, J.jsxs)(`div`, {
                                className: `employer-form-layout`,
                                children: [
                                  (0, J.jsxs)(`div`, {
                                    className: `employer-fields`,
                                    children: [
                                      (0, J.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, J.jsxs)(`span`, {
                                            children: [
                                              `Company Name`,
                                              (0, J.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, J.jsx)(`input`, {
                                            type: `text`,
                                            name: `companyName`,
                                            value: b.companyName,
                                            placeholder: `Enter company name`,
                                            required: !0,
                                            onChange: (e) =>
                                              S((t) => ({ ...t, companyName: e.target.value })),
                                          }),
                                        ],
                                      }),
                                      (0, J.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, J.jsxs)(`span`, {
                                            children: [
                                              `Contact #`,
                                              (0, J.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, J.jsx)(ve, {
                                            name: `contact`,
                                            value: b.contact,
                                            country: ae(
                                              b.contact,
                                              b.contactCountry || b.country || `PK`,
                                            ),
                                            required: !0,
                                            placeholder: `+92 300 1234567`,
                                            onChange: (e, t) =>
                                              S((n) => ({ ...n, contact: e, contactCountry: t })),
                                          }),
                                        ],
                                      }),
                                      (0, J.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, J.jsx)(`span`, { children: `WhatsApp number` }),
                                          (0, J.jsx)(ve, {
                                            name: `whatsapp`,
                                            value: b.whatsapp || ``,
                                            country: ae(
                                              b.whatsapp || ``,
                                              b.whatsappCountry || b.country || `PK`,
                                            ),
                                            placeholder: `+92 300 1234567`,
                                            onChange: (e, t) =>
                                              S((n) => ({ ...n, whatsapp: e, whatsappCountry: t })),
                                          }),
                                        ],
                                      }),
                                      (0, J.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, J.jsxs)(`span`, {
                                            children: [
                                              `Email address`,
                                              (0, J.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, J.jsx)(`input`, {
                                            type: `email`,
                                            name: `email`,
                                            value: b.email,
                                            placeholder: `company@example.com`,
                                            required: !0,
                                            onChange: (e) =>
                                              S((t) => ({ ...t, email: e.target.value })),
                                          }),
                                        ],
                                      }),
                                      (0, J.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, J.jsx)(`span`, { children: `Country` }),
                                          (0, J.jsx)(ue, {
                                            name: `country`,
                                            value: b.country || ``,
                                            onChange: (e) => S((t) => ({ ...t, country: e })),
                                          }),
                                        ],
                                      }),
                                      (0, J.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, J.jsxs)(`span`, {
                                            children: [
                                              `City`,
                                              (0, J.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, J.jsx)(f, {
                                            name: `city`,
                                            label: `City`,
                                            value: b.city,
                                            options: z,
                                            placeholder: `Select or type city`,
                                            required: !0,
                                            customLabel: `city`,
                                            onChange: (e) => S((t) => ({ ...t, city: e })),
                                          }),
                                        ],
                                      }),
                                      (0, J.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, J.jsx)(`span`, { children: `NTN - no.` }),
                                          (0, J.jsx)(`input`, {
                                            type: `text`,
                                            name: `ntn`,
                                            inputMode: `text`,
                                            maxLength: 9,
                                            pattern: `[A-Za-z0-9]{7}(-[A-Za-z0-9])?`,
                                            title: `Enter 7 letters or digits, optionally followed by a check character.`,
                                            value: b.ntn,
                                            placeholder: `XXXXXXX-X`,
                                            ...tn(`ntn`, ft),
                                          }),
                                        ],
                                      }),
                                      (0, J.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, J.jsxs)(`span`, {
                                            children: [
                                              `Sector`,
                                              (0, J.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, J.jsx)(f, {
                                            name: `sector`,
                                            label: `Sector`,
                                            value: b.sector,
                                            options: dt,
                                            placeholder: `Select or type sector`,
                                            required: !0,
                                            customLabel: `sector`,
                                            onChange: (e) => S((t) => ({ ...t, sector: e })),
                                          }),
                                        ],
                                      }),
                                      (0, J.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, J.jsxs)(`span`, {
                                            children: [
                                              `Address`,
                                              (0, J.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, J.jsx)(`input`, {
                                            type: `text`,
                                            name: `address`,
                                            value: b.address,
                                            placeholder: `Enter company address`,
                                            required: !0,
                                            onChange: (e) =>
                                              S((t) => ({ ...t, address: e.target.value })),
                                          }),
                                        ],
                                      }),
                                      (0, J.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, J.jsxs)(`span`, {
                                            children: [
                                              `Website`,
                                              (0, J.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, J.jsx)(`input`, {
                                            type: `text`,
                                            inputMode: `url`,
                                            name: `website`,
                                            value: b.website,
                                            placeholder: `www.yourcompany.com`,
                                            required: !0,
                                            onChange: (e) =>
                                              S((t) => ({ ...t, website: e.target.value })),
                                          }),
                                        ],
                                      }),
                                      (0, J.jsxs)(`div`, {
                                        className: `dashboard-field employer-overview-field`,
                                        children: [
                                          (0, J.jsxs)(`span`, {
                                            children: [
                                              `Overview`,
                                              (0, J.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, J.jsx)(j, {
                                            fixedFontSize: `12px`,
                                            name: `overview`,
                                            label: `Company overview`,
                                            hideLabel: !0,
                                            guidance: ``,
                                            maxChars: null,
                                            value: b.overview,
                                            placeholder: `Write company overview`,
                                            required: !0,
                                            onChange: (e) => S((t) => ({ ...t, overview: e })),
                                          }),
                                        ],
                                      }),
                                    ],
                                  }),
                                  (0, J.jsxs)(`div`, {
                                    className: `employer-side-column`,
                                    children: [
                                      (0, J.jsxs)(`div`, {
                                        className: `employer-uploads`,
                                        children: [
                                          (0, J.jsxs)(`div`, {
                                            className: `dashboard-photo-control`,
                                            children: [
                                              (0, J.jsxs)(`label`, {
                                                className: `dashboard-upload employer-upload-box${G ? ` has-photo` : ``}`,
                                                children: [
                                                  (0, J.jsx)(`input`, {
                                                    type: `file`,
                                                    name: `companyLogo`,
                                                    accept: `image/*`,
                                                    disabled: Ue,
                                                    onChange: (e) => {
                                                      let t = e.target.files?.[0];
                                                      ((e.target.value = ``), nn(`logo`, t));
                                                    },
                                                  }),
                                                  G
                                                    ? (0, J.jsxs)(J.Fragment, {
                                                        children: [
                                                          (0, J.jsx)(`img`, {
                                                            className: `dashboard-upload-preview`,
                                                            src: G,
                                                            alt: `Company logo`,
                                                          }),
                                                          (0, J.jsxs)(`span`, {
                                                            className: `dashboard-photo-status`,
                                                            children: [
                                                              (0, J.jsx)(`span`, {
                                                                "aria-hidden": `true`,
                                                                children: `✓`,
                                                              }),
                                                              ` Uploaded`,
                                                            ],
                                                          }),
                                                          (0, J.jsx)(`strong`, {
                                                            className: `dashboard-photo-change`,
                                                            children: `Change`,
                                                          }),
                                                        ],
                                                      })
                                                    : (0, J.jsxs)(J.Fragment, {
                                                        children: [
                                                          (0, J.jsx)(`img`, {
                                                            src: `${st}employer-logo-upload.svg`,
                                                            alt: ``,
                                                            width: `18`,
                                                            height: `17`,
                                                          }),
                                                          (0, J.jsxs)(`strong`, {
                                                            children: [
                                                              Ue ? `Saving logo...` : `Upload Logo`,
                                                              (0, J.jsx)(`span`, {
                                                                className: `employer-required-mark`,
                                                                "aria-hidden": `true`,
                                                                children: `*`,
                                                              }),
                                                            ],
                                                          }),
                                                          (0, J.jsx)(`span`, {
                                                            children: `Required · Max upload size: 4 MB`,
                                                          }),
                                                          (0, J.jsx)(`small`, {
                                                            children: `Image is automatically cropped to a square`,
                                                          }),
                                                        ],
                                                      }),
                                                ],
                                              }),
                                              G &&
                                                (0, J.jsx)(`button`, {
                                                  type: `button`,
                                                  className: `dashboard-photo-edit`,
                                                  onClick: () => Pe(!0),
                                                  children: `Edit crop`,
                                                }),
                                              je &&
                                                G &&
                                                (0, J.jsx)(Se, {
                                                  src: Ve || G,
                                                  portrait: !1,
                                                  name: `company-logo`,
                                                  onClose: () => Pe(!1),
                                                  onSave: async (e) => {
                                                    (K(await k(e)), De(e));
                                                  },
                                                }),
                                            ],
                                          }),
                                          (0, J.jsx)(`button`, {
                                            type: `button`,
                                            className: `dashboard-upload employer-upload-box${X ? ` has-photo` : ``}`,
                                            disabled: Ke,
                                            onClick: () => Ye({ open: !0, step: `prompt` }),
                                            children: X
                                              ? (0, J.jsxs)(J.Fragment, {
                                                  children: [
                                                    (0, J.jsx)(`img`, {
                                                      className: `dashboard-upload-preview`,
                                                      src: X,
                                                      alt: `Company banner`,
                                                    }),
                                                    (0, J.jsxs)(`span`, {
                                                      className: `dashboard-photo-status`,
                                                      children: [
                                                        (0, J.jsx)(`span`, {
                                                          "aria-hidden": `true`,
                                                          children: `✓`,
                                                        }),
                                                        ` Uploaded`,
                                                      ],
                                                    }),
                                                    (0, J.jsx)(`strong`, {
                                                      className: `dashboard-photo-change`,
                                                      children: `Change`,
                                                    }),
                                                  ],
                                                })
                                              : (0, J.jsxs)(J.Fragment, {
                                                  children: [
                                                    (0, J.jsx)(`img`, {
                                                      src: `${st}employer-banner-upload.svg`,
                                                      alt: ``,
                                                      width: `19`,
                                                      height: `18`,
                                                    }),
                                                    (0, J.jsxs)(`strong`, {
                                                      children: [
                                                        Ke ? `Saving banner...` : `Upload Banner`,
                                                        (0, J.jsx)(`span`, {
                                                          className: `employer-required-mark`,
                                                          "aria-hidden": `true`,
                                                          children: `*`,
                                                        }),
                                                      ],
                                                    }),
                                                    (0, J.jsx)(`span`, {
                                                      children: `Required · Max upload size: 4 MB`,
                                                    }),
                                                    (0, J.jsx)(`small`, { children: `1017 x 127` }),
                                                  ],
                                                }),
                                          }),
                                        ],
                                      }),
                                      (0, J.jsx)(`div`, {
                                        className: `employer-submit-wrap`,
                                        children: (0, J.jsx)(`button`, {
                                          className: `employer-submit-btn`,
                                          type: `submit`,
                                          disabled: Ue || Ke,
                                          children: on ? `Save Profile` : `Create Profile`,
                                        }),
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                              Xe &&
                                (0, J.jsx)(`p`, {
                                  className: `employer-form-notice${Xe.error ? ` is-error` : ``}`,
                                  role: Xe.error ? `alert` : `status`,
                                  children: Xe.text,
                                }),
                            ],
                          }),
                        ],
                      })
                  : (0, J.jsxs)(`section`, {
                      className: `dashboard-profile`,
                      "aria-busy": !pe,
                      children: [
                        pe
                          ? (0, J.jsx)(`p`, { role: `alert`, children: pe })
                          : (0, J.jsx)(`div`, {
                              className: `profile-loading-placeholder`,
                              "aria-label": `Company Profile`,
                            }),
                        pe &&
                          (0, J.jsx)(`button`, {
                            type: `button`,
                            onClick: () => window.location.reload(),
                            children: `Try again`,
                          }),
                      ],
                    }),
              }),
              (0, J.jsx)(`div`, {
                className: `dashboard-content-panel${I === 1 ? ` is-active` : ``}`,
                "aria-hidden": I !== 1,
                inert: I !== 1,
                children: (0, J.jsx)(
                  ce,
                  {
                    editJob: Ze,
                    jobs: at,
                    ownerEmail: _.email,
                    companyName: _.companyName,
                    defaultCity: _.city,
                    defaultSector: _.sector,
                    sectorOptions: dt,
                    onViewAllJobs: () => {
                      (Qe(null), Jt(2));
                    },
                    onJobPosted: Xt,
                  },
                  `${_.email}:${Ze?.id || `new-job-${$e}`}`,
                ),
              }),
              (0, J.jsx)(`div`, {
                className: `dashboard-content-panel${I === 2 ? ` is-active` : ``}`,
                "aria-hidden": I !== 2,
                inert: I !== 2,
                children: (0, J.jsx)(nt, {
                  jobs: at,
                  loading: vt,
                  applicationsReady: Lt,
                  applications: Q,
                  candidateAccessEnabled: sn,
                  fallbackCompanyName: _.companyName,
                  onEditJob: (e) => {
                    (Z(null), Qe(e), Jt(1), window.scrollTo({ top: 0, behavior: `auto` }));
                  },
                  onViewJob: it,
                  onDeleteJob: Qt,
                  onPostJob: () => {
                    (Qe(null), tt((e) => e + 1), Jt(1));
                  },
                  onSearchCandidates: () => {
                    sn
                      ? (history.pushState({}, ``, `/candidates`),
                        window.dispatchEvent(new PopStateEvent(`popstate`)),
                        window.scrollTo({ top: 0, behavior: `auto` }))
                      : (Z({
                          error: !0,
                          text: `Post at least one job to unlock candidate search.`,
                        }),
                        Jt(1));
                  },
                  onSelectJob: en,
                  onChangeStatus: Zt,
                }),
              }),
              (0, J.jsx)(`div`, {
                className: `dashboard-content-panel${I === 3 ? ` is-active` : ``}`,
                "aria-hidden": I !== 3,
                inert: I !== 3,
                children: (0, J.jsx)(et, {
                  profileRequest: Dt,
                  applications: Q,
                  selfPhotoUrl: Ct,
                  selectedJob: Tt,
                  onClearJobFilter: () => Et(null),
                  onSelectJobFilter: (e) => Et(e),
                  onChangeStatus: $t,
                }),
              }),
              (0, J.jsx)(`div`, {
                className: `dashboard-content-panel${I === 4 ? ` is-active` : ``}`,
                "aria-hidden": I !== 4,
                inert: I !== 4,
                children: (0, J.jsx)(fe, {
                  onOpenCandidateProfile: (e) => Ot({ ...e }),
                  mode: `employer`,
                  applications: Q,
                  active: I === 4,
                }),
              }),
              (0, J.jsx)(`div`, {
                className: `dashboard-content-panel${I === 5 ? ` is-active` : ``}`,
                "aria-hidden": I !== 5,
                inert: I !== 5,
                children: (0, J.jsx)(ot, { mode: `settings`, employerEmail: _.email }),
              }),
              (0, J.jsx)(`div`, {
                className: `dashboard-content-panel${I === 6 ? ` is-active` : ``}`,
                "aria-hidden": I !== 6,
                inert: I !== 6,
                children: (0, J.jsx)(ot, { mode: `privacy`, employerEmail: _.email }),
              }),
              (0, J.jsx)(`div`, {
                className: `dashboard-content-panel${I === 7 ? ` is-active` : ``}`,
                "aria-hidden": I !== 7,
                inert: I !== 7,
                children: (0, J.jsx)(W, {
                  role: `employer`,
                  userName: _.companyName || b.companyName,
                  userEmail: _.email || b.email,
                  active: I === 7,
                }),
              }),
              (0, J.jsx)(`div`, {
                className: `dashboard-content-panel${I === 8 ? ` is-active` : ``}`,
                "aria-hidden": I !== 8,
                inert: I !== 8,
                children: (0, J.jsx)(ye, {
                  role: `employer`,
                  userName: _.companyName || b.companyName,
                  userEmail: _.email || b.email,
                  active: I === 8,
                  initialTicketId: ie,
                  onUnreadChange: Pt,
                }),
              }),
              (0, J.jsx)(`div`, {
                className: `dashboard-content-panel${I === 11 ? ` is-active` : ``}`,
                "aria-hidden": I !== 11,
                inert: I !== 11,
                children: (0, J.jsx)(ge, { feed: n }),
              }),
              [9, 10].map((e) =>
                (0, J.jsx)(
                  `div`,
                  {
                    className: `dashboard-content-panel${I === e ? ` is-active` : ``}`,
                    "aria-hidden": I !== e,
                    inert: I !== e,
                    children: (0, J.jsxs)(`section`, {
                      className: `dashboard-profile dashboard-network-section`,
                      children: [
                        (0, J.jsx)(`h2`, { children: ct[e] }),
                        (0, J.jsxs)(`div`, {
                          className: `dashboard-network-empty`,
                          children: [
                            (0, J.jsx)(we, { item: ct[e] }),
                            (0, J.jsx)(`p`, {
                              children:
                                e === 9
                                  ? `Your communities will appear here.`
                                  : `Your connections will appear here.`,
                            }),
                          ],
                        }),
                      ],
                    }),
                  },
                  e,
                ),
              ),
            ],
          }),
        ],
      }),
      rt && (0, J.jsx)(te, { job: o(rt), onClose: () => it(null) }),
      (0, J.jsx)(We, {
        open: Je.open,
        initialStep: Je.step,
        existingBannerUrl: X,
        companyName: b.companyName || _.companyName,
        sector: b.sector || _.sector,
        busy: Ke,
        onClose: () => Ye((e) => ({ ...e, open: !1 })),
        onSaveBanner: (e) => nn(`banner`, e),
      }),
      (0, J.jsx)(he, {
        toast: Ft,
        onOpen: () => {
          (It(null), Jt(Ft?.targetSection ?? 4));
        },
        onDismiss: () => It(null),
      }),
    ],
  });
}
export { _t as default };
