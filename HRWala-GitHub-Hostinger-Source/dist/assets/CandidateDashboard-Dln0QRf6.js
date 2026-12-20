const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f || (m.f = ["assets/index-CNEeGKrp.js", "assets/index-BwKJAIC-.css"]),
) => i.map((i) => d[i]);
import {
  $t as e,
  A as t,
  B as n,
  C as r,
  F as i,
  G as a,
  Gt as o,
  H as s,
  I as c,
  J as l,
  Jt as u,
  K as d,
  L as f,
  Lt as p,
  N as m,
  O as h,
  Q as g,
  Qt as _,
  R as v,
  Sn as ee,
  T as te,
  Tn as y,
  U as b,
  Ut as ne,
  Xt as x,
  Yt as re,
  Zt as S,
  at as C,
  bn as ie,
  c as ae,
  cn as oe,
  ct as se,
  d as ce,
  dt as le,
  en as w,
  fn as T,
  gn as E,
  hn as D,
  j as ue,
  k as de,
  kn as O,
  ln as fe,
  lt as k,
  mn as A,
  n as pe,
  nn as me,
  nt as he,
  p as ge,
  pn as j,
  pt as _e,
  rt as ve,
  sn as ye,
  st as M,
  tn as be,
  u as N,
  un as P,
  ut as xe,
  wn as Se,
  xn as F,
  y as Ce,
} from "./index-CNEeGKrp.js";
import { n as we } from "./cv-extra-sections-D1cNSnkM.js";
import { repairCvAcademicRow as Te } from "./cv-profile-parser-CRcEBQ_g.js";
import {
  _ as Ee,
  a as De,
  c as I,
  d as Oe,
  f as ke,
  g as Ae,
  h as je,
  i as Me,
  l as Ne,
  n as Pe,
  o as Fe,
  p as Ie,
  r as Le,
  s as Re,
  t as ze,
  u as Be,
} from "./SquareImageEditor-BGA3wDjS.js";
import { t as Ve } from "./candidate-dashboard-C8DOFGpq.js";
import { a as He, c as Ue, s as We } from "./live-candidates-DSLa6CT5.js";
import { n as Ge, t as Ke } from "./AuthCaptcha-Dl6Maxib.js";
import { _ as qe, f as Je, o as Ye, s as Xe } from "./dashboard-support-D59mfhQK.js";
import { a as Ze, c as Qe, i as $e, o as et, r as tt } from "./direct-messages-DSVSbOPz.js";
async function nt() {
  let {
    data: { user: e },
  } = await F.auth.getUser();
  if (!e) throw Error(`Sign in to manage job alerts.`);
  let { data: t, error: n } = await F.from(`hrwala_alert_preferences`)
    .select(`rule`)
    .eq(`id`, e.id)
    .maybeSingle();
  if (n) throw Error(`Alert preferences could not be loaded. Please retry.`);
  let r = v(t?.rule),
    { data: i } = await F.from(`hrwala_candidate_profiles`)
      .select(`payload`)
      .eq(`id`, e.id)
      .maybeSingle(),
    a = String(i?.payload?.whatsapp || ``);
  return se(a) ? { ...r, phone: M(a) } : r;
}
async function rt(e) {
  let {
    data: { user: t },
  } = await F.auth.getUser();
  if (!t) throw Error(`Sign in to save alerts.`);
  if (
    e.enabled &&
    ![e.keywords, e.city, e.country, e.jobType, e.minSalary, e.maxSalary].some(Boolean)
  )
    throw Error(`Choose a role, location or another targeting field.`);
  if (e.whatsapp && !/^\+[1-9]\d{7,14}$/.test(e.phone))
    throw Error(`Enter a WhatsApp number with country code, for example +923001234567.`);
  if (e.minSalary && e.maxSalary && Number(e.minSalary) > Number(e.maxSalary))
    throw Error(`Maximum salary must be at least the minimum.`);
  let { error: n } = await F.from(`hrwala_alert_preferences`).upsert({
    id: t.id,
    rule: e,
    updated_at: new Date().toISOString(),
  });
  if (n) throw Error(`Alert preferences could not be saved. Please retry.`);
  window.dispatchEvent(new Event(`hrwala-alert-preferences-updated`));
}
async function it(e) {
  if (!se(e)) throw Error(`Enter a valid WhatsApp number.`);
  await rt({ ...(await nt()), phone: M(e) });
}
var L = ee(),
  at = () =>
    (0, L.jsx)(`svg`, {
      width: `14`,
      height: `14`,
      viewBox: `0 0 16 16`,
      fill: `none`,
      stroke: `currentColor`,
      strokeWidth: `1.6`,
      strokeLinecap: `round`,
      "aria-hidden": `true`,
      children: (0, L.jsx)(`path`, { d: `m4 4 8 8M12 4l-8 8` }),
    });
function ot({ section: e, onChange: t, onRemove: n, first: r = !1 }) {
  return (0, L.jsxs)(`div`, {
    className: `dashboard-cv-section`,
    children: [
      (0, L.jsxs)(`div`, {
        className: `dashboard-cv-section-heading`,
        children: [
          (0, L.jsx)(`h3`, { children: e.title }),
          (0, L.jsx)(`div`, {
            className: `dashboard-cv-section-actions`,
            children: r
              ? (0, L.jsxs)(`span`, {
                  className: `dashboard-cv-source`,
                  children: [
                    (0, L.jsxs)(`svg`, {
                      width: `13`,
                      height: `15`,
                      viewBox: `0 0 16 18`,
                      fill: `none`,
                      stroke: `currentColor`,
                      strokeWidth: `1.2`,
                      "aria-hidden": `true`,
                      children: [
                        (0, L.jsx)(`path`, {
                          d: `M9.5 1.5H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V6z`,
                        }),
                        (0, L.jsx)(`path`, { d: `M9.5 1.5V6H14M5 9h6M5 12h5` }),
                      ],
                    }),
                    `Fetched from CV`,
                  ],
                })
              : (0, L.jsx)(`button`, {
                  type: `button`,
                  className: `dashboard-cv-section-remove`,
                  "aria-label": `Remove ${e.title} section`,
                  title: `Remove ${e.title} section`,
                  onClick: n,
                  children: (0, L.jsx)(at, {}),
                }),
          }),
        ],
      }),
      (0, L.jsx)(`div`, {
        className: `dashboard-cv-fields`,
        children: e.fields.map((n) =>
          (0, L.jsx)(
            `div`,
            {
              className: `dashboard-cv-field${n.multiline || n.label.toLowerCase() === `details` ? ` is-multiline` : ``}${(n.multiline || n.label.toLowerCase() === `details`) && n.label.toLowerCase() === `details` ? ` is-unlabelled` : ``}`,
              children: (0, L.jsxs)(`div`, {
                className: `dashboard-field`,
                children: [
                  (0, L.jsxs)(`span`, {
                    className: `dashboard-cv-field-label`,
                    children: [
                      n.label.toLowerCase() !== `details` &&
                        (0, L.jsx)(`label`, { htmlFor: `cv-${e.id}-${n.id}`, children: n.label }),
                      (0, L.jsx)(`button`, {
                        type: `button`,
                        className: `dashboard-cv-field-remove`,
                        "aria-label": `Remove ${n.label}`,
                        title: `Remove ${n.label}`,
                        onClick: (r) => {
                          (r.preventDefault(),
                            t({ ...e, fields: e.fields.filter((e) => e.id !== n.id) }));
                        },
                        children: (0, L.jsx)(at, {}),
                      }),
                    ],
                  }),
                  n.options?.length
                    ? (0, L.jsxs)(`select`, {
                        id: `cv-${e.id}-${n.id}`,
                        value: n.value,
                        onChange: (r) =>
                          t({
                            ...e,
                            fields: e.fields.map((e) =>
                              e.id === n.id ? { ...e, value: r.target.value } : e,
                            ),
                          }),
                        children: [
                          (0, L.jsx)(`option`, { value: ``, children: `Select` }),
                          i(n.options, (e) => e).map((e) =>
                            (0, L.jsx)(`option`, { children: e }, e),
                          ),
                        ],
                      })
                    : n.multiline || n.label.toLowerCase() === `details`
                      ? (0, L.jsx)(ue, {
                          name: `cv-${e.id}-${n.id}`,
                          value: n.value,
                          label: n.label.toLowerCase() === `details` ? e.title : n.label,
                          hideLabel: !0,
                          guidance: ``,
                          maxChars: null,
                          placeholder: `Write your details...`,
                          onChange: (r) =>
                            t({
                              ...e,
                              fields: e.fields.map((e) => (e.id === n.id ? { ...e, value: r } : e)),
                            }),
                        })
                      : (0, L.jsx)(`input`, {
                          id: `cv-${e.id}-${n.id}`,
                          value: n.value,
                          onChange: (r) =>
                            t({
                              ...e,
                              fields: e.fields.map((e) =>
                                e.id === n.id ? { ...e, value: r.target.value } : e,
                              ),
                            }),
                        }),
                ],
              }),
            },
            n.id,
          ),
        ),
      }),
    ],
  });
}
function st(e, t) {
  return t
    ? { ...e, previousTo: e.to === `Present` ? e.previousTo : e.to, to: `Present` }
    : { ...e, to: e.previousTo || `` };
}
var R = O(y(), 1);
function ct({ owner: e }) {
  let [t, n] = (0, R.useState)([]),
    [r, i] = (0, R.useState)(!0),
    [a, o] = (0, R.useState)(``),
    [s, c] = (0, R.useState)({}),
    l = (0, R.useRef)(null);
  ((0, R.useEffect)(() => {
    let t = !0;
    return (
      i(!0),
      oe(e)
        .then((e) => {
          t && n(e);
        })
        .catch((e) => {
          t &&
            o(
              e instanceof Error
                ? e.message
                : `Your saved CVs could not be loaded. Please try again.`,
            );
        })
        .finally(() => {
          t && i(!1);
        }),
      () => {
        t = !1;
      }
    );
  }, [e]),
    (0, R.useEffect)(() => {
      let e = Object.fromEntries(
        t.map((e) => [`${e.name}-${e.lastModified}`, URL.createObjectURL(e)]),
      );
      return (c(e), () => Object.values(e).forEach((e) => URL.revokeObjectURL(e)));
    }, [t]));
  async function u(a) {
    if (a && !r) {
      if ((o(``), !/\.(pdf|doc|docx)$/i.test(a.name)))
        o(`Choose a PDF or Word file (.pdf, .doc or .docx).`);
      else if (!a.size || a.size > 6291456) o(`Choose a non-empty file no larger than 6 MB.`);
      else if (!e) o(`Add your email address to your profile before uploading a CV.`);
      else {
        i(!0);
        try {
          let r = [...t, a];
          (await fe(e, r), n(r), o(``));
        } catch (e) {
          o(e instanceof Error ? e.message : `Your CV could not be saved. Please try again.`);
        } finally {
          i(!1);
        }
      }
    }
  }
  async function d(r) {
    i(!0);
    try {
      let i = t.filter((e, t) => t !== r);
      (await fe(e, i), n(i), o(``));
    } catch {
      o(`Your CV could not be removed. Please try again.`);
    } finally {
      i(!1);
    }
  }
  return (0, L.jsxs)(`section`, {
    className: `candidate-cv`,
    "aria-labelledby": `candidate-cv-title`,
    "data-node-id": `745:1880`,
    children: [
      (0, L.jsx)(`h2`, { id: `candidate-cv-title`, children: `My CV` }),
      (0, L.jsxs)(`div`, {
        className: `candidate-cv-options`,
        children: [
          (0, L.jsxs)(`section`, {
            className: `candidate-cv-option candidate-cv-upload-option`,
            "aria-labelledby": `candidate-cv-upload-title`,
            children: [
              (0, L.jsx)(`h3`, {
                id: `candidate-cv-upload-title`,
                children: t.length ? `Add another CV` : `Upload your CV`,
              }),
              (0, L.jsx)(`p`, { children: `Choose a PDF or Word file from your device.` }),
              (0, L.jsxs)(`label`, {
                className: `candidate-cv-upload${r ? ` is-busy` : ``}`,
                children: [
                  (0, L.jsx)(`input`, {
                    ref: l,
                    type: `file`,
                    accept: `.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document`,
                    disabled: r,
                    "aria-label": `Upload CV`,
                    onChange: (e) => {
                      let t = e.target.files?.[0];
                      ((e.target.value = ``), u(t));
                    },
                  }),
                  (0, L.jsx)(`img`, { src: `/assets/portal-account/cv-upload.svg`, alt: `` }),
                  (0, L.jsx)(`strong`, {
                    children: r ? `Please wait…` : t.length ? `Upload Another` : `Upload CV`,
                  }),
                  (0, L.jsx)(`small`, { children: `Max upload size: 6 MB` }),
                ],
              }),
            ],
          }),
          (0, L.jsxs)(`section`, {
            className: `candidate-cv-option candidate-cv-builder-option candidate-cv-ai-profile-option`,
            "aria-labelledby": `candidate-ai-profile-title`,
            children: [
              (0, L.jsx)(`h3`, { id: `candidate-ai-profile-title`, children: `HRwala AI Profile` }),
              (0, L.jsx)(`p`, { children: `Build or refine your HRwala profile using AI.` }),
              (0, L.jsx)(`button`, {
                type: `button`,
                onClick: () => o(`HRwala AI Profile builder is coming soon.`),
                children: `Create Your Profile with HRwala AI`,
              }),
            ],
          }),
          (0, L.jsxs)(`section`, {
            className: `candidate-cv-option candidate-cv-builder-option`,
            "aria-labelledby": `candidate-cv-builder-title`,
            children: [
              (0, L.jsx)(`h3`, { id: `candidate-cv-builder-title`, children: `HRwala AI CV` }),
              (0, L.jsx)(`p`, { children: `Start with your profile and edit the details.` }),
              (0, L.jsx)(`button`, {
                type: `button`,
                onClick: () =>
                  o(`HRwala AI CV builder is coming soon. You can upload your CV now.`),
                children: `Create your CV with HRwala AI`,
              }),
            ],
          }),
        ],
      }),
      (0, L.jsx)(`section`, {
        className: `candidate-cv-state`,
        "aria-label": `Saved CVs`,
        "aria-busy": r,
        children: t.length
          ? (0, L.jsxs)(L.Fragment, {
              children: [
                (0, L.jsx)(`h3`, { children: `Your CVs` }),
                (0, L.jsx)(`div`, {
                  className: `candidate-cv-files`,
                  children: t.map((e, t) => {
                    let n = s[`${e.name}-${e.lastModified}`] || ``;
                    return (0, L.jsxs)(
                      `div`,
                      {
                        className: `candidate-cv-file-row`,
                        children: [
                          (0, L.jsxs)(`div`, {
                            children: [
                              (0, L.jsx)(`p`, {
                                className: `candidate-cv-filename`,
                                children: e.name,
                              }),
                              (0, L.jsxs)(`p`, {
                                children: [
                                  (e.size / 1024 / 1024).toFixed(2),
                                  ` MB · Saved to your account`,
                                ],
                              }),
                            ],
                          }),
                          (0, L.jsxs)(`div`, {
                            className: `candidate-cv-file-actions`,
                            children: [
                              (0, L.jsx)(`button`, {
                                type: `button`,
                                className: `is-delete`,
                                disabled: r,
                                onClick: () => void d(t),
                                children: `Delete`,
                              }),
                              (0, L.jsx)(`a`, {
                                href: n,
                                target: `_blank`,
                                rel: `noreferrer`,
                                children: `View`,
                              }),
                            ],
                          }),
                        ],
                      },
                      `${e.name}-${e.lastModified}-${t}`,
                    );
                  }),
                }),
              ],
            })
          : (0, L.jsxs)(L.Fragment, {
              children: [
                (0, L.jsx)(`h3`, { children: `No CV added yet` }),
                (0, L.jsx)(`p`, { children: `Add a CV so it’s ready when you apply for a job.` }),
              ],
            }),
      }),
      a && (0, L.jsx)(`p`, { className: `candidate-cv-notice`, role: `status`, children: a }),
    ],
  });
}
var lt = Se();
function ut({ onClose: e }) {
  let [t, n] = (0, R.useState)(c),
    [r, i] = (0, R.useState)(!1),
    [a, o] = (0, R.useState)(!1),
    [s, l] = (0, R.useState)(``),
    u = (0, R.useRef)(null);
  (0, R.useEffect)(() => {
    let t = !0;
    nt()
      .then((e) => {
        t && (n(e), i(!0));
      })
      .catch((e) => {
        t && l(e.message);
      });
    let r = document.activeElement,
      a = document.body.style.overflow;
    ((document.body.style.overflow = `hidden`), u.current?.querySelector(`button`)?.focus());
    let o = (t) => {
      if (!t.defaultPrevented && (t.key === `Escape` && e(), t.key === `Tab`)) {
        let e = Array.from(
            u.current?.querySelectorAll(
              `button:not(:disabled),input:not(:disabled),select:not(:disabled)`,
            ) || [],
          ),
          n = e[0],
          r = e.at(-1);
        t.shiftKey && document.activeElement === n
          ? (t.preventDefault(), r?.focus())
          : !t.shiftKey && document.activeElement === r && (t.preventDefault(), n?.focus());
      }
    };
    return (
      document.addEventListener(`keydown`, o),
      () => {
        ((t = !1),
          (document.body.style.overflow = a),
          document.removeEventListener(`keydown`, o),
          r?.focus());
      }
    );
  }, []);
  function d(e, t) {
    n((n) => ({ ...n, [e]: t }));
  }
  return (0, lt.createPortal)(
    (0, L.jsx)(`div`, {
      className: `hr-dialog-backdrop job-alert-backdrop`,
      onClick: (t) => {
        t.target === t.currentTarget && !a && e();
      },
      children: (0, L.jsxs)(`section`, {
        ref: u,
        className: `hr-slide-dialog job-alert-dialog`,
        role: `dialog`,
        "aria-modal": `true`,
        "aria-labelledby": `alert-preferences-title`,
        "aria-describedby": `alert-preferences-description`,
        children: [
          (0, L.jsxs)(`header`, {
            children: [
              (0, L.jsxs)(`div`, {
                className: `job-alert-heading`,
                children: [
                  (0, L.jsxs)(`svg`, {
                    className: `job-alert-heading-icon`,
                    viewBox: `0 0 24 24`,
                    fill: `none`,
                    stroke: `currentColor`,
                    strokeWidth: `1.7`,
                    "aria-hidden": `true`,
                    children: [
                      (0, L.jsx)(`path`, {
                        d: `M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z`,
                        strokeLinejoin: `round`,
                      }),
                      (0, L.jsx)(`path`, { d: `M10 21h4M12 2V1`, strokeLinecap: `round` }),
                    ],
                  }),
                  (0, L.jsxs)(`div`, {
                    children: [
                      (0, L.jsx)(`h2`, {
                        id: `alert-preferences-title`,
                        children: `Set job alert`,
                      }),
                      (0, L.jsx)(`p`, {
                        id: `alert-preferences-description`,
                        children: `Choose the roles and locations that interest you.`,
                      }),
                    ],
                  }),
                ],
              }),
              (0, L.jsx)(`button`, {
                type: `button`,
                disabled: a,
                onClick: e,
                "aria-label": `Close alert settings`,
                children: `×`,
              }),
            ],
          }),
          (0, L.jsxs)(`form`, {
            onSubmit: async (n) => {
              (n.preventDefault(), o(!0), l(``));
              try {
                (await rt({ ...t, enabled: !0 }), e());
              } catch (e) {
                l(e instanceof Error ? e.message : `Could not save alerts.`);
              } finally {
                o(!1);
              }
            },
            children: [
              (0, L.jsx)(`fieldset`, {
                disabled: !r || a,
                style: { border: 0, padding: 0 },
                children: (0, L.jsxs)(`div`, {
                  className: `hr-dialog-fields`,
                  children: [
                    [
                      [`keywords`, `Role or skills`],
                      [`country`, `Country`],
                      [`city`, `City`],
                      [`minSalary`, `Minimum monthly salary`],
                      [`maxSalary`, `Maximum monthly salary`],
                    ].map(([e, n]) =>
                      (0, L.jsxs)(
                        `label`,
                        {
                          className: e === `keywords` ? `job-alert-keywords` : void 0,
                          children: [
                            n,
                            e === `country`
                              ? (0, L.jsx)(Ee, {
                                  value: t.country,
                                  onChange: (e) => d(`country`, e),
                                  filter: !0,
                                })
                              : (0, L.jsx)(`input`, {
                                  type: e.includes(`Salary`) ? `number` : `text`,
                                  min: `0`,
                                  placeholder:
                                    e === `keywords`
                                      ? `e.g. HR Manager, Recruitment`
                                      : e === `city`
                                        ? `Any city`
                                        : `No limit`,
                                  value: String(t[e]),
                                  onChange: (t) => d(e, t.target.value),
                                }),
                          ],
                        },
                        e,
                      ),
                    ),
                    (0, L.jsxs)(`label`, {
                      children: [
                        `Job type`,
                        (0, L.jsx)(h, {
                          label: `Job type`,
                          value: t.jobType,
                          onChange: (e) => d(`jobType`, e),
                          options: [`Full-time`, `Part-time`, `Contract`, `Internship`, `Remote`],
                          placeholder: `Any job type`,
                          allowEmptyOption: `Any job type`,
                          allowCustom: !1,
                          disabled: !r || a,
                          className: `job-alert-dropdown-up`,
                        }),
                      ],
                    }),
                    (0, L.jsxs)(`label`, {
                      children: [
                        `Frequency`,
                        (0, L.jsx)(h, {
                          label: `Alert frequency`,
                          value: t.frequency,
                          onChange: (e) => d(`frequency`, e),
                          options: [`Daily`, `Weekly`],
                          placeholder: `Choose frequency`,
                          allowCustom: !1,
                          required: !0,
                          disabled: !r || a,
                          className: `job-alert-dropdown-up`,
                        }),
                      ],
                    }),
                  ],
                }),
              }),
              s && (0, L.jsx)(`p`, { role: `alert`, children: s }),
              (0, L.jsxs)(`footer`, {
                className: `job-alert-footer`,
                children: [
                  (0, L.jsx)(`button`, {
                    type: `button`,
                    className: `job-alert-cancel`,
                    disabled: a,
                    onClick: e,
                    children: `Cancel`,
                  }),
                  (0, L.jsx)(`button`, {
                    type: `submit`,
                    disabled: !r || a,
                    children: a ? `Saving...` : `Save alert`,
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
var dt = [
  { label: `Applied For`, key: `applied` },
  { label: `Saved Jobs`, key: `saved` },
  { label: `Jobs Alert`, key: `alerts` },
];
function ft(e) {
  let t = (e || ``).trim().split(/\s+/).filter(Boolean);
  return t.length === 0
    ? `CO`
    : t.length === 1
      ? t[0].slice(0, 2).toUpperCase()
      : `${t[0][0]}${t[t.length - 1][0]}`.toUpperCase();
}
function pt() {
  let [e, t] = (0, R.useState)(() => {
      let e = new URLSearchParams(window.location.search).get(`companyJob`) || ``;
      return e ? { jobId: e } : null;
    }),
    [i, o] = (0, R.useState)(0),
    [u, p] = (0, R.useState)(s),
    [m, h] = (0, R.useState)(() => {
      try {
        let e = JSON.parse(localStorage.getItem(ie) || `null`)?.user?.id;
        return e ? JSON.parse(localStorage.getItem(`hrwala-saved-jobs:${e}`) || `[]`) : [];
      } catch {
        return [];
      }
    }),
    [_, v] = (0, R.useState)(g),
    [ee, y] = (0, R.useState)({}),
    [ne, x] = (0, R.useState)({}),
    [re, S] = (0, R.useState)(null),
    [C, oe] = (0, R.useState)(!1),
    [se, le] = (0, R.useState)(!1),
    [w, T] = (0, R.useState)(c),
    [E, D] = (0, R.useState)([]),
    [ue, de] = (0, R.useState)([]),
    [O, fe] = (0, R.useState)(``);
  (0, R.useEffect)(() => {
    let e = !0,
      t = () =>
        void nt()
          .then((t) => {
            e && (T(t), oe(!1));
          })
          .catch(() => {});
    return (
      t(),
      F.auth.getUser().then(({ data: { user: t } }) => {
        if (e && t) {
          fe(t.id);
          try {
            D(JSON.parse(localStorage.getItem(`hrwala-dismissed-alerts:${t.id}`) || `[]`));
          } catch {}
        }
      }),
      window.addEventListener(`hrwala-alert-preferences-updated`, t),
      () => {
        ((e = !1), window.removeEventListener(`hrwala-alert-preferences-updated`, t));
      }
    );
  }, []);
  let k = u.filter((e) => !E.includes(e.id) && e.record && f(e.record, w));
  function A(e) {
    (de((t) => [...t, e]),
      window.setTimeout(
        () =>
          D((t) => {
            let n = [...t, e];
            return (
              O && localStorage.setItem(`hrwala-dismissed-alerts:${O}`, JSON.stringify(n)), n
            );
          }),
        220,
      ));
  }
  ((0, R.useEffect)(() => {
    let e = () => {
      let e = new URLSearchParams(window.location.search).get(`companyJob`) || ``;
      t((t) => (e ? (t?.jobId === e ? t : { jobId: e }) : null));
    };
    return (
      window.addEventListener(`popstate`, e), () => window.removeEventListener(`popstate`, e)
    );
  }, []),
    (0, R.useEffect)(() => {
      let e = !0,
        t = 0;
      async function n() {
        if (typeof navigator < `u` && navigator.onLine === !1) return;
        let n = ++t;
        try {
          let [
            r,
            {
              data: { session: i },
            },
          ] = await Promise.all([l(), F.auth.getSession()]);
          if (!e || n !== t) return;
          if ((v(r), i?.user))
            try {
              h(JSON.parse(localStorage.getItem(`hrwala-saved-jobs:${i.user.id}`) || `[]`));
            } catch {
              h([]);
            }
        } catch {}
      }
      n();
      let i = () => {
          navigator.onLine !== !1 && n();
        },
        a = r(i);
      return (
        window.addEventListener(`online`, i),
        window.addEventListener(`hrwala-saved-jobs-updated`, i),
        window.addEventListener(b, i),
        window.addEventListener(`focus`, i),
        () => {
          ((e = !1),
            a(),
            window.removeEventListener(`online`, i),
            window.removeEventListener(`hrwala-saved-jobs-updated`, i),
            window.removeEventListener(b, i),
            window.removeEventListener(`focus`, i));
        }
      );
    }, []),
    (0, R.useEffect)(() => {
      let e = !0;
      async function t() {
        if (typeof navigator < `u` && navigator.onLine === !1) return;
        let [t, n] = await Promise.allSettled([d(), N()]);
        if (
          e &&
          (t.status === `fulfilled` && p(t.value), n.status === `fulfilled` && n.value.length > 0)
        ) {
          let e = {};
          for (let t of n.value) {
            let n = t.companyName.trim().toLowerCase();
            n && t.logoUrl && (e[n] = t.logoUrl);
          }
          x(e);
        }
      }
      let n = () => {
        navigator.onLine !== !1 && t();
      };
      t();
      let r = F.channel(`hrwala-candidate-jobs-${crypto.randomUUID()}`)
        .on(`postgres_changes`, { event: `*`, schema: `public`, table: `hrwala_jobs` }, n)
        .subscribe();
      return (
        window.addEventListener(`online`, n),
        window.addEventListener(`hrwala-profile-updated`, n),
        window.addEventListener(b, n),
        window.addEventListener(`focus`, n),
        () => {
          ((e = !1),
            F.removeChannel(r),
            window.removeEventListener(`online`, n),
            window.removeEventListener(`hrwala-profile-updated`, n),
            window.removeEventListener(b, n),
            window.removeEventListener(`focus`, n));
        }
      );
    }, []),
    (0, R.useEffect)(() => {
      let e = !0,
        t = 0;
      async function n() {
        let n = ++t,
          r = [...new Set(_.map((e) => e.jobId).filter(Boolean))],
          i = await Promise.allSettled(r.map(async (e) => [e, (await ce(e)).logoUrl]));
        e &&
          n === t &&
          y((e) => {
            let t = { ...e };
            return (
              i.forEach((e) => {
                if (e.status === `fulfilled`) {
                  let [n, r] = e.value;
                  r ? (t[n] = r) : delete t[n];
                }
              }),
              t
            );
          });
      }
      return (
        n(),
        window.addEventListener(`focus`, n),
        window.addEventListener(`hrwala-profile-updated`, n),
        () => {
          ((e = !1),
            window.removeEventListener(`focus`, n),
            window.removeEventListener(`hrwala-profile-updated`, n));
        }
      );
    }, [_]));
  let pe = (0, R.useMemo)(() => {
      let e = new Map();
      for (let t of u) e.set(t.id, t);
      return e;
    }, [u]),
    me = (0, R.useMemo)(() => {
      let e = new Map();
      for (let t of _) e.set(t.jobId, t);
      return e;
    }, [_]),
    he = (0, R.useMemo)(() => {
      let e = new Map();
      for (let t of _) {
        let n = t.companyName.trim().toLowerCase();
        n && !e.has(n) && e.set(n, t);
      }
      return e;
    }, [_]);
  function ge(e, n) {
    let r = new URL(window.location.href);
    (r.searchParams.set(`companyJob`, e),
      window.history.pushState(null, ``, r.pathname + r.search + r.hash),
      t({ jobId: e, fallback: n }));
  }
  function j() {
    t(null);
    let e = new URL(window.location.href);
    e.searchParams.has(`companyJob`) &&
      (e.searchParams.delete(`companyJob`),
      window.history.replaceState(null, ``, e.pathname + e.search + e.hash));
  }
  let _e = e ? me.get(e.jobId) : void 0,
    ve = e ? pe.get(e.jobId) : void 0,
    ye =
      e?.fallback ||
      (_e ? { companyName: _e.companyName, city: _e.jobLocation, sector: ve?.sector } : void 0);
  return (0, L.jsxs)(`section`, {
    className: `candidate-jobs`,
    "aria-label": `Jobs`,
    children: [
      e && (0, L.jsx)(je, { jobId: e.jobId, fallback: ye, onClose: j }),
      (0, L.jsxs)(`div`, {
        className: `candidate-jobs-toolbar`,
        children: [
          (0, L.jsx)(`div`, {
            className: `candidate-jobs-tabs`,
            role: `tablist`,
            "aria-label": `Job lists`,
            children: dt.map((e, t) => {
              let n =
                e.key === `applied` ? _.length : e.key === `saved` ? m.length : C ? 0 : k.length;
              return (0, L.jsxs)(
                `button`,
                {
                  type: `button`,
                  role: `tab`,
                  "aria-selected": i === t,
                  className: i === t ? `is-active` : ``,
                  onClick: () => o(t),
                  children: [
                    (0, L.jsx)(`span`, { children: e.label }),
                    (0, L.jsx)(`span`, {
                      className: `candidate-jobs-tab-count`,
                      "aria-label": `${n} items`,
                      children: n,
                    }),
                  ],
                },
                e.key,
              );
            }),
          }),
          i === 2 &&
            (0, L.jsxs)(`div`, {
              className: `candidate-jobs-alert-actions`,
              children: [
                !C &&
                  k.length > 0 &&
                  (0, L.jsx)(`button`, {
                    type: `button`,
                    className: `candidate-jobs-clear`,
                    onClick: () => {
                      (k.forEach((e) => A(e.id)), oe(!0));
                    },
                    children: `Clear alerts`,
                  }),
                (0, L.jsxs)(`button`, {
                  type: `button`,
                  className: `candidate-jobs-alert-settings`,
                  onClick: () => le(!0),
                  children: [
                    (0, L.jsx)(`span`, {
                      className: `candidate-jobs-alert-settings-icon`,
                      "aria-hidden": `true`,
                      children: `+`,
                    }),
                    `Set alert`,
                  ],
                }),
              ],
            }),
        ],
      }),
      (0, L.jsx)(`div`, { className: `candidate-jobs-divider`, "aria-hidden": `true` }),
      (0, L.jsx)(
        `div`,
        {
          className: `candidate-jobs-content`,
          children: (0, L.jsxs)(`div`, {
            className: `candidate-job-list`,
            children: [
              i === 0 &&
                _.map((e) => {
                  let t = Ce[e.status],
                    n = e.jobSnapshot ? a(e.jobSnapshot) : pe.get(e.jobId),
                    r = pe.get(e.jobId)?.record?.timeline || n?.record?.timeline,
                    i = ee[e.jobId] || ne[e.companyName.trim().toLowerCase()] || ``,
                    o = { companyName: e.companyName, city: e.jobLocation, sector: n?.sector };
                  return (0, L.jsxs)(
                    `article`,
                    {
                      className: `candidate-job-row is-applied`,
                      tabIndex: n ? 0 : void 0,
                      "aria-label": `View ${e.jobTitle} job`,
                      onClick: () => {
                        n && S(n);
                      },
                      onKeyDown: (e) => {
                        e.target === e.currentTarget &&
                          (e.key === `Enter` || e.key === ` `) &&
                          (e.preventDefault(), n && S(n));
                      },
                      children: [
                        (0, L.jsx)(`button`, {
                          type: `button`,
                          className: `candidate-job-logo-btn`,
                          "aria-label": `Open ${e.companyName} company profile`,
                          onClick: (t) => {
                            (t.stopPropagation(), ge(e.jobId, o));
                          },
                          children: i
                            ? (0, L.jsx)(`img`, {
                                src: i,
                                alt: ``,
                                className: `candidate-job-logo`,
                              })
                            : (0, L.jsx)(`span`, {
                                className: `candidate-job-initials`,
                                "aria-hidden": `true`,
                                children: ft(e.companyName),
                              }),
                        }),
                        (0, L.jsxs)(`div`, {
                          className: `candidate-job-main`,
                          children: [
                            (0, L.jsx)(`h2`, {
                              children: n
                                ? (0, L.jsx)(`button`, {
                                    type: `button`,
                                    className: `candidate-job-title-link`,
                                    onClick: () => S(n),
                                    children: e.jobTitle,
                                  })
                                : e.jobTitle,
                            }),
                            (0, L.jsxs)(`div`, {
                              className: `candidate-job-company-line`,
                              children: [
                                (0, L.jsxs)(`button`, {
                                  type: `button`,
                                  className: `candidate-company-link`,
                                  title: `View ${e.companyName} employer profile`,
                                  onClick: (t) => {
                                    (t.stopPropagation(), ge(e.jobId, o));
                                  },
                                  children: [
                                    (0, L.jsx)(`span`, { children: e.companyName }),
                                    (0, L.jsx)(`span`, {
                                      className: `candidate-company-link-arrow`,
                                      "aria-hidden": `true`,
                                      children: `↗`,
                                    }),
                                  ],
                                }),
                                e.jobLocation &&
                                  (0, L.jsxs)(L.Fragment, {
                                    children: [
                                      (0, L.jsx)(`span`, {
                                        className: `candidate-job-dot`,
                                        "aria-hidden": `true`,
                                        children: `·`,
                                      }),
                                      (0, L.jsx)(`span`, {
                                        className: `candidate-job-location`,
                                        children: e.jobLocation,
                                      }),
                                    ],
                                  }),
                              ],
                            }),
                          ],
                        }),
                        (0, L.jsxs)(`div`, {
                          className: `candidate-job-date candidate-job-applied-date`,
                          children: [
                            (0, L.jsx)(`span`, {
                              "aria-label": `Applied on ${e.appliedDate}`,
                              children: e.appliedDate,
                            }),
                            r &&
                              (0, L.jsxs)(`span`, {
                                className: `candidate-job-deadline`,
                                children: [`Deadline: `, te(r)],
                              }),
                          ],
                        }),
                        (0, L.jsx)(`div`, {
                          className: `candidate-job-status-stack`,
                          "aria-label": `Application status`,
                          children: (0, L.jsxs)(`span`, {
                            className: `candidate-job-status`,
                            style: { color: `#263c59` },
                            children: [
                              (0, L.jsx)(`span`, {
                                className: `candidate-job-status-dot`,
                                style: { background: t.dotColor || t.pillText },
                                "aria-hidden": `true`,
                              }),
                              (0, L.jsx)(`span`, { children: t.label }),
                            ],
                          }),
                        }),
                      ],
                    },
                    e.id,
                  );
                }),
              i === 0 &&
                !_.length &&
                (0, L.jsxs)(`div`, {
                  className: `candidate-jobs-empty`,
                  children: [
                    (0, L.jsx)(`span`, {
                      className: `candidate-jobs-empty-icon`,
                      "aria-hidden": `true`,
                      children: `↗`,
                    }),
                    (0, L.jsx)(`strong`, { children: `No applications yet` }),
                    (0, L.jsx)(`span`, {
                      children: `Apply for a job and track its progress from here.`,
                    }),
                  ],
                }),
              (i === 1 ? m : i === 2 && !C ? k : []).map((e) => {
                let t = ne[e.company.trim().toLowerCase()] || ``,
                  r = me.get(e.id) || he.get(e.company.trim().toLowerCase()),
                  a = { companyName: e.company, city: e.city, sector: e.sector };
                return (0, L.jsxs)(
                  `article`,
                  {
                    className: `candidate-job-row ${i === 1 ? `is-saved` : `is-alert`}${ue.includes(e.id) ? ` is-dismissing` : ``}`,
                    children: [
                      t
                        ? (0, L.jsx)(`img`, { src: t, alt: ``, className: `candidate-job-logo` })
                        : (0, L.jsx)(`span`, {
                            className: `candidate-job-initials`,
                            "aria-hidden": `true`,
                            children: ft(e.company),
                          }),
                      (0, L.jsxs)(`div`, {
                        className: `candidate-job-main`,
                        children: [
                          (0, L.jsx)(`h2`, {
                            children: (0, L.jsx)(`button`, {
                              type: `button`,
                              className: `candidate-job-title-link`,
                              onClick: () => S(e),
                              children: e.title,
                            }),
                          }),
                          (0, L.jsxs)(`div`, {
                            className: `candidate-job-company-line`,
                            children: [
                              r
                                ? (0, L.jsxs)(`button`, {
                                    type: `button`,
                                    className: `candidate-company-link`,
                                    title: `View ${e.company} employer profile`,
                                    onClick: () => ge(r.jobId, a),
                                    children: [
                                      (0, L.jsx)(`span`, { children: e.company }),
                                      (0, L.jsx)(`span`, {
                                        className: `candidate-company-link-arrow`,
                                        "aria-hidden": `true`,
                                        children: `↗`,
                                      }),
                                    ],
                                  })
                                : (0, L.jsx)(`span`, {
                                    className: `candidate-job-company-text`,
                                    children: e.company,
                                  }),
                              e.city &&
                                (0, L.jsxs)(L.Fragment, {
                                  children: [
                                    (0, L.jsx)(`span`, {
                                      className: `candidate-job-dot`,
                                      "aria-hidden": `true`,
                                      children: `·`,
                                    }),
                                    (0, L.jsx)(`span`, {
                                      className: `candidate-job-location`,
                                      children: e.city,
                                    }),
                                  ],
                                }),
                            ],
                          }),
                          (e.sector || e.type) &&
                            (0, L.jsxs)(`div`, {
                              className: `candidate-job-tags`,
                              children: [
                                e.sector &&
                                  (0, L.jsx)(`span`, {
                                    className: `candidate-job-tag`,
                                    children: e.sector,
                                  }),
                                e.type &&
                                  (0, L.jsx)(`span`, {
                                    className: `candidate-job-tag`,
                                    children: n(e.type),
                                  }),
                              ],
                            }),
                        ],
                      }),
                      e.record?.timeline &&
                        (0, L.jsxs)(`p`, {
                          className: `candidate-job-date candidate-job-deadline candidate-job-list-deadline`,
                          children: [`Deadline: `, te(e.record.timeline)],
                        }),
                      (0, L.jsxs)(`div`, {
                        className: `candidate-job-side ${i === 2 ? `is-alert-side` : `is-saved-side`}`,
                        children: [
                          i === 2
                            ? (0, L.jsx)(`button`, {
                                type: `button`,
                                className: `candidate-alert-dismiss`,
                                "aria-label": `Clear alert for ${e.title}`,
                                onClick: () => A(e.id),
                                children: (0, L.jsx)(`span`, {
                                  "aria-hidden": `true`,
                                  children: `×`,
                                }),
                              })
                            : null,
                          (0, L.jsx)(`button`, {
                            type: `button`,
                            className: `candidate-job-action${i === 1 ? ` is-apply-action` : ``}`,
                            onClick: () => S(e),
                            children: i === 1 ? `Apply` : `View job`,
                          }),
                        ],
                      }),
                    ],
                  },
                  e.id,
                );
              }),
              i === 1 &&
                !m.length &&
                (0, L.jsxs)(`div`, {
                  className: `candidate-jobs-empty`,
                  children: [
                    (0, L.jsx)(`span`, {
                      className: `candidate-jobs-empty-icon`,
                      "aria-hidden": `true`,
                      children: `☆`,
                    }),
                    (0, L.jsx)(`strong`, { children: `No saved jobs yet` }),
                    (0, L.jsx)(`span`, {
                      children: `Save jobs while browsing and they will appear here.`,
                    }),
                  ],
                }),
              i === 2 &&
                (C || !k.length) &&
                (0, L.jsxs)(`div`, {
                  className: `candidate-jobs-empty`,
                  children: [
                    (0, L.jsx)(`span`, {
                      className: `candidate-jobs-empty-icon`,
                      "aria-hidden": `true`,
                      children: `✓`,
                    }),
                    (0, L.jsx)(`strong`, { children: `You’re all caught up` }),
                    (0, L.jsx)(`span`, {
                      children: `New jobs matching your preferences will appear here.`,
                    }),
                  ],
                }),
            ],
          }),
        },
        i,
      ),
      se &&
        (0, L.jsx)(ut, {
          onClose: () => {
            (le(!1), oe(!1));
          },
        }),
      re && (0, L.jsx)(ae, { job: re, onClose: () => S(null) }),
    ],
  });
}
async function mt() {
  let {
    data: { user: e },
  } = await F.auth.getUser();
  if (!e) throw Error(`Please sign in to manage notifications.`);
  let { data: t, error: n } = await F.from(`hrwala_notification_preferences`)
    .select(`application_updates`)
    .eq(`id`, e.id)
    .maybeSingle();
  if (n) throw Error(`Application email preferences could not be loaded.`);
  return t ? t.application_updates !== !1 : null;
}
async function ht(e) {
  let {
    data: { user: t },
  } = await F.auth.getUser();
  if (!t) throw Error(`Please sign in to manage notifications.`);
  let { error: n } = await F.from(`hrwala_notification_preferences`).upsert({
    id: t.id,
    application_updates: e,
  });
  if (n) throw Error(`Application email preferences could not be saved.`);
}
async function gt() {
  let { data: e, error: t } = await F.auth.getUser();
  if (t || !e.user) throw Error(`Please sign in again to manage privacy.`);
  let { data: n, error: r } = await F.from(`hrwala_candidate_privacy`)
    .select(`visibility,show_phone`)
    .eq(`id`, e.user.id)
    .maybeSingle();
  if (r) throw Error(`Your privacy settings could not be loaded. Please try again.`);
  return {
    visibility: n?.visibility === `applications` ? `applications` : `all`,
    showPhone: n?.show_phone === !0,
  };
}
async function _t(e) {
  let { data: t, error: n } = await F.auth.getUser();
  if (n || !t.user) throw Error(`Please sign in again to manage privacy.`);
  let r = { visibility: e.visibility, show_phone: e.showPhone },
    i = await F.from(`hrwala_candidate_privacy`).insert({ id: t.user.id, ...r });
  if (!i.error) return;
  if (i.error.code !== `23505`)
    throw Error(`Privacy settings could not be saved. Please try again.`);
  let a = await F.from(`hrwala_candidate_privacy`).update(r).eq(`id`, t.user.id).select(`id`);
  if (a.error || !a.data?.length)
    throw Error(`Privacy settings could not be saved. Please try again.`);
}
var vt = Ie;
function yt({ mode: e }) {
  let [t, n] = (0, R.useState)(vt);
  (0, R.useEffect)(() => {
    let e = !0;
    return (
      mt()
        .then((t) => {
          e &&
            (t === null
              ? ht(Ie().application).catch(() => {})
              : n((e) => ({ ...e, application: t })));
        })
        .catch(() => {}),
      () => {
        e = !1;
      }
    );
  }, []);
  let [r, i] = (0, R.useState)(``),
    [a, o] = (0, R.useState)(``),
    [s, c] = (0, R.useState)(!1),
    [l, u] = (0, R.useState)(``),
    [d, f] = (0, R.useState)(0),
    [p, m] = (0, R.useState)(!1),
    [h, g] = (0, R.useState)(!0),
    [_, v] = (0, R.useState)(!1),
    [ee, te] = (0, R.useState)(0);
  (0, R.useEffect)(() => {
    if (e !== `privacy`) return;
    let t = !0;
    return (
      g(!0),
      v(!1),
      gt()
        .then((e) => {
          t && (n((t) => ({ ...t, ...e })), v(!0));
        })
        .catch((e) => {
          t && i(e.message);
        })
        .finally(() => {
          t && g(!1);
        }),
      () => {
        t = !1;
      }
    );
  }, [e, ee]);
  async function y(e) {
    if (h || !_) return;
    let n = { ...t, ...e };
    (g(!0), i(``));
    try {
      (await _t(n), b(n, `Privacy settings saved.`));
    } catch (e) {
      i(e instanceof Error ? e.message : `Privacy settings could not be saved.`);
    } finally {
      g(!1);
    }
  }
  function b(e, r = `Settings saved.`) {
    (e.application !== t.application && ht(e.application).catch((e) => i(e.message)),
      e.frequency !== t.frequency &&
        nt()
          .then((t) =>
            rt({
              ...t,
              enabled: e.frequency !== `Off` && t.enabled,
              frequency: e.frequency === `Weekly` ? `Weekly` : `Daily`,
            }),
          )
          .catch((e) => i(e.message)),
      n(e),
      localStorage.setItem(`hrwala-settings`, JSON.stringify(e)),
      window.dispatchEvent(new CustomEvent(ke)),
      i(r));
  }
  async function ne() {
    if (!(p || (Ge && !l))) {
      (i(``), m(!0));
      try {
        let { data: e, error: t } = await F.auth.getUser();
        if (t || !e.user?.email) {
          i(`Please sign in again to change your password.`);
          return;
        }
        let { error: n } = await F.auth.resetPasswordForEmail(e.user.email, {
          redirectTo: `${window.location.origin}/reset-password?intent=find`,
          captchaToken: l,
        });
        i(n ? n.message : `Password reset link sent to your email.`);
      } catch {
        i(`Unable to send the reset email. Check your connection and try again.`);
      } finally {
        (m(!1), u(``), f((e) => e + 1));
      }
    }
  }
  async function re(e) {
    if ((e.preventDefault(), !a.trim())) return;
    let { error: t } = await F.auth.updateUser({ email: a.trim() });
    i(t ? t.message : `Confirmation links sent to your old and new email addresses.`);
  }
  async function S() {
    (await x(),
      history.pushState({}, ``, `/`),
      window.dispatchEvent(new PopStateEvent(`popstate`)));
  }
  async function C() {
    c(!0);
  }
  return e === `privacy`
    ? (0, L.jsxs)(`section`, {
        className: `candidate-settings`,
        "aria-label": `Account and Privacy`,
        children: [
          (0, L.jsx)(`h2`, { children: `Account` }),
          (0, L.jsx)(`div`, { className: `candidate-settings-divider` }),
          (0, L.jsx)(I, { role: `candidate` }),
          (0, L.jsx)(`div`, { className: `candidate-settings-divider` }),
          (0, L.jsxs)(`form`, {
            className: `candidate-settings-row candidate-email-row`,
            onSubmit: re,
            children: [
              (0, L.jsxs)(`div`, {
                children: [
                  (0, L.jsx)(`h3`, { children: `Change Your Email Address` }),
                  (0, L.jsx)(`p`, {
                    children: `Enter the new email address you'd like to use for your HRwala account.`,
                  }),
                ],
              }),
              (0, L.jsxs)(`div`, {
                className: `candidate-email-control`,
                children: [
                  (0, L.jsx)(`input`, {
                    type: `email`,
                    value: a,
                    onChange: (e) => o(e.target.value),
                    placeholder: `new-email@example.com`,
                    "aria-label": `New email address`,
                  }),
                  (0, L.jsx)(`button`, { type: `submit`, children: `Change Email` }),
                ],
              }),
            ],
          }),
          (0, L.jsxs)(`section`, {
            className: `candidate-settings-section`,
            children: [
              (0, L.jsx)(`h3`, { children: `Profile Visibility` }),
              (0, L.jsx)(`div`, {
                className: `candidate-radio-options`,
                children: [
                  [`applications`, `Only Employers I Apply to`],
                  [`all`, `All Employers`],
                ].map(([e, n]) =>
                  (0, L.jsxs)(
                    `label`,
                    {
                      children: [
                        (0, L.jsx)(`input`, {
                          type: `radio`,
                          disabled: h || !_,
                          checked: t.visibility === e,
                          onChange: () => void y({ visibility: e }),
                        }),
                        (0, L.jsx)(`span`, { children: n }),
                      ],
                    },
                    e,
                  ),
                ),
              }),
            ],
          }),
          (0, L.jsxs)(`section`, {
            className: `candidate-settings-section candidate-contact-settings`,
            children: [
              (0, L.jsxs)(`div`, {
                children: [
                  (0, L.jsx)(`h3`, { children: `Contact & Privacy` }),
                  (0, L.jsx)(`p`, {
                    children: (0, L.jsx)(`strong`, { children: `Show my phone number` }),
                  }),
                  (0, L.jsx)(`p`, {
                    children: `Let employers you apply to see your phone number.`,
                  }),
                ],
              }),
              (0, L.jsxs)(`label`, {
                className: `candidate-toggle`,
                "aria-label": `Show my phone number`,
                children: [
                  (0, L.jsx)(`input`, {
                    type: `checkbox`,
                    disabled: h || !_,
                    checked: t.showPhone,
                    onChange: (e) => void y({ showPhone: e.target.checked }),
                  }),
                  (0, L.jsx)(`span`, {}),
                ],
              }),
            ],
          }),
          (0, L.jsxs)(`section`, {
            className: `candidate-settings-section candidate-account-actions`,
            children: [
              (0, L.jsx)(`h3`, { children: `Manage Account` }),
              (0, L.jsxs)(`div`, {
                children: [
                  (0, L.jsx)(`button`, {
                    type: `button`,
                    className: `candidate-signout`,
                    onClick: S,
                    children: `Sign Out`,
                  }),
                  (0, L.jsx)(`button`, {
                    type: `button`,
                    className: `candidate-delete`,
                    onClick: () => void C(),
                    children: `Delete Account`,
                  }),
                ],
              }),
              s &&
                (0, L.jsx)(`p`, {
                  className: `candidate-delete-warning`,
                  role: `alert`,
                  children: `You cannot delete your profile as this feature is disabled by HRwala Team.`,
                }),
            ],
          }),
          r &&
            (0, L.jsx)(`p`, {
              className: `candidate-settings-notice`,
              role: `status`,
              children: r,
            }),
          !h &&
            !_ &&
            (0, L.jsx)(`button`, {
              type: `button`,
              onClick: () => te((e) => e + 1),
              children: `Retry privacy settings`,
            }),
        ],
      })
    : (0, L.jsxs)(`section`, {
        className: `candidate-settings`,
        "aria-label": `Settings`,
        children: [
          (0, L.jsx)(`h2`, { children: `Settings` }),
          (0, L.jsx)(`div`, { className: `candidate-settings-divider` }),
          (0, L.jsxs)(`section`, {
            className: `candidate-settings-row`,
            children: [
              (0, L.jsxs)(`div`, {
                children: [
                  (0, L.jsx)(`h3`, { children: `Change Account Password` }),
                  (0, L.jsx)(`p`, {
                    children: `Enter the new password you'd like to use for your HRwala account.`,
                  }),
                ],
              }),
              (0, L.jsx)(`button`, {
                type: `button`,
                disabled: p || (Ge && !l),
                onClick: () => void ne(),
                children: p ? `Sending...` : `Change Password`,
              }),
            ],
          }),
          (0, L.jsx)(Ke, { onToken: u }, d),
          (0, L.jsxs)(`section`, {
            className: `candidate-notifications`,
            children: [
              (0, L.jsxs)(`div`, {
                className: `candidate-notifications-header`,
                children: [
                  (0, L.jsx)(`h3`, { children: `Notifications` }),
                  (0, L.jsx)(`span`, { className: `candidate-email-heading`, children: `Enabled` }),
                ],
              }),
              [
                [`application`, `Application Updates`],
                [`interviews`, `Interview Updates`],
                [`messages`, `New Messages`],
              ].map(([e, n]) =>
                (0, L.jsxs)(
                  `label`,
                  {
                    className: `candidate-notification-row`,
                    children: [
                      (0, L.jsx)(`span`, { children: n }),
                      (0, L.jsxs)(`span`, {
                        className: `candidate-toggle`,
                        children: [
                          (0, L.jsx)(`input`, {
                            type: `checkbox`,
                            checked: t[e],
                            onChange: (n) => b({ ...t, [e]: n.target.checked }),
                          }),
                          (0, L.jsx)(`span`, {}),
                        ],
                      }),
                    ],
                  },
                  e,
                ),
              ),
            ],
          }),
          (0, L.jsx)(Re, {
            conversationNotifications: t.conversationNotifications,
            notificationSound: t.notificationSound,
            enterToSend: t.enterToSend,
            onChange: (e) => b({ ...t, ...e }),
          }),
          (0, L.jsxs)(`section`, {
            className: `candidate-settings-section candidate-alert-preferences`,
            children: [
              (0, L.jsx)(`h3`, { children: `Job Alert Preferences` }),
              (0, L.jsx)(`p`, { children: `Email Frequency` }),
              (0, L.jsx)(`div`, {
                className: `candidate-radio-options`,
                children: [`Daily`, `Weekly`, `Off`].map((e) =>
                  (0, L.jsxs)(
                    `label`,
                    {
                      children: [
                        (0, L.jsx)(`input`, {
                          type: `radio`,
                          checked: t.frequency === e,
                          onChange: () => b({ ...t, frequency: e }),
                        }),
                        (0, L.jsx)(`span`, { children: e }),
                      ],
                    },
                    e,
                  ),
                ),
              }),
            ],
          }),
          r &&
            (0, L.jsx)(`p`, {
              className: `candidate-settings-notice`,
              role: `status`,
              children: r,
            }),
        ],
      });
}
function bt(e) {
  let t = e.trim();
  return t &&
    (t.length > 60 ||
      !/^[\p{L}][\p{L}\p{M}\s.'’-]*$/u.test(t) ||
      /\b(house|street|avenue|road|block|sector|lane|apartment|flat|plot|postal|postcode|near|opposite|dhoke|dhok|mohalla|colony)\b/i.test(
        t,
      ))
    ? `Enter your city name only. Complete home addresses are not accepted.`
    : ``;
}
function xt() {
  let [e, t] = (0, R.useState)(null);
  return (
    (0, R.useEffect)(() => {
      let e = !0;
      return (
        F.auth.getSession().then(async ({ data: n }) => {
          if (!n.session) return;
          let r = await F.from(`hrwala_profile_notices`)
            .select(`id,message`)
            .eq(`user_id`, n.session.user.id)
            .is(`dismissed_at`, null)
            .order(`created_at`, { ascending: !1 })
            .limit(1);
          e && !r.error && t(r.data?.[0] || null);
        }),
        () => {
          e = !1;
        }
      );
    }, []),
    e
      ? (0, L.jsxs)(`aside`, {
          className: `candidate-location-notice`,
          role: `status`,
          children: [
            (0, L.jsx)(`p`, { children: e.message }),
            (0, L.jsx)(`button`, {
              type: `button`,
              "aria-label": `Dismiss address update notification`,
              onClick: async () => {
                let { error: n } = await F.from(`hrwala_profile_notices`)
                  .update({ dismissed_at: new Date().toISOString() })
                  .eq(`id`, e.id);
                n || t(null);
              },
              children: `×`,
            }),
          ],
        })
      : null
  );
}
var z = new Map(),
  B = (e) => `profile-video:${e.trim().toLowerCase()}`,
  V = new Map();
function St(e) {
  let t = e.trim().toLowerCase(),
    n = z.get(t);
  if (n && n.expires > Date.now()) return Promise.resolve(n.value);
  let r = V.get(t);
  if (r) return r;
  let i = Ct(e)
    .then((e) => (V.get(t) === i && z.set(t, { value: e, expires: Date.now() + 6e4 }), e))
    .finally(() => {
      V.get(t) === i && V.delete(t);
    });
  return (V.set(t, i), i);
}
async function Ct(e) {
  let t = await A(e);
  if (!t) return;
  let n = (await j(t.id, `video`))[0];
  if (!n) {
    let r = await _(B(e)).catch(() => void 0);
    if (!r) return;
    let i =
      r instanceof File ? r : new File([r], `profile-video.mp4`, { type: r.type || `video/mp4` });
    ((n = await E(t.id, `video`, `profile`, i)), await be([B(e)]).catch(() => {}));
  }
  if (!n.deleted && n.path) return { url: await D(n.path), name: n.file_name };
}
async function wt(e, t) {
  if (!t.type.startsWith(`video/`)) throw Error(`Please choose a video file.`);
  if (t.size > 41943040) throw Error(`Your video must be 40 MB or smaller.`);
  if (!t.size) throw Error(`This video is empty. Please choose another file.`);
  let n = await A(e);
  if (!n) throw Error(`Please sign in first.`);
  (z.delete(e.trim().toLowerCase()), V.delete(e.trim().toLowerCase()));
  let r = (await j(n.id, `video`))[0],
    i = await E(n.id, `video`, `profile`, t);
  (r?.path && r.path !== i.path && (await F.storage.from(P).remove([r.path])),
    await be([B(e)]).catch(() => {}));
}
async function Tt(e) {
  let t = await A(e);
  if (!t) throw Error(`Please sign in first.`);
  (z.delete(e.trim().toLowerCase()), V.delete(e.trim().toLowerCase()));
  let n = (await j(t.id, `video`))[0];
  if (n) await T(n);
  else {
    let { saveMedia: e } = await ye(
      async () => {
        let { saveMedia: e } = await import(`./index-CNEeGKrp.js`).then((e) => e.dn);
        return { saveMedia: e };
      },
      __vite__mapDeps([0, 1]),
    );
    await e({
      user_id: t.id,
      kind: `video`,
      object_key: `profile`,
      path: null,
      file_name: ``,
      mime_type: ``,
      byte_size: 0,
      last_modified: 0,
      deleted: !0,
    });
  }
  await be([B(e)]).catch(() => {});
}
var Et = `/assets/portal-account/`,
  Dt = [`Personal Info`, `Experience`, `Academics`, `Certification`, `Skill Set`],
  Ot = [
    `Profile`,
    `CV`,
    `Jobs`,
    `Messages`,
    `Settings`,
    `Account`,
    `Feedback`,
    `Help`,
    `My Communities`,
    `My Connections`,
    `Notifications`,
  ],
  kt = [0, 1, 2, 3, 8, 9, 4, 5, 10, 6, 7];
function At(e) {
  let t = new URLSearchParams(e).get(`tab`);
  return !t || t === `dashboard`
    ? 0
    : t === `help`
      ? 7
      : t === `communities`
        ? 8
        : t === `connections`
          ? 9
          : t === `notifications`
            ? 10
            : t === `feedback`
              ? 6
              : t === `privacy`
                ? 5
                : t === `settings`
                  ? 4
                  : t === `messages`
                    ? 3
                    : t === `jobs`
                      ? 2
                      : +(t === `cv`);
}
var jt =
    `ADA.ADC.ADS.A Levels.Associate Degree, USA.BA.BA Hons.BArch.BBA Hons.BCom.BDS.BE.BEd.BS.BSc.BSc Engineering.BSc Hons, UK.DAE, Diploma.DBA.Diploma in IT.DLitt.DPT.DSc.DVM.EdD.EMBA.EngD.FA.FSc.High School Diploma, USA.HND, UK.IB Diploma.ICom.ICS.IGCSE.Junior School.LLB.LLM.M Phil.MA.Matric / SSC.MBA.MBBS.MD, USA.ME.MEd.Middle School.MPA.MPH.MS.MSc.MSc Hons.O Levels.PharmD.PHD.Polytechnic Diploma.Post-Doctorate`.split(
      `.`,
    ),
  Mt =
    `Accounting.Aerospace.Agriculture.Anthropology.Arabic.Architecture.Artificial Intelligence.Arts.Banking.Biochemistry.Biology.Biomedical.Biotechnology.Botany.Business Administration.Chemical.Chemistry.Civil.Commerce.Computer Engineering.Computer Science.Cyber Security.Data Science.Dentistry.Design.Economics.Education.Electrical.Electronics.English.Environmental Engineering.Environmental Science.Finance.Fine Arts.Food Science.Forestry.Geography.Geology.History.Home Economics.Hospitality and Tourism.Human Resources.Industrial.Information Technology.International Relations.Islamic Studies.Journalism.Law.Library and Information Science.Linguistics.Literature.Management Sciences.Marketing.Mass Communication.Mathematics.Mechanical.Mechatronics.Media Studies.Medical Laboratory Technology.Medicine.Metallurgy.Microbiology.Mining.Nursing.Nutrition.Pakistan Studies.Persian.Petroleum.Pharmacy.Philosophy.Physical Education.Physics.Physiotherapy.Political Science.Project Management.Psychology.Public Administration.Public Health.Science.Social Work.Sociology.Software Engineering.Statistics.Supply Chain Management.Telecommunication.Textile.Urdu.Veterinary Science.Zoology`.split(
      `.`,
    ),
  Nt =
    `Aga Khan University.Air University.Allama Iqbal Open University.Bahauddin Zakariya University.Bahria University.Beaconhouse National University.Capital University of Science & Technology.COMSATS University Islamabad.DHA Suffa University.Dow University of Health Sciences.Fatima Jinnah Women University.Federal Urdu University.Forman Christian College.GIFT University.Ghulam Ishaq Khan Institute.Government College University Faisalabad.Government College University Lahore.Habib University.Hamdard University.Hazara University.IBA Karachi.IBA Sukkur.Information Technology University.International Islamic University.Iqra University.Islamia University Bahawalpur.Karachi Institute of Economics and Technology.Kinnaird College for Women.Lahore College for Women University.Lahore Garrison University.Lahore School of Economics.Lahore University of Management Sciences.Liaquat University of Medical & Health Sciences.Mehran University of Engineering and Technology.National Defence University.National Textile University.National University of Computer and Emerging Sciences.National University of Medical Sciences.National University of Modern Languages.National University of Sciences and Technology.NED University of Engineering and Technology.NFC Institute of Engineering and Technology.Pakistan Institute of Engineering and Applied Sciences.Quaid-i-Azam University.Rawalpindi Medical University.Riphah International University.Shaheed Zulfikar Ali Bhutto Institute of Science and Technology.Sir Syed University of Engineering and Technology.University of Agriculture Faisalabad.University of Azad Jammu and Kashmir.University of Balochistan.University of Central Punjab.University of Engineering and Technology Lahore.University of Engineering and Technology Peshawar.University of Engineering and Technology Taxila.University of Gujrat.University of Haripur.University of Karachi.University of Lahore.University of Malakand.University of Management and Technology.University of Peshawar.University of Sargodha.University of Sindh.University of Swat.University of the Punjab.Virtual University of Pakistan.Ziauddin University.Adamjee Government Science College.Aitchison College.Bahria College Karachi.Cadet College Hassan Abdal.Cadet College Petaro.Concordia Colleges.DJ Science College.Fazaia Degree College.Forman Christian College (Intermediate).Government College of Commerce.Government College for Women.Government Islamia College Civil Lines.Government Islamia College Lahore.Khyber Government College.Kinnaird College (Intermediate).Liaquat College of Medicine & Dentistry.Punjab College.Punjab Group of Colleges.Riphah International College.Sindh Muslim Government Science College.Superior College.The Educators College.University College Peshawar`.split(
      `.`,
    ),
  Pt =
    `AAT – Accounting Technician.ACA – Chartered Accountant (ICAEW).ACCA – Chartered Certified Accountant.ACLS – Advanced Cardiac Life Support.ACP – Agile Certified Practitioner.ARM – Associate in Risk Management.ASE – Automotive Service Excellence.ATP – Airline Transport Pilot.AWS – Certified Solutions Architect.AWS CWI – Certified Welding Inspector.AZ-104 – Azure Administrator.BCBA – Board Certified Behavior Analyst.BCC – Board Certified Coach.BLS – Basic Life Support.BREEAM – Sustainability Assessor.BPI – Building Analyst Professional.CA – Chartered Accountant.CAIA – Chartered Alternative Investment Analyst.CAMS – Anti-Money Laundering Specialist.CAPM – Certified Associate Project Management.CBAP – Business Analysis Professional.CCNA – Cisco Certified Network Associate.CCNP – Cisco Certified Network Professional.CCP – Certified Compensation Professional.CCSP – Cloud Security Professional.CEBS – Certified Employee Benefit Specialist.CEH – Certified Ethical Hacker.CFA – Chartered Financial Analyst.CFE – Certified Fraud Examiner.CFP – Certified Financial Planner.ChFC – Chartered Financial Consultant.CHRL – Chartered HR Leader.CHRP – Chartered HR Professional.CIA – Certified Internal Auditor.CIMA – Chartered Institute Management Accountants.CIPD – Chartered Institute Personnel Development.CIPP – Certified Information Privacy Professional.CISA – Certified Information Systems Auditor.CISM – Certified Information Security Manager.CISSP – Information Systems Security Professional.CKA – Certified Kubernetes Administrator.CLU – Chartered Life Underwriter.CMA – Certified Management Accountant.CMP – Certified Meeting Professional.CMRP – Maintenance Reliability Professional.CNA – Certified Nursing Assistant.CompTIA A+ – IT Technician.CompTIA Security+ – Security Fundamentals.CPA – Certified Public Accountant.CPC – Certified Professional Coder.CPCU – Chartered Property Casualty Underwriter.CPHR – Certified Professional Human Resources.CPIM – Production and Inventory Management.CPP – Certified Protection Professional.CPSM – Certified Professional Supply Management.CPT – Certified Personal Trainer.CQA – Certified Quality Auditor.CQE – Certified Quality Engineer.CRISC – Risk and Information Controls.CRNA – Certified Registered Nurse Anesthetist.CSCP – Certified Supply Chain Professional.CSM – Certified Scrum Master.CSP – Certified Safety Professional.CSSBB – Six Sigma Black Belt.CTP – Certified Treasury Professional.CVS – Certified Value Specialist.DANB – Dental Assistant.DBIA – Design-Build Professional.DAMA CDMP – Data Management.DevOps Foundation – DevOps Institute.DipIFR – International Financial Reporting.DP-203 – Azure Data Engineer.DOT – Medical Examiner Certificate.EA – Enrolled Agent.ECSA – EC-Council Security Analyst.EIT – Engineer in Training.EMT – Emergency Medical Technician.EPA 608 – HVAC Refrigerant Certification.ESL – Teaching Certificate.FCCA – Fellow Chartered Certified Accountant.FE – Fundamentals of Engineering.FLMI – Life Management Institute.FRM – Financial Risk Manager.FSA – Fellow Society of Actuaries.FAC-P/PM – Federal Acquisition Certification.GCIH – GIAC Incident Handler.GISP – GIS Professional.GPHR – Global Professional HR.GSEC – GIAC Security Essentials.Google Cloud – Professional Cloud Architect.Green Belt – Lean Six Sigma.HACCP – Food Safety Certification.HAZWOPER – Hazardous Waste Operations.HCISPP – Healthcare Information Security Practitioner.HRCI – PHR (Professional HR).HRCI – SPHR (Senior Professional).IAPP – Privacy Certification.IFMA CFM – Certified Facility Manager.IMA – Management Accounting Certification.ISO 27001 – Lead Auditor.ISO 9001 – Lead Auditor.ITIL 4 – Foundation.IOSH – Managing Safely.JNCIA – Juniper Networks Associate.JNCIE – Juniper Networks Expert.Jira – Atlassian Administrator.Journeyman – Electrician License.JLPT – Japanese Language Proficiency.KCNA – Kubernetes Cloud Native Associate.CKAD – Kubernetes Application Developer.Kanban – Management Professional.KM – Knowledge Management Certification.KPI – Performance Management Certification.LCSW – Licensed Clinical Social Worker.LEED AP – Green Building Professional.LFCS – Linux Foundation Sysadmin.LMT – Licensed Massage Therapist.LPIC-1 – Linux Administrator.LPN – Licensed Practical Nurse.Lean Six Sigma – Green Belt.MCIPD – Chartered Personnel Development Member.MOS – Microsoft Office Specialist.MRICS – Chartered Surveyor.MS-900 – Microsoft 365 Fundamentals.MLO – Mortgage Loan Originator.MBCI – Business Continuity Institute.NASM-CPT – Personal Training.NATE – HVAC Technician Certification.NBCOT – Occupational Therapy.NCARB – Architect Registration.NCLEX-RN – Registered Nurse Exam.NEBOSH – Occupational Health Safety.NMLS – Mortgage Licensing.NPTE – Physical Therapist Exam.NREMT – National Emergency Medical Technician.OCP – Oracle Certified Professional.OSCP – Offensive Security Professional.OSHA 30 – Safety Certification.OTR – Registered Occupational Therapist.OPM3 – Organizational Project Management.PA-C – Physician Assistant Certified.PCC – ICF Professional Certified Coach.PE – Professional Engineer.PgMP – Program Management Professional.PHR – Professional in Human Resources.PL-300 – Power BI Analyst.PMI-ACP – Agile Certified Practitioner.PMI-PBA – Professional Business Analysis.PMI-RMP – Risk Management Professional.PMP – Project Management Professional.PRINCE2 – Project Management Methodology.PSM – Professional Scrum Master.PSPO – Professional Scrum Product Owner.PTA – Physical Therapist Assistant.QMS – Lead Auditor.QPA – Qualified Plan Administrator.QSA – Qualified Security Assessor.QSD – Stormwater Developer.QuickBooks – ProAdvisor Certification.RA – Registered Architect.RCDD – Registered Communications Distribution Designer.RD – Registered Dietitian.RHCE – Red Hat Certified Engineer.RHIA – Registered Health Information Administrator.RHIT – Registered Health Information Technician.RN – Registered Nurse.RRT – Registered Respiratory Therapist.RSP – Registered Safety Professional.RYT – Registered Yoga Teacher.SAFe – Agilist.SAP – Certified Consultant.SCP – SHRM Senior Certified Professional.SHRM-CP – Certified Professional.SHRM-SCP – Senior Certified Professional.SIE – Securities Industry Essentials.SPHR – Senior Professional in HR.SSCP – Systems Security Practitioner.Series 7 – General Securities Representative.Series 66 – Uniform Combined State Law.Tableau – Desktop Specialist.TEFL – Teaching English Foreign Language.TESOL – Teaching English Other Languages.TIPS – Alcohol Server Certification.TOGAF – Enterprise Architecture.Teacher Certification – State License.UiPath – RPA Associate.Unity – Certified Programmer.USPAP – Real Estate Appraiser.USCG – Captain's License.UEFA – Coaching License.UX – NN/g Certification.VCP – VMware Certified Professional.VMCE – Veeam Certified Engineer.CVT – Certified Veterinary Technician.CRC – Certified Rehabilitation Counselor.Vendor Management – Professional Certification.WELL AP – Accredited Professional.WFR – Wilderness First Responder.WHMIS – Workplace Hazardous Materials Certification.WSET – Wine and Spirits.WCNA – Wireshark Certified Network Analyst.WEMT – Wilderness Emergency Medical Technician.X-Ray Tech – ARRT.XBRL – Certified Reporting Professional.Xactimate – Certified Estimator.Xero – Advisor Certification.XM – Experience Management Certification.Yellow Belt – Six Sigma.Yachtmaster – Offshore Certificate.YMCA – Personal Trainer Certification.Youth Mental Health First Aid.Yoga Alliance – RYT-200.Zabbix – Certified Specialist.Zachman – Certified Enterprise Architect.Zendesk – Certified Administrator.Zend – PHP Certification.Zscaler – Cloud Administrator`.split(
      `.`,
    ),
  H = Nt.indexOf(`Adamjee Government Science College`),
  Ft = Nt.slice(0, H),
  It = Nt.slice(H),
  Lt = {
    groups: [
      { label: `Universities`, customKind: `university`, options: Ft },
      { label: `Colleges`, customKind: `college`, options: It },
    ],
    rootCustomKind: `university / college`,
  };
function Rt({
  value: e,
  onChange: t,
  name: n,
  label: r,
  placeholder: i,
  required: a = !1,
  readOnly: o = !1,
  maxLength: s,
}) {
  let c = e
      ? e
          .split(`,`)
          .map((e) => e.trim())
          .filter(Boolean)
      : [],
    [l, u] = (0, R.useState)(``),
    d = (0, R.useRef)(null),
    f = c.join(`, `),
    p = s === void 0 ? void 0 : Math.max(0, s - (f ? f.length + 2 : 0)),
    m = f.length + (f && l ? 2 : 0) + l.length;
  (0, R.useEffect)(() => {
    document.activeElement === d.current &&
      d.current?.scrollIntoView({ block: `nearest`, inline: `nearest` });
  }, [e]);
  function h(e = l) {
    if (o) return f;
    let n = e
      .split(/[,\n]+/)
      .map((e) => e.trim())
      .filter(Boolean);
    if (!n.length) return (u(``), f);
    let r = [...c];
    n.forEach((e) => {
      if (s !== void 0) {
        let t = s - (r.length ? r.join(`, `).length + 2 : 0);
        if (t <= 0) return;
        let n = e.slice(0, t).trim();
        if (!n || r.some((e) => e.toLowerCase() === n.toLowerCase())) return;
        r.push(n);
      } else r.some((t) => t.toLowerCase() === e.toLowerCase()) || r.push(e);
    });
    let i = r.join(`, `);
    return (t(i), u(``), i);
  }
  return (0, L.jsxs)(L.Fragment, {
    children: [
      (0, L.jsxs)(`span`, {
        className: `dashboard-tools-input`,
        onClick: () => d.current?.focus(),
        onFocus: (e) => e.target.scrollIntoView({ block: `nearest`, inline: `nearest` }),
        onKeyDown: (e) => {
          if (e.nativeEvent.isComposing || ![`ArrowLeft`, `ArrowRight`].includes(e.key)) return;
          let t = Array.from(e.currentTarget.querySelectorAll(`.dashboard-tool-chip-remove`)),
            n = e.target;
          if (n === d.current) {
            if (
              e.key !== `ArrowLeft` ||
              d.current.selectionStart !== 0 ||
              d.current.selectionEnd !== 0 ||
              !t.length
            )
              return;
            (e.preventDefault(), t[t.length - 1].focus());
          } else {
            let r = t.indexOf(n);
            if (r < 0) return;
            e.preventDefault();
            let i = e.key === `ArrowLeft` ? r - 1 : r + 1;
            i >= t.length ? d.current?.focus() : t[Math.max(0, i)].focus();
          }
        },
        children: [
          c.map((e) =>
            (0, L.jsxs)(
              `span`,
              {
                className: `dashboard-tool-chip`,
                children: [
                  (0, L.jsx)(`span`, { title: e, children: e }),
                  (0, L.jsx)(`span`, {
                    role: `button`,
                    className: `dashboard-tool-chip-remove`,
                    "aria-label": `Remove ${e}`,
                    "aria-disabled": o || void 0,
                    tabIndex: o ? -1 : 0,
                    onMouseDown: (e) => {
                      (e.preventDefault(), e.stopPropagation());
                    },
                    onClick: (n) => {
                      (n.preventDefault(),
                        n.stopPropagation(),
                        o || (t(c.filter((t) => t !== e).join(`, `)), d.current?.focus()));
                    },
                    onKeyDown: (n) => {
                      o ||
                        ((n.key === `Enter` ||
                          n.key === ` ` ||
                          n.key === `Backspace` ||
                          n.key === `Delete`) &&
                          (n.preventDefault(),
                          n.stopPropagation(),
                          t(c.filter((t) => t !== e).join(`, `)),
                          d.current?.focus()));
                    },
                    children: `×`,
                  }),
                ],
              },
              e,
            ),
          ),
          (0, L.jsx)(`input`, {
            ref: d,
            name: `${n}.entry`,
            "aria-label": r,
            readOnly: o,
            tabIndex: o ? -1 : void 0,
            required: a && !e.trim(),
            value: l,
            placeholder: p === 0 ? `` : c.length ? `Add another...` : i,
            onChange: (e) => {
              let t = e.target.value;
              if (!e.nativeEvent.isComposing && /,$/.test(t)) h(t);
              else if (!e.nativeEvent.isComposing && t.includes(`,`)) {
                let e = t.split(`,`),
                  n = (e.pop() ?? ``).trimStart(),
                  r = h(e.join(`,`));
                if (s !== void 0) {
                  let e = Math.max(0, s - (r ? r.length + 2 : 0));
                  u(n.slice(0, e));
                } else u(n);
              } else u(p === void 0 ? t : t.slice(0, p));
            },
            onBlur: () => h(),
            onKeyDown: (e) => {
              !e.nativeEvent.isComposing && (e.key === `,` || e.key === `Enter`)
                ? (e.preventDefault(), h())
                : !o &&
                  e.key === `Backspace` &&
                  c.length > 0 &&
                  (!l ||
                    (e.currentTarget.selectionStart === 0 && e.currentTarget.selectionEnd === 0)) &&
                  (e.preventDefault(), t(c.slice(0, -1).join(`, `)));
            },
          }),
          (0, L.jsx)(`input`, { type: `hidden`, name: n, value: e, required: a }),
        ],
      }),
      s !== void 0 &&
        !o &&
        (0, L.jsxs)(`small`, { className: `dashboard-comma-count`, children: [m, `/`, s] }),
    ],
  });
}
function zt({ value: e, onChange: t, name: n, label: r }) {
  return (0, L.jsx)(`input`, {
    name: n,
    "aria-label": r,
    value: e
      .replace(/\s+/g, ``)
      .replace(/(\d)([A-Za-z])/g, `$1 $2`)
      .replace(/([A-Za-z])(\d)/g, `$1 $2`),
    placeholder: `e.g. 1 Year 2 Months`,
    onChange: (e) => {
      let n = e.currentTarget,
        r = n.value.replace(/\s+/g, ``),
        i = /^(\d*)(?:Years?(\d*)(?:Months?)?)?$/i.exec(r);
      if (!i) return;
      let a = i[1],
        o = i[2] || ``;
      if (o && Number(o) > 11) return;
      let s = n.value.slice(0, n.selectionStart || 0).replace(/\s+/g, ``),
        c = /years?/i.test(s),
        l = `${a ? a + (Number(a) === 1 ? ` Year` : ` Years`) : ``}${o ? ` ` + o + (Number(o) === 1 ? ` Month` : ` Months`) : ``}`,
        u = c
          ? a.length + (Number(a) === 1 ? 4 : 5) + (o ? 2 + o.length : 1)
          : s.replace(/\D/g, ``).length;
      (t(l),
        requestAnimationFrame(() => {
          document.activeElement === n && n.setSelectionRange(u, u);
        }));
    },
    onKeyDown: (t) => {
      let n = t.currentTarget;
      if (t.key === `Backspace` && n.selectionStart === n.selectionEnd) {
        let e = n.selectionStart || 0;
        for (let t of n.value.matchAll(/(\d+)\s*(Years?|Months?)/gi)) {
          let r = t.index + t[1].length;
          e > r && e <= t.index + t[0].length && n.setSelectionRange(r, r);
        }
      }
      let r = /^\d+\s*Years?/i.exec(n.value)?.[0].length;
      r &&
        (t.key === ` ` ||
          (t.key === `ArrowRight` && n.selectionStart === e.match(/^\d+/)?.[0].length)) &&
        (t.preventDefault(), n.setSelectionRange(r, r));
    },
  });
}
var U = () => ({ profession: ``, sector: ``, experience: `` });
function Bt(e) {
  try {
    let t = JSON.parse(e.professionEntries || `null`);
    if (
      Array.isArray(t) &&
      t.length &&
      t.every(
        (e) => e && [`profession`, `sector`, `experience`].every((t) => typeof e[t] == `string`),
      )
    )
      return W(t);
  } catch {}
  return [{ ...U(), profession: e.profession || `` }];
}
var Vt = [`Beginner`, `Intermediate`, `Advanced`, `Expert`],
  Ht = () => ({ skill: ``, tools: ``, practiced: ``, level: ``, company: `` });
function Ut(e) {
  try {
    let t = JSON.parse(e.skillEntries || `null`);
    if (
      Array.isArray(t) &&
      t.length &&
      t.every(
        (e) => e && [`skill`, `tools`, `practiced`, `level`].every((t) => typeof e[t] == `string`),
      )
    )
      return W(t.map((e) => ({ ...e, company: typeof e.company == `string` ? e.company : `` })));
  } catch {}
  return [{ ...Ht(), skill: e.skills || `` }];
}
var Wt = () => ({ responsibility: ``, details: `` });
function Gt(e) {
  try {
    let t = JSON.parse(e.expertiseEntries || `null`);
    if (
      Array.isArray(t) &&
      t.length &&
      t.every((e) => e && typeof e.responsibility == `string` && typeof e.details == `string`)
    )
      return W(t);
  } catch {}
  return [{ responsibility: e.expertise || ``, details: `` }];
}
function Kt(e) {
  return Gt(e);
}
var qt = () => ({ designation: ``, organization: ``, city: ``, from: ``, to: ``, expertise: `` });
function Jt(e) {
  try {
    let t = JSON.parse(e.experiences || `null`);
    if (
      Array.isArray(t) &&
      t.length &&
      t.every(
        (e) =>
          e &&
          [`designation`, `organization`, `city`, `from`, `to`].every(
            (t) => typeof e[t] == `string`,
          ),
      )
    )
      return W(
        t.map((e) => ({ ...e, expertise: typeof e.expertise == `string` ? e.expertise : `` })),
      );
  } catch {}
  return [{ ...qt(), designation: e.role || ``, organization: e.company || `` }];
}
function Yt(e, t) {
  let n = new Date(),
    r = t === `Present` ? `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, `0`)}` : t;
  if (!/^\d{4}-\d{2}$/.test(e) || !/^\d{4}-\d{2}$/.test(r) || r < e) return ``;
  let [i, a] = e.split(`-`).map(Number),
    [o, s] = r.split(`-`).map(Number),
    c = (o - i) * 12 + s - a,
    l = Math.floor(c / 12),
    u = c % 12;
  return [
    l ? l + (l === 1 ? ` year` : ` years`) : ``,
    u || !l ? u + (u === 1 ? ` month` : ` months`) : ``,
  ]
    .filter(Boolean)
    .join(`, `);
}
var Xt = () => ({ degree: ``, fieldOfStudy: ``, institution: ``, completionYear: `` });
function W(e) {
  let t = [...e];
  for (; t.length > 1 && Object.values(t[t.length - 1]).every((e) => !m(e).trim());) t.pop();
  return t.length ? t : e.slice(0, 1);
}
function Zt(e) {
  try {
    let t = JSON.parse(e.academics || `null`);
    if (
      Array.isArray(t) &&
      t.length &&
      t.every(
        (e) => e && [`degree`, `fieldOfStudy`, `institution`].every((t) => typeof e[t] == `string`),
      )
    )
      return W(
        t.map((t) => {
          let n = {
            degree: t.degree || ``,
            fieldOfStudy: t.fieldOfStudy || ``,
            institution: t.institution || ``,
            completionYear: t.completionYear || t.completionTo || t.completionFrom || ``,
          };
          return e.cvFetched === `true` ? Te(n) : n;
        }),
      );
  } catch {}
  return [
    {
      degree: e.degree || ``,
      fieldOfStudy: e.fieldOfStudy || ``,
      institution: e.institution || ``,
      completionYear: e.graduationYear || ``,
    },
  ];
}
function Qt() {
  try {
    let e = JSON.parse(localStorage.getItem(`hrwala-candidate-draft`) || `{}`);
    return le(e && typeof e == `object` && !Array.isArray(e) ? e : {});
  } catch {
    return {};
  }
}
function $t(e) {
  if (e.profileComplete !== `true` || !e.email) return !1;
  try {
    let t = new URL(`https://tuoefnaaroqhguyuwson.supabase.co`).hostname.split(`.`)[0],
      n = JSON.parse(localStorage.getItem(`sb-${t}-auth-token`) || `null`);
    return !!n?.user?.email && n.user.email.toLowerCase() === e.email.toLowerCase();
  } catch {
    return !1;
  }
}
function en(e) {
  if (e === `Present`) return `Present`;
  if (!/^\d{4}-\d{2}$/.test(e)) return ``;
  let [t, n] = e.split(`-`).map(Number);
  return n < 1 || n > 12
    ? ``
    : new Intl.DateTimeFormat(`en`, { month: `short`, year: `numeric`, timeZone: `UTC` }).format(
        new Date(Date.UTC(t, n - 1, 1)),
      );
}
function tn({ label: e, name: t, value: n, minimum: r, readOnly: i = !1, onChange: a }) {
  return (0, L.jsxs)(`label`, {
    className: `dashboard-field dashboard-month-field`,
    children: [
      (0, L.jsx)(`span`, { children: e }),
      (0, L.jsx)(de, {
        monthOnly: !0,
        name: t,
        label: e,
        value: n,
        min: r || `1900-01`,
        max: `${new Date().getFullYear() + 1}-12`,
        readOnly: i,
        onChange: a,
      }),
    ],
  });
}
function G() {
  let n = Be(`candidate`),
    r = Qt(),
    [i, a] = (0, R.useState)(r),
    s = i.profileComplete === `true`,
    [c, g] = (0, R.useState)(() => new URLSearchParams(window.location.search).get(`ticket`) || ``),
    [v, ee] = (0, R.useState)(() => {
      let e = At(window.location.search);
      return e >= 4 || r.profileComplete === `true` ? e : 0;
    });
  (0, R.useEffect)(() => {
    let e = () => {
        let e = new URLSearchParams(window.location.search);
        g(e.get(`ticket`) || ``);
        let t = At(window.location.search);
        if (Qt().profileComplete !== `true` && t > 0 && t < 4) {
          if ((ee(0), e.has(`tab`))) {
            let e = new URL(window.location.href);
            (e.searchParams.delete(`tab`),
              history.replaceState({}, ``, e.pathname + e.search + e.hash));
          }
        } else if ((ee(t), Qt().profileComplete === `true`)) {
          let e = t === 0 && history.state?.hrwalaProfileEdit === !0;
          (e
            ? sessionStorage.setItem(`hrwala-profile-mode`, `edit`)
            : sessionStorage.removeItem(`hrwala-profile-mode`),
            x(!e),
            q(``));
        }
      },
      t = At(window.location.search);
    if (!s && new URLSearchParams(window.location.search).has(`tab`) && t > 0 && t < 4) {
      let e = new URL(window.location.href);
      (e.searchParams.delete(`tab`), history.replaceState({}, ``, e.pathname + e.search + e.hash));
    }
    return (
      window.addEventListener(`popstate`, e), () => window.removeEventListener(`popstate`, e)
    );
  }, [s]);
  function te(e) {
    if (e >= Ot.length || (!s && e > 0 && e < 4) || e === v) return;
    let t = new URL(window.location.href);
    (e !== 7 && t.searchParams.delete(`ticket`),
      e === 10
        ? t.searchParams.set(`tab`, `notifications`)
        : e === 9
          ? t.searchParams.set(`tab`, `connections`)
          : e === 8
            ? t.searchParams.set(`tab`, `communities`)
            : e === 7
              ? t.searchParams.set(`tab`, `help`)
              : e === 6
                ? t.searchParams.set(`tab`, `feedback`)
                : e === 5
                  ? t.searchParams.set(`tab`, `privacy`)
                  : e === 4
                    ? t.searchParams.set(`tab`, `settings`)
                    : e === 3
                      ? t.searchParams.set(`tab`, `messages`)
                      : e === 2
                        ? t.searchParams.set(`tab`, `jobs`)
                        : e === 1
                          ? t.searchParams.set(`tab`, `cv`)
                          : e === -1
                            ? t.searchParams.set(`tab`, `dashboard`)
                            : t.searchParams.set(`tab`, `profile`),
      history.pushState({}, ``, t.pathname + t.search + t.hash),
      ee(e),
      e === 0 && Tn(),
      H.current && (H.current.open = !1));
  }
  let [y, x] = (0, R.useState)(
      () =>
        r.profileComplete === `true` && sessionStorage.getItem(`hrwala-profile-mode`) !== `edit`,
    ),
    ie = !y && sessionStorage.getItem(`hrwala-profile-mode`) === `edit`,
    [ae, oe] = (0, R.useState)(() => $t(r)),
    [se, ce] = (0, R.useState)(``),
    [T, E] = (0, R.useState)(``),
    [D, O] = (0, R.useState)(``),
    [fe, A] = (0, R.useState)(``),
    [j, ye] = (0, R.useState)(null),
    M = j !== null,
    [be, N] = (0, R.useState)(``),
    P = (0, R.useRef)(``),
    [Se, Ce] = (0, R.useState)(null),
    [Te, I] = (0, R.useState)(``),
    [ke, je] = (0, R.useState)(!1),
    [Re, Ge] = (0, R.useState)(!1),
    [Ke, rt] = (0, R.useState)(null),
    [at, lt] = (0, R.useState)(``),
    [ut, dt] = (0, R.useState)(!1),
    [ft, mt] = (0, R.useState)(!1),
    [ht, gt] = (0, R.useState)(!1),
    [_t, vt] = (0, R.useState)(null),
    z = (0, R.useRef)(null),
    B = (0, R.useRef)(null),
    V = (0, R.useRef)(v);
  V.current = v;
  let Ct = (0, R.useRef)(() => {});
  (0, R.useEffect)(() => {
    document.querySelector(`.dashboard-content-transition`)?.scrollTo({ top: 0, behavior: `auto` });
  }, [v]);
  let H = (0, R.useRef)(null),
    Ft = (0, R.useRef)(null),
    It = (0, R.useRef)(null);
  ((0, R.useEffect)(() => {
    Ct.current();
  }, [v]),
    (0, R.useEffect)(() => {
      let e = !0,
        t = !1,
        n = !1;
      async function r() {
        if (t) n = !0;
        else {
          t = !0;
          try {
            let {
                data: { user: t },
              } = await F.auth.getUser(),
              n = t?.id || ``;
            if (!e || !n) return;
            let [r, i] = await Promise.all([l(), d().catch(() => [])]),
              a = await $e(r.map((e) => e.id));
            if (!e) return;
            let o = `hrwala-candidate-jobs-seen:${n}`,
              s = await nt().catch(() => null);
            if (!e) return;
            let c = (s && i.find((e) => e.record && f(e.record, s))?.id) || ``,
              u = {};
            for (let e of r) u[e.id] = e.status;
            if (V.current === 2)
              (localStorage.setItem(o, JSON.stringify({ statuses: u, latestJobId: c })), dt(!1));
            else {
              let e = null;
              try {
                let t = localStorage.getItem(o);
                t && (e = JSON.parse(t));
              } catch {}
              if (!e)
                (localStorage.setItem(o, JSON.stringify({ statuses: u, latestJobId: c })), dt(!1));
              else {
                let t = r.some(
                    (t) =>
                      e.statuses && e.statuses[t.id] !== void 0 && e.statuses[t.id] !== t.status,
                  ),
                  n = !!(c && e.latestJobId && c !== e.latestJobId);
                dt(t || n);
              }
            }
            let p = {};
            try {
              p = JSON.parse(localStorage.getItem(`hrwala-read-messages`) || `{}`);
            } catch {}
            let m = new Map();
            for (let e of a) m.set(e.applicationId, e);
            let h = !1;
            for (let [e, t] of m)
              if (Ae(t, n, p)) {
                h = !0;
                break;
              }
            mt(h);
            let g = new Set(a.map((e) => e.id));
            if (!z.current) z.current = g;
            else {
              let t = new Set(z.current);
              for (let e of g) z.current.add(e);
              let i = et(n),
                o = a.filter(
                  (e) =>
                    !t.has(e.id) &&
                    e.senderId !== n &&
                    !i.has(e.id) &&
                    e.createdAt > (p[e.applicationId] || ``) &&
                    tt(e.createdAt),
                ),
                s = o[o.length - 1],
                c = Ie();
              if (s && V.current !== 3 && c.messages && c.conversationNotifications) {
                Ze(n, s.id);
                let t = r.find((e) => e.id === s.applicationId),
                  i = await ge(n, s.applicationId, s.senderId, t?.companyName || ``);
                if (!e) return;
                (vt({ id: s.id, senderName: t?.companyName || `Employer`, photoUrl: i || void 0 }),
                  pe(`candidate`, `messages`));
              }
            }
          } catch {
          } finally {
            ((t = !1), n && e && ((n = !1), r()));
          }
        }
      }
      ((Ct.current = () => {
        r();
      }),
        r());
      let i = Qe(() => void r()),
        a = () => void r(),
        o = window.setInterval(() => {
          document.hidden || r();
        }, 3e4);
      window.addEventListener(b, a);
      let s = (e) => {
        let t = e.detail;
        (t?.mode === `candidate` && typeof t.unread == `boolean` && mt(t.unread), a());
      };
      return (
        window.addEventListener(`hrwala-messages-read`, s),
        window.addEventListener(`focus`, a),
        () => {
          ((e = !1),
            clearInterval(o),
            i(),
            window.removeEventListener(b, a),
            window.removeEventListener(`hrwala-messages-read`, s),
            window.removeEventListener(`focus`, a));
        }
      );
    }, []),
    (0, R.useEffect)(() => {
      let e = !0;
      async function t() {
        try {
          let t = await Je();
          if (!e) return;
          gt(Ye(t));
          let n = {};
          for (let e of t) e.lastSender === `admin` && (n[e.id] = e.lastMessageAt);
          if (!B.current) B.current = n;
          else {
            let e = B.current;
            B.current = n;
            let r = t.find((t) => t.lastSender === `admin` && Xe(t) && e[t.id] !== t.lastMessageAt);
            r &&
              V.current !== 7 &&
              (vt({
                id: `support-${r.id}-${r.lastMessageAt}`,
                senderName: `HRwala Support`,
                action: `replied to your query`,
                targetSection: 7,
              }),
              pe(`candidate`, `messages`));
          }
        } catch {}
      }
      t();
      let n = qe(() => void t());
      return () => {
        ((e = !1), n());
      };
    }, []),
    (0, R.useEffect)(() => {
      function e(e) {
        e.target instanceof Node &&
          !H.current?.contains(e.target) &&
          H.current &&
          (H.current.open = !1);
      }
      function t(e) {
        e.key === `Escape` &&
          H.current?.open &&
          ((H.current.open = !1), H.current.querySelector(`summary`)?.focus());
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
    (0, R.useEffect)(() => {
      let e = !0;
      return (
        u().then(async (t) => {
          if (e) {
            if (t) {
              let n = await ne(t, `candidate`);
              if (!e) return;
              if (!n.ok) {
                (history.replaceState({}, ``, n.redirectTo),
                  window.setTimeout(() => window.dispatchEvent(new PopStateEvent(`popstate`)), 0));
                return;
              }
              try {
                let n = t.email || ``,
                  r = Qt(),
                  i = r.email?.toLowerCase() === n.toLowerCase() ? r : {},
                  o = await He(t.id);
                if (!e) return;
                let s = o?.payload || i,
                  c = le({
                    ...s,
                    fullName:
                      s.fullName ||
                      String(t.user_metadata?.full_name || t.user_metadata?.name || ``),
                    email: n,
                  });
                if (o?.photo_data?.startsWith(`data:image/`))
                  try {
                    let e = S(o.photo_data, `profile-photo`);
                    e && (await me(n, e));
                  } catch {}
                if (!e) return;
                (localStorage.setItem(`hrwala-candidate-draft`, JSON.stringify(c)),
                  W(c),
                  a(c),
                  nn(Zt(c)),
                  rn(Zt({ academics: c.certifications || `` })),
                  on(Bt(c)),
                  pn(Jt(c)),
                  fn(Kt(c)),
                  un(Ut(c)),
                  o?.photo_data && E(o.photo_data));
                let l = c.profileComplete === `true`;
                if (
                  (x(l),
                  sessionStorage.removeItem(`hrwala-profile-mode`),
                  !i.email && !l && (sessionStorage.removeItem(`hrwala-onboarding-step`), yn(0)),
                  l && !o?.payload?.profileComplete)
                ) {
                  let e = await _(n);
                  await We(c, e ? await w(e) : ``);
                }
                if (!e) return;
                (oe(!0), window.dispatchEvent(new CustomEvent(`hrwala-profile-updated`)));
              } catch (t) {
                if (e) {
                  let e =
                    t instanceof Error && !/failed to fetch/i.test(t.message)
                      ? t.message
                      : `Unable to load your profile right now. Please check your connection and try again.`;
                  ce(e);
                }
              }
            } else
              re() ||
                (history.replaceState({}, ``, `/login?intent=find`),
                window.setTimeout(() => window.dispatchEvent(new PopStateEvent(`popstate`)), 0));
          }
        }),
        () => {
          e = !1;
        }
      );
    }, []));
  let [U, W] = (0, R.useState)(r);
  (0, R.useEffect)(() => {
    let e = !0;
    (O(``),
      A(``),
      F.auth
        .getSession()
        .then(({ data: { session: e } }) => (e?.user.email ? St(e.user.email) : void 0))
        .then((t) => {
          e &&
            t &&
            (P.current && URL.revokeObjectURL(P.current),
            (P.current = ``),
            O(t.url),
            A(t.name),
            N(``));
        })
        .catch((t) => {
          e &&
            N(
              t instanceof Error
                ? t.message
                : `Your saved video could not be loaded. Please try again.`,
            );
        }));
    let t = window.setInterval(() => {
      U.email &&
        St(U.email)
          .then((t) => {
            e && (O(t?.url || ``), A(t?.name || ``));
          })
          .catch(() => {});
    }, 27e5);
    return () => {
      ((e = !1),
        window.clearInterval(t),
        P.current && URL.revokeObjectURL(P.current),
        (P.current = ``));
    };
  }, [U.email]);
  let [G, nn] = (0, R.useState)(() => Zt(r)),
    [K, rn] = (0, R.useState)(() =>
      Zt({
        academics: r.certifications || ``,
        degree: r.certification || ``,
        fieldOfStudy: r.certificationField || ``,
        institution: r.certificationProvider || ``,
        graduationYear: r.certificationYear || ``,
      }),
    ),
    [an, on] = (0, R.useState)(() => Bt(r)),
    [sn, q] = (0, R.useState)(``),
    [cn, ln] = (0, R.useState)(!1),
    [J, un] = (0, R.useState)(() => Ut(r)),
    [dn, fn] = (0, R.useState)(() => Kt(r)),
    [Y, pn] = (0, R.useState)(() => Jt(r)),
    mn = we(U),
    hn = mn.length > 0 || !!U.cvSections,
    X = [...Dt, ...(hn ? [`From Your CV`] : [])];
  function gn(e) {
    W((t) => ({ ...t, cvSections: JSON.stringify(e) }));
  }
  let [_n, vn] = (0, R.useState)({}),
    [Z, yn] = (0, R.useState)(() => {
      let e = Number(sessionStorage.getItem(`hrwala-onboarding-step`));
      return !Number.isInteger(e) || e < 0 ? 0 : Math.min(e, X.length - 1);
    }),
    Q = (e, t) => e !== (_n[Z] ?? t - 1),
    bn = () => {
      let e = Sn(Z);
      e ? q(e) : (q(``), vn((e) => ({ ...e, [Z]: -1 })));
    },
    xn = (e) => {
      (vn((t) => ({ ...t, [Z]: e })),
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            let t = document.querySelector(`.dashboard-step-content .dashboard-academic-entries`)
              ?.children[e];
            t &&
              (t.scrollIntoView({ block: `start`, behavior: `smooth` }),
              t
                .querySelector(`input:not([type=hidden]):not([readonly])`)
                ?.focus({ preventScroll: !0 }));
          }),
        ));
    };
  ((0, R.useEffect)(() => {
    let e = { 1: Y.length, 2: G.length, 3: K.length, 4: J.length, 5: dn.length },
      t = Z === 1 ? [1, 5] : [Z];
    vn((n) => {
      let r = n;
      for (let i of t) {
        let t = e[i],
          a = n[i];
        t && a !== void 0 && a >= t && (r = { ...r, [i]: t - 1 });
      }
      return r;
    });
  }, [Z, G.length, K.length, Y.length, dn.length, J.length, an.length, _n]),
    (0, R.useEffect)(() => {
      let e = !0;
      return (
        E(``),
        lt(``),
        rt(null),
        U.email &&
          _(`profile-original:${U.email}`)
            .then((e) => (e ? w(e) : ``))
            .then((t) => {
              e && lt(t);
            })
            .catch(() => {}),
        U.email &&
          _(U.email)
            .then((e) => (e ? w(e) : ``))
            .then((t) => {
              e && E(t);
            })
            .catch(() => {}),
        () => {
          e = !1;
        }
      );
    }, [U.email]),
    (0, R.useLayoutEffect)(() => {
      let e = Ft.current,
        t = It.current;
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
    }, [v]));
  function Sn(e) {
    if (e === 0) {
      if (!U.fullName?.trim()) return `Please enter your full name.`;
      if (!Le(U.contact || ``)) return `Please enter a valid international contact number.`;
      if (!Le(U.whatsapp || ``)) return `Please enter a valid international WhatsApp number.`;
      let e = o(U.email || ``, `candidate`);
      return e.ok
        ? U.city?.trim()
          ? /^\d{5}-\d{7}-\d$/.test(C(U.cnic || ``))
            ? U.gender?.trim()
              ? !U.dob?.trim() || !he(U.dob || ``)
                ? `Please enter a valid date of birth.`
                : T
                  ? null
                  : `Please upload your profile picture before continuing.`
              : `Please select your gender.`
            : `Please enter a valid 13-digit CNIC.`
          : `Please select Address 1.`
        : e.message;
    }
    if (e === 1) {
      if (Y.some((e) => e.from && e.to && e.to !== `Present` && e.to < e.from))
        return `Experience end date must be on or after the start date.`;
      for (let e = 0; e < Y.length; e++) {
        let n = dn[e],
          r = n
            ? [n.responsibility, n.details].filter(Boolean).join(`
`)
            : ``,
          i = m(r).length;
        if (i > 3e3) {
          let e = i - t;
          return `Responsibilities exceed ${t} characters. Please remove ${e} ${e === 1 ? `character` : `characters`}.`;
        }
      }
    }
    return null;
  }
  let Cn = 0;
  for (; Cn < X.length && Sn(Cn) === null;) Cn++;
  async function wn(e, t = {}) {
    if ((e?.preventDefault(), cn)) return;
    let n = bt(U.city || ``) || bt(U.address2 || ``);
    if (n) {
      (q(n), yn(0));
      return;
    }
    let r = t.allowIncomplete ? null : Sn(Z);
    if (r) {
      Z === 0 && !T ? I(r) : q(r);
      return;
    }
    if (!t.allowIncomplete && (ie || Z === X.length - 1))
      for (let e = 0; e < X.length; e++) {
        let t = Sn(e);
        if (t) {
          (yn(e),
            sessionStorage.setItem(`hrwala-onboarding-step`, String(e)),
            e === 0 && !T ? I(t) : q(t),
            window.scrollTo({ top: 0, behavior: `smooth` }));
          return;
        }
      }
    let o = le({
        ...U,
        profileComplete: ie || Z === X.length - 1 ? `true` : U.profileComplete || ``,
        academics: JSON.stringify(G),
        certifications: JSON.stringify(K),
        experiences: JSON.stringify(Y),
        expertiseEntries: JSON.stringify(dn),
        skillEntries: JSON.stringify(J),
        professionEntries: JSON.stringify(an),
      }),
      s = T;
    ln(!0);
    try {
      Se &&
        o.email &&
        (je(!0),
        await me(o.email, Se).catch(() => {}),
        Ke && (await me(`profile-original:${o.email}`, Ke).catch(() => {})),
        (s = await w(Se)),
        E(s),
        Ce(null));
      try {
        localStorage.setItem(`hrwala-candidate-draft`, JSON.stringify(o));
      } catch {}
    } catch {
      (q(`Your changes could not be saved. Please free up browser storage and try again.`), ln(!1));
      return;
    } finally {
      je(!1);
    }
    (a(o), W(o));
    try {
      (await We(o, s), Z === 0 && o.whatsapp !== i.whatsapp && (await it(o.whatsapp || ``)));
    } catch (e) {
      (q(e instanceof Error ? e.message : `Unable to save your profile online. Please try again.`),
        ln(!1));
      return;
    }
    if ((ln(!1), t.navigateTo !== void 0 || (!ie && Z < X.length - 1))) {
      let e = t.navigateTo ?? Z + 1;
      (q(``), yn(e), sessionStorage.setItem(`hrwala-onboarding-step`, String(e)));
    } else
      (window.dispatchEvent(new CustomEvent(`hrwala-profile-updated`)),
        sessionStorage.removeItem(`hrwala-profile-mode`),
        history.replaceState({ ...history.state, hrwalaProfileEdit: !1 }, ``, window.location.href),
        x(!0));
    window.scrollTo({ top: 0, behavior: `smooth` });
  }
  function Tn() {
    i.profileComplete === `true` &&
      (sessionStorage.removeItem(`hrwala-profile-mode`),
      history.replaceState({ ...history.state, hrwalaProfileEdit: !1 }, ``, window.location.href),
      x(!0),
      H.current && (H.current.open = !1),
      window.scrollTo({ top: 0, behavior: `smooth` }));
  }
  function En() {
    (history.replaceState({ ...history.state, hrwalaProfileEdit: !1 }, ``, window.location.href),
      history.pushState({ ...history.state, hrwalaProfileEdit: !0 }, ``, window.location.href),
      sessionStorage.setItem(`hrwala-profile-mode`, `edit`),
      x(!1),
      An(0),
      window.scrollTo({ top: 0, behavior: `smooth` }));
  }
  async function Dn(t) {
    if (t) {
      if ((I(``), !t.type.startsWith(`image/`) || t.size > 4194304))
        I(`Choose an image no larger than 4 MB.`);
      else if (!U.email) I(`Enter your email address before uploading a picture.`);
      else {
        je(!0);
        try {
          let n = await e(t);
          (rt(t), lt(await w(t)));
          let r = await w(n);
          (E(r),
            Ce(n),
            U.profileComplete === `true` &&
              We(U, r).catch(() =>
                I(`Your picture could not be synced online. Please try again.`),
              ));
        } catch {
          I(`Your picture could not be loaded. Please try again.`);
        } finally {
          je(!1);
        }
      }
    }
  }
  async function On() {
    if (!M) {
      (N(``), ye(`deleting`));
      try {
        (await Tt(U.email),
          P.current && URL.revokeObjectURL(P.current),
          (P.current = ``),
          O(``),
          A(``));
      } catch (e) {
        N(e instanceof Error ? e.message : `Your video could not be removed. Please try again.`);
      } finally {
        ye(null);
      }
    }
  }
  async function kn(e) {
    if (e && !M) {
      if ((N(``), !U.email)) N(`Enter your email address before uploading a video.`);
      else {
        ye(`uploading`);
        try {
          (await wt(U.email, e),
            P.current && URL.revokeObjectURL(P.current),
            (P.current = URL.createObjectURL(e)),
            O(P.current),
            A(e.name));
        } catch (e) {
          N(e instanceof Error ? e.message : `Your video could not be saved. Please try again.`);
        } finally {
          ye(null);
        }
      }
    }
  }
  async function An(e) {
    e < 0 ||
      e >= X.length ||
      (!s && e > Cn
        ? q(`Please complete all required fields in the current step before continuing.`)
        : e === Z + 1
          ? await wn(void 0, { allowIncomplete: !0, navigateTo: e })
          : (q(``), yn(e), sessionStorage.setItem(`hrwala-onboarding-step`, String(e))));
  }
  function $(e, t, n = `text`, r = ``) {
    if (e === `city`)
      return (0, L.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, L.jsx)(`span`, { children: t }),
          (0, L.jsx)(h, {
            name: `city`,
            label: t,
            value: U.city || ``,
            options: _e,
            placeholder: `Select or type address 1`,
            required: !0,
            customLabel: `address 1`,
            onChange: (e) => W((t) => ({ ...t, city: e })),
          }),
          bt(U.city || ``) &&
            (0, L.jsx)(`small`, {
              role: `alert`,
              style: { color: `#c62828` },
              children: bt(U.city || ``),
            }),
        ],
      });
    if (e === `address2`)
      return (0, L.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, L.jsx)(`span`, { children: t }),
          (0, L.jsx)(h, {
            name: `address2`,
            label: t,
            value: U.address2 || ``,
            options: _e,
            placeholder: `Select or type address 2`,
            customLabel: `address 2`,
            onChange: (e) => W((t) => ({ ...t, address2: e })),
          }),
          bt(U.address2 || ``) &&
            (0, L.jsx)(`small`, {
              role: `alert`,
              style: { color: `#c62828` },
              children: bt(U.address2 || ``),
            }),
        ],
      });
    if (e === `gender`)
      return (0, L.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, L.jsx)(`span`, { children: t }),
          (0, L.jsx)(h, {
            name: `gender`,
            label: `Gender`,
            value: U.gender || ``,
            options: [`Male`, `Female`, `Prefer not to say`],
            placeholder: `Select or type gender`,
            required: !0,
            customLabel: `gender`,
            onChange: (e) => W((t) => ({ ...t, gender: e })),
          }),
        ],
      });
    if (e === `maritalStatus`)
      return (0, L.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, L.jsx)(`span`, { children: t }),
          (0, L.jsx)(h, {
            name: `maritalStatus`,
            label: `Marital Status`,
            value: U.maritalStatus || ``,
            options: xe,
            placeholder: `Select or type marital status`,
            customLabel: `marital status`,
            onChange: (e) => W((t) => ({ ...t, maritalStatus: e })),
          }),
        ],
      });
    if (e === `dependents`)
      return (0, L.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, L.jsx)(`span`, { children: t }),
          (0, L.jsx)(`input`, {
            name: `dependents`,
            type: `text`,
            inputMode: `numeric`,
            maxLength: 2,
            value: U.dependents || ``,
            placeholder: r || `Enter number of dependents`,
            onChange: (e) => {
              let t = e.target.value.replace(/\D/g, ``).slice(0, 2);
              W((e) => ({ ...e, dependents: t }));
            },
          }),
        ],
      });
    if (e === `whatsapp`)
      return (0, L.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, L.jsx)(`span`, { children: t }),
          (0, L.jsx)(Pe, {
            name: `whatsapp`,
            value: U.whatsapp || ``,
            country: ve(U.whatsapp || ``, U.whatsappCountry || U.country || `PK`),
            required: !0,
            placeholder: `+92 300 1234567`,
            onChange: (e, t) => W((n) => ({ ...n, whatsapp: e, whatsappCountry: t })),
          }),
        ],
      });
    if (e === `contact`)
      return (0, L.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, L.jsx)(`span`, { children: t }),
          (0, L.jsx)(Pe, {
            name: `contact`,
            value: U.contact || ``,
            country: ve(U.contact || ``, U.contactCountry || U.country || `PK`),
            required: !0,
            placeholder: `+92 300 1234567`,
            onChange: (e, t) => W((n) => ({ ...n, contact: e, contactCountry: t })),
          }),
        ],
      });
    let i = e === `contact`,
      a = e === `cnic`,
      o = e === `dob`,
      s = e === `age`;
    return o
      ? (0, L.jsxs)(`label`, {
          className: `dashboard-field`,
          children: [
            (0, L.jsx)(`span`, { children: t }),
            (0, L.jsx)(de, {
              name: e,
              label: t,
              value: U.dob || ``,
              min: `1900-01-01`,
              max: k(),
              required: !0,
              onChange: (e) => W((t) => ({ ...t, dob: e })),
            }),
          ],
        })
      : (0, L.jsxs)(`label`, {
          className: `dashboard-field`,
          children: [
            (0, L.jsx)(`span`, { children: t }),
            (0, L.jsx)(`input`, {
              name: e,
              type: o ? `date` : n,
              value: s ? he(U.dob || ``) : U[e] || ``,
              placeholder: s ? `Calculated from date of birth` : r,
              inputMode: i || a ? `numeric` : void 0,
              maxLength: i ? 16 : a ? 15 : void 0,
              pattern: i ? `[0-9]{4} [0-9]{7}` : a ? `[0-9]{5}-[0-9]{7}-[0-9]` : void 0,
              title: i
                ? `Enter an 11-digit phone number.`
                : a
                  ? `Enter your 13-digit CNIC.`
                  : void 0,
              min: o ? `1900-01-01` : void 0,
              max: o ? k() : void 0,
              readOnly: s,
              required: !s,
              onKeyDown: (e) => {
                if (!i && !a) return;
                let t = e.currentTarget,
                  n = t.selectionStart;
                e.key === `Backspace` &&
                  n &&
                  n === t.selectionEnd &&
                  /[ -]/.test(t.value[n - 1]) &&
                  t.setSelectionRange(Math.max(0, n - 2), n);
              },
              onChange: (t) => {
                let n = t.currentTarget,
                  r = n.value,
                  s = n.selectionStart,
                  c = s === null ? 0 : r.slice(0, s).replace(/\D/g, ``).length,
                  l = a ? C(r) : r;
                (W((t) => ({ ...t, [e]: l, ...(o ? { age: he(l) } : {}) })),
                  (i || a) &&
                    s !== null &&
                    requestAnimationFrame(() => {
                      let e = 0,
                        t = 0;
                      for (; e < l.length && t < c;) (/\d/.test(l[e]) && t++, e++);
                      document.activeElement === n && n.setSelectionRange(e, e);
                    }));
              },
            }),
          ],
        });
  }
  return (0, L.jsxs)(`div`, {
    className: `candidate-dashboard${v === 1 ? ` is-cv` : v === 2 ? ` is-jobs` : v === 3 ? ` is-messages` : ``}${y ? ` is-profile-summary` : ``}`,
    "data-dashboard-section":
      v === 10
        ? `notifications`
        : v === 1
          ? `cv`
          : v === 2
            ? `jobs`
            : v === 3
              ? `messages`
              : v === 4
                ? `settings`
                : v === 5
                  ? `privacy`
                  : v === 6
                    ? `feedback`
                    : v === 7
                      ? `help`
                      : v === 8
                        ? `communities`
                        : v === 9
                          ? `connections`
                          : `profile`,
    children: [
      (0, L.jsx)(`div`, {
        className: `design-page dashboard-shared-header`,
        children: (0, L.jsx)(p, { logoSrc: `${Et}dashboard-logo.png` }),
      }),
      (0, L.jsxs)(`main`, {
        className: `dashboard-shell`,
        children: [
          (0, L.jsxs)(`aside`, {
            className: `dashboard-sidebar`,
            children: [
              (0, L.jsx)(`div`, {
                className: `dashboard-sidebar-heading`,
                children: (0, L.jsx)(`h1`, { children: `My Dashboard` }),
              }),
              (0, L.jsxs)(`details`, {
                className: `dashboard-mobile-navigation`,
                ref: H,
                children: [
                  (0, L.jsxs)(`summary`, {
                    children: [
                      (0, L.jsx)(`span`, {
                        className: `dashboard-menu-current`,
                        children: (0, L.jsx)(`strong`, {
                          children: v === -1 ? `Dashboard` : Ot[v],
                        }),
                      }),
                      (0, L.jsx)(`svg`, {
                        className: `dashboard-menu-chevron`,
                        "aria-hidden": `true`,
                        viewBox: `0 0 24 24`,
                        fill: `none`,
                        stroke: `currentColor`,
                        strokeWidth: `2`,
                        children: (0, L.jsx)(`path`, { d: `m6 9 6 6 6-6` }),
                      }),
                    ],
                  }),
                  (0, L.jsx)(`div`, {
                    className: `dashboard-menu-panel`,
                    children: kt.map((e) => {
                      let t = Ot[e],
                        r = !s && e > 0 && e < 4,
                        i =
                          (e === 10 && n.unread) ||
                          (e === 2 && ut) ||
                          (e === 3 && ft) ||
                          (e === 7 && ht);
                      return (0, L.jsxs)(
                        `button`,
                        {
                          type: `button`,
                          disabled: r,
                          title: r ? `Complete Create Profile to unlock` : t,
                          "aria-label": t,
                          className: e === v ? `is-active` : ``,
                          "aria-current": e === v ? `page` : void 0,
                          onClick: () => te(e),
                          children: [
                            (0, L.jsxs)(`span`, {
                              className: `dashboard-nav-label`,
                              children: [
                                (0, L.jsx)(Ve, { item: t }),
                                (0, L.jsx)(`span`, { children: t }),
                                i &&
                                  (0, L.jsx)(`span`, {
                                    className: `dashboard-nav-dot`,
                                    "aria-label": `New activity`,
                                  }),
                              ],
                            }),
                            e === v
                              ? (0, L.jsx)(`span`, {
                                  className: `dashboard-menu-check`,
                                  "aria-hidden": `true`,
                                  children: `✓`,
                                })
                              : r
                                ? (0, L.jsxs)(`svg`, {
                                    className: `dashboard-lock-icon`,
                                    "aria-hidden": `true`,
                                    viewBox: `0 0 16 16`,
                                    fill: `none`,
                                    stroke: `currentColor`,
                                    strokeWidth: `1.4`,
                                    children: [
                                      (0, L.jsx)(`rect`, {
                                        x: `3.5`,
                                        y: `7`,
                                        width: `9`,
                                        height: `7`,
                                        rx: `1.5`,
                                      }),
                                      (0, L.jsx)(`path`, { d: `M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7` }),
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
              (0, L.jsxs)(`nav`, {
                id: `candidate-sidebar-nav`,
                "aria-label": `Dashboard navigation`,
                ref: Ft,
                children: [
                  (0, L.jsx)(`span`, {
                    className: `dashboard-sidebar-indicator`,
                    ref: It,
                    "aria-hidden": `true`,
                  }),
                  kt.map((e) => {
                    let t = Ot[e],
                      r = !s && e > 0 && e < 4,
                      i =
                        (e === 10 && n.unread) ||
                        (e === 2 && ut) ||
                        (e === 3 && ft) ||
                        (e === 7 && ht);
                    return (0, L.jsxs)(
                      `button`,
                      {
                        type: `button`,
                        className: e === v ? `is-active` : ``,
                        "aria-current": e === v ? `page` : void 0,
                        disabled: r,
                        title: r ? `Complete Create Profile to unlock` : t,
                        "aria-label": t,
                        onClick: r ? void 0 : () => te(e),
                        children: [
                          (0, L.jsxs)(`span`, {
                            className: `dashboard-nav-label`,
                            children: [
                              (0, L.jsx)(Ve, { item: t }),
                              (0, L.jsx)(`span`, { children: t }),
                              i &&
                                (0, L.jsx)(`span`, {
                                  className: `dashboard-nav-dot`,
                                  "aria-label": `New activity`,
                                }),
                            ],
                          }),
                          r
                            ? (0, L.jsxs)(`svg`, {
                                className: `dashboard-lock-icon`,
                                "aria-hidden": `true`,
                                viewBox: `0 0 16 16`,
                                fill: `none`,
                                stroke: `currentColor`,
                                strokeWidth: `1.4`,
                                children: [
                                  (0, L.jsx)(`rect`, {
                                    x: `3.5`,
                                    y: `7`,
                                    width: `9`,
                                    height: `7`,
                                    rx: `1.5`,
                                  }),
                                  (0, L.jsx)(`path`, { d: `M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7` }),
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
          (0, L.jsxs)(`div`, {
            className: `dashboard-content-transition`,
            "data-section": v,
            children: [
              (0, L.jsx)(xt, {}),
              (0, L.jsx)(`div`, {
                className: `dashboard-content-panel${v === 0 ? ` is-active` : ``}`,
                "aria-hidden": v !== 0,
                inert: v !== 0,
                children: ae
                  ? y
                    ? (0, L.jsx)(Ue, {
                        draft: i,
                        photoUrl: T,
                        videoUrl: D,
                        onEdit: En,
                        academics: Zt(i).map((e) => [
                          e.degree,
                          e.fieldOfStudy,
                          e.institution,
                          e.completionYear,
                        ]),
                        certifications: Zt({ academics: i.certifications || `` }).map((e) => [
                          e.degree,
                          e.fieldOfStudy,
                          e.institution,
                          e.completionYear,
                        ]),
                        professions: Bt(i)
                          .filter((e) => Object.values(e).some((e) => e.trim()))
                          .map((e) => [e.profession, e.sector, e.experience]),
                        experiences: Jt(i)
                          .filter((e) => Object.values(e).some((e) => e.trim()))
                          .map((e) => [
                            e.designation,
                            e.organization,
                            e.city,
                            en(e.from),
                            en(e.to),
                            Yt(e.from, e.to),
                            e.expertise,
                            e.country || ``,
                          ]),
                        expertise: Gt(i).map((e) => [e.responsibility, e.details]),
                        skills: Ut(i).map((e) => [
                          e.skill,
                          e.tools,
                          e.level,
                          e.practiced,
                          e.company,
                        ]),
                      })
                    : (0, L.jsxs)(`section`, {
                        className: `dashboard-profile`,
                        children: [
                          (0, L.jsx)(`h2`, {
                            children:
                              sessionStorage.getItem(`hrwala-profile-mode`) === `edit`
                                ? `Edit Profile`
                                : `Create Profile`,
                          }),
                          (0, L.jsxs)(`form`, {
                            className: `dashboard-step-form${Z >= 1 && Z < X.length ? ` is-academics` : ``}`,
                            onSubmit: wn,
                            children: [
                              (0, L.jsx)(`div`, {
                                className: `dashboard-steps${hn ? ` has-cv-details` : ``}`,
                                role: `tablist`,
                                "aria-label": `Profile setup steps`,
                                children: X.map((e, t) => {
                                  let n = !s && t > Cn;
                                  return (0, L.jsx)(
                                    `button`,
                                    {
                                      type: `button`,
                                      role: `tab`,
                                      "aria-selected": t === Z,
                                      className: `${t === Z ? `is-active` : ``}${t < Cn && t !== Z ? ` is-complete` : ``}`,
                                      disabled: n,
                                      title: n ? `Complete the current step first` : void 0,
                                      onClick: () => An(t),
                                      children: e,
                                    },
                                    e,
                                  );
                                }),
                              }),
                              (0, L.jsx)(
                                `div`,
                                {
                                  className: `dashboard-step-content`,
                                  children:
                                    Z === 0
                                      ? (0, L.jsxs)(`div`, {
                                          className: `dashboard-personal-layout`,
                                          children: [
                                            (0, L.jsxs)(`div`, {
                                              className: `dashboard-fields`,
                                              children: [
                                                $(
                                                  `fullName`,
                                                  `Full name`,
                                                  `text`,
                                                  `Enter your full name`,
                                                ),
                                                $(
                                                  `contact`,
                                                  `Contact #`,
                                                  `tel`,
                                                  `Enter your phone number`,
                                                ),
                                                $(
                                                  `whatsapp`,
                                                  `WhatsApp number`,
                                                  `tel`,
                                                  `+923001234567`,
                                                ),
                                                $(
                                                  `email`,
                                                  `Email address`,
                                                  `email`,
                                                  `Enter your email address`,
                                                ),
                                                (0, L.jsxs)(`label`, {
                                                  className: `dashboard-field`,
                                                  children: [
                                                    (0, L.jsx)(`span`, { children: `Country` }),
                                                    (0, L.jsx)(Ee, {
                                                      name: `country`,
                                                      value: U.country || ``,
                                                      onChange: (e) =>
                                                        W((t) => ({ ...t, country: e })),
                                                    }),
                                                  ],
                                                }),
                                                $(
                                                  `city`,
                                                  `Address 1`,
                                                  `text`,
                                                  `Select or type address 1`,
                                                ),
                                                (0, L.jsxs)(`label`, {
                                                  className: `dashboard-field`,
                                                  children: [
                                                    (0, L.jsx)(`span`, {
                                                      children: `Country (Address 2)`,
                                                    }),
                                                    (0, L.jsx)(Ee, {
                                                      name: `country2`,
                                                      value: U.country2 || ``,
                                                      onChange: (e) =>
                                                        W((t) => ({ ...t, country2: e })),
                                                    }),
                                                  ],
                                                }),
                                                $(
                                                  `address2`,
                                                  `Address 2`,
                                                  `text`,
                                                  `Select or type address 2`,
                                                ),
                                                $(
                                                  `cnic`,
                                                  `CNIC`,
                                                  `text`,
                                                  `Enter CNIC (XXXXX-XXXXXXX-X)`,
                                                ),
                                                $(`gender`, `Gender`, `text`, `Enter your gender`),
                                                $(`dob`, `Date of Birth`, `text`, `DD/MM/YYYY`),
                                                $(`age`, `Age`, `number`, `Enter your age`),
                                                $(
                                                  `maritalStatus`,
                                                  `Marital Status`,
                                                  `text`,
                                                  `Select or type marital status`,
                                                ),
                                                $(
                                                  `dependents`,
                                                  `Number of Dependents`,
                                                  `text`,
                                                  `e.g. 0, 1, 2`,
                                                ),
                                              ],
                                            }),
                                            (0, L.jsxs)(`div`, {
                                              className: `dashboard-uploads`,
                                              children: [
                                                (0, L.jsxs)(`div`, {
                                                  className: `dashboard-photo-control`,
                                                  children: [
                                                    (0, L.jsxs)(`label`, {
                                                      className: `dashboard-upload${T ? ` has-photo` : ``}`,
                                                      children: [
                                                        (0, L.jsx)(`input`, {
                                                          type: `file`,
                                                          name: `profilePicture`,
                                                          accept: `image/*`,
                                                          disabled: ke,
                                                          onChange: (e) => {
                                                            let t = e.target.files?.[0];
                                                            ((e.target.value = ``), Dn(t));
                                                          },
                                                        }),
                                                        T
                                                          ? (0, L.jsxs)(L.Fragment, {
                                                              children: [
                                                                (0, L.jsx)(`img`, {
                                                                  className: `dashboard-upload-preview`,
                                                                  src: T,
                                                                  alt: `Your profile picture`,
                                                                }),
                                                                (0, L.jsxs)(`span`, {
                                                                  className: `dashboard-photo-status`,
                                                                  children: [
                                                                    (0, L.jsx)(`span`, {
                                                                      "aria-hidden": `true`,
                                                                      children: `✓`,
                                                                    }),
                                                                    ` Uploaded`,
                                                                  ],
                                                                }),
                                                                (0, L.jsx)(`strong`, {
                                                                  className: `dashboard-photo-change`,
                                                                  children: `Change`,
                                                                }),
                                                              ],
                                                            })
                                                          : (0, L.jsxs)(L.Fragment, {
                                                              children: [
                                                                (0, L.jsx)(`span`, {
                                                                  className: `dashboard-upload-icon`,
                                                                  "aria-hidden": `true`,
                                                                  children: (0, L.jsx)(`svg`, {
                                                                    viewBox: `0 0 24 24`,
                                                                    fill: `none`,
                                                                    children: (0, L.jsx)(`path`, {
                                                                      d: `M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4.5`,
                                                                    }),
                                                                  }),
                                                                }),
                                                                (0, L.jsx)(`strong`, {
                                                                  children: ke
                                                                    ? `Saving picture...`
                                                                    : `Upload Picture`,
                                                                }),
                                                                (0, L.jsx)(`span`, {
                                                                  children: `Required · Max upload size: 4 MB`,
                                                                }),
                                                              ],
                                                            }),
                                                      ],
                                                    }),
                                                    T &&
                                                      (0, L.jsx)(`button`, {
                                                        type: `button`,
                                                        className: `dashboard-photo-edit`,
                                                        onClick: () => Ge(!0),
                                                        children: `Edit crop`,
                                                      }),
                                                    Re &&
                                                      T &&
                                                      (0, L.jsx)(ze, {
                                                        src: at || T,
                                                        name: `profile-picture`,
                                                        onClose: () => Ge(!1),
                                                        onSave: async (e) => {
                                                          let t = await w(e);
                                                          (E(t),
                                                            Ce(e),
                                                            U.profileComplete === `true` &&
                                                              (await We(U, t)),
                                                            I(``));
                                                        },
                                                      }),
                                                  ],
                                                }),
                                                (0, L.jsxs)(`label`, {
                                                  className: `dashboard-upload${D ? ` is-uploaded` : ``}`,
                                                  children: [
                                                    D &&
                                                      (0, L.jsx)(`button`, {
                                                        type: `button`,
                                                        className: `dashboard-video-remove`,
                                                        "aria-label": `Remove uploaded video`,
                                                        title: `Remove video`,
                                                        disabled: M,
                                                        onClick: (e) => {
                                                          (e.preventDefault(),
                                                            e.stopPropagation(),
                                                            On());
                                                        },
                                                        children: (0, L.jsx)(`svg`, {
                                                          viewBox: `0 0 16 16`,
                                                          width: `12`,
                                                          height: `12`,
                                                          "aria-hidden": `true`,
                                                          children: (0, L.jsx)(`path`, {
                                                            d: `m4 4 8 8M12 4l-8 8`,
                                                            fill: `none`,
                                                            stroke: `currentColor`,
                                                            strokeWidth: `2`,
                                                            strokeLinecap: `round`,
                                                          }),
                                                        }),
                                                      }),
                                                    (0, L.jsx)(`input`, {
                                                      type: `file`,
                                                      name: `profileVideo`,
                                                      accept: `video/*`,
                                                      disabled: M,
                                                      onChange: (e) => {
                                                        let t = e.target.files?.[0];
                                                        ((e.target.value = ``), kn(t));
                                                      },
                                                    }),
                                                    (0, L.jsx)(`span`, {
                                                      className: `dashboard-video-success`,
                                                      hidden: !D,
                                                      children: (0, L.jsx)(`svg`, {
                                                        width: `18`,
                                                        height: `18`,
                                                        viewBox: `0 0 24 24`,
                                                        fill: `none`,
                                                        "aria-hidden": `true`,
                                                        children: (0, L.jsx)(`path`, {
                                                          d: `m5 12 4 4L19 6`,
                                                          stroke: `white`,
                                                          strokeWidth: `3`,
                                                          strokeLinecap: `round`,
                                                          strokeLinejoin: `round`,
                                                        }),
                                                      }),
                                                    }),
                                                    !D &&
                                                      (0, L.jsx)(`img`, {
                                                        src: `${Et}dashboard-video-upload.svg`,
                                                        alt: ``,
                                                        width: `22`,
                                                        height: `22`,
                                                      }),
                                                    (0, L.jsx)(`strong`, {
                                                      role: `status`,
                                                      children:
                                                        j === `uploading`
                                                          ? `Uploading video...`
                                                          : j === `deleting`
                                                            ? `Deleting video...`
                                                            : D
                                                              ? `Video uploaded`
                                                              : `Upload Video`,
                                                    }),
                                                    (0, L.jsx)(`span`, {
                                                      className: `dashboard-video-filename`,
                                                      children: D ? fe : `Max upload size: 40 MB`,
                                                    }),
                                                    (0, L.jsx)(`small`, {
                                                      children: D ? `Click to change` : ``,
                                                    }),
                                                  ],
                                                }),
                                              ],
                                            }),
                                          ],
                                        })
                                      : Z === 2
                                        ? (0, L.jsxs)(`div`, {
                                            className: `dashboard-academics dashboard-qualifications`,
                                            "data-node-id": `694:848`,
                                            children: [
                                              (0, L.jsx)(`div`, {
                                                className: `dashboard-academic-entries`,
                                                children: G.map((e, t) =>
                                                  (0, L.jsxs)(
                                                    `div`,
                                                    {
                                                      className: `dashboard-academic-entry${Q(t, G.length) ? ` is-compact` : ``}`,
                                                      children: [
                                                        (t > 0 || t < G.length - 1) &&
                                                          (0, L.jsxs)(`div`, {
                                                            className: `dashboard-academic-entry-title`,
                                                            children: [
                                                              (0, L.jsxs)(`h4`, {
                                                                children: [`Qualification `, t + 1],
                                                              }),
                                                              (0, L.jsxs)(`span`, {
                                                                className: `dashboard-entry-actions`,
                                                                children: [
                                                                  (0, L.jsx)(`button`, {
                                                                    type: `button`,
                                                                    onClick: () =>
                                                                      Q(t, G.length) ? xn(t) : bn(),
                                                                    children: Q(t, G.length)
                                                                      ? `Edit`
                                                                      : `Save`,
                                                                  }),
                                                                  (0, L.jsx)(`button`, {
                                                                    type: `button`,
                                                                    onClick: () =>
                                                                      nn((e) =>
                                                                        e.filter((e, n) => n !== t),
                                                                      ),
                                                                    "aria-label": `Remove qualification ${t + 1}`,
                                                                    children: `Remove`,
                                                                  }),
                                                                ],
                                                              }),
                                                            ],
                                                          }),
                                                        (0, L.jsxs)(`div`, {
                                                          className: `dashboard-academic-fields`,
                                                          children: [
                                                            (0, L.jsxs)(`label`, {
                                                              className: `dashboard-field`,
                                                              children: [
                                                                (0, L.jsx)(`span`, {
                                                                  children: `Degree`,
                                                                }),
                                                                (0, L.jsx)(h, {
                                                                  name: `academics[${t}].degree`,
                                                                  label: `Degree`,
                                                                  value: e.degree,
                                                                  options: jt,
                                                                  placeholder: `Select or type degree`,
                                                                  customLabel: `degree`,
                                                                  onChange: (e) =>
                                                                    nn((n) =>
                                                                      n.map((n, r) =>
                                                                        r === t
                                                                          ? { ...n, degree: e }
                                                                          : n,
                                                                      ),
                                                                    ),
                                                                }),
                                                              ],
                                                            }),
                                                            (0, L.jsxs)(`label`, {
                                                              className: `dashboard-field`,
                                                              children: [
                                                                (0, L.jsx)(`span`, {
                                                                  children: `Field of Study`,
                                                                }),
                                                                (0, L.jsx)(h, {
                                                                  name: `academics[${t}].fieldOfStudy`,
                                                                  label: `Field of Study`,
                                                                  value: e.fieldOfStudy,
                                                                  options: Mt,
                                                                  placeholder: `Select or type field of study`,
                                                                  customLabel: `field of study`,
                                                                  onChange: (e) =>
                                                                    nn((n) =>
                                                                      n.map((n, r) =>
                                                                        r === t
                                                                          ? {
                                                                              ...n,
                                                                              fieldOfStudy: e,
                                                                            }
                                                                          : n,
                                                                      ),
                                                                    ),
                                                                }),
                                                              ],
                                                            }),
                                                            (0, L.jsxs)(`label`, {
                                                              className: `dashboard-field`,
                                                              children: [
                                                                (0, L.jsx)(`span`, {
                                                                  children: `Institution`,
                                                                }),
                                                                (0, L.jsx)(h, {
                                                                  name: `academics[${t}].institution`,
                                                                  label: `Institution`,
                                                                  value: e.institution,
                                                                  options: Nt,
                                                                  placeholder: `Select or type institution`,
                                                                  grouped: Lt,
                                                                  onChange: (e) =>
                                                                    nn((n) =>
                                                                      n.map((n, r) =>
                                                                        r === t
                                                                          ? { ...n, institution: e }
                                                                          : n,
                                                                      ),
                                                                    ),
                                                                }),
                                                              ],
                                                            }),
                                                            (0, L.jsxs)(`label`, {
                                                              className: `dashboard-field`,
                                                              children: [
                                                                (0, L.jsx)(`span`, {
                                                                  children: `Completion Year`,
                                                                }),
                                                                (0, L.jsx)(de, {
                                                                  yearOnly: !0,
                                                                  name: `academics[${t}].completionYear`,
                                                                  label: `Completion year`,
                                                                  value: e.completionYear,
                                                                  min: `1950`,
                                                                  max: String(
                                                                    new Date().getFullYear() + 10,
                                                                  ),
                                                                  onChange: (e) =>
                                                                    nn((n) =>
                                                                      n.map((n, r) =>
                                                                        r === t
                                                                          ? {
                                                                              ...n,
                                                                              completionYear: e,
                                                                            }
                                                                          : n,
                                                                      ),
                                                                    ),
                                                                }),
                                                              ],
                                                            }),
                                                          ],
                                                        }),
                                                      ],
                                                    },
                                                    t,
                                                  ),
                                                ),
                                              }),
                                              (0, L.jsx)(`div`, {
                                                className: `dashboard-academic-add`,
                                                children: (0, L.jsx)(`button`, {
                                                  type: `button`,
                                                  onClick: (e) => {
                                                    if (!e.currentTarget.form?.reportValidity())
                                                      return;
                                                    let t = e.currentTarget.form;
                                                    (nn((e) => {
                                                      let t = [...e, Xt()];
                                                      return (
                                                        vn((e) => ({ ...e, [Z]: t.length - 1 })), t
                                                      );
                                                    }),
                                                      requestAnimationFrame(() => {
                                                        t?.querySelectorAll(
                                                          `.dashboard-academic-entry:last-child input`,
                                                        )?.[0]?.focus();
                                                      }));
                                                  },
                                                  children: `Add Degree`,
                                                }),
                                              }),
                                            ],
                                          })
                                        : Z === 3
                                          ? (0, L.jsxs)(`div`, {
                                              className: `dashboard-academics dashboard-certifications`,
                                              "data-node-id": `695:358`,
                                              children: [
                                                (0, L.jsx)(`div`, {
                                                  className: `dashboard-academic-entries`,
                                                  children: K.map((e, t) =>
                                                    (0, L.jsxs)(
                                                      `div`,
                                                      {
                                                        className: `dashboard-academic-entry${Q(t, K.length) ? ` is-compact` : ``}`,
                                                        children: [
                                                          (t > 0 || t < K.length - 1) &&
                                                            (0, L.jsxs)(`div`, {
                                                              className: `dashboard-academic-entry-title`,
                                                              children: [
                                                                (0, L.jsxs)(`h4`, {
                                                                  children: [
                                                                    `Qualification `,
                                                                    t + 1,
                                                                  ],
                                                                }),
                                                                (0, L.jsxs)(`span`, {
                                                                  className: `dashboard-entry-actions`,
                                                                  children: [
                                                                    (0, L.jsx)(`button`, {
                                                                      type: `button`,
                                                                      onClick: () =>
                                                                        Q(t, K.length)
                                                                          ? xn(t)
                                                                          : bn(),
                                                                      children: Q(t, K.length)
                                                                        ? `Edit`
                                                                        : `Save`,
                                                                    }),
                                                                    (0, L.jsx)(`button`, {
                                                                      type: `button`,
                                                                      onClick: () =>
                                                                        rn((e) =>
                                                                          e.filter(
                                                                            (e, n) => n !== t,
                                                                          ),
                                                                        ),
                                                                      "aria-label": `Remove certification ${t + 1}`,
                                                                      children: `Remove`,
                                                                    }),
                                                                  ],
                                                                }),
                                                              ],
                                                            }),
                                                          (0, L.jsxs)(`div`, {
                                                            className: `dashboard-academic-fields`,
                                                            children: [
                                                              (0, L.jsxs)(`label`, {
                                                                className: `dashboard-field`,
                                                                children: [
                                                                  (0, L.jsx)(`span`, {
                                                                    children: `Certification`,
                                                                  }),
                                                                  (0, L.jsx)(h, {
                                                                    name: `certifications[${t}].degree`,
                                                                    label: `Certification`,
                                                                    value: e.degree,
                                                                    options: Pt,
                                                                    placeholder: `Select or type certification`,
                                                                    customLabel: `certification`,
                                                                    onChange: (e) =>
                                                                      rn((n) =>
                                                                        n.map((n, r) =>
                                                                          r === t
                                                                            ? { ...n, degree: e }
                                                                            : n,
                                                                        ),
                                                                      ),
                                                                  }),
                                                                ],
                                                              }),
                                                              (0, L.jsxs)(`label`, {
                                                                className: `dashboard-field`,
                                                                children: [
                                                                  (0, L.jsx)(`span`, {
                                                                    children: `Field`,
                                                                  }),
                                                                  (0, L.jsx)(h, {
                                                                    name: `certifications[${t}].fieldOfStudy`,
                                                                    label: `Certification field`,
                                                                    value: e.fieldOfStudy,
                                                                    options: Mt,
                                                                    placeholder: `Select or type field of study`,
                                                                    customLabel: `field of study`,
                                                                    onChange: (e) =>
                                                                      rn((n) =>
                                                                        n.map((n, r) =>
                                                                          r === t
                                                                            ? {
                                                                                ...n,
                                                                                fieldOfStudy: e,
                                                                              }
                                                                            : n,
                                                                        ),
                                                                      ),
                                                                  }),
                                                                ],
                                                              }),
                                                              (0, L.jsxs)(`label`, {
                                                                className: `dashboard-field`,
                                                                children: [
                                                                  (0, L.jsx)(`span`, {
                                                                    children: `Institution`,
                                                                  }),
                                                                  (0, L.jsx)(h, {
                                                                    name: `certifications[${t}].institution`,
                                                                    label: `Certification institution`,
                                                                    value: e.institution,
                                                                    options: Nt,
                                                                    placeholder: `Select or type institution`,
                                                                    grouped: Lt,
                                                                    onChange: (e) =>
                                                                      rn((n) =>
                                                                        n.map((n, r) =>
                                                                          r === t
                                                                            ? {
                                                                                ...n,
                                                                                institution: e,
                                                                              }
                                                                            : n,
                                                                        ),
                                                                      ),
                                                                  }),
                                                                ],
                                                              }),
                                                              (0, L.jsxs)(`label`, {
                                                                className: `dashboard-field`,
                                                                children: [
                                                                  (0, L.jsx)(`span`, {
                                                                    children: `Completion Year`,
                                                                  }),
                                                                  (0, L.jsx)(de, {
                                                                    yearOnly: !0,
                                                                    name: `certifications[${t}].completionYear`,
                                                                    label: `Certification completion year`,
                                                                    value: e.completionYear,
                                                                    min: `1950`,
                                                                    max: String(
                                                                      new Date().getFullYear() + 10,
                                                                    ),
                                                                    onChange: (e) =>
                                                                      rn((n) =>
                                                                        n.map((n, r) =>
                                                                          r === t
                                                                            ? {
                                                                                ...n,
                                                                                completionYear: e,
                                                                              }
                                                                            : n,
                                                                        ),
                                                                      ),
                                                                  }),
                                                                ],
                                                              }),
                                                            ],
                                                          }),
                                                        ],
                                                      },
                                                      t,
                                                    ),
                                                  ),
                                                }),
                                                (0, L.jsx)(`div`, {
                                                  className: `dashboard-academic-add`,
                                                  children: (0, L.jsx)(`button`, {
                                                    type: `button`,
                                                    onClick: (e) => {
                                                      if (!e.currentTarget.form?.reportValidity())
                                                        return;
                                                      let t = e.currentTarget.form;
                                                      (rn((e) => {
                                                        let t = [...e, Xt()];
                                                        return (
                                                          vn((e) => ({ ...e, [Z]: t.length - 1 })),
                                                          t
                                                        );
                                                      }),
                                                        requestAnimationFrame(() => {
                                                          t?.querySelectorAll(
                                                            `.dashboard-academic-entry:last-child input`,
                                                          )?.[0]?.focus();
                                                        }));
                                                    },
                                                    children: `Add Certification`,
                                                  }),
                                                }),
                                              ],
                                            })
                                          : Z === 1
                                            ? (0, L.jsxs)(`div`, {
                                                className: `dashboard-experience-section`,
                                                children: [
                                                  (0, L.jsx)(`div`, {
                                                    className: `dashboard-academics dashboard-experience`,
                                                    "data-node-id": `695:90`,
                                                    children: (0, L.jsx)(`div`, {
                                                      className: `dashboard-academic-entries`,
                                                      children: Y.map((e, t) => {
                                                        let n = (e, n) =>
                                                            pn((r) =>
                                                              r.map((r, i) =>
                                                                i === t ? { ...r, [e]: n } : r,
                                                              ),
                                                            ),
                                                          r = t === 0 && e.to === `Present`;
                                                        return (0, L.jsxs)(
                                                          `div`,
                                                          {
                                                            className: `dashboard-academic-entry${Q(t, Y.length) ? ` is-compact` : ``}`,
                                                            children: [
                                                              (t > 0 || t < Y.length - 1) &&
                                                                (0, L.jsxs)(`div`, {
                                                                  className: `dashboard-academic-entry-title`,
                                                                  children: [
                                                                    (0, L.jsxs)(`h4`, {
                                                                      children: [
                                                                        `Experience `,
                                                                        t + 1,
                                                                      ],
                                                                    }),
                                                                    (0, L.jsxs)(`span`, {
                                                                      className: `dashboard-entry-actions`,
                                                                      children: [
                                                                        (0, L.jsx)(`button`, {
                                                                          type: `button`,
                                                                          onClick: () =>
                                                                            Q(t, Y.length)
                                                                              ? xn(t)
                                                                              : bn(),
                                                                          children: Q(t, Y.length)
                                                                            ? `Edit`
                                                                            : `Save`,
                                                                        }),
                                                                        (0, L.jsx)(`button`, {
                                                                          type: `button`,
                                                                          onClick: () => {
                                                                            (pn((e) =>
                                                                              e.filter(
                                                                                (e, n) => n !== t,
                                                                              ),
                                                                            ),
                                                                              fn((e) =>
                                                                                e.filter(
                                                                                  (e, n) => n !== t,
                                                                                ),
                                                                              ));
                                                                          },
                                                                          "aria-label": `Remove experience ${t + 1}`,
                                                                          children: `Remove`,
                                                                        }),
                                                                      ],
                                                                    }),
                                                                  ],
                                                                }),
                                                              (0, L.jsxs)(`div`, {
                                                                className: `dashboard-academic-fields`,
                                                                children: [
                                                                  [
                                                                    [
                                                                      `designation`,
                                                                      `Designation`,
                                                                      `Enter your job title`,
                                                                    ],
                                                                    [
                                                                      `organization`,
                                                                      `Organization`,
                                                                      `Enter organization name`,
                                                                    ],
                                                                    [
                                                                      `country`,
                                                                      `Country`,
                                                                      `Search country`,
                                                                    ],
                                                                    [`city`, `City`, `Enter city`],
                                                                  ].map(([r, i, a]) =>
                                                                    (0, L.jsxs)(
                                                                      `label`,
                                                                      {
                                                                        className: `dashboard-field`,
                                                                        children: [
                                                                          (0, L.jsx)(`span`, {
                                                                            children: i,
                                                                          }),
                                                                          r === `country`
                                                                            ? (0, L.jsx)(Ee, {
                                                                                name: `experiences[${t}].country`,
                                                                                value:
                                                                                  e.country || ``,
                                                                                onChange: (e) =>
                                                                                  n(`country`, e),
                                                                              })
                                                                            : r === `city`
                                                                              ? (0, L.jsx)(h, {
                                                                                  name: `experiences[${t}].city`,
                                                                                  label: `City`,
                                                                                  value: e.city,
                                                                                  options: _e,
                                                                                  placeholder: `Select or type city`,
                                                                                  onChange: (e) =>
                                                                                    n(`city`, e),
                                                                                })
                                                                              : (0, L.jsx)(
                                                                                  `input`,
                                                                                  {
                                                                                    name: `experiences[${t}].${r}`,
                                                                                    value: e[r],
                                                                                    placeholder: a,
                                                                                    onChange: (e) =>
                                                                                      n(
                                                                                        r,
                                                                                        e.target
                                                                                          .value,
                                                                                      ),
                                                                                  },
                                                                                ),
                                                                        ],
                                                                      },
                                                                      r,
                                                                    ),
                                                                  ),
                                                                  (0, L.jsxs)(`div`, {
                                                                    className: `dashboard-experience-dates`,
                                                                    children: [
                                                                      (0, L.jsx)(
                                                                        tn,
                                                                        {
                                                                          label: `From`,
                                                                          name: `experiences[${t}].from`,
                                                                          value: e.from,
                                                                          readOnly: Q(t, Y.length),
                                                                          onChange: (e) =>
                                                                            n(`from`, e),
                                                                        },
                                                                        `from`,
                                                                      ),
                                                                      r
                                                                        ? (0, L.jsxs)(`label`, {
                                                                            className: `dashboard-field dashboard-month-field`,
                                                                            children: [
                                                                              (0, L.jsx)(`span`, {
                                                                                children: `To`,
                                                                              }),
                                                                              (0, L.jsx)(`input`, {
                                                                                name: `experiences[${t}].to`,
                                                                                value: `Present`,
                                                                                readOnly: !0,
                                                                              }),
                                                                            ],
                                                                          })
                                                                        : (0, L.jsx)(tn, {
                                                                            label: `To`,
                                                                            name: `experiences[${t}].to`,
                                                                            value: e.to,
                                                                            minimum: e.from,
                                                                            readOnly: Q(
                                                                              t,
                                                                              Y.length,
                                                                            ),
                                                                            onChange: (e) =>
                                                                              n(`to`, e),
                                                                          }),
                                                                      (0, L.jsxs)(`div`, {
                                                                        className: `dashboard-experience-period-wrap`,
                                                                        children: [
                                                                          (0, L.jsxs)(`label`, {
                                                                            className: `dashboard-field dashboard-experience-period`,
                                                                            children: [
                                                                              (0, L.jsx)(`span`, {
                                                                                children: `Period`,
                                                                              }),
                                                                              (0, L.jsx)(`input`, {
                                                                                name: `experiences[${t}].period`,
                                                                                value: Yt(
                                                                                  e.from,
                                                                                  e.to,
                                                                                ),
                                                                                placeholder: `Auto-calculated`,
                                                                                readOnly: !0,
                                                                              }),
                                                                            ],
                                                                          }),
                                                                          t === 0 &&
                                                                            (0, L.jsxs)(`label`, {
                                                                              className: `dashboard-current-job`,
                                                                              children: [
                                                                                (0, L.jsx)(
                                                                                  `input`,
                                                                                  {
                                                                                    type: `checkbox`,
                                                                                    name: `experiences[0].currentJob`,
                                                                                    checked: r,
                                                                                    disabled: Q(
                                                                                      t,
                                                                                      Y.length,
                                                                                    ),
                                                                                    onChange: (
                                                                                      e,
                                                                                    ) => {
                                                                                      let n =
                                                                                        e.target
                                                                                          .checked;
                                                                                      pn((e) =>
                                                                                        e.map(
                                                                                          (e, r) =>
                                                                                            r === t
                                                                                              ? st(
                                                                                                  e,
                                                                                                  n,
                                                                                                )
                                                                                              : e,
                                                                                        ),
                                                                                      );
                                                                                    },
                                                                                  },
                                                                                ),
                                                                                (0, L.jsx)(`span`, {
                                                                                  children: `Current job`,
                                                                                }),
                                                                              ],
                                                                            }),
                                                                        ],
                                                                      }),
                                                                    ],
                                                                  }),
                                                                ],
                                                              }),
                                                              (0, L.jsxs)(`label`, {
                                                                className: `dashboard-field dashboard-experience-expertise`,
                                                                children: [
                                                                  (0, L.jsxs)(`span`, {
                                                                    children: [
                                                                      `Expertise `,
                                                                      (0, L.jsx)(`span`, {
                                                                        className: `dashboard-responsibilities-guidance`,
                                                                        children: `(Keywords - separated by commas) — Add keywords to help companies find you`,
                                                                      }),
                                                                    ],
                                                                  }),
                                                                  (0, L.jsx)(Rt, {
                                                                    name: `experiences[${t}].expertise`,
                                                                    label: `Expertise keywords`,
                                                                    value: e.expertise,
                                                                    placeholder: `e.g. Administration, Training`,
                                                                    maxLength: 400,
                                                                    readOnly: Q(t, Y.length),
                                                                    onChange: (e) =>
                                                                      n(`expertise`, e),
                                                                  }),
                                                                ],
                                                              }),
                                                              (0, L.jsx)(ue, {
                                                                name: `experiences[${t}].responsibilities`,
                                                                readOnly: Q(t, Y.length),
                                                                value: dn[t]
                                                                  ? [
                                                                      dn[t].responsibility,
                                                                      dn[t].details,
                                                                    ].filter(Boolean).join(`
`)
                                                                  : ``,
                                                                onChange: (e) =>
                                                                  fn((n) => {
                                                                    let r = [...n];
                                                                    for (; r.length <= t;)
                                                                      r.push(Wt());
                                                                    return (
                                                                      (r[t] = {
                                                                        responsibility: e,
                                                                        details: ``,
                                                                      }),
                                                                      r
                                                                    );
                                                                  }),
                                                              }),
                                                            ],
                                                          },
                                                          t,
                                                        );
                                                      }),
                                                    }),
                                                  }),
                                                  (0, L.jsx)(`div`, {
                                                    className: `dashboard-academic-add`,
                                                    children: (0, L.jsx)(`button`, {
                                                      type: `button`,
                                                      onClick: (e) => {
                                                        let t = e.currentTarget.form;
                                                        if (!t?.reportValidity()) return;
                                                        let n = Sn(1);
                                                        n
                                                          ? q(n)
                                                          : (pn((e) => {
                                                              let t = [...e, qt()];
                                                              return (
                                                                vn((e) => ({
                                                                  ...e,
                                                                  [Z]: t.length - 1,
                                                                })),
                                                                t
                                                              );
                                                            }),
                                                            requestAnimationFrame(() =>
                                                              t
                                                                .querySelector(
                                                                  `.dashboard-experience .dashboard-academic-entry:last-child input`,
                                                                )
                                                                ?.focus(),
                                                            ));
                                                      },
                                                      children: `Add Experience`,
                                                    }),
                                                  }),
                                                ],
                                              })
                                            : Z === 4
                                              ? (0, L.jsxs)(`div`, {
                                                  className: `dashboard-academics dashboard-skill-set`,
                                                  "data-node-id": `695:265`,
                                                  children: [
                                                    (0, L.jsx)(`div`, {
                                                      className: `dashboard-academic-entries`,
                                                      children: J.map((e, t) => {
                                                        let n = (e, n) =>
                                                          un((r) =>
                                                            r.map((r, i) =>
                                                              i === t ? { ...r, [e]: n } : r,
                                                            ),
                                                          );
                                                        return (0, L.jsxs)(
                                                          `div`,
                                                          {
                                                            className: `dashboard-academic-entry${Q(t, J.length) ? ` is-compact` : ``}`,
                                                            children: [
                                                              (t > 0 || t < J.length - 1) &&
                                                                (0, L.jsxs)(`div`, {
                                                                  className: `dashboard-academic-entry-title`,
                                                                  children: [
                                                                    (0, L.jsxs)(`h4`, {
                                                                      children: [`Skill `, t + 1],
                                                                    }),
                                                                    (0, L.jsxs)(`span`, {
                                                                      className: `dashboard-entry-actions`,
                                                                      children: [
                                                                        (0, L.jsx)(`button`, {
                                                                          type: `button`,
                                                                          onClick: () =>
                                                                            Q(t, J.length)
                                                                              ? xn(t)
                                                                              : bn(),
                                                                          children: Q(t, J.length)
                                                                            ? `Edit`
                                                                            : `Save`,
                                                                        }),
                                                                        (0, L.jsx)(`button`, {
                                                                          type: `button`,
                                                                          "aria-label": `Remove skill ${t + 1}`,
                                                                          onClick: () =>
                                                                            un((e) =>
                                                                              e.filter(
                                                                                (e, n) => n !== t,
                                                                              ),
                                                                            ),
                                                                          children: `Remove`,
                                                                        }),
                                                                      ],
                                                                    }),
                                                                  ],
                                                                }),
                                                              (0, L.jsxs)(`div`, {
                                                                className: `dashboard-skill-fields`,
                                                                children: [
                                                                  (0, L.jsxs)(`label`, {
                                                                    className: `dashboard-field`,
                                                                    children: [
                                                                      (0, L.jsx)(`span`, {
                                                                        children: `Skill`,
                                                                      }),
                                                                      (0, L.jsx)(Rt, {
                                                                        name: `skills[${t}].skill`,
                                                                        label: `Skills`,
                                                                        value: e.skill,
                                                                        placeholder: `Separate skills with commas (,)`,
                                                                        onChange: (e) =>
                                                                          n(`skill`, e),
                                                                      }),
                                                                    ],
                                                                  }),
                                                                  (0, L.jsxs)(`label`, {
                                                                    className: `dashboard-field`,
                                                                    children: [
                                                                      (0, L.jsx)(`span`, {
                                                                        children: `Years Practiced`,
                                                                      }),
                                                                      (0, L.jsx)(zt, {
                                                                        name: `skills[${t}].practiced`,
                                                                        label: `Years practiced`,
                                                                        value: e.practiced,
                                                                        onChange: (e) =>
                                                                          n(`practiced`, e),
                                                                      }),
                                                                    ],
                                                                  }),
                                                                  (0, L.jsxs)(`label`, {
                                                                    className: `dashboard-field`,
                                                                    children: [
                                                                      (0, L.jsx)(`span`, {
                                                                        children: `Skills Level`,
                                                                      }),
                                                                      (0, L.jsx)(h, {
                                                                        name: `skills[${t}].level`,
                                                                        label: `Skills Level`,
                                                                        value: e.level,
                                                                        options: Vt,
                                                                        placeholder: `Select or type skill level`,
                                                                        required: !1,
                                                                        customLabel: `skill level`,
                                                                        onChange: (e) =>
                                                                          n(`level`, e),
                                                                      }),
                                                                    ],
                                                                  }),
                                                                  (0, L.jsxs)(`label`, {
                                                                    className: `dashboard-field`,
                                                                    children: [
                                                                      (0, L.jsx)(`span`, {
                                                                        children: `Company`,
                                                                      }),
                                                                      (0, L.jsx)(Rt, {
                                                                        name: `skills[${t}].company`,
                                                                        label: `Companies`,
                                                                        value: e.company,
                                                                        placeholder: `Separate companies with commas (,)`,
                                                                        onChange: (e) =>
                                                                          n(`company`, e),
                                                                      }),
                                                                    ],
                                                                  }),
                                                                ],
                                                              }),
                                                            ],
                                                          },
                                                          t,
                                                        );
                                                      }),
                                                    }),
                                                    (0, L.jsx)(`div`, {
                                                      className: `dashboard-academic-add`,
                                                      children: (0, L.jsx)(`button`, {
                                                        type: `button`,
                                                        onClick: (e) => {
                                                          let t = e.currentTarget.form;
                                                          t?.reportValidity() &&
                                                            (un((e) => {
                                                              let t = [...e, Ht()];
                                                              return (
                                                                vn((e) => ({
                                                                  ...e,
                                                                  [Z]: t.length - 1,
                                                                })),
                                                                t
                                                              );
                                                            }),
                                                            requestAnimationFrame(() =>
                                                              t
                                                                .querySelector(
                                                                  `.dashboard-academic-entry:last-child input`,
                                                                )
                                                                ?.focus(),
                                                            ));
                                                        },
                                                        children: `Add Skill`,
                                                      }),
                                                    }),
                                                  ],
                                                })
                                              : Z === Dt.length && hn
                                                ? (0, L.jsx)(`div`, {
                                                    className: `dashboard-cv-details`,
                                                    children: mn.length
                                                      ? mn.map((e, t) =>
                                                          (0, L.jsx)(
                                                            ot,
                                                            {
                                                              section: e,
                                                              first: t === 0,
                                                              onChange: (e) =>
                                                                gn(
                                                                  e.fields.length
                                                                    ? mn.map((t) =>
                                                                        t.id === e.id ? e : t,
                                                                      )
                                                                    : mn.filter(
                                                                        (t) => t.id !== e.id,
                                                                      ),
                                                                ),
                                                              onRemove: () =>
                                                                gn(mn.filter((t) => t.id !== e.id)),
                                                            },
                                                            e.id,
                                                          ),
                                                        )
                                                      : (0, L.jsx)(`p`, {
                                                          className: `dashboard-details-hint`,
                                                          children: `No additional CV information to include.`,
                                                        }),
                                                  })
                                                : null,
                                },
                                Z,
                              ),
                              be &&
                                Z === 0 &&
                                (0, L.jsx)(`p`, {
                                  className: `dashboard-media-notice`,
                                  role: `alert`,
                                  children: be,
                                }),
                              Te &&
                                Z === 0 &&
                                (0, L.jsx)(`p`, {
                                  className: `dashboard-media-notice`,
                                  role: `alert`,
                                  children: Te,
                                }),
                              (0, L.jsxs)(`div`, {
                                className: `dashboard-form-actions${Z >= 1 && Z < X.length ? ` has-back` : ``}`,
                                children: [
                                  Z >= 1 &&
                                    Z < X.length &&
                                    (0, L.jsx)(`button`, {
                                      className: `dashboard-back`,
                                      type: `button`,
                                      onClick: () => An(Z - 1),
                                      children: `Back`,
                                    }),
                                  sn &&
                                    (0, L.jsx)(`p`, {
                                      className: `dashboard-save-notice`,
                                      role: `status`,
                                      children: sn,
                                    }),
                                  (0, L.jsx)(`button`, {
                                    type: `submit`,
                                    className: cn ? `is-saving` : void 0,
                                    disabled: ke || M || cn,
                                    "aria-busy": cn,
                                    children: cn
                                      ? (0, L.jsxs)(L.Fragment, {
                                          children: [
                                            (0, L.jsx)(`span`, {
                                              className: `dashboard-btn-spinner`,
                                              "aria-hidden": `true`,
                                            }),
                                            `Saving...`,
                                          ],
                                        })
                                      : ie
                                        ? `Save`
                                        : Z === X.length - 1
                                          ? `Create`
                                          : `Save & Next`,
                                  }),
                                ],
                              }),
                            ],
                          }),
                        ],
                      })
                  : (0, L.jsxs)(`section`, {
                      className: `dashboard-profile`,
                      "aria-busy": !se,
                      children: [
                        se
                          ? (0, L.jsx)(`p`, { role: `alert`, children: se })
                          : (0, L.jsx)(`div`, {
                              className: `profile-loading-placeholder`,
                              "aria-label": `Profile`,
                            }),
                        se &&
                          (0, L.jsx)(`button`, {
                            type: `button`,
                            onClick: () => window.location.reload(),
                            children: `Try again`,
                          }),
                      ],
                    }),
              }),
              (0, L.jsx)(`div`, {
                className: `dashboard-content-panel${v === 1 ? ` is-active` : ``}`,
                "aria-hidden": v !== 1,
                inert: v !== 1,
                children: (0, L.jsx)(ct, { owner: U.email || `` }),
              }),
              (0, L.jsx)(`div`, {
                className: `dashboard-content-panel${v === 2 ? ` is-active` : ``}`,
                "aria-hidden": v !== 2,
                inert: v !== 2,
                children: (0, L.jsx)(pt, {}),
              }),
              (0, L.jsx)(`div`, {
                className: `dashboard-content-panel${v === 3 ? ` is-active` : ``}`,
                "aria-hidden": v !== 3,
                inert: v !== 3,
                children: (0, L.jsx)(Oe, { active: v === 3 }),
              }),
              (0, L.jsx)(`div`, {
                className: `dashboard-content-panel${v === 4 ? ` is-active` : ``}`,
                "aria-hidden": v !== 4,
                inert: v !== 4,
                children: (0, L.jsx)(yt, { mode: `settings` }),
              }),
              (0, L.jsx)(`div`, {
                className: `dashboard-content-panel${v === 5 ? ` is-active` : ``}`,
                "aria-hidden": v !== 5,
                inert: v !== 5,
                children: (0, L.jsx)(yt, { mode: `privacy` }),
              }),
              (0, L.jsx)(`div`, {
                className: `dashboard-content-panel${v === 6 ? ` is-active` : ``}`,
                "aria-hidden": v !== 6,
                inert: v !== 6,
                children: (0, L.jsx)(De, {
                  role: `candidate`,
                  userName: i.fullName || U.fullName,
                  userEmail: i.email || U.email,
                  active: v === 6,
                }),
              }),
              (0, L.jsx)(`div`, {
                className: `dashboard-content-panel${v === 7 ? ` is-active` : ``}`,
                "aria-hidden": v !== 7,
                inert: v !== 7,
                children: (0, L.jsx)(Fe, {
                  role: `candidate`,
                  userName: i.fullName || U.fullName,
                  userEmail: i.email || U.email,
                  active: v === 7,
                  initialTicketId: c,
                  onUnreadChange: gt,
                }),
              }),
              (0, L.jsx)(`div`, {
                className: `dashboard-content-panel${v === 10 ? ` is-active` : ``}`,
                "aria-hidden": v !== 10,
                inert: v !== 10,
                children: (0, L.jsx)(Ne, { feed: n }),
              }),
              [8, 9].map((e) =>
                (0, L.jsx)(
                  `div`,
                  {
                    className: `dashboard-content-panel${v === e ? ` is-active` : ``}`,
                    "aria-hidden": v !== e,
                    inert: v !== e,
                    children: (0, L.jsxs)(`section`, {
                      className: `dashboard-profile dashboard-network-section`,
                      children: [
                        (0, L.jsx)(`h2`, { children: Ot[e] }),
                        (0, L.jsxs)(`div`, {
                          className: `dashboard-network-empty`,
                          children: [
                            (0, L.jsx)(Ve, { item: Ot[e] }),
                            (0, L.jsx)(`p`, {
                              children:
                                e === 8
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
      (0, L.jsx)(Me, {
        toast: _t,
        onOpen: () => {
          (vt(null), te(_t?.targetSection ?? 3));
        },
        onDismiss: () => vt(null),
      }),
    ],
  });
}
export { G as default };
