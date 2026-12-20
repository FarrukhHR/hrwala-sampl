import {
  $ as e,
  $t as t,
  C as n,
  D as r,
  E as i,
  G as a,
  H as o,
  J as s,
  K as c,
  Kt as l,
  M as u,
  O as d,
  P as f,
  Q as p,
  Qt as m,
  Rt as h,
  T as g,
  Tn as _,
  V as v,
  Wt as y,
  X as b,
  Xt as x,
  Y as S,
  Yt as C,
  Z as w,
  Zt as T,
  _ as E,
  _n as D,
  b as O,
  bn as k,
  dn as ee,
  en as A,
  et as te,
  g as ne,
  gn as j,
  i as M,
  it as N,
  k as P,
  ln as F,
  m as re,
  mt as ie,
  n as I,
  nt as ae,
  rn as L,
  rt as R,
  st as z,
  t as oe,
  tn as B,
  tt as se,
  u as ce,
  v as le,
  vn as ue,
  w as de,
  xn as fe,
  y as pe,
} from "./index-DVvFCWxS.js";
import { t as V } from "./candidate-dashboard-Z9VaJKPT.js";
import { c as me, f as H, i as he, l as U, u as ge } from "./live-candidates-DoLz-HcC.js";
import {
  a as _e,
  c as ve,
  i as ye,
  l as be,
  o as xe,
  r as Se,
  s as Ce,
} from "./direct-messages-KejFX6SK.js";
import {
  a as we,
  c as Te,
  f as Ee,
  i as De,
  l as Oe,
  n as ke,
  o as Ae,
  p as je,
  r as Me,
  s as W,
  t as Ne,
  u as Pe,
} from "./SquareImageEditor-DkMSu8MF.js";
import { n as Fe, t as Ie } from "./AuthCaptcha-iv-KVz5z.js";
import { _ as Le, f as Re, o as ze, s as Be } from "./dashboard-support-Dy7S2oif.js";
var G = _(fe(), 1),
  K = k(),
  q = ue(),
  Ve = 2034,
  J = 254,
  He = 4194304;
function Y(e, t, n) {
  return Math.min(n, Math.max(t, e));
}
function Ue({
  open: e,
  initialStep: t = `prompt`,
  existingBannerUrl: n = ``,
  companyName: r = ``,
  sector: i = ``,
  busy: a = !1,
  onClose: o,
  onSaveBanner: s,
}) {
  let [c, l] = (0, G.useState)(t),
    [u, d] = (0, G.useState)(``),
    [f, p] = (0, G.useState)({ w: 0, h: 0 }),
    [m, h] = (0, G.useState)({ w: 0, h: 0 }),
    [g, _] = (0, G.useState)(1),
    [v, y] = (0, G.useState)(0),
    [b, x] = (0, G.useState)(0),
    [S, C] = (0, G.useState)(!1),
    [w, T] = (0, G.useState)(!1),
    [E, D] = (0, G.useState)(!1),
    [O, k] = (0, G.useState)(!1),
    [ee, A] = (0, G.useState)(``),
    te = (0, G.useRef)(null),
    ne = (0, G.useRef)(null),
    j = (0, G.useRef)(null),
    M = (0, G.useRef)(null),
    N = (0, G.useRef)(null),
    P = (0, G.useRef)(null),
    F = (0, G.useMemo)(
      () =>
        `Create a sleek, ultra-wide corporate company profile banner in exact 1017 x 127 px (8:1 aspect ratio) dimensions for ${r.trim() || `our company`} (${i.trim() || `our industry`}). Seamlessly integrate the attached company logo with balanced negative space, keeping the bottom-left corner (180 x 60 px) clean for the circular profile logo overlap. Style: modern executive corporate branding, refined color gradient and subtle geometric accents harmonized with the logo palette, crisp professional typography with a short brand tagline, high resolution, edge-to-edge full-bleed background with no white borders or margins.`,
      [r, i],
    );
  function re() {
    M.current &&= (URL.revokeObjectURL(M.current), null);
  }
  if (
    ((0, G.useEffect)(() => {
      e
        ? (A(``),
          D(!1),
          _(1),
          y(0),
          x(0),
          p({ w: 0, h: 0 }),
          t === `crop` && n ? (l(`crop`), d(n)) : (l(`prompt`), d(``)))
        : (re(), d(``), C(!1), (P.current = null));
    }, [e, t, n]),
    (0, G.useEffect)(() => {
      if (!e) return;
      let t = document.body.style.overflow;
      document.body.style.overflow = `hidden`;
      function n(e) {
        e.key === `Escape` && !O && !a && o();
      }
      return (
        document.addEventListener(`keydown`, n),
        () => {
          ((document.body.style.overflow = t), document.removeEventListener(`keydown`, n));
        }
      );
    }, [e, O, a, o]),
    (0, G.useEffect)(
      () => () => {
        (re(), N.current && window.clearTimeout(N.current));
      },
      [],
    ),
    (0, G.useEffect)(() => {
      let t = ne.current;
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
  let ie = (m.w > 0 && m.h > 0 && f.w > 0 && f.h > 0 ? Math.max(m.w / f.w, m.h / f.h) : 1) * g,
    I = f.w * ie,
    ae = f.h * ie,
    L = Math.max(0, (I - m.w) / 2),
    R = Math.max(0, (ae - m.h) / 2),
    z = v * L,
    oe = b * R;
  function B(e) {
    if (!e) return;
    if ((A(``), !e.type.startsWith(`image/`))) {
      A(`Please select a valid image file (PNG, JPG, WebP).`);
      return;
    }
    if (e.size > He) {
      A(`Image must be 4 MB or smaller.`);
      return;
    }
    re();
    let t = URL.createObjectURL(e);
    ((M.current = t), _(1), y(0), x(0), p({ w: 0, h: 0 }), d(t), l(`crop`));
  }
  function se(e) {
    let t = e.target.files?.[0];
    ((e.target.value = ``), B(t));
  }
  function ce(e) {
    (e.preventDefault(), T(!1), B(e.dataTransfer.files?.[0]));
  }
  async function le() {
    A(``);
    let e = !1;
    try {
      navigator.clipboard &&
        typeof navigator.clipboard.writeText == `function` &&
        (await navigator.clipboard.writeText(F), (e = !0));
    } catch {
      e = !1;
    }
    if (!e)
      try {
        let t = document.createElement(`textarea`);
        ((t.value = F),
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
      ? (D(!0),
        N.current && window.clearTimeout(N.current),
        (N.current = window.setTimeout(() => D(!1), 2e3)))
      : A(`Could not copy automatically. Please select and copy the prompt text.`);
  }
  function ue(e) {
    (e.button === 0 || e.pointerType !== `mouse`) &&
      (e.currentTarget.setPointerCapture(e.pointerId),
      C(!0),
      (P.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startOffsetX: z,
        startOffsetY: oe,
      }));
  }
  function de(e) {
    let t = P.current;
    if (!t || t.pointerId !== e.pointerId) return;
    let n = e.clientX - t.startClientX,
      r = e.clientY - t.startClientY,
      i = Y(t.startOffsetX + n, -L, L),
      a = Y(t.startOffsetY + r, -R, R);
    (y(L > 0 ? i / L : 0), x(R > 0 ? a / R : 0));
  }
  function fe(e) {
    P.current?.pointerId === e.pointerId && ((P.current = null), C(!1));
  }
  async function pe() {
    let e = j.current;
    if (!e || !f.w || !f.h) A(`Banner image is still loading. Please try again.`);
    else {
      (A(``), k(!0));
      try {
        let t = document.createElement(`canvas`);
        ((t.width = Ve), (t.height = J));
        let n = t.getContext(`2d`);
        if (!n) throw Error(`Canvas context unavailable`);
        ((n.fillStyle = `#ffffff`), n.fillRect(0, 0, Ve, J));
        let r = Math.max(Ve / f.w, J / f.h) * g,
          i = f.w * r,
          a = f.h * r,
          c = Math.max(0, (i - Ve) / 2),
          l = Math.max(0, (a - J) / 2),
          u = (Ve - i) / 2 + v * c,
          d = (J - a) / 2 + b * l;
        n.drawImage(e, u, d, i, a);
        let p = await new Promise((e) => t.toBlob((t) => e(t), `image/jpeg`, 0.92));
        if (!p) throw Error(`Export failed`);
        (await s(new File([p], `company-banner.jpg`, { type: `image/jpeg` })), o());
      } catch {
        A(`Could not process this banner image. Please try another file.`);
      } finally {
        k(!1);
      }
    }
  }
  let V = O || a;
  return (0, K.createPortal)(
    (0, q.jsx)(`div`, {
      className: `ebm-backdrop`,
      role: `dialog`,
      "aria-modal": `true`,
      "aria-labelledby": `ebm-modal-title`,
      onClick: (e) => {
        e.target === e.currentTarget && !V && o();
      },
      children: (0, q.jsxs)(`div`, {
        className: `ebm-dialog`,
        children: [
          (0, q.jsxs)(`header`, {
            className: `ebm-header`,
            children: [
              (0, q.jsxs)(`div`, {
                className: `ebm-header-title`,
                children: [
                  (0, q.jsx)(`h2`, {
                    id: `ebm-modal-title`,
                    children: c === `prompt` ? `Upload Company Banner` : `Crop & Adjust Banner`,
                  }),
                  (0, q.jsx)(`span`, { className: `ebm-size-badge`, children: `1017 × 127 px` }),
                ],
              }),
              (0, q.jsx)(`button`, {
                type: `button`,
                className: `ebm-close-btn`,
                "aria-label": `Close banner modal`,
                disabled: V,
                onClick: o,
                children: `×`,
              }),
            ],
          }),
          (0, q.jsx)(`input`, {
            ref: te,
            type: `file`,
            accept: `image/*`,
            className: `ebm-hidden-input`,
            onChange: se,
          }),
          c === `prompt`
            ? (0, q.jsxs)(`div`, {
                className: `ebm-body`,
                children: [
                  (0, q.jsxs)(`div`, {
                    className: `ebm-prompt-card`,
                    children: [
                      (0, q.jsxs)(`div`, {
                        className: `ebm-prompt-head`,
                        children: [
                          (0, q.jsx)(`span`, {
                            children: `AI Banner Generator Prompt (1017 × 127)`,
                          }),
                          (0, q.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-copy-btn${E ? ` is-copied` : ``}`,
                            onClick: () => void le(),
                            children: E
                              ? (0, q.jsxs)(q.Fragment, {
                                  children: [
                                    (0, q.jsx)(`svg`, {
                                      width: `15`,
                                      height: `15`,
                                      viewBox: `0 0 24 24`,
                                      fill: `none`,
                                      stroke: `currentColor`,
                                      strokeWidth: `2.4`,
                                      strokeLinecap: `round`,
                                      strokeLinejoin: `round`,
                                      "aria-hidden": `true`,
                                      children: (0, q.jsx)(`path`, { d: `M20 6 9 17l-5-5` }),
                                    }),
                                    (0, q.jsx)(`span`, { children: `Copied` }),
                                  ],
                                })
                              : (0, q.jsxs)(q.Fragment, {
                                  children: [
                                    (0, q.jsxs)(`svg`, {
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
                                        (0, q.jsx)(`rect`, {
                                          x: `9`,
                                          y: `9`,
                                          width: `13`,
                                          height: `13`,
                                          rx: `2`,
                                          ry: `2`,
                                        }),
                                        (0, q.jsx)(`path`, {
                                          d: `M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1`,
                                        }),
                                      ],
                                    }),
                                    (0, q.jsx)(`span`, { children: `Copy` }),
                                  ],
                                }),
                          }),
                        ],
                      }),
                      (0, q.jsx)(`p`, { className: `ebm-prompt-text`, children: F }),
                    ],
                  }),
                  (0, q.jsx)(`p`, {
                    className: `ebm-instruction`,
                    children: `Copy this prompt and paste it with your logo to your AI Agent`,
                  }),
                  (0, q.jsxs)(`div`, {
                    className: `ebm-dropzone${w ? ` is-drag-over` : ``}`,
                    onDragOver: (e) => {
                      (e.preventDefault(), T(!0));
                    },
                    onDragLeave: () => T(!1),
                    onDrop: ce,
                    onClick: () => te.current?.click(),
                    role: `button`,
                    tabIndex: 0,
                    onKeyDown: (e) => {
                      (e.key === `Enter` || e.key === ` `) &&
                        (e.preventDefault(), te.current?.click());
                    },
                    children: [
                      (0, q.jsxs)(`svg`, {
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
                          (0, q.jsx)(`path`, { d: `M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4` }),
                          (0, q.jsx)(`polyline`, { points: `17 8 12 3 7 8` }),
                          (0, q.jsx)(`line`, { x1: `12`, y1: `3`, x2: `12`, y2: `15` }),
                        ],
                      }),
                      (0, q.jsx)(`strong`, { children: `Drop your banner image here, or browse` }),
                      (0, q.jsx)(`span`, {
                        children: `Recommended 1017 × 127 px or wider · Max 4 MB (PNG, JPG, WebP)`,
                      }),
                    ],
                  }),
                  ee
                    ? (0, q.jsx)(`p`, { className: `ebm-error`, role: `alert`, children: ee })
                    : null,
                  (0, q.jsxs)(`div`, {
                    className: `ebm-footer`,
                    children: [
                      n
                        ? (0, q.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-outline-btn`,
                            onClick: () => {
                              (A(``), _(1), y(0), x(0), p({ w: 0, h: 0 }), d(n), l(`crop`));
                            },
                            children: `Adjust Current Banner`,
                          })
                        : (0, q.jsx)(`span`, {}),
                      (0, q.jsxs)(`div`, {
                        className: `ebm-footer-right`,
                        children: [
                          (0, q.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-cancel-btn`,
                            onClick: o,
                            children: `Cancel`,
                          }),
                          (0, q.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-primary-btn`,
                            onClick: () => te.current?.click(),
                            children: `Upload Banner Image`,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              })
            : (0, q.jsxs)(`div`, {
                className: `ebm-body`,
                children: [
                  (0, q.jsxs)(`div`, {
                    ref: ne,
                    className: `ebm-crop-stage${S ? ` is-dragging` : ``}`,
                    onPointerDown: ue,
                    onPointerMove: de,
                    onPointerUp: fe,
                    onPointerCancel: fe,
                    children: [
                      u
                        ? (0, q.jsx)(`img`, {
                            ref: j,
                            src: u,
                            alt: `Banner crop preview`,
                            draggable: !1,
                            style:
                              f.w > 0
                                ? {
                                    width: `${I}px`,
                                    height: `${ae}px`,
                                    left: `50%`,
                                    top: `50%`,
                                    transform: `translate3d(calc(-50% + ${z}px), calc(-50% + ${oe}px), 0)`,
                                  }
                                : void 0,
                            onLoad: (e) => {
                              let t = e.currentTarget;
                              p({ w: t.naturalWidth, h: t.naturalHeight });
                            },
                          })
                        : null,
                      (0, q.jsx)(`div`, { className: `ebm-crop-grid`, "aria-hidden": `true` }),
                      (0, q.jsx)(`div`, {
                        className: `ebm-logo-safe-zone`,
                        "aria-hidden": `true`,
                        children: (0, q.jsx)(`span`, { children: `Logo overlap` }),
                      }),
                    ],
                  }),
                  (0, q.jsxs)(`div`, {
                    className: `ebm-crop-controls`,
                    children: [
                      (0, q.jsx)(`p`, {
                        className: `ebm-crop-hint`,
                        children: `Drag image to reposition · Use zoom to crop edges`,
                      }),
                      (0, q.jsxs)(`div`, {
                        className: `ebm-zoom-row`,
                        children: [
                          (0, q.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-zoom-step`,
                            "aria-label": `Zoom out`,
                            disabled: g <= 1 || V,
                            onClick: () => _((e) => Y(Number((e - 0.1).toFixed(2)), 1, 4)),
                            children: `−`,
                          }),
                          (0, q.jsx)(`input`, {
                            type: `range`,
                            "aria-label": `Banner zoom`,
                            min: 1,
                            max: 4,
                            step: 0.05,
                            value: g,
                            disabled: V,
                            onChange: (e) => _(Number(e.target.value)),
                          }),
                          (0, q.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-zoom-step`,
                            "aria-label": `Zoom in`,
                            disabled: g >= 4 || V,
                            onClick: () => _((e) => Y(Number((e + 0.1).toFixed(2)), 1, 4)),
                            children: `+`,
                          }),
                          (0, q.jsxs)(`span`, {
                            className: `ebm-zoom-badge`,
                            children: [Math.round(g * 100), `%`],
                          }),
                          (0, q.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-reset-btn`,
                            disabled: V,
                            onClick: () => {
                              (_(1), y(0), x(0));
                            },
                            children: `Reset`,
                          }),
                        ],
                      }),
                    ],
                  }),
                  ee
                    ? (0, q.jsx)(`p`, { className: `ebm-error`, role: `alert`, children: ee })
                    : null,
                  (0, q.jsxs)(`div`, {
                    className: `ebm-footer`,
                    children: [
                      (0, q.jsx)(`button`, {
                        type: `button`,
                        className: `ebm-outline-btn`,
                        disabled: V,
                        onClick: () => {
                          (A(``), l(`prompt`));
                        },
                        children: `Choose Another`,
                      }),
                      (0, q.jsxs)(`div`, {
                        className: `ebm-footer-right`,
                        children: [
                          (0, q.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-cancel-btn`,
                            disabled: V,
                            onClick: o,
                            children: `Cancel`,
                          }),
                          (0, q.jsx)(`button`, {
                            type: `button`,
                            className: `ebm-primary-btn`,
                            disabled: V || f.w === 0,
                            onClick: () => void pe(),
                            children: V ? `Saving...` : `Save Banner`,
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
async function X(e) {
  let t = e.candidateId;
  if (!t && e.remote) {
    let { data: n, error: r } = await D.from(`hrwala_job_applications`)
      .select(`candidate_id`)
      .eq(`id`, e.id)
      .maybeSingle();
    if (r) throw Error(`Profile video could not be loaded. Please retry.`);
    t = n?.candidate_id;
  }
  if (!t) return e.profile.videoUrl || e.profile.draft.videoUrl || void 0;
  let n = await F(t, `video`);
  if (!n.length) return e.profile.videoUrl || e.profile.draft.videoUrl || void 0;
  let r = n.find((e) => e.object_key === `profile` && !e.deleted && e.path);
  return r?.path ? await ee(r.path) : void 0;
}
var We = {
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
  Z = { Matric: 1, Intermediate: 2, "Bachelor's": 3, "Master's": 4, PhD: 5 },
  Ge = [`0–2 years`, `2–5 years`, `5+ years`],
  Ke = [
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
  qe = [`No license required`, `Driving License`];
function Je(e) {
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
function Ye(e, t) {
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
function Xe(e, t, n) {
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
    (t.experienceRange && !Ye(e.profile.experienceYears, t.experienceRange))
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
    let n = Z[t.minEducation] || 0;
    if ((Z[e.profile.educationLevel] || 0) < n) return !1;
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
    let n = Number(R(e.profile.draft.dob || ``));
    if (!Number.isFinite(n) || n <= 0 || !Ye(n, t.ageRange)) return !1;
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
function Ze({ status: e, candidateName: t, onSelect: n }) {
  let [r, i] = (0, G.useState)(!1),
    a = (0, G.useRef)(null),
    o = (0, G.useRef)(null),
    [s, c] = (0, G.useState)({ top: 0, left: 0 }),
    l = O[e];
  return (
    (0, G.useEffect)(() => {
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
    (0, q.jsxs)(`div`, {
      className: `ecand-status-wrap${r ? ` is-menu-open` : ``}`,
      ref: a,
      children: [
        (0, q.jsxs)(`button`, {
          type: `button`,
          className: `ecand-status-pill`,
          style: { backgroundColor: l.pillBg, color: l.pillText },
          "aria-haspopup": `menu`,
          "aria-expanded": r,
          "aria-label": `Change application status for ${t}, currently ${l.label}`,
          onClick: (e) => {
            let t = e.currentTarget.getBoundingClientRect(),
              n = pe.length * 34 + 12;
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
            (0, q.jsx)(`span`, { children: l.label }),
            l.caretSrc
              ? (0, q.jsx)(`img`, {
                  src: l.caretSrc,
                  alt: ``,
                  width: 17,
                  height: 17,
                  className: `ecand-status-caret`,
                  "aria-hidden": `true`,
                })
              : (0, q.jsx)(`svg`, {
                  width: `17`,
                  height: `17`,
                  viewBox: `0 0 17 17`,
                  fill: `none`,
                  className: `ecand-status-caret`,
                  "aria-hidden": `true`,
                  children: (0, q.jsx)(`path`, {
                    d: `M11.7088 9.93792C11.6091 10.0374 11.4741 10.0933 11.3333 10.0933C11.1926 10.0933 11.0575 10.0374 10.9579 9.93792L8.5 7.48L6.04208 9.93792C5.94138 10.0318 5.80818 10.0828 5.67055 10.0804C5.53292 10.078 5.4016 10.0222 5.30427 9.9249C5.20693 9.82756 5.15118 9.69625 5.14875 9.55862C5.14632 9.42099 5.19741 9.28779 5.29125 9.18708L8.12458 6.35375C8.22419 6.25426 8.35922 6.19838 8.5 6.19838C8.64078 6.19838 8.77581 6.25426 8.87542 6.35375L11.7088 9.18708C11.8082 9.28669 11.8641 9.42172 11.8641 9.5625C11.8641 9.70328 11.8082 9.83831 11.7088 9.93792Z`,
                    fill: `currentColor`,
                    fillRule: `evenodd`,
                    clipRule: `evenodd`,
                  }),
                }),
          ],
        }),
        r
          ? (0, K.createPortal)(
              (0, q.jsx)(`div`, {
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
                children: pe.map((t) => {
                  let r = O[t];
                  return (0, q.jsxs)(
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
                        (0, q.jsx)(`span`, {
                          className: `ecand-status-dot`,
                          style: { backgroundColor: r.dotColor },
                          "aria-hidden": `true`,
                        }),
                        (0, q.jsx)(`span`, { children: r.label }),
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
function Qe({
  applications: e,
  selfPhotoUrl: t,
  selectedJob: n,
  onClearJobFilter: r,
  onSelectJobFilter: i,
  onChangeStatus: a,
}) {
  let [o, s] = (0, G.useState)(We),
    [c, l] = (0, G.useState)([]),
    [u, d] = (0, G.useState)(!1),
    [f, p] = (0, G.useState)(``),
    [m, h] = (0, G.useState)(null),
    [g, _] = (0, G.useState)(!1),
    [v, y] = (0, G.useState)(null),
    [b, x] = (0, G.useState)(0),
    [S, C] = (0, G.useState)(``),
    [w, T] = (0, G.useState)(!1),
    [E, D] = (0, G.useState)(``),
    O = (0, G.useRef)(null),
    k = (0, G.useMemo)(() => e.find((e) => e.id === m) || null, [e, m]);
  ((0, G.useEffect)(() => {
    if (!k) return;
    let e = !0,
      t = k;
    return (
      y(null),
      X(t)
        .then((n) => {
          e && y({ id: t.id, url: n });
        })
        .catch((n) => {
          e && y({ id: t.id, error: n instanceof Error ? n.message : `Video unavailable.` });
        }),
      () => {
        e = !1;
      }
    );
  }, [k?.id, b]),
    (0, G.useEffect)(() => {
      (_(!1), C(``), D(``));
    }, [m]),
    (0, G.useEffect)(() => {
      if (!k) return;
      let e = document.body.style.overflow;
      document.body.style.overflow = `hidden`;
      function t(e) {
        e.key === `Escape` && h(null);
      }
      return (
        document.addEventListener(`keydown`, t),
        () => {
          ((document.body.style.overflow = e), document.removeEventListener(`keydown`, t));
        }
      );
    }, [k]));
  let ee = (0, G.useMemo)(() => {
      let t = new Set();
      return (
        e.forEach((e) => {
          e.jobTitle.trim() && t.add(e.jobTitle.trim());
        }),
        Array.from(t)
      );
    }, [e]),
    A = (0, G.useMemo)(() => {
      let t = new Set([`Information Technology`, `Recruitment`, `Finance`, `Services`, `Design`]);
      return (
        e.forEach((e) => {
          (e.profile.sector.trim() && t.add(e.profile.sector.trim()),
            e.jobCategory.trim() && t.add(e.jobCategory.trim()));
        }),
        Array.from(t)
      );
    }, [e]),
    te = (0, G.useMemo)(() => {
      let e = new Set(ie);
      return o.city && !e.has(o.city) ? [o.city, ...ie] : Array.from(e);
    }, [o.city]),
    ne = (0, G.useMemo)(() => {
      let t = new Set([`Payroll`, `React`, `Figma`, `HRIS`, `SAP`, `Excel`]);
      return (
        e.forEach((e) => {
          e.profile.skills.forEach((e) => {
            (e[1] || ``)
              .split(`,`)
              .map((e) => e.trim())
              .filter(Boolean)
              .forEach((e) => t.add(e));
          });
        }),
        Array.from(t)
      );
    }, [e]),
    j = (0, G.useMemo)(() => {
      let t = new Set([
        `MS Office`,
        `Recruitment`,
        `Payroll Administration`,
        `HR Operations`,
        `Web Design & UI`,
      ]);
      return (
        e.forEach((e) => {
          e.profile.skills.forEach((e) => {
            e[0]?.trim() && t.add(e[0].trim());
          });
        }),
        Array.from(t)
      );
    }, [e]),
    M = (0, G.useMemo)(() => {
      let t = new Set([`Google UX Design`, `SHRM-CP`, `PIPFA`, `CIPD Level 3`]);
      return (
        e.forEach((e) => {
          e.profile.certifications.forEach((e) => {
            e[0]?.trim() && t.add(e[0].trim());
          });
        }),
        Array.from(t)
      );
    }, [e]),
    N = (0, G.useMemo)(() => e.filter((e) => Xe(e, o, n)), [e, o, n]);
  function F(e) {
    return e.remote
      ? e.avatarUrl || e.profile.photoUrl || ``
      : e.candidateSource === `self`
        ? t || e.avatarUrl || ``
        : e.avatarUrl || e.profile.photoUrl || ``;
  }
  async function re() {
    let t = e.filter((e) => c.includes(e.id));
    if (t.length && !u) {
      (d(!0), p(`Preparing 0 of ${t.length}...`));
      try {
        let e = await ge(t, F, (e) => p(`Preparing ${e} of ${t.length}...`), !0);
        p(
          e
            ? `Downloaded ${t.length - e} files. ${e} failed; see DOWNLOAD_ERRORS.txt in the ZIP.`
            : `Downloaded ${t.length} files.`,
        );
      } catch (e) {
        p(e instanceof Error ? e.message : `Download failed. Please try again.`);
      } finally {
        d(!1);
      }
    }
  }
  function I(e) {
    u || l((t) => (t.includes(e) ? t.filter((t) => t !== e) : [...t, e]));
  }
  function ae(e) {
    (e.status === `Applied` && a(e.id, `Viewed`), h(e.id));
  }
  function L(e, t) {
    s((n) => ({ ...n, [e]: t }));
  }
  function R() {
    (s(We), n && r());
  }
  async function z() {
    if (k && !w) {
      (T(!0), D(``));
      try {
        let e = be(S);
        (await Ce(k.id, S),
          C(``),
          e.blocked
            ? D(
                `This message is against our policies and has been blurred for both parties. View our Privacy Policy & Terms & Conditions.`,
              )
            : (D(`Message sent successfully.`), _(!1)));
      } catch (e) {
        D(e instanceof Error ? e.message : `Your message could not be sent.`);
      } finally {
        T(!1);
      }
    }
  }
  return (0, q.jsxs)(`section`, {
    className: `employer-candidates${c.length ? ` is-selecting` : ``}`,
    "aria-label": `Candidates`,
    children: [
      (0, q.jsxs)(`div`, {
        className: `employer-candidates-layout`,
        children: [
          (0, q.jsxs)(`div`, {
            className: `ecand-main`,
            children: [
              (0, q.jsx)(`header`, {
                className: `ecand-head`,
                children: (0, q.jsxs)(`div`, {
                  className: `ecand-head-text`,
                  children: [
                    (0, q.jsx)(`h2`, {
                      children: n
                        ? `${n.jobTitle}${n.newOnly ? ` · New applicants` : ``}`
                        : `All Candidates`,
                    }),
                    n
                      ? (0, q.jsxs)(`div`, {
                          className: `ecand-job-filter-bar`,
                          children: [
                            (0, q.jsxs)(`span`, {
                              className: `ecand-job-category-badge`,
                              children: [
                                n.jobCategory || `Job Opening`,
                                ` · `,
                                N.length,
                                ` `,
                                N.length === 1 ? `candidate` : `candidates`,
                              ],
                            }),
                            (0, q.jsx)(`button`, {
                              type: `button`,
                              className: `ecand-show-all-btn`,
                              onClick: r,
                              children: `Show all candidates`,
                            }),
                          ],
                        })
                      : null,
                  ],
                }),
              }),
              (0, q.jsxs)(`div`, {
                className: `ecand-col-head`,
                role: `row`,
                children: [
                  (0, q.jsx)(`span`, { children: `Candidate` }),
                  (0, q.jsx)(`span`, { children: `Applied for` }),
                  (0, q.jsx)(`span`, { className: `ecand-col-status`, children: `Status` }),
                ],
              }),
              (0, q.jsx)(`div`, {
                className: `ecand-list`,
                ref: O,
                children:
                  N.length === 0
                    ? (0, q.jsxs)(`div`, {
                        className: `ecand-empty`,
                        children: [
                          (0, q.jsx)(`h3`, { children: `No matching candidates` }),
                          (0, q.jsx)(`p`, {
                            children: n
                              ? `No candidates have applied to ${n.jobTitle} matching these filters yet.`
                              : `Try clearing one or more ATS filters to view all applicants.`,
                          }),
                          (0, q.jsx)(`button`, {
                            type: `button`,
                            className: `ecand-reset-empty-btn`,
                            onClick: R,
                            children: `Reset filters`,
                          }),
                        ],
                      })
                    : N.map((e) => {
                        let t = F(e),
                          n = Je(e.candidateName),
                          r = [e.candidateCity, e.candidateHeadline].filter(Boolean).join(` · `);
                        return (0, q.jsxs)(
                          `article`,
                          {
                            className: `ecand-row${e.status === `Applied` ? ` is-new` : ` is-seen`}${c.includes(e.id) ? ` is-selected` : ``}`,
                            tabIndex: c.length > 0 ? 0 : void 0,
                            "aria-label": `${e.candidateName}, ${e.jobTitle}`,
                            onClick: (t) => {
                              c.length &&
                                !u &&
                                ((t.target instanceof Element &&
                                  t.target.closest(
                                    `button,input,a,select,textarea,[role="menu"]`,
                                  )) ||
                                  I(e.id));
                            },
                            onKeyDown: (t) => {
                              t.target === t.currentTarget &&
                                c.length > 0 &&
                                (t.key === ` ` || t.key === `Enter`) &&
                                (t.preventDefault(), I(e.id));
                            },
                            children: [
                              (0, q.jsxs)(`div`, {
                                className: `ecand-select-person`,
                                children: [
                                  (0, q.jsx)(`input`, {
                                    className: `ecand-row-checkbox`,
                                    type: `checkbox`,
                                    "aria-label": `Select ${e.candidateName} for ${e.jobTitle}`,
                                    disabled: u,
                                    checked: c.includes(e.id),
                                    onChange: (t) =>
                                      l((n) =>
                                        t.target.checked
                                          ? [...n, e.id]
                                          : n.filter((t) => t !== e.id),
                                      ),
                                  }),
                                  (0, q.jsxs)(`div`, {
                                    className: `ecand-person-details`,
                                    children: [
                                      (0, q.jsx)(`button`, {
                                        type: `button`,
                                        className: `ecand-avatar-button`,
                                        "aria-label": c.length
                                          ? `Select ${e.candidateName}`
                                          : `Open ${e.candidateName} profile`,
                                        onClick: () => (c.length ? I(e.id) : ae(e)),
                                        children: t
                                          ? (0, q.jsx)(`img`, {
                                              className: `ecand-avatar`,
                                              src: t,
                                              alt: e.candidateName,
                                              width: 72,
                                              height: 72,
                                            })
                                          : (0, q.jsx)(`span`, {
                                              className: `ecand-initials`,
                                              "aria-hidden": `true`,
                                              children: n,
                                            }),
                                      }),
                                      (0, q.jsxs)(`div`, {
                                        className: `ecand-person-text`,
                                        children: [
                                          (0, q.jsx)(`div`, {
                                            className: `ecand-name-row`,
                                            children: (0, q.jsx)(`button`, {
                                              type: `button`,
                                              className: `ecand-name-button`,
                                              onClick: () => ae(e),
                                              children: (0, q.jsx)(`strong`, {
                                                children: e.candidateName,
                                              }),
                                            }),
                                          }),
                                          (0, q.jsx)(`small`, {
                                            children: r || `Candidate profile`,
                                          }),
                                          (0, q.jsxs)(`span`, {
                                            className: `ecand-person-meta`,
                                            children: [
                                              (0, q.jsx)(`small`, {
                                                className: `ecand-submission-kind`,
                                                children:
                                                  e.submissionKind === `cv` ? `CV` : `Profile`,
                                              }),
                                              (0, q.jsx)(`small`, {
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
                              (0, q.jsx)(`div`, {
                                className: `ecand-applied-cell`,
                                "data-label": `Applied for`,
                                children: (0, q.jsx)(`button`, {
                                  type: `button`,
                                  className: `ecand-applied-btn`,
                                  title: `Filter candidates who applied for ${e.jobTitle}`,
                                  onClick: () =>
                                    c.length
                                      ? I(e.id)
                                      : i({
                                          jobId: e.jobId,
                                          jobTitle: e.jobTitle,
                                          jobCategory: e.jobCategory,
                                        }),
                                  children: e.jobTitle,
                                }),
                              }),
                              (0, q.jsxs)(`div`, {
                                className: `ecand-status-cell`,
                                children: [
                                  (0, q.jsx)(`button`, {
                                    type: `button`,
                                    className: `ecand-download-icon`,
                                    title: `Download profile`,
                                    "aria-label": `Download ${e.candidateName} profile`,
                                    disabled: u,
                                    onClick: async () => {
                                      d(!0);
                                      try {
                                        await ge([e], F, () => {});
                                      } catch (e) {
                                        p(e instanceof Error ? e.message : `Download failed`);
                                      } finally {
                                        d(!1);
                                      }
                                    },
                                    children: (0, q.jsx)(`svg`, {
                                      width: `18`,
                                      height: `18`,
                                      viewBox: `0 0 24 24`,
                                      fill: `none`,
                                      stroke: `currentColor`,
                                      strokeWidth: `1.8`,
                                      strokeLinecap: `round`,
                                      strokeLinejoin: `round`,
                                      "aria-hidden": `true`,
                                      children: (0, q.jsx)(`path`, {
                                        d: `M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4`,
                                      }),
                                    }),
                                  }),
                                  e.cvPath &&
                                    (0, q.jsx)(`button`, {
                                      type: `button`,
                                      className: `ecand-download-icon`,
                                      title: `Download CV`,
                                      "aria-label": `Download ${e.candidateName} CV`,
                                      onClick: async () => {
                                        d(!0);
                                        try {
                                          await U(e);
                                        } catch (e) {
                                          p(e instanceof Error ? e.message : `CV download failed.`);
                                        } finally {
                                          d(!1);
                                        }
                                      },
                                      disabled: u,
                                      children: (0, q.jsx)(`svg`, {
                                        width: `18`,
                                        height: `18`,
                                        viewBox: `0 0 24 24`,
                                        fill: `none`,
                                        stroke: `currentColor`,
                                        strokeWidth: `1.8`,
                                        strokeLinecap: `round`,
                                        strokeLinejoin: `round`,
                                        "aria-hidden": `true`,
                                        children: (0, q.jsx)(`path`, {
                                          d: `M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4`,
                                        }),
                                      }),
                                    }),
                                  (0, q.jsx)(Ze, {
                                    status: e.status,
                                    candidateName: e.candidateName,
                                    onSelect: (t) => a(e.id, t),
                                  }),
                                ],
                              }),
                            ],
                          },
                          e.id,
                        );
                      }),
              }),
              (c.length > 0 || f) &&
                (0, q.jsxs)(`div`, {
                  className: `ecand-selection-footer`,
                  children: [
                    c.length > 0 &&
                      (0, q.jsx)(`div`, {
                        className: `ecand-download-toolbar`,
                        children: (0, q.jsxs)(q.Fragment, {
                          children: [
                            (0, q.jsxs)(`label`, {
                              children: [
                                (0, q.jsx)(`input`, {
                                  type: `checkbox`,
                                  disabled: u || !N.length,
                                  checked: N.length > 0 && N.every((e) => c.includes(e.id)),
                                  onChange: (e) =>
                                    l((t) =>
                                      e.target.checked
                                        ? Array.from(new Set([...t, ...N.map((e) => e.id)]))
                                        : t.filter((e) => !N.some((t) => t.id === e)),
                                    ),
                                }),
                                ` Select all shown`,
                              ],
                            }),
                            (0, q.jsxs)(`span`, {
                              children: [e.filter((e) => c.includes(e.id)).length, ` selected`],
                            }),
                            (0, q.jsx)(`button`, {
                              type: `button`,
                              disabled: u || !c.some((t) => e.some((e) => e.id === t)),
                              onClick: () => void re(),
                              children: u ? `Preparing downloads...` : `Download`,
                            }),
                            (0, q.jsx)(`button`, {
                              type: `button`,
                              disabled: u || !c.length,
                              onClick: () => l([]),
                              children: `Clear selection`,
                            }),
                          ],
                        }),
                      }),
                    f &&
                      (0, q.jsx)(`p`, {
                        className: `ecand-download-status`,
                        role: `status`,
                        children: f,
                      }),
                  ],
                }),
            ],
          }),
          (0, q.jsxs)(`aside`, {
            className: `ecand-filters`,
            "aria-label": `ATS Filters`,
            children: [
              (0, q.jsx)(`h3`, { children: `ATS Filters` }),
              (0, q.jsxs)(`form`, {
                className: `ecand-filter-form`,
                onSubmit: (e) => {
                  (e.preventDefault(), O.current?.scrollTo({ top: 0, behavior: `smooth` }));
                },
                children: [
                  (0, q.jsxs)(`div`, {
                    className: `ecand-filter-grid`,
                    children: [
                      (0, q.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, q.jsx)(`span`, { children: `Role` }),
                          (0, q.jsx)(P, {
                            label: `Role`,
                            value: o.role,
                            options: ee,
                            placeholder: `Any Role`,
                            allowEmptyOption: `Any Role`,
                            customLabel: `role`,
                            onChange: (e) => L(`role`, e),
                          }),
                        ],
                      }),
                      (0, q.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, q.jsx)(`span`, { children: `Experience Range` }),
                          (0, q.jsx)(P, {
                            label: `Experience Range`,
                            value: o.experienceRange,
                            options: Ge,
                            placeholder: `Any Experience`,
                            allowEmptyOption: `Any Experience`,
                            customLabel: `experience`,
                            onChange: (e) => L(`experienceRange`, e),
                          }),
                        ],
                      }),
                      (0, q.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, q.jsx)(`span`, { children: `Sector` }),
                          (0, q.jsx)(P, {
                            label: `Sector`,
                            value: o.sector,
                            options: A,
                            placeholder: `Any Sector`,
                            allowEmptyOption: `Any Sector`,
                            customLabel: `sector`,
                            onChange: (e) => L(`sector`, e),
                          }),
                        ],
                      }),
                      (0, q.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, q.jsx)(`span`, { children: `City` }),
                          (0, q.jsx)(P, {
                            label: `City`,
                            value: o.city,
                            options: te,
                            placeholder: `Any City`,
                            allowEmptyOption: `Any City`,
                            customLabel: `city`,
                            onChange: (e) => L(`city`, e),
                          }),
                        ],
                      }),
                      (0, q.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, q.jsx)(`span`, { children: `Technical Skills` }),
                          (0, q.jsx)(P, {
                            label: `Technical Skills`,
                            value: o.technicalSkill,
                            options: ne,
                            placeholder: `Any Technical Skill`,
                            allowEmptyOption: `Any Technical Skill`,
                            customLabel: `technical skill`,
                            onChange: (e) => L(`technicalSkill`, e),
                          }),
                        ],
                      }),
                      (0, q.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, q.jsx)(`span`, { children: `General Skills` }),
                          (0, q.jsx)(P, {
                            label: `General Skills`,
                            value: o.generalSkill,
                            options: j,
                            placeholder: `Any Skill`,
                            allowEmptyOption: `Any Skill`,
                            customLabel: `skill`,
                            onChange: (e) => L(`generalSkill`, e),
                          }),
                        ],
                      }),
                      (0, q.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, q.jsx)(`span`, { children: `Minimum Education` }),
                          (0, q.jsx)(P, {
                            label: `Minimum Education`,
                            value: o.minEducation,
                            options: Object.keys(Z),
                            placeholder: `Any Education`,
                            allowEmptyOption: `Any Education`,
                            customLabel: `education`,
                            onChange: (e) => L(`minEducation`, e),
                          }),
                        ],
                      }),
                      (0, q.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, q.jsx)(`span`, { children: `Certification` }),
                          (0, q.jsx)(P, {
                            label: `Certification`,
                            value: o.certification,
                            options: M,
                            placeholder: `Any Certification`,
                            allowEmptyOption: `Any Certification`,
                            customLabel: `certification`,
                            onChange: (e) => L(`certification`, e),
                          }),
                        ],
                      }),
                      (0, q.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, q.jsx)(`span`, { children: `License & Registration` }),
                          (0, q.jsx)(P, {
                            label: `License & Registration`,
                            value: o.license,
                            options: qe,
                            placeholder: `Any License`,
                            allowEmptyOption: `Any License`,
                            customLabel: `license`,
                            onChange: (e) => L(`license`, e),
                          }),
                        ],
                      }),
                      (0, q.jsxs)(`label`, {
                        className: `ecand-filter-field`,
                        children: [
                          (0, q.jsx)(`span`, { children: `Age range` }),
                          (0, q.jsx)(P, {
                            label: `Age range`,
                            value: o.ageRange,
                            options: Ke,
                            placeholder: `Any Age`,
                            allowEmptyOption: `Any Age`,
                            customLabel: `age range`,
                            onChange: (e) => L(`ageRange`, e),
                          }),
                        ],
                      }),
                      (0, q.jsxs)(`label`, {
                        className: `ecand-filter-field ecand-keywords`,
                        children: [
                          (0, q.jsx)(`span`, { children: `Role Keywords` }),
                          (0, q.jsx)(`input`, {
                            type: `text`,
                            "aria-label": `Role Keywords`,
                            value: o.keywords,
                            placeholder: `Search role, skills, or name`,
                            onChange: (e) => L(`keywords`, e.target.value),
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, q.jsxs)(`div`, {
                    className: `ecand-filter-actions`,
                    children: [
                      (0, q.jsxs)(`button`, {
                        type: `submit`,
                        className: `ecand-ats-btn`,
                        children: [
                          (0, q.jsx)(`img`, {
                            src: `/assets/portal-account/ats-search-icon.svg`,
                            alt: ``,
                            width: 14,
                            height: 14,
                            "aria-hidden": `true`,
                          }),
                          (0, q.jsx)(`span`, { children: `ATS Search` }),
                        ],
                      }),
                      (0, q.jsx)(`button`, {
                        type: `button`,
                        className: `ecand-clear-btn`,
                        onClick: R,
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
      k
        ? (0, K.createPortal)(
            (0, q.jsx)(`div`, {
              className: `ecand-modal-backdrop`,
              role: `dialog`,
              "aria-modal": `true`,
              "aria-label": `${k.candidateName} Profile`,
              onClick: (e) => {
                e.target === e.currentTarget && h(null);
              },
              children: (0, q.jsxs)(`div`, {
                className: `ecand-modal-dialog`,
                children: [
                  (0, q.jsx)(`button`, {
                    type: `button`,
                    className: `ecand-modal-close`,
                    "aria-label": `Close candidate profile`,
                    onClick: () => h(null),
                    children: (0, q.jsx)(`svg`, {
                      width: `22`,
                      height: `22`,
                      viewBox: `0 0 24 24`,
                      fill: `none`,
                      stroke: `currentColor`,
                      strokeWidth: `2`,
                      strokeLinecap: `round`,
                      "aria-hidden": `true`,
                      children: (0, q.jsx)(`path`, { d: `m6 6 12 12M18 6 6 18` }),
                    }),
                  }),
                  f &&
                    (0, q.jsx)(`p`, {
                      role: `status`,
                      className: `ecand-download-status`,
                      children: f,
                    }),
                  g
                    ? (0, q.jsxs)(`form`, {
                        className: `ecand-message-composer`,
                        onSubmit: (e) => {
                          (e.preventDefault(), z());
                        },
                        children: [
                          (0, q.jsxs)(`label`, {
                            children: [
                              (0, q.jsxs)(`span`, { children: [`Message to `, k.candidateName] }),
                              (0, q.jsx)(`textarea`, {
                                autoFocus: !0,
                                required: !0,
                                maxLength: 5e3,
                                value: S,
                                placeholder: `Write your message...`,
                                onChange: (e) => C(e.target.value),
                              }),
                            ],
                          }),
                          (0, q.jsxs)(`p`, {
                            style: { margin: `6px 0 0`, fontSize: 11.5, color: `#576780` },
                            children: [
                              `Sharing or requesting WhatsApp/phone numbers or emails is blurred automatically under our`,
                              ` `,
                              (0, q.jsx)(`a`, {
                                href: `/privacy-policy`,
                                target: `_blank`,
                                rel: `noopener noreferrer`,
                                style: { color: `#0144ab`, fontWeight: 700 },
                                children: `Privacy Policy`,
                              }),
                              ` `,
                              `&`,
                              ` `,
                              (0, q.jsx)(`a`, {
                                href: `/terms`,
                                target: `_blank`,
                                rel: `noopener noreferrer`,
                                style: { color: `#0144ab`, fontWeight: 700 },
                                children: `Terms & Conditions`,
                              }),
                              `.`,
                            ],
                          }),
                          (0, q.jsxs)(`div`, {
                            className: `ecand-message-actions`,
                            children: [
                              E ? (0, q.jsx)(`p`, { role: `status`, children: E }) : null,
                              (0, q.jsx)(`button`, {
                                type: `button`,
                                onClick: () => _(!1),
                                children: `Cancel`,
                              }),
                              (0, q.jsx)(`button`, {
                                type: `submit`,
                                disabled: w || !S.trim(),
                                children: w ? `Sending...` : `Send Message`,
                              }),
                            ],
                          }),
                        ],
                      })
                    : E
                      ? (0, q.jsx)(`p`, {
                          className: `ecand-message-notice`,
                          role: `status`,
                          children: E,
                        })
                      : null,
                  (0, q.jsxs)(`div`, {
                    className: `ecand-modal-body`,
                    children: [
                      (0, q.jsx)(me, {
                        ...H(k, F(k)),
                        videoUrl: v?.id === k.id ? v.url : H(k).videoUrl,
                        headerActions: (0, q.jsxs)(q.Fragment, {
                          children: [
                            (0, q.jsx)(`button`, {
                              type: `button`,
                              title: `Message candidate`,
                              "aria-label": `Message candidate`,
                              "aria-expanded": g,
                              onClick: () => {
                                (_((e) => !e), D(``));
                              },
                              children: (0, q.jsx)(`svg`, {
                                width: `18`,
                                height: `18`,
                                viewBox: `0 0 24 24`,
                                fill: `none`,
                                stroke: `currentColor`,
                                strokeWidth: `1.8`,
                                "aria-hidden": `true`,
                                children: (0, q.jsx)(`path`, {
                                  d: `M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2V11.5A8.5 8.5 0 0 1 10.5 3h2a8.5 8.5 0 0 1 8.5 8.5Z`,
                                }),
                              }),
                            }),
                            (0, q.jsx)(Ze, {
                              status: k.status,
                              candidateName: k.candidateName,
                              onSelect: (e) => a(k.id, e),
                            }),
                          ],
                        }),
                      }),
                      v?.id === k.id &&
                        v.error &&
                        (0, q.jsxs)(`p`, {
                          className: `ecand-video-error`,
                          role: `status`,
                          children: [
                            v.error,
                            ` `,
                            (0, q.jsx)(`button`, {
                              type: `button`,
                              onClick: () => x((e) => e + 1),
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
var $e = `/assets/portal-account/employer-status-caret.svg`;
function et({
  jobs: e,
  loading: t = !1,
  applications: n,
  candidateAccessEnabled: r = !0,
  onEditJob: a,
  onViewJob: s,
  onDeleteJob: c,
  onPostJob: l,
  onSearchCandidates: u,
  onSelectJob: d,
  onChangeStatus: f,
}) {
  let [p, m] = (0, G.useState)(null),
    [h, g] = (0, G.useState)(null),
    [_, y] = (0, G.useState)(null),
    [b, x] = (0, G.useState)(null),
    [S, C] = (0, G.useState)({}),
    w = (0, G.useRef)(null);
  return (
    (0, G.useEffect)(() => {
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
    (0, q.jsxs)(`section`, {
      className: `employer-jobs`,
      "aria-label": `Jobs Posted`,
      children: [
        (0, q.jsxs)(`header`, {
          className: `ejobs-head`,
          children: [
            (0, q.jsx)(`h2`, { children: `Jobs Posted` }),
            (0, q.jsxs)(`div`, {
              className: `ejobs-head-actions`,
              children: [
                (0, q.jsx)(`button`, {
                  type: `button`,
                  className: `ejobs-search-btn`,
                  onClick: u,
                  disabled: !r,
                  title: r
                    ? `Search Candidates`
                    : `Post at least one job to unlock candidate search`,
                  children: `Search Candidates`,
                }),
                (0, q.jsx)(`button`, {
                  type: `button`,
                  className: `ejobs-post-btn`,
                  onClick: l,
                  children: `Post a job`,
                }),
              ],
            }),
          ],
        }),
        (0, q.jsxs)(`div`, {
          className: `ejobs-table-wrap`,
          children: [
            (0, q.jsxs)(`div`, {
              className: `ejobs-col-head`,
              "aria-hidden": `true`,
              children: [
                (0, q.jsx)(`span`, { className: `ejobs-col-title`, children: `Job title` }),
                (0, q.jsx)(`span`, { className: `ejobs-col-deadline`, children: `Deadline` }),
                (0, q.jsx)(`span`, { className: `ejobs-col-count`, children: `Applied` }),
                (0, q.jsx)(`span`, { className: `ejobs-col-count`, children: `New` }),
                (0, q.jsx)(`span`, { className: `ejobs-col-action`, children: `Action` }),
              ],
            }),
            (0, q.jsx)(`div`, {
              className: `ejobs-list`,
              ref: w,
              children:
                e.length === 0
                  ? t
                    ? (0, q.jsxs)(`div`, {
                        className: `ejobs-empty`,
                        role: `status`,
                        "aria-live": `polite`,
                        children: [
                          (0, q.jsx)(`h3`, { children: `Loading your jobs...` }),
                          (0, q.jsx)(`p`, {
                            children: `Fetching your published job listings and applicants.`,
                          }),
                        ],
                      })
                    : (0, q.jsxs)(`div`, {
                        className: `ejobs-empty`,
                        children: [
                          (0, q.jsx)(`h3`, { children: `No jobs posted yet` }),
                          (0, q.jsx)(`p`, {
                            children: `Jobs you publish from Job Post will appear here automatically.`,
                          }),
                          (0, q.jsx)(`button`, {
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
                        l = p === e.id,
                        u = n.filter((t) => t.jobId === e.id),
                        w = u.length
                          ? u.filter((e) => e.status !== `Applied`).length
                          : (e.viewedApplicants ?? 0),
                        T = u.length
                          ? u.filter((e) => e.status === `Applied`).length
                          : (e.newApplicants ?? 0),
                        E = u.length || w + T,
                        D = e.workMode || o(e.jobType, e.location),
                        O = [v(e.jobType), D].filter(Boolean).join(` · `);
                      return (0, q.jsxs)(
                        `article`,
                        {
                          className: `ejobs-row`,
                          onClick: (t) => {
                            t.target.closest(`button,a`) || s(e);
                          },
                          children: [
                            (0, q.jsx)(`div`, {
                              className: `ejobs-title-cell`,
                              children: (0, q.jsxs)(`button`, {
                                type: `button`,
                                className: `ejobs-title-btn`,
                                onClick: () => s(e),
                                "aria-label": `View job ${e.jobTitle}`,
                                children: [
                                  (0, q.jsx)(`h3`, { children: e.jobTitle }),
                                  O && (0, q.jsx)(`p`, { className: `ejobs-meta`, children: O }),
                                ],
                              }),
                            }),
                            (0, q.jsx)(`div`, {
                              className: `ejobs-cell ejobs-cell-deadline`,
                              "data-label": `Deadline`,
                              children: (0, q.jsx)(`span`, { children: i(e.timeline) }),
                            }),
                            (0, q.jsx)(`div`, {
                              className: `ejobs-cell ejobs-cell-count`,
                              "data-label": `Applied`,
                              children: (0, q.jsx)(`button`, {
                                type: `button`,
                                className: `ejobs-count-btn`,
                                "aria-label": `View ${E} applications for ${e.jobTitle}`,
                                onClick: () => d(e, !1),
                                children: E,
                              }),
                            }),
                            (0, q.jsx)(`div`, {
                              className: `ejobs-cell ejobs-cell-count`,
                              "data-label": `New`,
                              children: (0, q.jsx)(`button`, {
                                type: `button`,
                                className: `ejobs-count-btn`,
                                "aria-label": `View ${T} new applicants for ${e.jobTitle}`,
                                onClick: () => d(e, !0),
                                children: T,
                              }),
                            }),
                            (0, q.jsx)(`div`, {
                              className: `ejobs-action-cell`,
                              children: (0, q.jsxs)(`div`, {
                                className: `ejobs-status-wrap${l ? ` is-menu-open` : ``}`,
                                children: [
                                  (0, q.jsxs)(`button`, {
                                    type: `button`,
                                    className: `ejobs-status-pill ${r ? `is-open` : `is-closed`}`,
                                    "aria-haspopup": `menu`,
                                    "aria-expanded": l,
                                    "aria-label": `Action for ${e.jobTitle}`,
                                    disabled: _ === e.id,
                                    onPointerDown: (e) => e.stopPropagation(),
                                    onClick: (t) => {
                                      (g(null), p === e.id ? m(null) : m(e.id));
                                    },
                                    children: [
                                      (0, q.jsx)(`span`, {
                                        children: _ === e.id && b === `delete` ? `Deleting...` : t,
                                      }),
                                      (0, q.jsx)(`img`, {
                                        src: $e,
                                        alt: ``,
                                        width: 18,
                                        height: 18,
                                        className: `ejobs-status-caret`,
                                      }),
                                    ],
                                  }),
                                  l
                                    ? (0, q.jsxs)(`div`, {
                                        className: `ejobs-status-menu is-action-menu`,
                                        role: `menu`,
                                        "aria-label": `Actions for ${e.jobTitle}`,
                                        children: [
                                          [`Open`, `Closed`].map((n) =>
                                            (0, q.jsxs)(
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
                                                  (0, q.jsx)(`span`, {
                                                    className: `ejobs-dot ${n === `Open` ? `is-open` : `is-closed`}`,
                                                    "aria-hidden": `true`,
                                                  }),
                                                  n,
                                                ],
                                              },
                                              n,
                                            ),
                                          ),
                                          (0, q.jsx)(`button`, {
                                            type: `button`,
                                            role: `menuitem`,
                                            className: `ejobs-status-option`,
                                            onClick: () => {
                                              (m(null), a(e));
                                            },
                                            children: `Edit`,
                                          }),
                                          (0, q.jsx)(`button`, {
                                            type: `button`,
                                            role: `menuitem`,
                                            className: `ejobs-status-option is-delete`,
                                            disabled: _ === e.id,
                                            onClick: async () => {
                                              if (h !== e.id) g(e.id);
                                              else {
                                                (y(e.id), x(`delete`));
                                                try {
                                                  (await c(e.id), m(null));
                                                } catch {
                                                } finally {
                                                  (y(null), x(null), g(null));
                                                }
                                              }
                                            },
                                            children: h === e.id ? `Confirm delete` : `Delete`,
                                          }),
                                          h === e.id
                                            ? (0, q.jsx)(`button`, {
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
          ],
        }),
      ],
    })
  );
}
var Q = `hrwala-employer-settings`,
  tt = [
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
  nt = Ee;
function rt({ mode: e, employerEmail: t }) {
  let [n, r] = (0, G.useState)(nt),
    [i, a] = (0, G.useState)(null),
    [o, s] = (0, G.useState)(!1),
    [c, l] = (0, G.useState)(!1),
    [u, d] = (0, G.useState)(``),
    [f, p] = (0, G.useState)(!1),
    [m, h] = (0, G.useState)(!1),
    [g, _] = (0, G.useState)(``),
    [v, y] = (0, G.useState)(0);
  function b(e, t = `Settings saved.`) {
    let n = { ...nt(), ...e };
    r(n);
    try {
      (localStorage.setItem(Q, JSON.stringify(n)),
        window.dispatchEvent(new CustomEvent(Pe)),
        a({ error: !1, text: t }));
    } catch {
      a({ error: !0, text: `Settings updated for this session.` });
    }
  }
  async function x() {
    if (o || (Fe && !g)) return;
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
        let { data: e, error: t } = await D.auth.getUser();
        if (t || !e.user?.email) {
          a({ error: !0, text: `Please sign in again to change your password.` });
          return;
        }
        let { error: n } = await D.auth.resetPasswordForEmail(e.user.email, {
          redirectTo: `${window.location.origin}/reset-password?intent=post`,
          captchaToken: g,
        });
        a(
          n
            ? { error: !0, text: n.message }
            : { error: !1, text: `Password reset link sent to your email.` },
        );
      } catch {
        a({ error: !0, text: `Could not send password reset email. Please try again.` });
      } finally {
        (_(``), y((e) => e + 1), s(!1));
      }
    }
  }
  async function S(e) {
    (e.preventDefault(), a(null));
    let t = u.trim();
    if (t) {
      s(!0);
      try {
        let { error: e } = await D.auth.updateUser({ email: t });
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
  async function C() {
    (a(null),
      await T(),
      history.pushState({}, ``, `/`),
      window.dispatchEvent(new PopStateEvent(`popstate`)));
  }
  async function w() {
    if (!f) {
      if (!m) (h(!0), a(null));
      else {
        p(!0);
        try {
          await M();
        } catch (e) {
          a({ error: !0, text: e instanceof Error ? e.message : `Account deletion failed.` });
        } finally {
          p(!1);
        }
      }
    }
  }
  return e === `privacy`
    ? (0, q.jsxs)(`section`, {
        className: `employer-settings is-privacy`,
        "aria-label": `Account and Privacy`,
        children: [
          (0, q.jsx)(`h2`, { children: `Account` }),
          (0, q.jsx)(Te, { role: `employer` }),
          (0, q.jsx)(`div`, { className: `esettings-divider`, "aria-hidden": `true` }),
          (0, q.jsxs)(`div`, {
            className: `esettings-email-section`,
            children: [
              (0, q.jsxs)(`div`, {
                className: `esettings-password-row is-email-header`,
                children: [
                  (0, q.jsxs)(`div`, {
                    children: [
                      (0, q.jsx)(`h3`, { children: `Change Your Email Address` }),
                      (0, q.jsx)(`p`, {
                        children: `Enter the new email address you’d like to use for your HRwala account.`,
                      }),
                    ],
                  }),
                  (0, q.jsx)(`button`, {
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
                ? (0, q.jsxs)(`form`, {
                    className: `esettings-email-form`,
                    onSubmit: (e) => void S(e),
                    children: [
                      (0, q.jsx)(`input`, {
                        type: `email`,
                        "aria-label": `New email address`,
                        value: u,
                        placeholder: `new-email@example.com`,
                        required: !0,
                        onChange: (e) => d(e.target.value),
                      }),
                      (0, q.jsx)(`button`, {
                        type: `submit`,
                        className: `esettings-email-save`,
                        disabled: o,
                        children: o ? `Sending...` : `Save Email`,
                      }),
                      (0, q.jsx)(`button`, {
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
          (0, q.jsxs)(`section`, {
            className: `esettings-section`,
            "aria-label": `Company Profile Visibility`,
            children: [
              (0, q.jsx)(`h3`, { children: `Company Profile Visibility` }),
              (0, q.jsx)(`p`, { children: `Choose who can view your company profile.` }),
              (0, q.jsx)(`div`, {
                className: `esettings-radio-group`,
                children: [
                  [`everyone`, `Everyone`],
                  [`candidates`, `Signed-in candidates`],
                ].map(([e, t]) =>
                  (0, q.jsxs)(
                    `label`,
                    {
                      className: `esettings-radio-option`,
                      children: [
                        (0, q.jsx)(`input`, {
                          type: `radio`,
                          name: `companyVisibility`,
                          checked: n.companyVisibility === e,
                          onChange: () =>
                            b({ companyVisibility: e }, `Visibility preference saved.`),
                        }),
                        (0, q.jsx)(`span`, { children: t }),
                      ],
                    },
                    e,
                  ),
                ),
              }),
            ],
          }),
          (0, q.jsxs)(`section`, {
            className: `esettings-manage`,
            "aria-label": `Manage Account`,
            children: [
              (0, q.jsx)(`h3`, { children: `Manage Account` }),
              (0, q.jsxs)(`div`, {
                className: `esettings-account-actions`,
                children: [
                  (0, q.jsx)(`button`, {
                    type: `button`,
                    className: `esettings-signout`,
                    onClick: () => void C(),
                    children: `Sign Out`,
                  }),
                  (0, q.jsx)(`button`, {
                    type: `button`,
                    className: `esettings-delete`,
                    disabled: f,
                    onClick: () => void w(),
                    children: f
                      ? `Deleting...`
                      : m
                        ? `Confirm permanent deletion`
                        : `Delete Account`,
                  }),
                ],
              }),
              m
                ? (0, q.jsx)(`p`, {
                    className: `esettings-delete-warning`,
                    children: `This permanently deletes your account and its data.`,
                  })
                : null,
            ],
          }),
          i
            ? (0, q.jsx)(`p`, {
                className: `esettings-notice${i.error ? ` is-error` : ``}`,
                role: `status`,
                children: i.text,
              })
            : null,
        ],
      })
    : (0, q.jsxs)(`section`, {
        className: `employer-settings`,
        "aria-label": `Settings`,
        children: [
          (0, q.jsx)(`h2`, { children: `Settings` }),
          (0, q.jsx)(`div`, { className: `esettings-divider`, "aria-hidden": `true` }),
          (0, q.jsxs)(`div`, {
            className: `esettings-password-row`,
            children: [
              (0, q.jsxs)(`div`, {
                children: [
                  (0, q.jsx)(`h3`, { children: `Change Account Password` }),
                  (0, q.jsx)(`p`, {
                    children: `Enter the new password you’d like to use for your HRwala account.`,
                  }),
                ],
              }),
              (0, q.jsx)(`button`, {
                type: `button`,
                className: `esettings-password-btn`,
                disabled: o || (Fe && !g),
                onClick: () => void x(),
                children: o ? `Sending...` : `Change Password`,
              }),
            ],
          }),
          (0, q.jsx)(Ie, { onToken: _ }, v),
          (0, q.jsxs)(`section`, {
            className: `esettings-notifications`,
            "aria-label": `Hiring Notifications`,
            children: [
              (0, q.jsxs)(`div`, {
                className: `esettings-notifications-head`,
                children: [
                  (0, q.jsx)(`h3`, { children: `Hiring Notifications` }),
                  (0, q.jsx)(`span`, { className: `esettings-email-col`, children: `Enabled` }),
                ],
              }),
              (0, q.jsx)(`div`, {
                className: `esettings-list`,
                children: tt.map((e) =>
                  (0, q.jsxs)(
                    `label`,
                    {
                      className: `esettings-row`,
                      children: [
                        (0, q.jsxs)(`span`, {
                          className: `esettings-row-text`,
                          children: [
                            (0, q.jsx)(`strong`, { children: e.title }),
                            (0, q.jsx)(`small`, { children: e.description }),
                          ],
                        }),
                        (0, q.jsxs)(`span`, {
                          className: `esettings-toggle`,
                          children: [
                            (0, q.jsx)(`input`, {
                              type: `checkbox`,
                              role: `switch`,
                              checked: n[e.key],
                              "aria-label": `${e.title} email notifications`,
                              onChange: (t) => b({ [e.key]: t.target.checked }),
                            }),
                            (0, q.jsx)(`span`, { "aria-hidden": `true` }),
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
          (0, q.jsx)(W, {
            conversationNotifications: n.conversationNotifications,
            notificationSound: n.notificationSound,
            enterToSend: n.enterToSend,
            onChange: (e) => b(e),
          }),
          i
            ? (0, q.jsx)(`p`, {
                className: `esettings-notice${i.error ? ` is-error` : ``}`,
                role: `status`,
                children: i.text,
              })
            : null,
        ],
      });
}
var it = `/assets/portal-account/`,
  at = [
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
  ],
  ot = [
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
  ],
  st =
    `Technology & Digital Services,Business Development,Information Technology,Manufacturing,Recruitment,Services,Education,Banking,Finance,Real Estate,Healthcare,Insurance,Marketing & Advertising,Telecommunications,Logistics & Supply Chain,N.G.O.,Retail,Accounting,Travel,Call Center,Construction,BPO,Consultants,Electronics,Hospitality,Other`.split(
      `,`,
    );
function ct(e) {
  let t = e
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, ``)
    .slice(0, 8);
  return t.length > 7 ? `${t.slice(0, 7)}-${t.slice(7)}` : t;
}
var lt = {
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
function ut() {
  try {
    let e = JSON.parse(localStorage.getItem(`hrwala-employer-draft`) || `{}`),
      t = { ...lt, ...(e && typeof e == `object` ? e : {}) };
    return {
      ...t,
      contact: z(t.contact || ``, t.contactCountry || t.country || `PK`),
      whatsapp: z(t.whatsapp || ``, t.whatsappCountry || t.country || `PK`),
      ntn: ct(t.ntn || ``),
    };
  } catch {
    return lt;
  }
}
function dt(e) {
  if (e.profileComplete !== `true`) return !1;
  let t = (e.accountEmail || e.email || ``).trim().toLowerCase();
  if (!t) return !1;
  try {
    let e = JSON.parse(localStorage.getItem(j) || `null`);
    return !!(e?.user?.email && e.user.email.toLowerCase() === t);
  } catch {
    return !1;
  }
}
function ft(e) {
  let t = new URLSearchParams(e).get(`tab`);
  return !t || t === `dashboard`
    ? 0
    : t === `help`
      ? 8
      : t === `communities`
        ? 9
        : t === `connections`
          ? 10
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
function pt() {
  let i = ut(),
    [o, _] = (0, G.useState)(i),
    [v, T] = (0, G.useState)(i),
    O = o.profileComplete === `true`,
    [k, ee] = (0, G.useState)(
      () => new URLSearchParams(window.location.search).get(`ticket`) || ``,
    ),
    [j, M] = (0, G.useState)(() => {
      let e = ft(window.location.search);
      return e >= 5 || i.profileComplete === `true` ? e : 0;
    }),
    [F, R] = (0, G.useState)(
      () => dt(i) && sessionStorage.getItem(`hrwala-employer-profile-mode`) !== `edit`,
    ),
    [ue, fe] = (0, G.useState)(() => dt(i)),
    [pe, me] = (0, G.useState)(``),
    [H, U] = (0, G.useState)(``),
    [ge, be] = (0, G.useState)(null),
    [Ce, Te] = (0, G.useState)(!1),
    [W, Pe] = (0, G.useState)(``),
    [Fe, Ie] = (0, G.useState)(!1),
    [K, Ve] = (0, G.useState)(!1),
    [J, He] = (0, G.useState)({ open: !1, step: `prompt` }),
    [Y, X] = (0, G.useState)(null),
    [We, Z] = (0, G.useState)(null),
    [Ge, Ke] = (0, G.useState)(0),
    [qe, Je] = (0, G.useState)(null),
    [Ye, Xe] = (0, G.useState)(() => {
      let e = p();
      if (e.length > 0) return e;
      if (!dt(i)) return [];
      let t = i.companyName.trim().toLowerCase();
      return t ? r().filter((e) => e.companyName.trim().toLowerCase() === t) : [];
    }),
    [Ze, $e] = (0, G.useState)(() => p().length === 0),
    [Q, tt] = (0, G.useState)(() => e()),
    [nt, pt] = (0, G.useState)(``),
    [mt, ht] = (0, G.useState)(null),
    [gt, _t] = (0, G.useState)(!1),
    [vt, yt] = (0, G.useState)(!1),
    [bt, xt] = (0, G.useState)(!1),
    [St, Ct] = (0, G.useState)(null),
    [wt, Tt] = (0, G.useState)(() => e().length > 0);
  (0, G.useEffect)(() => {
    document.querySelector(`.dashboard-content-transition`)?.scrollTo({ top: 0, behavior: `auto` });
  }, [j]);
  let $ = (0, G.useRef)(null),
    Et = (0, G.useRef)(null),
    Dt = (0, G.useRef)(null),
    Ot = (0, G.useRef)(null),
    kt = (0, G.useRef)(null),
    At = (0, G.useRef)(null),
    jt = (0, G.useRef)(j);
  jt.current = j;
  let Mt = (0, G.useRef)(Q);
  Mt.current = Q;
  let Nt = (0, G.useRef)(nt);
  Nt.current = nt;
  let Pt = (0, G.useRef)(() => {});
  ((0, G.useEffect)(() => {
    let e = () => {
        let e = new URLSearchParams(window.location.search);
        ee(e.get(`ticket`) || ``);
        let t = ft(window.location.search);
        if (ut().profileComplete !== `true` && t > 0 && t < 5) {
          if ((M(0), e.has(`tab`))) {
            let e = new URL(window.location.href);
            (e.searchParams.delete(`tab`),
              history.replaceState({}, ``, e.pathname + e.search + e.hash));
          }
        } else M(t);
      },
      t = ft(window.location.search);
    if (!O && new URLSearchParams(window.location.search).has(`tab`) && t > 0 && t < 5) {
      let e = new URL(window.location.href);
      (e.searchParams.delete(`tab`), history.replaceState({}, ``, e.pathname + e.search + e.hash));
    }
    return (
      window.addEventListener(`popstate`, e), () => window.removeEventListener(`popstate`, e)
    );
  }, [O]),
    (0, G.useEffect)(() => {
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
    (0, G.useEffect)(() => {
      let e = !0;
      if (dt(i)) {
        let n = Array.from(
          new Set(
            [i.email, i.accountEmail].map((e) => (e || ``).trim().toLowerCase()).filter(Boolean),
          ),
        );
        (async () => {
          for (let r of n) {
            let n = await t(`employer-logo:${r}`).catch(() => void 0);
            if (n && e) {
              let t = await B(n).catch(() => ``);
              if (t && e) {
                U((e) => e || t);
                break;
              }
            }
          }
          for (let r of n) {
            let n = await t(`employer-banner:${r}`).catch(() => void 0);
            if (n && e) {
              let t = await B(n).catch(() => ``);
              if (t && e) {
                Pe((e) => e || t);
                break;
              }
            }
          }
        })();
      }
      let n = ut();
      return (
        C().then(async (r) => {
          if (e) {
            if (r) {
              let i = await y(r, `employer`);
              if (!e) return;
              if (!i.ok) {
                (history.replaceState({}, ``, i.redirectTo),
                  window.setTimeout(() => window.dispatchEvent(new PopStateEvent(`popstate`)), 0));
                return;
              }
              let a = (r.email || ``).trim().toLowerCase(),
                o = (n.accountEmail || n.email || ``).trim().toLowerCase(),
                s = o && o === a ? n : {};
              try {
                let n = await re(r.id);
                if (!e) return;
                let i = r.user_metadata,
                  o = n?.payload || {},
                  c = Object.keys(o).length > 0,
                  l = c
                    ? {
                        ...lt,
                        ...s,
                        ...o,
                        profileComplete:
                          String(o.profileComplete || ``) === `true` || s.profileComplete === `true`
                            ? `true`
                            : ``,
                      }
                    : { ...lt, ...s },
                  u = ((c && o.email) || s.email || r.email || ``).trim(),
                  d = {
                    ...l,
                    contact: z(l.contact || ``, l.contactCountry || l.country || `PK`),
                    whatsapp: z(l.whatsapp || ``, l.whatsappCountry || l.country || `PK`),
                    ntn: ct(l.ntn || ``),
                    companyName:
                      l.companyName ||
                      (typeof i?.company_name == `string` ? i.company_name : ``) ||
                      (typeof i?.full_name == `string` ? i.full_name : ``) ||
                      (typeof i?.name == `string` ? i.name : ``),
                    email: u,
                    accountEmail: a || l.accountEmail || ``,
                  },
                  f = Array.from(
                    new Set(
                      [d.email, a].map((e) => (e || ``).trim().toLowerCase()).filter(Boolean),
                    ),
                  ),
                  p = n?.logo_data || ``;
                if (p.startsWith(`data:image/`)) {
                  let e = m(p, `employer-logo`);
                  e &&
                    (await Promise.all(f.map((t) => L(`employer-logo:${t}`, e).catch(() => {}))));
                } else if (!p)
                  for (let e of f) {
                    let n = await t(`employer-logo:${e}`).catch(() => void 0);
                    if (n && ((p = await B(n).catch(() => ``)), p)) break;
                  }
                let h = typeof o.bannerUrl == `string` ? o.bannerUrl : d.bannerUrl || ``;
                if (h.startsWith(`data:image/`)) {
                  let e = m(h, `employer-banner`);
                  e &&
                    (await Promise.all(f.map((t) => L(`employer-banner:${t}`, e).catch(() => {}))));
                } else if (!h)
                  for (let e of f) {
                    let n = await t(`employer-banner:${e}`).catch(() => void 0);
                    if (n && ((h = await B(n).catch(() => ``)), h)) break;
                  }
                if (!e) return;
                let g = { ...d, ...(h ? { bannerUrl: h } : {}) };
                localStorage.setItem(`hrwala-portal-role`, `employer`);
                try {
                  localStorage.setItem(`hrwala-employer-draft`, JSON.stringify(g));
                } catch {
                  try {
                    let { bannerUrl: e, ...t } = g;
                    localStorage.setItem(`hrwala-employer-draft`, JSON.stringify(t));
                  } catch {}
                }
                (U(p), Pe(h), _(g), T(g));
                let v = g.profileComplete === `true`;
                (sessionStorage.removeItem(`hrwala-employer-profile-mode`),
                  R(v),
                  me(``),
                  fe(!0),
                  v &&
                    (String(o.profileComplete || ``) !== `true` ||
                      (!n?.logo_data && p) ||
                      (!o.bannerUrl && h)) &&
                    ne(g, p, h).catch(() => {}),
                  window.dispatchEvent(new CustomEvent(`hrwala-profile-updated`)));
              } catch (t) {
                if (!e) return;
                if (s.profileComplete === `true`) (fe(!0), R(!0));
                else {
                  let e =
                    t instanceof Error && !/failed to fetch/i.test(t.message)
                      ? t.message
                      : `Unable to load your company profile right now. Please check your connection and try again.`;
                  me(e);
                }
              }
            } else
              x() ||
                (history.replaceState({}, ``, `/login?intent=post`),
                window.setTimeout(() => window.dispatchEvent(new PopStateEvent(`popstate`)), 0));
          }
        }),
        () => {
          e = !1;
        }
      );
    }, []),
    (0, G.useEffect)(() => {
      let e = !0,
        t = 0,
        r = () => {
          if (typeof navigator < `u` && navigator.onLine === !1) return;
          let n = ++t;
          e &&
            S()
              .then((r) => {
                e && n === t && tt(r);
              })
              .catch(() => {});
        },
        i = () => {
          n().then((t) => {
            e && pt(t);
          });
        };
      (r(), i());
      let a = de(r);
      return (
        window.addEventListener(`hrwala-profile-updated`, i),
        () => {
          ((e = !1), a(), window.removeEventListener(`hrwala-profile-updated`, i));
        }
      );
    }, []),
    (0, G.useLayoutEffect)(() => {
      let e = Et.current,
        t = Dt.current;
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
    }, [j]),
    (0, G.useEffect)(() => {
      let e = !0,
        t = !1,
        n = !1;
      async function i() {
        if (!t) {
          if (typeof navigator < `u` && navigator.onLine === !1) e && $e(!1);
          else {
            t = !0;
            try {
              n || ((n = !0), b(r()).catch(() => {}));
              let [t, i] = await Promise.allSettled([s(), S()]);
              if (e) {
                if ((t.status === `fulfilled` && Xe(t.value), i.status === `fulfilled`)) {
                  let e = i.value,
                    t = new Set(e.map((e) => e.id)),
                    n = kt.current,
                    r = n ? e.find((e) => !n.has(e.id) && e.status === `Applied`) : null;
                  if (
                    (r &&
                      oe(`employer`, `applications`) &&
                      (I(`employer`, `applications`),
                      Ct({
                        id: r.id,
                        senderName: r.candidateName,
                        photoUrl: r.avatarUrl || r.profile?.photoUrl,
                        action: `applied for your job`,
                        targetSection: 3,
                      })),
                    !kt.current)
                  )
                    kt.current = new Set(t);
                  else for (let e of t) kt.current.add(e);
                  (tt(e), Tt(!0));
                }
                $e(!1);
              }
            } catch {
              e && $e(!1);
            } finally {
              t = !1;
            }
          }
        }
      }
      i();
      let a = window.setInterval(() => {
          !document.hidden && navigator.onLine !== !1 && i();
        }, 3e4),
        o = () => {
          navigator.onLine !== !1 && i();
        },
        c = D.channel(`hrwala-employer-applications-${crypto.randomUUID()}`)
          .on(
            `postgres_changes`,
            { event: `INSERT`, schema: `public`, table: `hrwala_job_applications` },
            () => void i(),
          )
          .subscribe(),
        l = D.channel(`hrwala-employer-jobs-${crypto.randomUUID()}`)
          .on(
            `postgres_changes`,
            { event: `*`, schema: `public`, table: `hrwala_jobs` },
            () => void i(),
          )
          .subscribe();
      return (
        window.addEventListener(`online`, o),
        window.addEventListener(`focus`, o),
        window.addEventListener(`hrwala-jobs-updated`, o),
        () => {
          ((e = !1),
            clearInterval(a),
            D.removeChannel(c),
            D.removeChannel(l),
            window.removeEventListener(`online`, o),
            window.removeEventListener(`focus`, o),
            window.removeEventListener(`hrwala-jobs-updated`, o));
        }
      );
    }, [o.email]),
    (0, G.useEffect)(() => {
      let e = `hrwala-employer-candidates-seen-at`;
      if (j === 3) {
        (localStorage.setItem(e, new Date().toISOString()), _t(!1));
        return;
      }
      let t = localStorage.getItem(e) || ``,
        n = Q.some((e) => (t ? !!(e.appliedAt && e.appliedAt > t) : e.status === `Applied`));
      _t(n);
    }, [j, Q]),
    (0, G.useEffect)(() => {
      wt && Pt.current();
    }, [wt, Q, j]),
    (0, G.useEffect)(() => {
      if (!wt) return;
      let e = !0,
        t = !1,
        n = !1;
      async function r() {
        let i = Mt.current;
        if (!i.length) e && yt(!1);
        else if (t) n = !0;
        else {
          t = !0;
          try {
            let {
                data: { user: t },
              } = await D.auth.getUser(),
              n = t?.id || ``,
              r = await ye(i.map((e) => e.id));
            if (!e || !n) return;
            let a = {};
            try {
              a = JSON.parse(localStorage.getItem(`hrwala-read-messages`) || `{}`);
            } catch {}
            let o = new Map();
            for (let e of r) o.set(e.applicationId, e);
            let s = !1;
            for (let [e, t] of o)
              if (t.senderId !== n && t.createdAt > (a[e] || ``)) {
                s = !0;
                break;
              }
            yt(s);
            let c = new Set(r.map((e) => e.id));
            if (!Ot.current) Ot.current = c;
            else {
              let t = new Set(Ot.current);
              for (let e of c) Ot.current.add(e);
              let o = xe(n),
                s = r.filter(
                  (e) =>
                    !t.has(e.id) &&
                    e.senderId !== n &&
                    !o.has(e.id) &&
                    e.createdAt > (a[e.applicationId] || ``) &&
                    Se(e.createdAt),
                ),
                l = s[s.length - 1],
                u = Ee();
              if (l && jt.current !== 4 && u.candidateMessages && u.conversationNotifications) {
                _e(n, l.id);
                let t = i.find((e) => e.id === l.applicationId),
                  r = t?.avatarUrl || t?.profile?.photoUrl || ``;
                if (!r && t?.candidateEmail) {
                  let e = await he().catch(() => []),
                    n = t.candidateEmail.toLowerCase();
                  r = e.find((e) => e.email.toLowerCase() === n)?.photoUrl || ``;
                }
                if (!e) return;
                (Ct({
                  id: l.id,
                  senderName: t?.candidateName || `Candidate`,
                  photoUrl: r || Nt.current || void 0,
                }),
                  I(`employer`, `messages`));
              }
            }
          } catch {
          } finally {
            ((t = !1), n && e && ((n = !1), r()));
          }
        }
      }
      ((Pt.current = () => {
        r();
      }),
        r());
      let i = ve(() => void r()),
        a = () => void r();
      return (
        window.addEventListener(`hrwala-messages-read`, a),
        () => {
          ((e = !1), i(), window.removeEventListener(`hrwala-messages-read`, a));
        }
      );
    }, [wt]),
    (0, G.useEffect)(() => {
      let e = !0;
      async function t() {
        try {
          let t = await Re();
          if (!e) return;
          xt(ze(t));
          let n = {};
          for (let e of t) e.lastSender === `admin` && (n[e.id] = e.lastMessageAt);
          if (!At.current) At.current = n;
          else {
            let e = At.current;
            At.current = n;
            let r = t.find((t) => t.lastSender === `admin` && Be(t) && e[t.id] !== t.lastMessageAt);
            r &&
              jt.current !== 8 &&
              (Ct({
                id: `support-${r.id}-${r.lastMessageAt}`,
                senderName: `HRwala Support`,
                action: `replied to your query`,
                targetSection: 8,
              }),
              I(`employer`, `messages`));
          }
        } catch {}
      }
      t();
      let n = Le(() => void t());
      return () => {
        ((e = !1), n());
      };
    }, []));
  function Ft(e) {
    if (!O && e > 0 && e < 5) return;
    if (
      (e === 0 &&
        o.profileComplete === `true` &&
        (sessionStorage.removeItem(`hrwala-employer-profile-mode`), R(!0)),
      e === 3 && ht(null),
      e === j)
    ) {
      $.current && ($.current.open = !1);
      return;
    }
    let t = new URL(window.location.href),
      n = e === -1 ? `dashboard` : ot[e];
    (n !== `help` && t.searchParams.delete(`ticket`),
      n === `company-profile`
        ? t.searchParams.set(`tab`, `company-profile`)
        : t.searchParams.set(`tab`, n),
      history.pushState({}, ``, t.pathname + t.search + t.hash),
      M(e),
      $.current && ($.current.open = !1));
  }
  function It() {
    (X(null), sessionStorage.setItem(`hrwala-employer-profile-mode`, `edit`), T(o), R(!1), M(0));
  }
  async function Lt(e) {
    We?.id === e.id ? await ae(e) : await w(e);
    let t = [e, ...Ye.filter((t) => t.id !== e.id)];
    (d(t), Xe(t));
  }
  async function Rt(e, t) {
    try {
      (await te(e, t),
        Xe((n) => {
          let r = n.map((n) => (n.id === e ? { ...n, status: t } : n));
          return (d(r), r);
        }));
    } catch (e) {
      throw (X({ error: !0, text: e instanceof Error ? e.message : `Unable to update job.` }), e);
    }
  }
  async function zt(e) {
    try {
      (await a(e),
        Xe((t) => {
          let n = t.filter((t) => t.id !== e);
          return (d(n), n);
        }),
        X({ error: !1, text: `Job deleted.` }));
    } catch (e) {
      throw (
        X({ error: !0, text: e instanceof Error ? e.message : `Unable to delete this job.` }), e
      );
    }
  }
  async function Bt(e, t) {
    try {
      (await se(e, t), tt((n) => n.map((n) => (n.id === e ? { ...n, status: t } : n))));
    } catch (e) {
      X({ error: !0, text: e instanceof Error ? e.message : `Unable to update application.` });
    }
  }
  function Vt(e, t = !1) {
    if ((ht({ jobId: e.id, jobTitle: e.jobTitle, jobCategory: e.industry, newOnly: t }), j !== 3)) {
      let e = new URL(window.location.href);
      (e.searchParams.set(`tab`, `candidates`),
        history.pushState({}, ``, e.pathname + e.search + e.hash),
        M(3));
    }
    $.current && ($.current.open = !1);
  }
  function Ht(e, t) {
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
        (T((t) => ({ ...t, [e]: s })),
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
  async function Ut(e, t) {
    if (!t) return;
    if ((X(null), !t.type.startsWith(`image/`))) {
      X({ error: !0, text: `Please choose a valid image file.` });
      return;
    }
    if (t.size > 4194304) {
      X({ error: !0, text: `Image must be 4 MB or smaller.` });
      return;
    }
    let n = e === `logo` ? Ie : Ve,
      r = e === `logo` ? U : Pe;
    n(!0);
    try {
      if (e === `logo`) {
        let e = await A(t);
        (U(await B(e)), be(e));
        return;
      }
      let n = Array.from(
        new Set(
          [v.email, v.accountEmail, `default`]
            .map((e) => (e || ``).trim().toLowerCase())
            .filter(Boolean),
        ),
      );
      await Promise.all(n.map((n) => L(`employer-${e}:${n}`, t).catch(() => {})));
      let i = await B(t);
      if ((r(i), o.profileComplete === `true`)) {
        let e = { ...o, bannerUrl: i };
        (await ne(e, H, i), _(e));
      }
    } catch {
      X({ error: !0, text: `Your company ${e} could not be saved. Please try again.` });
    } finally {
      n(!1);
    }
  }
  async function Wt(e) {
    (e.preventDefault(), X(null));
    let t = v.companyName.trim(),
      n = z(v.contact || ``, v.contactCountry || v.country || `PK`),
      r = v.email.trim(),
      i = ct(v.ntn || ``),
      a = v.address.trim(),
      o = v.website.trim(),
      s = le(v);
    if (v.whatsapp && !Me(v.whatsapp)) {
      X({ error: !0, text: `Enter a valid international WhatsApp number.` });
      return;
    }
    if (!t) {
      X({ error: !0, text: `Please enter your company name.` });
      return;
    }
    if (!Me(n)) {
      X({ error: !0, text: `Please enter a valid international contact number.` });
      return;
    }
    let c = l(r, `employer`);
    if (!c.ok) {
      X({ error: !0, text: c.message });
      return;
    }
    if (!v.city.trim()) {
      X({ error: !0, text: `Please select your city.` });
      return;
    }
    if (i && !/^[A-Z0-9]{7}(-[A-Z0-9])?$/.test(i)) {
      X({ error: !0, text: `Enter a 7-character NTN, optionally followed by a check character.` });
      return;
    }
    if (!v.sector.trim()) {
      X({ error: !0, text: `Please select your sector.` });
      return;
    }
    if (!a) {
      X({ error: !0, text: `Please enter your company address.` });
      return;
    }
    if (!o) {
      X({ error: !0, text: `Please enter your company website.` });
      return;
    }
    if (!f(s).trim()) {
      X({ error: !0, text: `Please write your company overview.` });
      return;
    }
    if (!H) {
      X({ error: !0, text: `Please upload your company logo before creating your profile.` });
      return;
    }
    if (!W) {
      X({ error: !0, text: `Please upload your company banner before creating your profile.` });
      return;
    }
    let u = {
        ...v,
        companyName: t,
        contact: n,
        whatsapp: z(v.whatsapp || ``, v.whatsappCountry || v.country || `PK`),
        email: r,
        ntn: i,
        address: a,
        website: o,
        overview: s,
        profileComplete: `true`,
      },
      d = H;
    try {
      if (ge) {
        Ie(!0);
        let e = Array.from(
          new Set(
            [u.email, u.accountEmail, `default`]
              .map((e) => (e || ``).trim().toLowerCase())
              .filter(Boolean),
          ),
        );
        (await Promise.all(e.map((e) => L(`employer-logo:${e}`, ge).catch(() => {}))),
          (d = await B(ge)),
          U(d),
          be(null));
      }
      (await ne(u, d, W), localStorage.setItem(`hrwala-portal-role`, `employer`));
      try {
        let { bannerUrl: e, ...t } = u;
        localStorage.setItem(`hrwala-employer-draft`, JSON.stringify(t));
      } catch {}
      (_(u),
        T(u),
        sessionStorage.removeItem(`hrwala-employer-profile-mode`),
        R(!0),
        window.dispatchEvent(new CustomEvent(`hrwala-profile-updated`)),
        window.scrollTo({ top: 0, behavior: `smooth` }));
    } catch (e) {
      X({
        error: !0,
        text:
          e instanceof Error
            ? e.message
            : `Your company profile could not be saved online. Please check your connection and try again.`,
      });
    } finally {
      Ie(!1);
    }
  }
  let Gt = ot[j] || `company-profile`,
    Kt = sessionStorage.getItem(`hrwala-employer-profile-mode`) === `edit`,
    qt = Ye.length > 0;
  return (0, q.jsxs)(`div`, {
    className: `candidate-dashboard employer-dashboard${F && j === 0 ? ` is-company-summary` : ``}`,
    "data-dashboard-section": Gt,
    children: [
      (0, q.jsx)(`div`, {
        className: `design-page dashboard-shared-header`,
        children: (0, q.jsx)(h, { logoSrc: `${it}dashboard-logo.png` }),
      }),
      (0, q.jsxs)(`main`, {
        className: `dashboard-shell`,
        children: [
          (0, q.jsxs)(`aside`, {
            className: `dashboard-sidebar`,
            children: [
              (0, q.jsx)(`h1`, { children: `My Dashboard` }),
              (0, q.jsxs)(`details`, {
                className: `dashboard-mobile-navigation`,
                ref: $,
                children: [
                  (0, q.jsxs)(`summary`, {
                    children: [
                      (0, q.jsx)(`span`, {
                        className: `dashboard-menu-current`,
                        children: (0, q.jsx)(`strong`, {
                          children: j === -1 ? `Dashboard` : at[j],
                        }),
                      }),
                      (0, q.jsx)(`svg`, {
                        className: `dashboard-menu-chevron`,
                        "aria-hidden": `true`,
                        viewBox: `0 0 24 24`,
                        fill: `none`,
                        stroke: `currentColor`,
                        strokeWidth: `2`,
                        children: (0, q.jsx)(`path`, { d: `m6 9 6 6 6-6` }),
                      }),
                    ],
                  }),
                  (0, q.jsx)(`div`, {
                    className: `dashboard-menu-panel`,
                    children: at.map((e, t) => {
                      let n = (!O && t > 0 && t < 5) || (t === 3 && !qt);
                      return (0, q.jsxs)(
                        `button`,
                        {
                          type: `button`,
                          disabled: n,
                          title: n
                            ? t === 3
                              ? `Post at least one job to unlock candidate search`
                              : `Complete Company Profile to unlock`
                            : e,
                          "aria-label": e,
                          className: t === j ? `is-active` : ``,
                          "aria-current": t === j ? `page` : void 0,
                          onClick: () => {
                            (t === 1 && (Z(null), Ke((e) => e + 1)), Ft(t));
                          },
                          children: [
                            (0, q.jsxs)(`span`, {
                              className: `dashboard-nav-label`,
                              children: [
                                (0, q.jsx)(V, { item: e }),
                                (0, q.jsx)(`span`, { children: e }),
                                ((t === 3 && gt) || (t === 4 && vt) || (t === 8 && bt)) &&
                                  (0, q.jsx)(`span`, {
                                    className: `dashboard-nav-dot`,
                                    "aria-label": `New activity`,
                                  }),
                              ],
                            }),
                            t === j
                              ? (0, q.jsx)(`span`, {
                                  className: `dashboard-menu-check`,
                                  "aria-hidden": `true`,
                                  children: `✓`,
                                })
                              : n
                                ? (0, q.jsxs)(`svg`, {
                                    className: `dashboard-lock-icon`,
                                    "aria-hidden": `true`,
                                    viewBox: `0 0 16 16`,
                                    fill: `none`,
                                    stroke: `currentColor`,
                                    strokeWidth: `1.4`,
                                    children: [
                                      (0, q.jsx)(`rect`, {
                                        x: `3.5`,
                                        y: `7`,
                                        width: `9`,
                                        height: `7`,
                                        rx: `1.5`,
                                      }),
                                      (0, q.jsx)(`path`, { d: `M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7` }),
                                    ],
                                  })
                                : null,
                          ],
                        },
                        e,
                      );
                    }),
                  }),
                ],
              }),
              (0, q.jsxs)(`nav`, {
                "aria-label": `Dashboard navigation`,
                ref: Et,
                children: [
                  (0, q.jsx)(`span`, {
                    className: `dashboard-sidebar-indicator`,
                    ref: Dt,
                    "aria-hidden": `true`,
                  }),
                  at.map((e, t) => {
                    let n = (!O && t > 0 && t < 5) || (t === 3 && !qt);
                    return (0, q.jsxs)(
                      `button`,
                      {
                        type: `button`,
                        disabled: n,
                        title: n
                          ? t === 3
                            ? `Post at least one job to unlock candidate search`
                            : `Complete Company Profile to unlock`
                          : e,
                        "aria-label": e,
                        className: t === j ? `is-active` : ``,
                        "aria-current": t === j ? `page` : void 0,
                        onClick: () => Ft(t),
                        children: [
                          (0, q.jsxs)(`span`, {
                            className: `dashboard-nav-label`,
                            children: [
                              (0, q.jsx)(V, { item: e }),
                              (0, q.jsx)(`span`, { children: e }),
                              ((t === 3 && gt) || (t === 4 && vt) || (t === 8 && bt)) &&
                                (0, q.jsx)(`span`, {
                                  className: `dashboard-nav-dot`,
                                  "aria-label": `New activity`,
                                }),
                            ],
                          }),
                          n
                            ? (0, q.jsxs)(`svg`, {
                                className: `dashboard-lock-icon`,
                                "aria-hidden": `true`,
                                viewBox: `0 0 16 16`,
                                fill: `none`,
                                stroke: `currentColor`,
                                strokeWidth: `1.4`,
                                children: [
                                  (0, q.jsx)(`rect`, {
                                    x: `3.5`,
                                    y: `7`,
                                    width: `9`,
                                    height: `7`,
                                    rx: `1.5`,
                                  }),
                                  (0, q.jsx)(`path`, { d: `M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7` }),
                                ],
                              })
                            : null,
                        ],
                      },
                      e,
                    );
                  }),
                ],
              }),
            ],
          }),
          (0, q.jsxs)(`div`, {
            className: `dashboard-content-transition`,
            "data-section": j,
            children: [
              (0, q.jsx)(`div`, {
                className: `dashboard-content-panel${j === 0 ? ` is-active` : ``}`,
                "aria-hidden": j !== 0,
                inert: j !== 0,
                children: ue
                  ? F
                    ? (0, q.jsx)(E, {
                        profile: o,
                        logoUrl: H,
                        bannerUrl: W,
                        onEdit: It,
                        onAdjustBanner: () => He({ open: !0, step: W ? `crop` : `prompt` }),
                      })
                    : (0, q.jsxs)(`section`, {
                        className: `employer-profile-section`,
                        "aria-label": `Company Profile`,
                        children: [
                          (0, q.jsx)(`h2`, { children: Kt ? `Edit Profile` : `Create Profile` }),
                          (0, q.jsxs)(`form`, {
                            className: `employer-profile-form`,
                            onSubmit: Wt,
                            children: [
                              (0, q.jsxs)(`div`, {
                                className: `employer-form-layout`,
                                children: [
                                  (0, q.jsxs)(`div`, {
                                    className: `employer-fields`,
                                    children: [
                                      (0, q.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, q.jsxs)(`span`, {
                                            children: [
                                              `Company Name`,
                                              (0, q.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, q.jsx)(`input`, {
                                            type: `text`,
                                            name: `companyName`,
                                            value: v.companyName,
                                            placeholder: `Enter company name`,
                                            required: !0,
                                            onChange: (e) =>
                                              T((t) => ({ ...t, companyName: e.target.value })),
                                          }),
                                        ],
                                      }),
                                      (0, q.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, q.jsxs)(`span`, {
                                            children: [
                                              `Contact #`,
                                              (0, q.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, q.jsx)(ke, {
                                            name: `contact`,
                                            value: v.contact,
                                            country: N(
                                              v.contact,
                                              v.contactCountry || v.country || `PK`,
                                            ),
                                            required: !0,
                                            placeholder: `+92 300 1234567`,
                                            onChange: (e, t) =>
                                              T((n) => ({ ...n, contact: e, contactCountry: t })),
                                          }),
                                        ],
                                      }),
                                      (0, q.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, q.jsx)(`span`, { children: `WhatsApp number` }),
                                          (0, q.jsx)(ke, {
                                            name: `whatsapp`,
                                            value: v.whatsapp || ``,
                                            country: N(
                                              v.whatsapp || ``,
                                              v.whatsappCountry || v.country || `PK`,
                                            ),
                                            placeholder: `+92 300 1234567`,
                                            onChange: (e, t) =>
                                              T((n) => ({ ...n, whatsapp: e, whatsappCountry: t })),
                                          }),
                                        ],
                                      }),
                                      (0, q.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, q.jsxs)(`span`, {
                                            children: [
                                              `Email address`,
                                              (0, q.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, q.jsx)(`input`, {
                                            type: `email`,
                                            name: `email`,
                                            value: v.email,
                                            placeholder: `company@example.com`,
                                            required: !0,
                                            onChange: (e) =>
                                              T((t) => ({ ...t, email: e.target.value })),
                                          }),
                                        ],
                                      }),
                                      (0, q.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, q.jsx)(`span`, { children: `Country` }),
                                          (0, q.jsx)(je, {
                                            name: `country`,
                                            value: v.country || ``,
                                            onChange: (e) => T((t) => ({ ...t, country: e })),
                                          }),
                                        ],
                                      }),
                                      (0, q.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, q.jsxs)(`span`, {
                                            children: [
                                              `City`,
                                              (0, q.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, q.jsx)(P, {
                                            name: `city`,
                                            label: `City`,
                                            value: v.city,
                                            options: ie,
                                            placeholder: `Select or type city`,
                                            required: !0,
                                            customLabel: `city`,
                                            onChange: (e) => T((t) => ({ ...t, city: e })),
                                          }),
                                        ],
                                      }),
                                      (0, q.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, q.jsx)(`span`, { children: `NTN - no.` }),
                                          (0, q.jsx)(`input`, {
                                            type: `text`,
                                            name: `ntn`,
                                            inputMode: `text`,
                                            maxLength: 9,
                                            pattern: `[A-Za-z0-9]{7}(-[A-Za-z0-9])?`,
                                            title: `Enter 7 letters or digits, optionally followed by a check character.`,
                                            value: v.ntn,
                                            placeholder: `XXXXXXX-X`,
                                            ...Ht(`ntn`, ct),
                                          }),
                                        ],
                                      }),
                                      (0, q.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, q.jsxs)(`span`, {
                                            children: [
                                              `Sector`,
                                              (0, q.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, q.jsx)(P, {
                                            name: `sector`,
                                            label: `Sector`,
                                            value: v.sector,
                                            options: st,
                                            placeholder: `Select or type sector`,
                                            required: !0,
                                            customLabel: `sector`,
                                            onChange: (e) => T((t) => ({ ...t, sector: e })),
                                          }),
                                        ],
                                      }),
                                      (0, q.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, q.jsxs)(`span`, {
                                            children: [
                                              `Address`,
                                              (0, q.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, q.jsx)(`input`, {
                                            type: `text`,
                                            name: `address`,
                                            value: v.address,
                                            placeholder: `Enter company address`,
                                            required: !0,
                                            onChange: (e) =>
                                              T((t) => ({ ...t, address: e.target.value })),
                                          }),
                                        ],
                                      }),
                                      (0, q.jsxs)(`label`, {
                                        className: `dashboard-field`,
                                        children: [
                                          (0, q.jsxs)(`span`, {
                                            children: [
                                              `Website`,
                                              (0, q.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, q.jsx)(`input`, {
                                            type: `text`,
                                            inputMode: `url`,
                                            name: `website`,
                                            value: v.website,
                                            placeholder: `www.yourcompany.com`,
                                            required: !0,
                                            onChange: (e) =>
                                              T((t) => ({ ...t, website: e.target.value })),
                                          }),
                                        ],
                                      }),
                                      (0, q.jsxs)(`div`, {
                                        className: `dashboard-field employer-overview-field`,
                                        children: [
                                          (0, q.jsxs)(`span`, {
                                            children: [
                                              `Overview`,
                                              (0, q.jsx)(`span`, {
                                                className: `employer-required-mark`,
                                                "aria-hidden": `true`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, q.jsx)(u, {
                                            fixedFontSize: `12px`,
                                            name: `overview`,
                                            label: `Company overview`,
                                            hideLabel: !0,
                                            guidance: ``,
                                            maxChars: null,
                                            value: v.overview,
                                            placeholder: `Write company overview`,
                                            required: !0,
                                            onChange: (e) => T((t) => ({ ...t, overview: e })),
                                          }),
                                        ],
                                      }),
                                    ],
                                  }),
                                  (0, q.jsxs)(`div`, {
                                    className: `employer-side-column`,
                                    children: [
                                      (0, q.jsxs)(`div`, {
                                        className: `employer-uploads`,
                                        children: [
                                          (0, q.jsxs)(`div`, {
                                            className: `dashboard-photo-control`,
                                            children: [
                                              (0, q.jsxs)(`label`, {
                                                className: `dashboard-upload employer-upload-box${H ? ` has-photo` : ``}`,
                                                children: [
                                                  (0, q.jsx)(`input`, {
                                                    type: `file`,
                                                    name: `companyLogo`,
                                                    accept: `image/*`,
                                                    disabled: Fe,
                                                    onChange: (e) => {
                                                      let t = e.target.files?.[0];
                                                      ((e.target.value = ``), Ut(`logo`, t));
                                                    },
                                                  }),
                                                  H
                                                    ? (0, q.jsxs)(q.Fragment, {
                                                        children: [
                                                          (0, q.jsx)(`img`, {
                                                            className: `dashboard-upload-preview`,
                                                            src: H,
                                                            alt: `Company logo`,
                                                          }),
                                                          (0, q.jsxs)(`span`, {
                                                            className: `dashboard-photo-status`,
                                                            children: [
                                                              (0, q.jsx)(`span`, {
                                                                "aria-hidden": `true`,
                                                                children: `✓`,
                                                              }),
                                                              ` Uploaded`,
                                                            ],
                                                          }),
                                                          (0, q.jsx)(`strong`, {
                                                            className: `dashboard-photo-change`,
                                                            children: `Change`,
                                                          }),
                                                        ],
                                                      })
                                                    : (0, q.jsxs)(q.Fragment, {
                                                        children: [
                                                          (0, q.jsx)(`img`, {
                                                            src: `${it}employer-logo-upload.svg`,
                                                            alt: ``,
                                                            width: `18`,
                                                            height: `17`,
                                                          }),
                                                          (0, q.jsxs)(`strong`, {
                                                            children: [
                                                              Fe ? `Saving logo...` : `Upload Logo`,
                                                              (0, q.jsx)(`span`, {
                                                                className: `employer-required-mark`,
                                                                "aria-hidden": `true`,
                                                                children: `*`,
                                                              }),
                                                            ],
                                                          }),
                                                          (0, q.jsx)(`span`, {
                                                            children: `Required · Max upload size: 4 MB`,
                                                          }),
                                                          (0, q.jsx)(`small`, {
                                                            children: `Image is automatically cropped to a square`,
                                                          }),
                                                        ],
                                                      }),
                                                ],
                                              }),
                                              H &&
                                                (0, q.jsx)(`button`, {
                                                  type: `button`,
                                                  className: `dashboard-photo-edit`,
                                                  onClick: () => Te(!0),
                                                  children: `Edit crop`,
                                                }),
                                              Ce &&
                                                H &&
                                                (0, q.jsx)(Ne, {
                                                  src: H,
                                                  name: `company-logo`,
                                                  onClose: () => Te(!1),
                                                  onSave: async (e) => {
                                                    (U(await B(e)), be(e));
                                                  },
                                                }),
                                            ],
                                          }),
                                          (0, q.jsx)(`button`, {
                                            type: `button`,
                                            className: `dashboard-upload employer-upload-box${W ? ` has-photo` : ``}`,
                                            disabled: K,
                                            onClick: () => He({ open: !0, step: `prompt` }),
                                            children: W
                                              ? (0, q.jsxs)(q.Fragment, {
                                                  children: [
                                                    (0, q.jsx)(`img`, {
                                                      className: `dashboard-upload-preview`,
                                                      src: W,
                                                      alt: `Company banner`,
                                                    }),
                                                    (0, q.jsxs)(`span`, {
                                                      className: `dashboard-photo-status`,
                                                      children: [
                                                        (0, q.jsx)(`span`, {
                                                          "aria-hidden": `true`,
                                                          children: `✓`,
                                                        }),
                                                        ` Uploaded`,
                                                      ],
                                                    }),
                                                    (0, q.jsx)(`strong`, {
                                                      className: `dashboard-photo-change`,
                                                      children: `Change`,
                                                    }),
                                                  ],
                                                })
                                              : (0, q.jsxs)(q.Fragment, {
                                                  children: [
                                                    (0, q.jsx)(`img`, {
                                                      src: `${it}employer-banner-upload.svg`,
                                                      alt: ``,
                                                      width: `19`,
                                                      height: `18`,
                                                    }),
                                                    (0, q.jsxs)(`strong`, {
                                                      children: [
                                                        K ? `Saving banner...` : `Upload Banner`,
                                                        (0, q.jsx)(`span`, {
                                                          className: `employer-required-mark`,
                                                          "aria-hidden": `true`,
                                                          children: `*`,
                                                        }),
                                                      ],
                                                    }),
                                                    (0, q.jsx)(`span`, {
                                                      children: `Required · Max upload size: 4 MB`,
                                                    }),
                                                    (0, q.jsx)(`small`, { children: `1017 x 127` }),
                                                  ],
                                                }),
                                          }),
                                        ],
                                      }),
                                      (0, q.jsx)(`div`, {
                                        className: `employer-submit-wrap`,
                                        children: (0, q.jsx)(`button`, {
                                          className: `employer-submit-btn`,
                                          type: `submit`,
                                          disabled: Fe || K,
                                          children: Kt ? `Save Profile` : `Create Profile`,
                                        }),
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                              Y &&
                                (0, q.jsx)(`p`, {
                                  className: `employer-form-notice${Y.error ? ` is-error` : ``}`,
                                  role: Y.error ? `alert` : `status`,
                                  children: Y.text,
                                }),
                            ],
                          }),
                        ],
                      })
                  : (0, q.jsxs)(`section`, {
                      className: `dashboard-profile`,
                      "aria-busy": !pe,
                      children: [
                        pe
                          ? (0, q.jsx)(`p`, { role: `alert`, children: pe })
                          : (0, q.jsx)(`div`, {
                              className: `profile-loading-placeholder`,
                              "aria-label": `Company Profile`,
                            }),
                        pe &&
                          (0, q.jsx)(`button`, {
                            type: `button`,
                            onClick: () => window.location.reload(),
                            children: `Try again`,
                          }),
                      ],
                    }),
              }),
              (0, q.jsx)(`div`, {
                className: `dashboard-content-panel${j === 1 ? ` is-active` : ``}`,
                "aria-hidden": j !== 1,
                inert: j !== 1,
                children: (0, q.jsx)(
                  g,
                  {
                    editJob: We,
                    jobs: Ye,
                    ownerEmail: o.email,
                    companyName: o.companyName,
                    defaultCity: o.city,
                    defaultSector: o.sector,
                    sectorOptions: st,
                    onViewAllJobs: () => {
                      (Z(null), Ft(2));
                    },
                    onJobPosted: Lt,
                  },
                  `${o.email}:${We?.id || `new-job-${Ge}`}`,
                ),
              }),
              (0, q.jsx)(`div`, {
                className: `dashboard-content-panel${j === 2 ? ` is-active` : ``}`,
                "aria-hidden": j !== 2,
                inert: j !== 2,
                children: (0, q.jsx)(et, {
                  jobs: Ye,
                  loading: Ze,
                  applications: Q,
                  candidateAccessEnabled: qt,
                  fallbackCompanyName: o.companyName,
                  onEditJob: (e) => {
                    (X(null), Z(e), Ft(1), window.scrollTo({ top: 0, behavior: `auto` }));
                  },
                  onViewJob: Je,
                  onDeleteJob: zt,
                  onPostJob: () => {
                    (Z(null), Ke((e) => e + 1), Ft(1));
                  },
                  onSearchCandidates: () => {
                    qt
                      ? (history.pushState({}, ``, `/candidates`),
                        window.dispatchEvent(new PopStateEvent(`popstate`)),
                        window.scrollTo({ top: 0, behavior: `auto` }))
                      : (X({
                          error: !0,
                          text: `Post at least one job to unlock candidate search.`,
                        }),
                        Ft(1));
                  },
                  onSelectJob: Vt,
                  onChangeStatus: Rt,
                }),
              }),
              (0, q.jsx)(`div`, {
                className: `dashboard-content-panel${j === 3 ? ` is-active` : ``}`,
                "aria-hidden": j !== 3,
                inert: j !== 3,
                children: (0, q.jsx)(Qe, {
                  applications: Q,
                  selfPhotoUrl: nt,
                  selectedJob: mt,
                  onClearJobFilter: () => ht(null),
                  onSelectJobFilter: (e) => ht(e),
                  onChangeStatus: Bt,
                }),
              }),
              (0, q.jsx)(`div`, {
                className: `dashboard-content-panel${j === 4 ? ` is-active` : ``}`,
                "aria-hidden": j !== 4,
                inert: j !== 4,
                children: (0, q.jsx)(Oe, { mode: `employer`, applications: Q, active: j === 4 }),
              }),
              (0, q.jsx)(`div`, {
                className: `dashboard-content-panel${j === 5 ? ` is-active` : ``}`,
                "aria-hidden": j !== 5,
                inert: j !== 5,
                children: (0, q.jsx)(rt, { mode: `settings`, employerEmail: o.email }),
              }),
              (0, q.jsx)(`div`, {
                className: `dashboard-content-panel${j === 6 ? ` is-active` : ``}`,
                "aria-hidden": j !== 6,
                inert: j !== 6,
                children: (0, q.jsx)(rt, { mode: `privacy`, employerEmail: o.email }),
              }),
              (0, q.jsx)(`div`, {
                className: `dashboard-content-panel${j === 7 ? ` is-active` : ``}`,
                "aria-hidden": j !== 7,
                inert: j !== 7,
                children: (0, q.jsx)(we, {
                  role: `employer`,
                  userName: o.companyName || v.companyName,
                  userEmail: o.email || v.email,
                  active: j === 7,
                }),
              }),
              (0, q.jsx)(`div`, {
                className: `dashboard-content-panel${j === 8 ? ` is-active` : ``}`,
                "aria-hidden": j !== 8,
                inert: j !== 8,
                children: (0, q.jsx)(Ae, {
                  role: `employer`,
                  userName: o.companyName || v.companyName,
                  userEmail: o.email || v.email,
                  active: j === 8,
                  initialTicketId: k,
                  onUnreadChange: xt,
                }),
              }),
              [9, 10].map((e) =>
                (0, q.jsx)(
                  `div`,
                  {
                    className: `dashboard-content-panel${j === e ? ` is-active` : ``}`,
                    "aria-hidden": j !== e,
                    inert: j !== e,
                    children: (0, q.jsxs)(`section`, {
                      className: `dashboard-profile dashboard-network-section`,
                      children: [
                        (0, q.jsx)(`h2`, { children: at[e] }),
                        (0, q.jsxs)(`div`, {
                          className: `dashboard-network-empty`,
                          children: [
                            (0, q.jsx)(V, { item: at[e] }),
                            (0, q.jsx)(`p`, {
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
      qe && (0, q.jsx)(ce, { job: c(qe), onClose: () => Je(null) }),
      (0, q.jsx)(Ue, {
        open: J.open,
        initialStep: J.step,
        existingBannerUrl: W,
        companyName: v.companyName || o.companyName,
        sector: v.sector || o.sector,
        busy: K,
        onClose: () => He((e) => ({ ...e, open: !1 })),
        onSaveBanner: (e) => Ut(`banner`, e),
      }),
      (0, q.jsx)(De, {
        toast: St,
        onOpen: () => {
          (Ct(null), Ft(St?.targetSection ?? 4));
        },
        onDismiss: () => Ct(null),
      }),
    ],
  });
}
export { pt as default };
