const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f || (m.f = ["assets/index-DVvFCWxS.js", "assets/index-CceuICSx.css"]),
) => i.map((i) => d[i]);
import {
  $ as e,
  $t as t,
  A as n,
  E as r,
  I as i,
  K as a,
  Kt as o,
  L as s,
  M as c,
  P as l,
  Qt as u,
  R as d,
  Rt as f,
  Tn as p,
  U as m,
  V as h,
  W as g,
  Wt as ee,
  Xt as te,
  Y as ne,
  Yt as re,
  Zt as ie,
  _n as _,
  an as v,
  b as y,
  bn as b,
  cn as x,
  ct as S,
  d as ae,
  dn as oe,
  dt as se,
  en as ce,
  f as C,
  fn as w,
  ft as le,
  gn as T,
  h as ue,
  i as E,
  in as de,
  it as fe,
  j as pe,
  k as D,
  ln as O,
  lt as k,
  mt as me,
  n as he,
  nn as A,
  o as j,
  on as ge,
  ot as _e,
  p as M,
  q as ve,
  rn as ye,
  rt as be,
  tn as xe,
  u as N,
  un as P,
  ut as Se,
  vn as Ce,
  w as we,
  xn as F,
  z as Te,
} from "./index-DVvFCWxS.js";
import { n as Ee } from "./cv-extra-sections-CudWEstB.js";
import { repairCvAcademicRow as De } from "./cv-profile-parser-CRcEBQ_g.js";
import {
  a as Oe,
  c as ke,
  d as Ae,
  i as je,
  l as Me,
  n as Ne,
  o as Pe,
  p as Fe,
  r as Ie,
  s as Le,
  t as Re,
  u as ze,
} from "./SquareImageEditor-DkMSu8MF.js";
import { t as Be } from "./candidate-dashboard-Z9VaJKPT.js";
import { a as Ve, c as He, s as Ue } from "./live-candidates-DoLz-HcC.js";
import { n as We, t as Ge } from "./AuthCaptcha-iv-KVz5z.js";
import { _ as Ke, f as qe, o as Je, s as Ye } from "./dashboard-support-Dy7S2oif.js";
import { a as Xe, c as Ze, i as Qe, o as $e, r as et } from "./direct-messages-KejFX6SK.js";
async function tt() {
  let {
    data: { user: e },
  } = await _.auth.getUser();
  if (!e) throw Error(`Sign in to manage job alerts.`);
  let { data: t, error: n } = await _.from(`hrwala_alert_preferences`)
    .select(`rule`)
    .eq(`id`, e.id)
    .maybeSingle();
  if (n) throw Error(`Alert preferences could not be loaded. Please retry.`);
  let r = Te(t?.rule),
    { data: i } = await _.from(`hrwala_candidate_profiles`)
      .select(`payload`)
      .eq(`id`, e.id)
      .maybeSingle(),
    a = String(i?.payload?.whatsapp || ``);
  return k(a) ? { ...r, phone: S(a) } : r;
}
async function nt(e) {
  let {
    data: { user: t },
  } = await _.auth.getUser();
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
  let { error: n } = await _.from(`hrwala_alert_preferences`).upsert({
    id: t.id,
    rule: e,
    updated_at: new Date().toISOString(),
  });
  if (n) throw Error(`Alert preferences could not be saved. Please retry.`);
  window.dispatchEvent(new Event(`hrwala-alert-preferences-updated`));
}
async function rt(e) {
  if (!k(e)) throw Error(`Enter a valid WhatsApp number.`);
  await nt({ ...(await tt()), phone: S(e) });
}
var I = Ce(),
  it = () =>
    (0, I.jsx)(`svg`, {
      width: `14`,
      height: `14`,
      viewBox: `0 0 16 16`,
      fill: `none`,
      stroke: `currentColor`,
      strokeWidth: `1.6`,
      strokeLinecap: `round`,
      "aria-hidden": `true`,
      children: (0, I.jsx)(`path`, { d: `m4 4 8 8M12 4l-8 8` }),
    });
function at({ section: e, onChange: t, onRemove: n, first: r = !1 }) {
  return (0, I.jsxs)(`div`, {
    className: `dashboard-cv-section`,
    children: [
      (0, I.jsxs)(`div`, {
        className: `dashboard-cv-section-heading`,
        children: [
          (0, I.jsx)(`h3`, { children: e.title }),
          (0, I.jsx)(`div`, {
            className: `dashboard-cv-section-actions`,
            children: r
              ? (0, I.jsxs)(`span`, {
                  className: `dashboard-cv-source`,
                  children: [
                    (0, I.jsxs)(`svg`, {
                      width: `13`,
                      height: `15`,
                      viewBox: `0 0 16 18`,
                      fill: `none`,
                      stroke: `currentColor`,
                      strokeWidth: `1.2`,
                      "aria-hidden": `true`,
                      children: [
                        (0, I.jsx)(`path`, {
                          d: `M9.5 1.5H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V6z`,
                        }),
                        (0, I.jsx)(`path`, { d: `M9.5 1.5V6H14M5 9h6M5 12h5` }),
                      ],
                    }),
                    `Fetched from CV`,
                  ],
                })
              : (0, I.jsx)(`button`, {
                  type: `button`,
                  className: `dashboard-cv-section-remove`,
                  "aria-label": `Remove ${e.title} section`,
                  title: `Remove ${e.title} section`,
                  onClick: n,
                  children: (0, I.jsx)(it, {}),
                }),
          }),
        ],
      }),
      (0, I.jsx)(`div`, {
        className: `dashboard-cv-fields`,
        children: e.fields.map((n) =>
          (0, I.jsx)(
            `div`,
            {
              className: `dashboard-cv-field${n.multiline || n.label.toLowerCase() === `details` ? ` is-multiline` : ``}${(n.multiline || n.label.toLowerCase() === `details`) && n.label.toLowerCase() === `details` ? ` is-unlabelled` : ``}`,
              children: (0, I.jsxs)(`div`, {
                className: `dashboard-field`,
                children: [
                  (0, I.jsxs)(`span`, {
                    className: `dashboard-cv-field-label`,
                    children: [
                      n.label.toLowerCase() !== `details` &&
                        (0, I.jsx)(`label`, { htmlFor: `cv-${e.id}-${n.id}`, children: n.label }),
                      (0, I.jsx)(`button`, {
                        type: `button`,
                        className: `dashboard-cv-field-remove`,
                        "aria-label": `Remove ${n.label}`,
                        title: `Remove ${n.label}`,
                        onClick: (r) => {
                          (r.preventDefault(),
                            t({ ...e, fields: e.fields.filter((e) => e.id !== n.id) }));
                        },
                        children: (0, I.jsx)(it, {}),
                      }),
                    ],
                  }),
                  n.options?.length
                    ? (0, I.jsxs)(`select`, {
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
                          (0, I.jsx)(`option`, { value: ``, children: `Select` }),
                          i(n.options, (e) => e).map((e) =>
                            (0, I.jsx)(`option`, { children: e }, e),
                          ),
                        ],
                      })
                    : n.multiline || n.label.toLowerCase() === `details`
                      ? (0, I.jsx)(c, {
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
                      : (0, I.jsx)(`input`, {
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
function ot(e, t) {
  return t
    ? { ...e, previousTo: e.to === `Present` ? e.previousTo : e.to, to: `Present` }
    : { ...e, to: e.previousTo || `` };
}
var L = p(F(), 1);
function st({ owner: e }) {
  let [t, n] = (0, L.useState)([]),
    [r, i] = (0, L.useState)(!0),
    [a, o] = (0, L.useState)(``),
    [s, c] = (0, L.useState)({}),
    l = (0, L.useRef)(null);
  ((0, L.useEffect)(() => {
    let t = !0;
    return (
      i(!0),
      de(e)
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
    (0, L.useEffect)(() => {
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
          (await v(e, r), n(r), o(``));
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
      (await v(e, i), n(i), o(``));
    } catch {
      o(`Your CV could not be removed. Please try again.`);
    } finally {
      i(!1);
    }
  }
  return (0, I.jsxs)(`section`, {
    className: `candidate-cv`,
    "aria-labelledby": `candidate-cv-title`,
    "data-node-id": `745:1880`,
    children: [
      (0, I.jsx)(`h2`, { id: `candidate-cv-title`, children: `My CV` }),
      (0, I.jsxs)(`div`, {
        className: `candidate-cv-options`,
        children: [
          (0, I.jsxs)(`section`, {
            className: `candidate-cv-option candidate-cv-upload-option`,
            "aria-labelledby": `candidate-cv-upload-title`,
            children: [
              (0, I.jsx)(`h3`, {
                id: `candidate-cv-upload-title`,
                children: t.length ? `Add another CV` : `Upload your CV`,
              }),
              (0, I.jsx)(`p`, { children: `Choose a PDF or Word file from your device.` }),
              (0, I.jsxs)(`label`, {
                className: `candidate-cv-upload${r ? ` is-busy` : ``}`,
                children: [
                  (0, I.jsx)(`input`, {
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
                  (0, I.jsx)(`img`, { src: `/assets/portal-account/cv-upload.svg`, alt: `` }),
                  (0, I.jsx)(`strong`, {
                    children: r ? `Please wait…` : t.length ? `Upload Another` : `Upload CV`,
                  }),
                  (0, I.jsx)(`small`, { children: `Max upload size: 6 MB` }),
                ],
              }),
            ],
          }),
          (0, I.jsxs)(`section`, {
            className: `candidate-cv-option candidate-cv-builder-option candidate-cv-ai-profile-option`,
            "aria-labelledby": `candidate-ai-profile-title`,
            children: [
              (0, I.jsx)(`h3`, { id: `candidate-ai-profile-title`, children: `HRwala AI Profile` }),
              (0, I.jsx)(`p`, { children: `Build or refine your HRwala profile using AI.` }),
              (0, I.jsx)(`button`, {
                type: `button`,
                onClick: () => o(`HRwala AI Profile builder is coming soon.`),
                children: `Create Your Profile with HRwala AI`,
              }),
            ],
          }),
          (0, I.jsxs)(`section`, {
            className: `candidate-cv-option candidate-cv-builder-option`,
            "aria-labelledby": `candidate-cv-builder-title`,
            children: [
              (0, I.jsx)(`h3`, { id: `candidate-cv-builder-title`, children: `HRwala AI CV` }),
              (0, I.jsx)(`p`, { children: `Start with your profile and edit the details.` }),
              (0, I.jsx)(`button`, {
                type: `button`,
                onClick: () =>
                  o(`HRwala AI CV builder is coming soon. You can upload your CV now.`),
                children: `Create your CV with HRwala AI`,
              }),
            ],
          }),
        ],
      }),
      (0, I.jsx)(`section`, {
        className: `candidate-cv-state`,
        "aria-label": `Saved CVs`,
        "aria-busy": r,
        children: t.length
          ? (0, I.jsxs)(I.Fragment, {
              children: [
                (0, I.jsx)(`h3`, { children: `Your CVs` }),
                (0, I.jsx)(`div`, {
                  className: `candidate-cv-files`,
                  children: t.map((e, t) => {
                    let n = s[`${e.name}-${e.lastModified}`] || ``;
                    return (0, I.jsxs)(
                      `div`,
                      {
                        className: `candidate-cv-file-row`,
                        children: [
                          (0, I.jsxs)(`div`, {
                            children: [
                              (0, I.jsx)(`p`, {
                                className: `candidate-cv-filename`,
                                children: e.name,
                              }),
                              (0, I.jsxs)(`p`, {
                                children: [
                                  (e.size / 1024 / 1024).toFixed(2),
                                  ` MB · Saved to your account`,
                                ],
                              }),
                            ],
                          }),
                          (0, I.jsxs)(`div`, {
                            className: `candidate-cv-file-actions`,
                            children: [
                              (0, I.jsx)(`button`, {
                                type: `button`,
                                className: `is-delete`,
                                disabled: r,
                                onClick: () => void d(t),
                                children: `Delete`,
                              }),
                              (0, I.jsx)(`a`, {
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
          : (0, I.jsxs)(I.Fragment, {
              children: [
                (0, I.jsx)(`h3`, { children: `No CV added yet` }),
                (0, I.jsx)(`p`, { children: `Add a CV so it’s ready when you apply for a job.` }),
              ],
            }),
      }),
      a && (0, I.jsx)(`p`, { className: `candidate-cv-notice`, role: `status`, children: a }),
    ],
  });
}
var ct = b();
function lt({ onClose: e }) {
  let [t, n] = (0, L.useState)(s),
    [r, i] = (0, L.useState)(!1),
    [a, o] = (0, L.useState)(!1),
    [c, l] = (0, L.useState)(``),
    u = (0, L.useRef)(null);
  (0, L.useEffect)(() => {
    let t = !0;
    tt()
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
  return (0, ct.createPortal)(
    (0, I.jsx)(`div`, {
      className: `hr-dialog-backdrop job-alert-backdrop`,
      onClick: (t) => {
        t.target === t.currentTarget && !a && e();
      },
      children: (0, I.jsxs)(`section`, {
        ref: u,
        className: `hr-slide-dialog job-alert-dialog`,
        role: `dialog`,
        "aria-modal": `true`,
        "aria-labelledby": `alert-preferences-title`,
        "aria-describedby": `alert-preferences-description`,
        children: [
          (0, I.jsxs)(`header`, {
            children: [
              (0, I.jsxs)(`div`, {
                className: `job-alert-heading`,
                children: [
                  (0, I.jsxs)(`svg`, {
                    className: `job-alert-heading-icon`,
                    viewBox: `0 0 24 24`,
                    fill: `none`,
                    stroke: `currentColor`,
                    strokeWidth: `1.7`,
                    "aria-hidden": `true`,
                    children: [
                      (0, I.jsx)(`path`, {
                        d: `M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z`,
                        strokeLinejoin: `round`,
                      }),
                      (0, I.jsx)(`path`, { d: `M10 21h4M12 2V1`, strokeLinecap: `round` }),
                    ],
                  }),
                  (0, I.jsxs)(`div`, {
                    children: [
                      (0, I.jsx)(`h2`, {
                        id: `alert-preferences-title`,
                        children: `Set job alert`,
                      }),
                      (0, I.jsx)(`p`, {
                        id: `alert-preferences-description`,
                        children: `Choose the roles and locations that interest you.`,
                      }),
                    ],
                  }),
                ],
              }),
              (0, I.jsx)(`button`, {
                type: `button`,
                disabled: a,
                onClick: e,
                "aria-label": `Close alert settings`,
                children: `×`,
              }),
            ],
          }),
          (0, I.jsxs)(`form`, {
            onSubmit: async (n) => {
              (n.preventDefault(), o(!0), l(``));
              try {
                (await nt({ ...t, enabled: !0 }), e());
              } catch (e) {
                l(e instanceof Error ? e.message : `Could not save alerts.`);
              } finally {
                o(!1);
              }
            },
            children: [
              (0, I.jsx)(`fieldset`, {
                disabled: !r || a,
                style: { border: 0, padding: 0 },
                children: (0, I.jsxs)(`div`, {
                  className: `hr-dialog-fields`,
                  children: [
                    [
                      [`keywords`, `Role or skills`],
                      [`country`, `Country`],
                      [`city`, `City`],
                      [`minSalary`, `Minimum monthly salary`],
                      [`maxSalary`, `Maximum monthly salary`],
                    ].map(([e, n]) =>
                      (0, I.jsxs)(
                        `label`,
                        {
                          className: e === `keywords` ? `job-alert-keywords` : void 0,
                          children: [
                            n,
                            e === `country`
                              ? (0, I.jsx)(Fe, {
                                  value: t.country,
                                  onChange: (e) => d(`country`, e),
                                  filter: !0,
                                })
                              : (0, I.jsx)(`input`, {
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
                    (0, I.jsxs)(`label`, {
                      children: [
                        `Job type`,
                        (0, I.jsx)(D, {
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
                    (0, I.jsxs)(`label`, {
                      children: [
                        `Frequency`,
                        (0, I.jsx)(D, {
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
              c && (0, I.jsx)(`p`, { role: `alert`, children: c }),
              (0, I.jsxs)(`footer`, {
                className: `job-alert-footer`,
                children: [
                  (0, I.jsx)(`button`, {
                    type: `button`,
                    className: `job-alert-cancel`,
                    disabled: a,
                    onClick: e,
                    children: `Cancel`,
                  }),
                  (0, I.jsx)(`button`, {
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
var ut = [
  { label: `Applied For`, key: `applied` },
  { label: `Saved Jobs`, key: `saved` },
  { label: `Jobs Alert`, key: `alerts` },
];
function dt(e) {
  let t = (e || ``).trim().split(/\s+/).filter(Boolean);
  return t.length === 0
    ? `CO`
    : t.length === 1
      ? t[0].slice(0, 2).toUpperCase()
      : `${t[0][0]}${t[t.length - 1][0]}`.toUpperCase();
}
function ft() {
  let [t, n] = (0, L.useState)(() => {
      let e = new URLSearchParams(window.location.search).get(`companyJob`) || ``;
      return e ? { jobId: e } : null;
    }),
    [i, o] = (0, L.useState)(0),
    [c, l] = (0, L.useState)(m),
    [u, f] = (0, L.useState)(() => {
      try {
        let e = JSON.parse(localStorage.getItem(T) || `null`)?.user?.id;
        return e ? JSON.parse(localStorage.getItem(`hrwala-saved-jobs:${e}`) || `[]`) : [];
      } catch {
        return [];
      }
    }),
    [p, ee] = (0, L.useState)(e),
    [te, re] = (0, L.useState)({}),
    [ie, v] = (0, L.useState)({}),
    [b, x] = (0, L.useState)(null),
    [S, oe] = (0, L.useState)(!1),
    [se, ce] = (0, L.useState)(!1),
    [w, le] = (0, L.useState)(s),
    [ue, E] = (0, L.useState)([]),
    [de, fe] = (0, L.useState)([]),
    [pe, D] = (0, L.useState)(``);
  (0, L.useEffect)(() => {
    let e = !0,
      t = () =>
        void tt()
          .then((t) => {
            e && (le(t), oe(!1));
          })
          .catch(() => {});
    return (
      t(),
      _.auth.getUser().then(({ data: { user: t } }) => {
        if (e && t) {
          D(t.id);
          try {
            E(JSON.parse(localStorage.getItem(`hrwala-dismissed-alerts:${t.id}`) || `[]`));
          } catch {}
        }
      }),
      window.addEventListener(`hrwala-alert-preferences-updated`, t),
      () => {
        ((e = !1), window.removeEventListener(`hrwala-alert-preferences-updated`, t));
      }
    );
  }, []);
  let O = c.filter((e) => !ue.includes(e.id) && e.record && d(e.record, w));
  function k(e) {
    (fe((t) => [...t, e]),
      window.setTimeout(
        () =>
          E((t) => {
            let n = [...t, e];
            return (
              pe && localStorage.setItem(`hrwala-dismissed-alerts:${pe}`, JSON.stringify(n)), n
            );
          }),
        220,
      ));
  }
  ((0, L.useEffect)(() => {
    let e = () => {
      let e = new URLSearchParams(window.location.search).get(`companyJob`) || ``;
      n((t) => (e ? (t?.jobId === e ? t : { jobId: e }) : null));
    };
    return (
      window.addEventListener(`popstate`, e), () => window.removeEventListener(`popstate`, e)
    );
  }, []),
    (0, L.useEffect)(() => {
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
          ] = await Promise.all([ne(), _.auth.getSession()]);
          if (!e || n !== t) return;
          if ((ee(r), i?.user))
            try {
              f(JSON.parse(localStorage.getItem(`hrwala-saved-jobs:${i.user.id}`) || `[]`));
            } catch {
              f([]);
            }
        } catch {}
      }
      n();
      let r = () => {
          navigator.onLine !== !1 && n();
        },
        i = we(r);
      return (
        window.addEventListener(`online`, r),
        window.addEventListener(`hrwala-saved-jobs-updated`, r),
        window.addEventListener(g, r),
        window.addEventListener(`focus`, r),
        () => {
          ((e = !1),
            i(),
            window.removeEventListener(`online`, r),
            window.removeEventListener(`hrwala-saved-jobs-updated`, r),
            window.removeEventListener(g, r),
            window.removeEventListener(`focus`, r));
        }
      );
    }, []),
    (0, L.useEffect)(() => {
      let e = !0;
      async function t() {
        if (typeof navigator < `u` && navigator.onLine === !1) return;
        let [t, n] = await Promise.allSettled([ve(), C()]);
        if (
          e &&
          (t.status === `fulfilled` && l(t.value), n.status === `fulfilled` && n.value.length > 0)
        ) {
          let e = {};
          for (let t of n.value) {
            let n = t.companyName.trim().toLowerCase();
            n && t.logoUrl && (e[n] = t.logoUrl);
          }
          v(e);
        }
      }
      let n = () => {
        navigator.onLine !== !1 && t();
      };
      t();
      let r = _.channel(`hrwala-candidate-jobs-${crypto.randomUUID()}`)
        .on(`postgres_changes`, { event: `*`, schema: `public`, table: `hrwala_jobs` }, n)
        .subscribe();
      return (
        window.addEventListener(`online`, n),
        window.addEventListener(`hrwala-profile-updated`, n),
        window.addEventListener(g, n),
        window.addEventListener(`focus`, n),
        () => {
          ((e = !1),
            _.removeChannel(r),
            window.removeEventListener(`online`, n),
            window.removeEventListener(`hrwala-profile-updated`, n),
            window.removeEventListener(g, n),
            window.removeEventListener(`focus`, n));
        }
      );
    }, []),
    (0, L.useEffect)(() => {
      let e = !0,
        t = 0;
      async function n() {
        let n = ++t,
          r = [...new Set(p.map((e) => e.jobId).filter(Boolean))],
          i = await Promise.allSettled(r.map(async (e) => [e, (await M(e)).logoUrl]));
        e &&
          n === t &&
          re((e) => {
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
    }, [p]));
  let me = (0, L.useMemo)(() => {
      let e = new Map();
      for (let t of c) e.set(t.id, t);
      return e;
    }, [c]),
    he = (0, L.useMemo)(() => {
      let e = new Map();
      for (let t of p) e.set(t.jobId, t);
      return e;
    }, [p]),
    A = (0, L.useMemo)(() => {
      let e = new Map();
      for (let t of p) {
        let n = t.companyName.trim().toLowerCase();
        n && !e.has(n) && e.set(n, t);
      }
      return e;
    }, [p]);
  function j(e, t) {
    let r = new URL(window.location.href);
    (r.searchParams.set(`companyJob`, e),
      window.history.pushState(null, ``, r.pathname + r.search + r.hash),
      n({ jobId: e, fallback: t }));
  }
  function ge() {
    n(null);
    let e = new URL(window.location.href);
    e.searchParams.has(`companyJob`) &&
      (e.searchParams.delete(`companyJob`),
      window.history.replaceState(null, ``, e.pathname + e.search + e.hash));
  }
  if (t) {
    let e = he.get(t.jobId),
      n = me.get(t.jobId),
      r =
        t.fallback ||
        (e ? { companyName: e.companyName, city: e.jobLocation, sector: n?.sector } : void 0);
    return (0, I.jsx)(ae, { jobId: t.jobId, fallback: r, onClose: ge });
  }
  return (0, I.jsxs)(`section`, {
    className: `candidate-jobs`,
    "aria-label": `Jobs`,
    children: [
      (0, I.jsxs)(`div`, {
        className: `candidate-jobs-toolbar`,
        children: [
          (0, I.jsx)(`div`, {
            className: `candidate-jobs-tabs`,
            role: `tablist`,
            "aria-label": `Job lists`,
            children: ut.map((e, t) => {
              let n =
                e.key === `applied` ? p.length : e.key === `saved` ? u.length : S ? 0 : O.length;
              return (0, I.jsxs)(
                `button`,
                {
                  type: `button`,
                  role: `tab`,
                  "aria-selected": i === t,
                  className: i === t ? `is-active` : ``,
                  onClick: () => o(t),
                  children: [
                    (0, I.jsx)(`span`, { children: e.label }),
                    (0, I.jsx)(`span`, {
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
            (0, I.jsxs)(`div`, {
              className: `candidate-jobs-alert-actions`,
              children: [
                !S &&
                  O.length > 0 &&
                  (0, I.jsx)(`button`, {
                    type: `button`,
                    className: `candidate-jobs-clear`,
                    onClick: () => {
                      (O.forEach((e) => k(e.id)), oe(!0));
                    },
                    children: `Clear alerts`,
                  }),
                (0, I.jsxs)(`button`, {
                  type: `button`,
                  className: `candidate-jobs-alert-settings`,
                  onClick: () => ce(!0),
                  children: [
                    (0, I.jsx)(`span`, {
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
      (0, I.jsx)(`div`, { className: `candidate-jobs-divider`, "aria-hidden": `true` }),
      (0, I.jsx)(
        `div`,
        {
          className: `candidate-jobs-content`,
          children: (0, I.jsxs)(`div`, {
            className: `candidate-job-list`,
            children: [
              i === 0 &&
                p.map((e) => {
                  let t = y[e.status],
                    n = e.jobSnapshot ? a(e.jobSnapshot) : me.get(e.jobId),
                    i = me.get(e.jobId)?.record?.timeline || n?.record?.timeline,
                    o = te[e.jobId] || ie[e.companyName.trim().toLowerCase()] || ``,
                    s = { companyName: e.companyName, city: e.jobLocation, sector: n?.sector };
                  return (0, I.jsxs)(
                    `article`,
                    {
                      className: `candidate-job-row is-applied`,
                      children: [
                        (0, I.jsx)(`button`, {
                          type: `button`,
                          className: `candidate-job-logo-btn`,
                          "aria-label": `Open ${e.companyName} company profile`,
                          onClick: () => j(e.jobId, s),
                          children: o
                            ? (0, I.jsx)(`img`, {
                                src: o,
                                alt: ``,
                                className: `candidate-job-logo`,
                              })
                            : (0, I.jsx)(`span`, {
                                className: `candidate-job-initials`,
                                "aria-hidden": `true`,
                                children: dt(e.companyName),
                              }),
                        }),
                        (0, I.jsxs)(`div`, {
                          className: `candidate-job-main`,
                          children: [
                            (0, I.jsx)(`h2`, {
                              children: n
                                ? (0, I.jsx)(`button`, {
                                    type: `button`,
                                    className: `candidate-job-title-link`,
                                    onClick: () => x(n),
                                    children: e.jobTitle,
                                  })
                                : e.jobTitle,
                            }),
                            (0, I.jsxs)(`div`, {
                              className: `candidate-job-company-line`,
                              children: [
                                (0, I.jsxs)(`button`, {
                                  type: `button`,
                                  className: `candidate-company-link`,
                                  title: `View ${e.companyName} employer profile`,
                                  onClick: () => j(e.jobId, s),
                                  children: [
                                    (0, I.jsx)(`span`, { children: e.companyName }),
                                    (0, I.jsx)(`span`, {
                                      className: `candidate-company-link-arrow`,
                                      "aria-hidden": `true`,
                                      children: `↗`,
                                    }),
                                  ],
                                }),
                                e.jobLocation &&
                                  (0, I.jsxs)(I.Fragment, {
                                    children: [
                                      (0, I.jsx)(`span`, {
                                        className: `candidate-job-dot`,
                                        "aria-hidden": `true`,
                                        children: `·`,
                                      }),
                                      (0, I.jsx)(`span`, {
                                        className: `candidate-job-location`,
                                        children: e.jobLocation,
                                      }),
                                    ],
                                  }),
                              ],
                            }),
                          ],
                        }),
                        (0, I.jsxs)(`div`, {
                          className: `candidate-job-date candidate-job-applied-date`,
                          children: [
                            (0, I.jsx)(`span`, {
                              "aria-label": `Applied on ${e.appliedDate}`,
                              children: e.appliedDate,
                            }),
                            i &&
                              (0, I.jsxs)(`span`, {
                                className: `candidate-job-deadline`,
                                children: [`Deadline: `, r(i)],
                              }),
                          ],
                        }),
                        (0, I.jsx)(`div`, {
                          className: `candidate-job-status-stack`,
                          "aria-label": `Application status`,
                          children: (0, I.jsxs)(`span`, {
                            className: `candidate-job-status`,
                            style: { color: `#263c59` },
                            children: [
                              (0, I.jsx)(`span`, {
                                className: `candidate-job-status-dot`,
                                style: { background: t.dotColor || t.pillText },
                                "aria-hidden": `true`,
                              }),
                              (0, I.jsx)(`span`, { children: t.label }),
                            ],
                          }),
                        }),
                      ],
                    },
                    e.id,
                  );
                }),
              i === 0 &&
                !p.length &&
                (0, I.jsxs)(`div`, {
                  className: `candidate-jobs-empty`,
                  children: [
                    (0, I.jsx)(`span`, {
                      className: `candidate-jobs-empty-icon`,
                      "aria-hidden": `true`,
                      children: `↗`,
                    }),
                    (0, I.jsx)(`strong`, { children: `No applications yet` }),
                    (0, I.jsx)(`span`, {
                      children: `Apply for a job and track its progress from here.`,
                    }),
                  ],
                }),
              (i === 1 ? u : i === 2 && !S ? O : []).map((e) => {
                let t = ie[e.company.trim().toLowerCase()] || ``,
                  n = he.get(e.id) || A.get(e.company.trim().toLowerCase()),
                  a = { companyName: e.company, city: e.city, sector: e.sector };
                return (0, I.jsxs)(
                  `article`,
                  {
                    className: `candidate-job-row ${i === 1 ? `is-saved` : `is-alert`}${de.includes(e.id) ? ` is-dismissing` : ``}`,
                    children: [
                      t
                        ? (0, I.jsx)(`img`, { src: t, alt: ``, className: `candidate-job-logo` })
                        : (0, I.jsx)(`span`, {
                            className: `candidate-job-initials`,
                            "aria-hidden": `true`,
                            children: dt(e.company),
                          }),
                      (0, I.jsxs)(`div`, {
                        className: `candidate-job-main`,
                        children: [
                          (0, I.jsx)(`h2`, {
                            children: (0, I.jsx)(`button`, {
                              type: `button`,
                              className: `candidate-job-title-link`,
                              onClick: () => x(e),
                              children: e.title,
                            }),
                          }),
                          (0, I.jsxs)(`div`, {
                            className: `candidate-job-company-line`,
                            children: [
                              n
                                ? (0, I.jsxs)(`button`, {
                                    type: `button`,
                                    className: `candidate-company-link`,
                                    title: `View ${e.company} employer profile`,
                                    onClick: () => j(n.jobId, a),
                                    children: [
                                      (0, I.jsx)(`span`, { children: e.company }),
                                      (0, I.jsx)(`span`, {
                                        className: `candidate-company-link-arrow`,
                                        "aria-hidden": `true`,
                                        children: `↗`,
                                      }),
                                    ],
                                  })
                                : (0, I.jsx)(`span`, {
                                    className: `candidate-job-company-text`,
                                    children: e.company,
                                  }),
                              e.city &&
                                (0, I.jsxs)(I.Fragment, {
                                  children: [
                                    (0, I.jsx)(`span`, {
                                      className: `candidate-job-dot`,
                                      "aria-hidden": `true`,
                                      children: `·`,
                                    }),
                                    (0, I.jsx)(`span`, {
                                      className: `candidate-job-location`,
                                      children: e.city,
                                    }),
                                  ],
                                }),
                            ],
                          }),
                          (e.sector || e.type) &&
                            (0, I.jsxs)(`div`, {
                              className: `candidate-job-tags`,
                              children: [
                                e.sector &&
                                  (0, I.jsx)(`span`, {
                                    className: `candidate-job-tag`,
                                    children: e.sector,
                                  }),
                                e.type &&
                                  (0, I.jsx)(`span`, {
                                    className: `candidate-job-tag`,
                                    children: h(e.type),
                                  }),
                              ],
                            }),
                        ],
                      }),
                      e.record?.timeline &&
                        (0, I.jsxs)(`p`, {
                          className: `candidate-job-date candidate-job-deadline candidate-job-list-deadline`,
                          children: [`Deadline: `, r(e.record.timeline)],
                        }),
                      (0, I.jsxs)(`div`, {
                        className: `candidate-job-side ${i === 2 ? `is-alert-side` : `is-saved-side`}`,
                        children: [
                          i === 2
                            ? (0, I.jsx)(`button`, {
                                type: `button`,
                                className: `candidate-alert-dismiss`,
                                "aria-label": `Clear alert for ${e.title}`,
                                onClick: () => k(e.id),
                                children: (0, I.jsx)(`span`, {
                                  "aria-hidden": `true`,
                                  children: `×`,
                                }),
                              })
                            : null,
                          (0, I.jsx)(`button`, {
                            type: `button`,
                            className: `candidate-job-action${i === 1 ? ` is-apply-action` : ``}`,
                            onClick: () => x(e),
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
                !u.length &&
                (0, I.jsxs)(`div`, {
                  className: `candidate-jobs-empty`,
                  children: [
                    (0, I.jsx)(`span`, {
                      className: `candidate-jobs-empty-icon`,
                      "aria-hidden": `true`,
                      children: `☆`,
                    }),
                    (0, I.jsx)(`strong`, { children: `No saved jobs yet` }),
                    (0, I.jsx)(`span`, {
                      children: `Save jobs while browsing and they will appear here.`,
                    }),
                  ],
                }),
              i === 2 &&
                (S || !O.length) &&
                (0, I.jsxs)(`div`, {
                  className: `candidate-jobs-empty`,
                  children: [
                    (0, I.jsx)(`span`, {
                      className: `candidate-jobs-empty-icon`,
                      "aria-hidden": `true`,
                      children: `✓`,
                    }),
                    (0, I.jsx)(`strong`, { children: `You’re all caught up` }),
                    (0, I.jsx)(`span`, {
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
        (0, I.jsx)(lt, {
          onClose: () => {
            (ce(!1), oe(!1));
          },
        }),
      b && (0, I.jsx)(N, { job: b, onClose: () => x(null) }),
    ],
  });
}
async function pt() {
  let {
    data: { user: e },
  } = await _.auth.getUser();
  if (!e) throw Error(`Please sign in to manage notifications.`);
  let { data: t, error: n } = await _.from(`hrwala_notification_preferences`)
    .select(`application_updates`)
    .eq(`id`, e.id)
    .maybeSingle();
  if (n) throw Error(`Application email preferences could not be loaded.`);
  return t ? t.application_updates !== !1 : null;
}
async function mt(e) {
  let {
    data: { user: t },
  } = await _.auth.getUser();
  if (!t) throw Error(`Please sign in to manage notifications.`);
  let { error: n } = await _.from(`hrwala_notification_preferences`).upsert({
    id: t.id,
    application_updates: e,
  });
  if (n) throw Error(`Application email preferences could not be saved.`);
}
async function ht() {
  let { data: e, error: t } = await _.auth.getUser();
  if (t || !e.user) throw Error(`Please sign in again to manage privacy.`);
  let { data: n, error: r } = await _.from(`hrwala_candidate_privacy`)
    .select(`visibility,show_phone`)
    .eq(`id`, e.user.id)
    .maybeSingle();
  if (r) throw Error(`Your privacy settings could not be loaded. Please try again.`);
  return {
    visibility: n?.visibility === `applications` ? `applications` : `all`,
    showPhone: n?.show_phone === !0,
  };
}
async function R(e) {
  let { data: t, error: n } = await _.auth.getUser();
  if (n || !t.user) throw Error(`Please sign in again to manage privacy.`);
  let r = { visibility: e.visibility, show_phone: e.showPhone },
    i = await _.from(`hrwala_candidate_privacy`).insert({ id: t.user.id, ...r });
  if (!i.error) return;
  if (i.error.code !== `23505`)
    throw Error(`Privacy settings could not be saved. Please try again.`);
  let a = await _.from(`hrwala_candidate_privacy`).update(r).eq(`id`, t.user.id).select(`id`);
  if (a.error || !a.data?.length)
    throw Error(`Privacy settings could not be saved. Please try again.`);
}
var gt = Ae;
function _t({ mode: e }) {
  let [t, n] = (0, L.useState)(gt);
  (0, L.useEffect)(() => {
    let e = !0;
    return (
      pt()
        .then((t) => {
          e &&
            (t === null
              ? mt(Ae().application).catch(() => {})
              : n((e) => ({ ...e, application: t })));
        })
        .catch(() => {}),
      () => {
        e = !1;
      }
    );
  }, []);
  let [r, i] = (0, L.useState)(``),
    [a, o] = (0, L.useState)(``),
    [s, c] = (0, L.useState)(!1),
    [l, u] = (0, L.useState)(!1),
    [d, f] = (0, L.useState)(``),
    [p, m] = (0, L.useState)(0),
    [h, g] = (0, L.useState)(!1),
    [ee, te] = (0, L.useState)(!0),
    [ne, re] = (0, L.useState)(!1),
    [v, y] = (0, L.useState)(0);
  (0, L.useEffect)(() => {
    if (e !== `privacy`) return;
    let t = !0;
    return (
      te(!0),
      re(!1),
      ht()
        .then((e) => {
          t && (n((t) => ({ ...t, ...e })), re(!0));
        })
        .catch((e) => {
          t && i(e.message);
        })
        .finally(() => {
          t && te(!1);
        }),
      () => {
        t = !1;
      }
    );
  }, [e, v]);
  async function b(e) {
    if (ee || !ne) return;
    let n = { ...t, ...e };
    (te(!0), i(``));
    try {
      (await R(n), x(n, `Privacy settings saved.`));
    } catch (e) {
      i(e instanceof Error ? e.message : `Privacy settings could not be saved.`);
    } finally {
      te(!1);
    }
  }
  function x(e, r = `Settings saved.`) {
    (e.application !== t.application && mt(e.application).catch((e) => i(e.message)),
      e.frequency !== t.frequency &&
        tt()
          .then((t) =>
            nt({
              ...t,
              enabled: e.frequency !== `Off` && t.enabled,
              frequency: e.frequency === `Weekly` ? `Weekly` : `Daily`,
            }),
          )
          .catch((e) => i(e.message)),
      n(e),
      localStorage.setItem(`hrwala-settings`, JSON.stringify(e)),
      window.dispatchEvent(new CustomEvent(ze)),
      i(r));
  }
  async function S() {
    if (!(h || (We && !d))) {
      (i(``), g(!0));
      try {
        let { data: e, error: t } = await _.auth.getUser();
        if (t || !e.user?.email) {
          i(`Please sign in again to change your password.`);
          return;
        }
        let { error: n } = await _.auth.resetPasswordForEmail(e.user.email, {
          redirectTo: `${window.location.origin}/reset-password?intent=find`,
          captchaToken: d,
        });
        i(n ? n.message : `Password reset link sent to your email.`);
      } catch {
        i(`Unable to send the reset email. Check your connection and try again.`);
      } finally {
        (g(!1), f(``), m((e) => e + 1));
      }
    }
  }
  async function ae(e) {
    if ((e.preventDefault(), !a.trim())) return;
    let { error: t } = await _.auth.updateUser({ email: a.trim() });
    i(t ? t.message : `Confirmation links sent to your old and new email addresses.`);
  }
  async function oe() {
    (await ie(),
      history.pushState({}, ``, `/`),
      window.dispatchEvent(new PopStateEvent(`popstate`)));
  }
  async function se() {
    if (!s) {
      if (!l) u(!0);
      else {
        c(!0);
        try {
          await E();
        } catch (e) {
          i(e instanceof Error ? e.message : `Account deletion failed.`);
        } finally {
          c(!1);
        }
      }
    }
  }
  return e === `privacy`
    ? (0, I.jsxs)(`section`, {
        className: `candidate-settings`,
        "aria-label": `Account and Privacy`,
        children: [
          (0, I.jsx)(`h2`, { children: `Account` }),
          (0, I.jsx)(ke, { role: `candidate` }),
          (0, I.jsx)(`div`, { className: `candidate-settings-divider` }),
          (0, I.jsxs)(`form`, {
            className: `candidate-settings-row candidate-email-row`,
            onSubmit: ae,
            children: [
              (0, I.jsxs)(`div`, {
                children: [
                  (0, I.jsx)(`h3`, { children: `Change Your Email Address` }),
                  (0, I.jsx)(`p`, {
                    children: `Enter the new email address you'd like to use for your HRwala account.`,
                  }),
                ],
              }),
              (0, I.jsxs)(`div`, {
                className: `candidate-email-control`,
                children: [
                  (0, I.jsx)(`input`, {
                    type: `email`,
                    value: a,
                    onChange: (e) => o(e.target.value),
                    placeholder: `new-email@example.com`,
                    "aria-label": `New email address`,
                  }),
                  (0, I.jsx)(`button`, { type: `submit`, children: `Change Email` }),
                ],
              }),
            ],
          }),
          (0, I.jsxs)(`section`, {
            className: `candidate-settings-section`,
            children: [
              (0, I.jsx)(`h3`, { children: `Profile Visibility` }),
              (0, I.jsx)(`div`, {
                className: `candidate-radio-options`,
                children: [
                  [`applications`, `Only Employers I Apply to`],
                  [`all`, `All Employers`],
                ].map(([e, n]) =>
                  (0, I.jsxs)(
                    `label`,
                    {
                      children: [
                        (0, I.jsx)(`input`, {
                          type: `radio`,
                          disabled: ee || !ne,
                          checked: t.visibility === e,
                          onChange: () => void b({ visibility: e }),
                        }),
                        (0, I.jsx)(`span`, { children: n }),
                      ],
                    },
                    e,
                  ),
                ),
              }),
            ],
          }),
          (0, I.jsxs)(`section`, {
            className: `candidate-settings-section candidate-contact-settings`,
            children: [
              (0, I.jsxs)(`div`, {
                children: [
                  (0, I.jsx)(`h3`, { children: `Contact & Privacy` }),
                  (0, I.jsx)(`p`, {
                    children: (0, I.jsx)(`strong`, { children: `Show my phone number` }),
                  }),
                  (0, I.jsx)(`p`, {
                    children: `Let employers you apply to see your phone number.`,
                  }),
                ],
              }),
              (0, I.jsxs)(`label`, {
                className: `candidate-toggle`,
                "aria-label": `Show my phone number`,
                children: [
                  (0, I.jsx)(`input`, {
                    type: `checkbox`,
                    disabled: ee || !ne,
                    checked: t.showPhone,
                    onChange: (e) => void b({ showPhone: e.target.checked }),
                  }),
                  (0, I.jsx)(`span`, {}),
                ],
              }),
            ],
          }),
          (0, I.jsxs)(`section`, {
            className: `candidate-settings-section candidate-account-actions`,
            children: [
              (0, I.jsx)(`h3`, { children: `Manage Account` }),
              (0, I.jsxs)(`div`, {
                children: [
                  (0, I.jsx)(`button`, {
                    type: `button`,
                    className: `candidate-signout`,
                    onClick: oe,
                    children: `Sign Out`,
                  }),
                  (0, I.jsx)(`button`, {
                    type: `button`,
                    className: `candidate-delete`,
                    disabled: s,
                    onClick: () => void se(),
                    children: s
                      ? `Deleting...`
                      : l
                        ? `Confirm permanent deletion`
                        : `Delete Account`,
                  }),
                ],
              }),
              l &&
                (0, I.jsx)(`p`, {
                  className: `candidate-delete-warning`,
                  children: `This permanently deletes your account and its data. Confirm only if you want to continue.`,
                }),
            ],
          }),
          r &&
            (0, I.jsx)(`p`, {
              className: `candidate-settings-notice`,
              role: `status`,
              children: r,
            }),
          !ee &&
            !ne &&
            (0, I.jsx)(`button`, {
              type: `button`,
              onClick: () => y((e) => e + 1),
              children: `Retry privacy settings`,
            }),
        ],
      })
    : (0, I.jsxs)(`section`, {
        className: `candidate-settings`,
        "aria-label": `Settings`,
        children: [
          (0, I.jsx)(`h2`, { children: `Settings` }),
          (0, I.jsx)(`div`, { className: `candidate-settings-divider` }),
          (0, I.jsxs)(`section`, {
            className: `candidate-settings-row`,
            children: [
              (0, I.jsxs)(`div`, {
                children: [
                  (0, I.jsx)(`h3`, { children: `Change Account Password` }),
                  (0, I.jsx)(`p`, {
                    children: `Enter the new password you'd like to use for your HRwala account.`,
                  }),
                ],
              }),
              (0, I.jsx)(`button`, {
                type: `button`,
                disabled: h || (We && !d),
                onClick: () => void S(),
                children: h ? `Sending...` : `Change Password`,
              }),
            ],
          }),
          (0, I.jsx)(Ge, { onToken: f }, p),
          (0, I.jsxs)(`section`, {
            className: `candidate-notifications`,
            children: [
              (0, I.jsxs)(`div`, {
                className: `candidate-notifications-header`,
                children: [
                  (0, I.jsx)(`h3`, { children: `Notifications` }),
                  (0, I.jsx)(`span`, { className: `candidate-email-heading`, children: `Enabled` }),
                ],
              }),
              [
                [`application`, `Application Updates`],
                [`interviews`, `Interview Updates`],
                [`messages`, `New Messages`],
              ].map(([e, n]) =>
                (0, I.jsxs)(
                  `label`,
                  {
                    className: `candidate-notification-row`,
                    children: [
                      (0, I.jsx)(`span`, { children: n }),
                      (0, I.jsxs)(`span`, {
                        className: `candidate-toggle`,
                        children: [
                          (0, I.jsx)(`input`, {
                            type: `checkbox`,
                            checked: t[e],
                            onChange: (n) => x({ ...t, [e]: n.target.checked }),
                          }),
                          (0, I.jsx)(`span`, {}),
                        ],
                      }),
                    ],
                  },
                  e,
                ),
              ),
            ],
          }),
          (0, I.jsx)(Le, {
            conversationNotifications: t.conversationNotifications,
            notificationSound: t.notificationSound,
            enterToSend: t.enterToSend,
            onChange: (e) => x({ ...t, ...e }),
          }),
          (0, I.jsxs)(`section`, {
            className: `candidate-settings-section candidate-alert-preferences`,
            children: [
              (0, I.jsx)(`h3`, { children: `Job Alert Preferences` }),
              (0, I.jsx)(`p`, { children: `Email Frequency` }),
              (0, I.jsx)(`div`, {
                className: `candidate-radio-options`,
                children: [`Daily`, `Weekly`, `Off`].map((e) =>
                  (0, I.jsxs)(
                    `label`,
                    {
                      children: [
                        (0, I.jsx)(`input`, {
                          type: `radio`,
                          checked: t.frequency === e,
                          onChange: () => x({ ...t, frequency: e }),
                        }),
                        (0, I.jsx)(`span`, { children: e }),
                      ],
                    },
                    e,
                  ),
                ),
              }),
            ],
          }),
          r &&
            (0, I.jsx)(`p`, {
              className: `candidate-settings-notice`,
              role: `status`,
              children: r,
            }),
        ],
      });
}
var vt = new Map(),
  z = (e) => `profile-video:${e.trim().toLowerCase()}`,
  B = new Map();
function yt(e) {
  let t = e.trim().toLowerCase(),
    n = vt.get(t);
  if (n && n.expires > Date.now()) return Promise.resolve(n.value);
  let r = B.get(t);
  if (r) return r;
  let i = V(e)
    .then((e) => (B.get(t) === i && vt.set(t, { value: e, expires: Date.now() + 6e4 }), e))
    .finally(() => {
      B.get(t) === i && B.delete(t);
    });
  return (B.set(t, i), i);
}
async function V(e) {
  let n = await P(e);
  if (!n) return;
  let r = (await O(n.id, `video`))[0];
  if (!r) {
    let i = await t(z(e)).catch(() => void 0);
    if (!i) return;
    let a =
      i instanceof File ? i : new File([i], `profile-video.mp4`, { type: i.type || `video/mp4` });
    ((r = await w(n.id, `video`, `profile`, a)), await A([z(e)]).catch(() => {}));
  }
  if (!r.deleted && r.path) return { url: await oe(r.path), name: r.file_name };
}
async function bt(e, t) {
  if (!t.type.startsWith(`video/`)) throw Error(`Please choose a video file.`);
  if (t.size > 41943040) throw Error(`Your video must be 40 MB or smaller.`);
  if (!t.size) throw Error(`This video is empty. Please choose another file.`);
  let n = await P(e);
  if (!n) throw Error(`Please sign in first.`);
  (vt.delete(e.trim().toLowerCase()), B.delete(e.trim().toLowerCase()));
  let r = (await O(n.id, `video`))[0],
    i = await w(n.id, `video`, `profile`, t);
  (r?.path && r.path !== i.path && (await _.storage.from(ge).remove([r.path])),
    await A([z(e)]).catch(() => {}));
}
async function xt(e) {
  let t = await P(e);
  if (!t) throw Error(`Please sign in first.`);
  (vt.delete(e.trim().toLowerCase()), B.delete(e.trim().toLowerCase()));
  let n = (await O(t.id, `video`))[0];
  if (n) await x(n);
  else {
    let { saveMedia: e } = await j(
      async () => {
        let { saveMedia: e } = await import(`./index-DVvFCWxS.js`).then((e) => e.sn);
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
  await A([z(e)]).catch(() => {});
}
var St = `/assets/portal-account/`,
  Ct = [`Personal Info`, `Experience`, `Academics`, `Certification`, `Skill Set`],
  wt = [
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
  ],
  Tt = [0, 1, 2, 3, 8, 9, 4, 5, 6, 7];
function Et(e) {
  let t = new URLSearchParams(e).get(`tab`);
  return !t || t === `dashboard`
    ? 0
    : t === `help`
      ? 7
      : t === `communities`
        ? 8
        : t === `connections`
          ? 9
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
var Dt =
    `ADA.ADC.ADS.A Levels.Associate Degree, USA.BA.BA Hons.BArch.BBA Hons.BCom.BDS.BE.BEd.BS.BSc.BSc Engineering.BSc Hons, UK.DAE, Diploma.DBA.Diploma in IT.DLitt.DPT.DSc.DVM.EdD.EMBA.EngD.FA.FSc.High School Diploma, USA.HND, UK.IB Diploma.ICom.ICS.IGCSE.Junior School.LLB.LLM.M Phil.MA.Matric / SSC.MBA.MBBS.MD, USA.ME.MEd.Middle School.MPA.MPH.MS.MSc.MSc Hons.O Levels.PharmD.PHD.Polytechnic Diploma.Post-Doctorate`.split(
      `.`,
    ),
  Ot =
    `Accounting.Aerospace.Agriculture.Anthropology.Arabic.Architecture.Artificial Intelligence.Arts.Banking.Biochemistry.Biology.Biomedical.Biotechnology.Botany.Business Administration.Chemical.Chemistry.Civil.Commerce.Computer Engineering.Computer Science.Cyber Security.Data Science.Dentistry.Design.Economics.Education.Electrical.Electronics.English.Environmental Engineering.Environmental Science.Finance.Fine Arts.Food Science.Forestry.Geography.Geology.History.Home Economics.Hospitality and Tourism.Human Resources.Industrial.Information Technology.International Relations.Islamic Studies.Journalism.Law.Library and Information Science.Linguistics.Literature.Management Sciences.Marketing.Mass Communication.Mathematics.Mechanical.Mechatronics.Media Studies.Medical Laboratory Technology.Medicine.Metallurgy.Microbiology.Mining.Nursing.Nutrition.Pakistan Studies.Persian.Petroleum.Pharmacy.Philosophy.Physical Education.Physics.Physiotherapy.Political Science.Project Management.Psychology.Public Administration.Public Health.Science.Social Work.Sociology.Software Engineering.Statistics.Supply Chain Management.Telecommunication.Textile.Urdu.Veterinary Science.Zoology`.split(
      `.`,
    ),
  kt =
    `Aga Khan University.Air University.Allama Iqbal Open University.Bahauddin Zakariya University.Bahria University.Beaconhouse National University.Capital University of Science & Technology.COMSATS University Islamabad.DHA Suffa University.Dow University of Health Sciences.Fatima Jinnah Women University.Federal Urdu University.Forman Christian College.GIFT University.Ghulam Ishaq Khan Institute.Government College University Faisalabad.Government College University Lahore.Habib University.Hamdard University.Hazara University.IBA Karachi.IBA Sukkur.Information Technology University.International Islamic University.Iqra University.Islamia University Bahawalpur.Karachi Institute of Economics and Technology.Kinnaird College for Women.Lahore College for Women University.Lahore Garrison University.Lahore School of Economics.Lahore University of Management Sciences.Liaquat University of Medical & Health Sciences.Mehran University of Engineering and Technology.National Defence University.National Textile University.National University of Computer and Emerging Sciences.National University of Medical Sciences.National University of Modern Languages.National University of Sciences and Technology.NED University of Engineering and Technology.NFC Institute of Engineering and Technology.Pakistan Institute of Engineering and Applied Sciences.Quaid-i-Azam University.Rawalpindi Medical University.Riphah International University.Shaheed Zulfikar Ali Bhutto Institute of Science and Technology.Sir Syed University of Engineering and Technology.University of Agriculture Faisalabad.University of Azad Jammu and Kashmir.University of Balochistan.University of Central Punjab.University of Engineering and Technology Lahore.University of Engineering and Technology Peshawar.University of Engineering and Technology Taxila.University of Gujrat.University of Haripur.University of Karachi.University of Lahore.University of Malakand.University of Management and Technology.University of Peshawar.University of Sargodha.University of Sindh.University of Swat.University of the Punjab.Virtual University of Pakistan.Ziauddin University.Adamjee Government Science College.Aitchison College.Bahria College Karachi.Cadet College Hassan Abdal.Cadet College Petaro.Concordia Colleges.DJ Science College.Fazaia Degree College.Forman Christian College (Intermediate).Government College of Commerce.Government College for Women.Government Islamia College Civil Lines.Government Islamia College Lahore.Khyber Government College.Kinnaird College (Intermediate).Liaquat College of Medicine & Dentistry.Punjab College.Punjab Group of Colleges.Riphah International College.Sindh Muslim Government Science College.Superior College.The Educators College.University College Peshawar`.split(
      `.`,
    ),
  At =
    `AAT – Accounting Technician.ACA – Chartered Accountant (ICAEW).ACCA – Chartered Certified Accountant.ACLS – Advanced Cardiac Life Support.ACP – Agile Certified Practitioner.ARM – Associate in Risk Management.ASE – Automotive Service Excellence.ATP – Airline Transport Pilot.AWS – Certified Solutions Architect.AWS CWI – Certified Welding Inspector.AZ-104 – Azure Administrator.BCBA – Board Certified Behavior Analyst.BCC – Board Certified Coach.BLS – Basic Life Support.BREEAM – Sustainability Assessor.BPI – Building Analyst Professional.CA – Chartered Accountant.CAIA – Chartered Alternative Investment Analyst.CAMS – Anti-Money Laundering Specialist.CAPM – Certified Associate Project Management.CBAP – Business Analysis Professional.CCNA – Cisco Certified Network Associate.CCNP – Cisco Certified Network Professional.CCP – Certified Compensation Professional.CCSP – Cloud Security Professional.CEBS – Certified Employee Benefit Specialist.CEH – Certified Ethical Hacker.CFA – Chartered Financial Analyst.CFE – Certified Fraud Examiner.CFP – Certified Financial Planner.ChFC – Chartered Financial Consultant.CHRL – Chartered HR Leader.CHRP – Chartered HR Professional.CIA – Certified Internal Auditor.CIMA – Chartered Institute Management Accountants.CIPD – Chartered Institute Personnel Development.CIPP – Certified Information Privacy Professional.CISA – Certified Information Systems Auditor.CISM – Certified Information Security Manager.CISSP – Information Systems Security Professional.CKA – Certified Kubernetes Administrator.CLU – Chartered Life Underwriter.CMA – Certified Management Accountant.CMP – Certified Meeting Professional.CMRP – Maintenance Reliability Professional.CNA – Certified Nursing Assistant.CompTIA A+ – IT Technician.CompTIA Security+ – Security Fundamentals.CPA – Certified Public Accountant.CPC – Certified Professional Coder.CPCU – Chartered Property Casualty Underwriter.CPHR – Certified Professional Human Resources.CPIM – Production and Inventory Management.CPP – Certified Protection Professional.CPSM – Certified Professional Supply Management.CPT – Certified Personal Trainer.CQA – Certified Quality Auditor.CQE – Certified Quality Engineer.CRISC – Risk and Information Controls.CRNA – Certified Registered Nurse Anesthetist.CSCP – Certified Supply Chain Professional.CSM – Certified Scrum Master.CSP – Certified Safety Professional.CSSBB – Six Sigma Black Belt.CTP – Certified Treasury Professional.CVS – Certified Value Specialist.DANB – Dental Assistant.DBIA – Design-Build Professional.DAMA CDMP – Data Management.DevOps Foundation – DevOps Institute.DipIFR – International Financial Reporting.DP-203 – Azure Data Engineer.DOT – Medical Examiner Certificate.EA – Enrolled Agent.ECSA – EC-Council Security Analyst.EIT – Engineer in Training.EMT – Emergency Medical Technician.EPA 608 – HVAC Refrigerant Certification.ESL – Teaching Certificate.FCCA – Fellow Chartered Certified Accountant.FE – Fundamentals of Engineering.FLMI – Life Management Institute.FRM – Financial Risk Manager.FSA – Fellow Society of Actuaries.FAC-P/PM – Federal Acquisition Certification.GCIH – GIAC Incident Handler.GISP – GIS Professional.GPHR – Global Professional HR.GSEC – GIAC Security Essentials.Google Cloud – Professional Cloud Architect.Green Belt – Lean Six Sigma.HACCP – Food Safety Certification.HAZWOPER – Hazardous Waste Operations.HCISPP – Healthcare Information Security Practitioner.HRCI – PHR (Professional HR).HRCI – SPHR (Senior Professional).IAPP – Privacy Certification.IFMA CFM – Certified Facility Manager.IMA – Management Accounting Certification.ISO 27001 – Lead Auditor.ISO 9001 – Lead Auditor.ITIL 4 – Foundation.IOSH – Managing Safely.JNCIA – Juniper Networks Associate.JNCIE – Juniper Networks Expert.Jira – Atlassian Administrator.Journeyman – Electrician License.JLPT – Japanese Language Proficiency.KCNA – Kubernetes Cloud Native Associate.CKAD – Kubernetes Application Developer.Kanban – Management Professional.KM – Knowledge Management Certification.KPI – Performance Management Certification.LCSW – Licensed Clinical Social Worker.LEED AP – Green Building Professional.LFCS – Linux Foundation Sysadmin.LMT – Licensed Massage Therapist.LPIC-1 – Linux Administrator.LPN – Licensed Practical Nurse.Lean Six Sigma – Green Belt.MCIPD – Chartered Personnel Development Member.MOS – Microsoft Office Specialist.MRICS – Chartered Surveyor.MS-900 – Microsoft 365 Fundamentals.MLO – Mortgage Loan Originator.MBCI – Business Continuity Institute.NASM-CPT – Personal Training.NATE – HVAC Technician Certification.NBCOT – Occupational Therapy.NCARB – Architect Registration.NCLEX-RN – Registered Nurse Exam.NEBOSH – Occupational Health Safety.NMLS – Mortgage Licensing.NPTE – Physical Therapist Exam.NREMT – National Emergency Medical Technician.OCP – Oracle Certified Professional.OSCP – Offensive Security Professional.OSHA 30 – Safety Certification.OTR – Registered Occupational Therapist.OPM3 – Organizational Project Management.PA-C – Physician Assistant Certified.PCC – ICF Professional Certified Coach.PE – Professional Engineer.PgMP – Program Management Professional.PHR – Professional in Human Resources.PL-300 – Power BI Analyst.PMI-ACP – Agile Certified Practitioner.PMI-PBA – Professional Business Analysis.PMI-RMP – Risk Management Professional.PMP – Project Management Professional.PRINCE2 – Project Management Methodology.PSM – Professional Scrum Master.PSPO – Professional Scrum Product Owner.PTA – Physical Therapist Assistant.QMS – Lead Auditor.QPA – Qualified Plan Administrator.QSA – Qualified Security Assessor.QSD – Stormwater Developer.QuickBooks – ProAdvisor Certification.RA – Registered Architect.RCDD – Registered Communications Distribution Designer.RD – Registered Dietitian.RHCE – Red Hat Certified Engineer.RHIA – Registered Health Information Administrator.RHIT – Registered Health Information Technician.RN – Registered Nurse.RRT – Registered Respiratory Therapist.RSP – Registered Safety Professional.RYT – Registered Yoga Teacher.SAFe – Agilist.SAP – Certified Consultant.SCP – SHRM Senior Certified Professional.SHRM-CP – Certified Professional.SHRM-SCP – Senior Certified Professional.SIE – Securities Industry Essentials.SPHR – Senior Professional in HR.SSCP – Systems Security Practitioner.Series 7 – General Securities Representative.Series 66 – Uniform Combined State Law.Tableau – Desktop Specialist.TEFL – Teaching English Foreign Language.TESOL – Teaching English Other Languages.TIPS – Alcohol Server Certification.TOGAF – Enterprise Architecture.Teacher Certification – State License.UiPath – RPA Associate.Unity – Certified Programmer.USPAP – Real Estate Appraiser.USCG – Captain's License.UEFA – Coaching License.UX – NN/g Certification.VCP – VMware Certified Professional.VMCE – Veeam Certified Engineer.CVT – Certified Veterinary Technician.CRC – Certified Rehabilitation Counselor.Vendor Management – Professional Certification.WELL AP – Accredited Professional.WFR – Wilderness First Responder.WHMIS – Workplace Hazardous Materials Certification.WSET – Wine and Spirits.WCNA – Wireshark Certified Network Analyst.WEMT – Wilderness Emergency Medical Technician.X-Ray Tech – ARRT.XBRL – Certified Reporting Professional.Xactimate – Certified Estimator.Xero – Advisor Certification.XM – Experience Management Certification.Yellow Belt – Six Sigma.Yachtmaster – Offshore Certificate.YMCA – Personal Trainer Certification.Youth Mental Health First Aid.Yoga Alliance – RYT-200.Zabbix – Certified Specialist.Zachman – Certified Enterprise Architect.Zendesk – Certified Administrator.Zend – PHP Certification.Zscaler – Cloud Administrator`.split(
      `.`,
    ),
  H = kt.indexOf(`Adamjee Government Science College`),
  U = kt.slice(0, H),
  W = kt.slice(H),
  jt = {
    groups: [
      { label: `Universities`, customKind: `university`, options: U },
      { label: `Colleges`, customKind: `college`, options: W },
    ],
    rootCustomKind: `university / college`,
  };
function Mt({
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
    [l, u] = (0, L.useState)(``),
    d = (0, L.useRef)(null),
    f = c.join(`, `),
    p = s === void 0 ? void 0 : Math.max(0, s - (f ? f.length + 2 : 0)),
    m = f.length + (f && l ? 2 : 0) + l.length;
  (0, L.useEffect)(() => {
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
  return (0, I.jsxs)(I.Fragment, {
    children: [
      (0, I.jsxs)(`span`, {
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
            (0, I.jsxs)(
              `span`,
              {
                className: `dashboard-tool-chip`,
                children: [
                  (0, I.jsx)(`span`, { title: e, children: e }),
                  (0, I.jsx)(`span`, {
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
          (0, I.jsx)(`input`, {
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
          (0, I.jsx)(`input`, { type: `hidden`, name: n, value: e, required: a }),
        ],
      }),
      s !== void 0 &&
        !o &&
        (0, I.jsxs)(`small`, { className: `dashboard-comma-count`, children: [m, `/`, s] }),
    ],
  });
}
function Nt({ value: e, onChange: t, name: n, label: r }) {
  return (0, I.jsx)(`input`, {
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
var Pt = () => ({ profession: ``, sector: ``, experience: `` });
function Ft(e) {
  try {
    let t = JSON.parse(e.professionEntries || `null`);
    if (
      Array.isArray(t) &&
      t.length &&
      t.every(
        (e) => e && [`profession`, `sector`, `experience`].every((t) => typeof e[t] == `string`),
      )
    )
      return Kt(t);
  } catch {}
  return [{ ...Pt(), profession: e.profession || `` }];
}
var It = [`Beginner`, `Intermediate`, `Advanced`, `Expert`],
  Lt = () => ({ skill: ``, tools: ``, practiced: ``, level: ``, company: `` });
function Rt(e) {
  try {
    let t = JSON.parse(e.skillEntries || `null`);
    if (
      Array.isArray(t) &&
      t.length &&
      t.every(
        (e) => e && [`skill`, `tools`, `practiced`, `level`].every((t) => typeof e[t] == `string`),
      )
    )
      return Kt(t.map((e) => ({ ...e, company: typeof e.company == `string` ? e.company : `` })));
  } catch {}
  return [{ ...Lt(), skill: e.skills || `` }];
}
var zt = () => ({ responsibility: ``, details: `` });
function Bt(e) {
  try {
    let t = JSON.parse(e.expertiseEntries || `null`);
    if (
      Array.isArray(t) &&
      t.length &&
      t.every((e) => e && typeof e.responsibility == `string` && typeof e.details == `string`)
    )
      return Kt(t);
  } catch {}
  return [{ responsibility: e.expertise || ``, details: `` }];
}
function Vt(e) {
  return Bt(e);
}
var Ht = () => ({ designation: ``, organization: ``, city: ``, from: ``, to: ``, expertise: `` });
function Ut(e) {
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
      return Kt(
        t.map((e) => ({ ...e, expertise: typeof e.expertise == `string` ? e.expertise : `` })),
      );
  } catch {}
  return [{ ...Ht(), designation: e.role || ``, organization: e.company || `` }];
}
function Wt(e, t) {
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
var Gt = () => ({ degree: ``, fieldOfStudy: ``, institution: ``, completionYear: `` });
function Kt(e) {
  let t = [...e];
  for (; t.length > 1 && Object.values(t[t.length - 1]).every((e) => !l(e).trim());) t.pop();
  return t.length ? t : e.slice(0, 1);
}
function qt(e) {
  try {
    let t = JSON.parse(e.academics || `null`);
    if (
      Array.isArray(t) &&
      t.length &&
      t.every(
        (e) => e && [`degree`, `fieldOfStudy`, `institution`].every((t) => typeof e[t] == `string`),
      )
    )
      return Kt(
        t.map((t) => {
          let n = {
            degree: t.degree || ``,
            fieldOfStudy: t.fieldOfStudy || ``,
            institution: t.institution || ``,
            completionYear: t.completionYear || t.completionTo || t.completionFrom || ``,
          };
          return e.cvFetched === `true` ? De(n) : n;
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
function Jt() {
  try {
    let e = JSON.parse(localStorage.getItem(`hrwala-candidate-draft`) || `{}`);
    return le(e && typeof e == `object` && !Array.isArray(e) ? e : {});
  } catch {
    return {};
  }
}
function Yt(e) {
  if (e.profileComplete !== `true` || !e.email) return !1;
  try {
    let t = new URL(`https://tuoefnaaroqhguyuwson.supabase.co`).hostname.split(`.`)[0],
      n = JSON.parse(localStorage.getItem(`sb-${t}-auth-token`) || `null`);
    return !!n?.user?.email && n.user.email.toLowerCase() === e.email.toLowerCase();
  } catch {
    return !1;
  }
}
function Xt(e) {
  if (e === `Present`) return `Present`;
  if (!/^\d{4}-\d{2}$/.test(e)) return ``;
  let [t, n] = e.split(`-`).map(Number);
  return n < 1 || n > 12
    ? ``
    : new Intl.DateTimeFormat(`en`, { month: `short`, year: `numeric`, timeZone: `UTC` }).format(
        new Date(Date.UTC(t, n - 1, 1)),
      );
}
function Zt({ label: e, name: t, value: r, minimum: i, readOnly: a = !1, onChange: o }) {
  return (0, I.jsxs)(`label`, {
    className: `dashboard-field dashboard-month-field`,
    children: [
      (0, I.jsx)(`span`, { children: e }),
      (0, I.jsx)(n, {
        monthOnly: !0,
        name: t,
        label: e,
        value: r,
        min: i || `1900-01`,
        max: `${new Date().getFullYear() + 1}-12`,
        readOnly: a,
        onChange: o,
      }),
    ],
  });
}
function Qt() {
  let e = Jt(),
    [r, i] = (0, L.useState)(e),
    a = r.profileComplete === `true`,
    [s, p] = (0, L.useState)(() => new URLSearchParams(window.location.search).get(`ticket`) || ``),
    [m, h] = (0, L.useState)(() => {
      let t = Et(window.location.search);
      return t >= 4 || e.profileComplete === `true` ? t : 0;
    });
  (0, L.useEffect)(() => {
    let e = () => {
        let e = new URLSearchParams(window.location.search);
        p(e.get(`ticket`) || ``);
        let t = Et(window.location.search);
        if (Jt().profileComplete !== `true` && t > 0 && t < 4) {
          if ((h(0), e.has(`tab`))) {
            let e = new URL(window.location.href);
            (e.searchParams.delete(`tab`),
              history.replaceState({}, ``, e.pathname + e.search + e.hash));
          }
        } else if ((h(t), Jt().profileComplete === `true`)) {
          let e = t === 0 && history.state?.hrwalaProfileEdit === !0;
          (e
            ? sessionStorage.setItem(`hrwala-profile-mode`, `edit`)
            : sessionStorage.removeItem(`hrwala-profile-mode`),
            y(!e),
            G(``));
        }
      },
      t = Et(window.location.search);
    if (!a && new URLSearchParams(window.location.search).has(`tab`) && t > 0 && t < 4) {
      let e = new URL(window.location.href);
      (e.searchParams.delete(`tab`), history.replaceState({}, ``, e.pathname + e.search + e.hash));
    }
    return (
      window.addEventListener(`popstate`, e), () => window.removeEventListener(`popstate`, e)
    );
  }, [a]);
  function ie(e) {
    if (e >= wt.length || (!a && e > 0 && e < 4) || e === m) return;
    let t = new URL(window.location.href);
    (e !== 7 && t.searchParams.delete(`ticket`),
      e === 9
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
      h(e),
      e === 0 && hn(),
      R.current && (R.current.open = !1));
  }
  let [v, y] = (0, L.useState)(
      () =>
        e.profileComplete === `true` && sessionStorage.getItem(`hrwala-profile-mode`) !== `edit`,
    ),
    b = !v && sessionStorage.getItem(`hrwala-profile-mode`) === `edit`,
    [x, S] = (0, L.useState)(() => Yt(e)),
    [ae, oe] = (0, L.useState)(``),
    [C, w] = (0, L.useState)(``),
    [T, E] = (0, L.useState)(``),
    [de, O] = (0, L.useState)(``),
    [k, A] = (0, L.useState)(null),
    j = k !== null,
    [ge, M] = (0, L.useState)(``),
    N = (0, L.useRef)(``),
    [P, Ce] = (0, L.useState)(null),
    [we, F] = (0, L.useState)(``),
    [Te, De] = (0, L.useState)(!1),
    [ke, Le] = (0, L.useState)(!1),
    [ze, We] = (0, L.useState)(!1),
    [Ge, nt] = (0, L.useState)(!1),
    [it, ct] = (0, L.useState)(!1),
    [lt, ut] = (0, L.useState)(null),
    dt = (0, L.useRef)(null),
    pt = (0, L.useRef)(null),
    mt = (0, L.useRef)(m);
  mt.current = m;
  let ht = (0, L.useRef)(() => {});
  (0, L.useEffect)(() => {
    document.querySelector(`.dashboard-content-transition`)?.scrollTo({ top: 0, behavior: `auto` });
  }, [m]);
  let R = (0, L.useRef)(null),
    gt = (0, L.useRef)(null),
    vt = (0, L.useRef)(null);
  ((0, L.useEffect)(() => {
    ht.current();
  }, [m]),
    (0, L.useEffect)(() => {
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
              } = await _.auth.getUser(),
              n = t?.id || ``;
            if (!e || !n) return;
            let [r, i] = await Promise.all([ne(), ve().catch(() => [])]),
              a = await Qe(r.map((e) => e.id));
            if (!e) return;
            let o = `hrwala-candidate-jobs-seen:${n}`,
              s = await tt().catch(() => null);
            if (!e) return;
            let c = (s && i.find((e) => e.record && d(e.record, s))?.id) || ``,
              l = {};
            for (let e of r) l[e.id] = e.status;
            if (mt.current === 2)
              (localStorage.setItem(o, JSON.stringify({ statuses: l, latestJobId: c })), We(!1));
            else {
              let e = null;
              try {
                let t = localStorage.getItem(o);
                t && (e = JSON.parse(t));
              } catch {}
              if (!e)
                (localStorage.setItem(o, JSON.stringify({ statuses: l, latestJobId: c })), We(!1));
              else {
                let t = r.some(
                    (t) =>
                      e.statuses && e.statuses[t.id] !== void 0 && e.statuses[t.id] !== t.status,
                  ),
                  n = !!(c && e.latestJobId && c !== e.latestJobId);
                We(t || n);
              }
            }
            let u = {};
            try {
              u = JSON.parse(localStorage.getItem(`hrwala-read-messages`) || `{}`);
            } catch {}
            let f = new Map();
            for (let e of a) f.set(e.applicationId, e);
            let p = !1;
            for (let [e, t] of f)
              if (t.senderId !== n && t.createdAt > (u[e] || ``)) {
                p = !0;
                break;
              }
            nt(p);
            let m = new Set(a.map((e) => e.id));
            if (!dt.current) dt.current = m;
            else {
              let t = new Set(dt.current);
              for (let e of m) dt.current.add(e);
              let i = $e(n),
                o = a.filter(
                  (e) =>
                    !t.has(e.id) &&
                    e.senderId !== n &&
                    !i.has(e.id) &&
                    e.createdAt > (u[e.applicationId] || ``) &&
                    et(e.createdAt),
                ),
                s = o[o.length - 1],
                c = Ae();
              if (s && mt.current !== 3 && c.messages && c.conversationNotifications) {
                Xe(n, s.id);
                let t = r.find((e) => e.id === s.applicationId),
                  i = await ue(n, s.applicationId, s.senderId, t?.companyName || ``);
                if (!e) return;
                (ut({ id: s.id, senderName: t?.companyName || `Employer`, photoUrl: i || void 0 }),
                  he(`candidate`, `messages`));
              }
            }
          } catch {
          } finally {
            ((t = !1), n && e && ((n = !1), r()));
          }
        }
      }
      ((ht.current = () => {
        r();
      }),
        r());
      let i = Ze(() => void r()),
        a = () => void r(),
        o = window.setInterval(() => {
          document.hidden || r();
        }, 3e4);
      return (
        window.addEventListener(g, a),
        window.addEventListener(`hrwala-messages-read`, a),
        window.addEventListener(`focus`, a),
        () => {
          ((e = !1),
            clearInterval(o),
            i(),
            window.removeEventListener(g, a),
            window.removeEventListener(`hrwala-messages-read`, a),
            window.removeEventListener(`focus`, a));
        }
      );
    }, []),
    (0, L.useEffect)(() => {
      let e = !0;
      async function t() {
        try {
          let t = await qe();
          if (!e) return;
          ct(Je(t));
          let n = {};
          for (let e of t) e.lastSender === `admin` && (n[e.id] = e.lastMessageAt);
          if (!pt.current) pt.current = n;
          else {
            let e = pt.current;
            pt.current = n;
            let r = t.find((t) => t.lastSender === `admin` && Ye(t) && e[t.id] !== t.lastMessageAt);
            r &&
              mt.current !== 7 &&
              (ut({
                id: `support-${r.id}-${r.lastMessageAt}`,
                senderName: `HRwala Support`,
                action: `replied to your query`,
                targetSection: 7,
              }),
              he(`candidate`, `messages`));
          }
        } catch {}
      }
      t();
      let n = Ke(() => void t());
      return () => {
        ((e = !1), n());
      };
    }, []),
    (0, L.useEffect)(() => {
      function e(e) {
        e.target instanceof Node &&
          !R.current?.contains(e.target) &&
          R.current &&
          (R.current.open = !1);
      }
      function t(e) {
        e.key === `Escape` &&
          R.current?.open &&
          ((R.current.open = !1), R.current.querySelector(`summary`)?.focus());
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
    (0, L.useEffect)(() => {
      let e = !0;
      return (
        re().then(async (n) => {
          if (e) {
            if (n) {
              let r = await ee(n, `candidate`);
              if (!e) return;
              if (!r.ok) {
                (history.replaceState({}, ``, r.redirectTo),
                  window.setTimeout(() => window.dispatchEvent(new PopStateEvent(`popstate`)), 0));
                return;
              }
              try {
                let r = n.email || ``,
                  a = Jt(),
                  o = a.email?.toLowerCase() === r.toLowerCase() ? a : {},
                  s = await Ve(n.id);
                if (!e) return;
                let c = s?.payload || o,
                  l = le({
                    ...c,
                    fullName:
                      c.fullName ||
                      String(n.user_metadata?.full_name || n.user_metadata?.name || ``),
                    email: r,
                  });
                if (s?.photo_data?.startsWith(`data:image/`))
                  try {
                    let e = u(s.photo_data, `profile-photo`);
                    e && (await ye(r, e));
                  } catch {}
                if (!e) return;
                (localStorage.setItem(`hrwala-candidate-draft`, JSON.stringify(l)),
                  B(l),
                  i(l),
                  H(qt(l)),
                  W(qt({ academics: l.certifications || `` })),
                  Kt(Ft(l)),
                  rn(Ut(l)),
                  nn(Vt(l)),
                  tn(Rt(l)),
                  s?.photo_data && w(s.photo_data));
                let d = l.profileComplete === `true`;
                if (
                  (y(d),
                  sessionStorage.removeItem(`hrwala-profile-mode`),
                  !o.email && !d && (sessionStorage.removeItem(`hrwala-onboarding-step`), ln(0)),
                  d && !s?.payload?.profileComplete)
                ) {
                  let e = await t(r);
                  await Ue(l, e ? await xe(e) : ``);
                }
                if (!e) return;
                (S(!0), window.dispatchEvent(new CustomEvent(`hrwala-profile-updated`)));
              } catch (t) {
                if (e) {
                  let e =
                    t instanceof Error && !/failed to fetch/i.test(t.message)
                      ? t.message
                      : `Unable to load your profile right now. Please check your connection and try again.`;
                  oe(e);
                }
              }
            } else
              te() ||
                (history.replaceState({}, ``, `/login?intent=find`),
                window.setTimeout(() => window.dispatchEvent(new PopStateEvent(`popstate`)), 0));
          }
        }),
        () => {
          e = !1;
        }
      );
    }, []));
  let [z, B] = (0, L.useState)(e);
  (0, L.useEffect)(() => {
    let e = !0;
    (E(``),
      O(``),
      _.auth
        .getSession()
        .then(({ data: { session: e } }) => (e?.user.email ? yt(e.user.email) : void 0))
        .then((t) => {
          e &&
            t &&
            (N.current && URL.revokeObjectURL(N.current),
            (N.current = ``),
            E(t.url),
            O(t.name),
            M(``));
        })
        .catch((t) => {
          e &&
            M(
              t instanceof Error
                ? t.message
                : `Your saved video could not be loaded. Please try again.`,
            );
        }));
    let t = window.setInterval(() => {
      z.email &&
        yt(z.email)
          .then((t) => {
            e && (E(t?.url || ``), O(t?.name || ``));
          })
          .catch(() => {});
    }, 27e5);
    return () => {
      ((e = !1),
        window.clearInterval(t),
        N.current && URL.revokeObjectURL(N.current),
        (N.current = ``));
    };
  }, [z.email]);
  let [V, H] = (0, L.useState)(() => qt(e)),
    [U, W] = (0, L.useState)(() =>
      qt({
        academics: e.certifications || ``,
        degree: e.certification || ``,
        fieldOfStudy: e.certificationField || ``,
        institution: e.certificationProvider || ``,
        graduationYear: e.certificationYear || ``,
      }),
    ),
    [Pt, Kt] = (0, L.useState)(() => Ft(e)),
    [Qt, G] = (0, L.useState)(``),
    [$t, en] = (0, L.useState)(!1),
    [K, tn] = (0, L.useState)(() => Rt(e)),
    [q, nn] = (0, L.useState)(() => Vt(e)),
    [J, rn] = (0, L.useState)(() => Ut(e)),
    an = Ee(z),
    on = an.length > 0 || !!z.cvSections,
    Y = [...Ct, ...(on ? [`From Your CV`] : [])];
  function sn(e) {
    B((t) => ({ ...t, cvSections: JSON.stringify(e) }));
  }
  let [cn, X] = (0, L.useState)({}),
    [Z, ln] = (0, L.useState)(() => {
      let e = Number(sessionStorage.getItem(`hrwala-onboarding-step`));
      return !Number.isInteger(e) || e < 0 ? 0 : Math.min(e, Y.length - 1);
    }),
    Q = (e, t) => e !== (cn[Z] ?? t - 1),
    un = () => {
      let e = fn(Z);
      e ? G(e) : (G(``), X((e) => ({ ...e, [Z]: -1 })));
    },
    dn = (e) => {
      (X((t) => ({ ...t, [Z]: e })),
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
  ((0, L.useEffect)(() => {
    let e = { 1: J.length, 2: V.length, 3: U.length, 4: K.length, 5: q.length },
      t = Z === 1 ? [1, 5] : [Z];
    X((n) => {
      let r = n;
      for (let i of t) {
        let t = e[i],
          a = n[i];
        t && a !== void 0 && a >= t && (r = { ...r, [i]: t - 1 });
      }
      return r;
    });
  }, [Z, V.length, U.length, J.length, q.length, K.length, Pt.length, cn]),
    (0, L.useEffect)(() => {
      let e = !0;
      return (
        w(``),
        z.email &&
          t(z.email)
            .then((e) => (e ? xe(e) : ``))
            .then((t) => {
              e && w(t);
            })
            .catch(() => {}),
        () => {
          e = !1;
        }
      );
    }, [z.email]),
    (0, L.useLayoutEffect)(() => {
      let e = gt.current,
        t = vt.current;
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
    }, [m]));
  function fn(e) {
    if (e === 0) {
      if (!z.fullName?.trim()) return `Please enter your full name.`;
      if (!Ie(z.contact || ``)) return `Please enter a valid international contact number.`;
      if (!Ie(z.whatsapp || ``)) return `Please enter a valid international WhatsApp number.`;
      let e = o(z.email || ``, `candidate`);
      return e.ok
        ? z.city?.trim()
          ? /^\d{5}-\d{7}-\d$/.test(_e(z.cnic || ``))
            ? z.gender?.trim()
              ? !z.dob?.trim() || !be(z.dob || ``)
                ? `Please enter a valid date of birth.`
                : C
                  ? null
                  : `Please upload your profile picture before continuing.`
              : `Please select your gender.`
            : `Please enter a valid 13-digit CNIC.`
          : `Please select Address 1.`
        : e.message;
    }
    if (e === 1) {
      if (J.some((e) => e.from && e.to && e.to !== `Present` && e.to < e.from))
        return `Experience end date must be on or after the start date.`;
      for (let e = 0; e < J.length; e++) {
        let t = q[e],
          n = t
            ? [t.responsibility, t.details].filter(Boolean).join(`
`)
            : ``,
          r = l(n).length;
        if (r > 3e3) {
          let e = r - pe;
          return `Responsibilities exceed ${pe} characters. Please remove ${e} ${e === 1 ? `character` : `characters`}.`;
        }
      }
    }
    return null;
  }
  let pn = 0;
  for (; pn < Y.length && fn(pn) === null;) pn++;
  async function mn(e, t = {}) {
    if ((e?.preventDefault(), $t)) return;
    let n = t.allowIncomplete ? null : fn(Z);
    if (n) {
      Z === 0 && !C ? F(n) : G(n);
      return;
    }
    if (!t.allowIncomplete && (b || Z === Y.length - 1))
      for (let e = 0; e < Y.length; e++) {
        let t = fn(e);
        if (t) {
          (ln(e),
            sessionStorage.setItem(`hrwala-onboarding-step`, String(e)),
            e === 0 && !C ? F(t) : G(t),
            window.scrollTo({ top: 0, behavior: `smooth` }));
          return;
        }
      }
    let a = le({
        ...z,
        profileComplete: b || Z === Y.length - 1 ? `true` : z.profileComplete || ``,
        academics: JSON.stringify(V),
        certifications: JSON.stringify(U),
        experiences: JSON.stringify(J),
        expertiseEntries: JSON.stringify(q),
        skillEntries: JSON.stringify(K),
        professionEntries: JSON.stringify(Pt),
      }),
      o = C;
    en(!0);
    try {
      P &&
        a.email &&
        (De(!0), await ye(a.email, P).catch(() => {}), (o = await xe(P)), w(o), Ce(null));
      try {
        localStorage.setItem(`hrwala-candidate-draft`, JSON.stringify(a));
      } catch {}
    } catch {
      (G(`Your changes could not be saved. Please free up browser storage and try again.`), en(!1));
      return;
    } finally {
      De(!1);
    }
    (i(a), B(a));
    try {
      (await Ue(a, o), Z === 0 && a.whatsapp !== r.whatsapp && (await rt(a.whatsapp || ``)));
    } catch (e) {
      (G(e instanceof Error ? e.message : `Unable to save your profile online. Please try again.`),
        en(!1));
      return;
    }
    if ((en(!1), t.navigateTo !== void 0 || (!b && Z < Y.length - 1))) {
      let e = t.navigateTo ?? Z + 1;
      (G(``), ln(e), sessionStorage.setItem(`hrwala-onboarding-step`, String(e)));
    } else
      (window.dispatchEvent(new CustomEvent(`hrwala-profile-updated`)),
        sessionStorage.removeItem(`hrwala-profile-mode`),
        history.replaceState({ ...history.state, hrwalaProfileEdit: !1 }, ``, window.location.href),
        y(!0));
    window.scrollTo({ top: 0, behavior: `smooth` });
  }
  function hn() {
    r.profileComplete === `true` &&
      (sessionStorage.removeItem(`hrwala-profile-mode`),
      history.replaceState({ ...history.state, hrwalaProfileEdit: !1 }, ``, window.location.href),
      y(!0),
      R.current && (R.current.open = !1),
      window.scrollTo({ top: 0, behavior: `smooth` }));
  }
  function gn() {
    (history.replaceState({ ...history.state, hrwalaProfileEdit: !1 }, ``, window.location.href),
      history.pushState({ ...history.state, hrwalaProfileEdit: !0 }, ``, window.location.href),
      sessionStorage.setItem(`hrwala-profile-mode`, `edit`),
      y(!1),
      bn(0),
      window.scrollTo({ top: 0, behavior: `smooth` }));
  }
  async function _n(e) {
    if (e) {
      if ((F(``), !e.type.startsWith(`image/`) || e.size > 4194304))
        F(`Choose an image no larger than 4 MB.`);
      else if (!z.email) F(`Enter your email address before uploading a picture.`);
      else {
        De(!0);
        try {
          let t = await ce(e),
            n = await xe(t);
          (w(n),
            Ce(t),
            z.profileComplete === `true` &&
              Ue(z, n).catch(() =>
                F(`Your picture could not be synced online. Please try again.`),
              ));
        } catch {
          F(`Your picture could not be loaded. Please try again.`);
        } finally {
          De(!1);
        }
      }
    }
  }
  async function vn() {
    if (!j) {
      (M(``), A(`deleting`));
      try {
        (await xt(z.email),
          N.current && URL.revokeObjectURL(N.current),
          (N.current = ``),
          E(``),
          O(``));
      } catch (e) {
        M(e instanceof Error ? e.message : `Your video could not be removed. Please try again.`);
      } finally {
        A(null);
      }
    }
  }
  async function yn(e) {
    if (e && !j) {
      if ((M(``), !z.email)) M(`Enter your email address before uploading a video.`);
      else {
        A(`uploading`);
        try {
          (await bt(z.email, e),
            N.current && URL.revokeObjectURL(N.current),
            (N.current = URL.createObjectURL(e)),
            E(N.current),
            O(e.name));
        } catch (e) {
          M(e instanceof Error ? e.message : `Your video could not be saved. Please try again.`);
        } finally {
          A(null);
        }
      }
    }
  }
  async function bn(e) {
    e < 0 ||
      e >= Y.length ||
      (!a && e > pn
        ? G(`Please complete all required fields in the current step before continuing.`)
        : e === Z + 1
          ? await mn(void 0, { allowIncomplete: !0, navigateTo: e })
          : (G(``), ln(e), sessionStorage.setItem(`hrwala-onboarding-step`, String(e))));
  }
  function $(e, t, r = `text`, i = ``) {
    if (e === `city`)
      return (0, I.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, I.jsx)(`span`, { children: t }),
          (0, I.jsx)(D, {
            name: `city`,
            label: t,
            value: z.city || ``,
            options: me,
            placeholder: `Select or type address 1`,
            required: !0,
            customLabel: `address 1`,
            onChange: (e) => B((t) => ({ ...t, city: e })),
          }),
        ],
      });
    if (e === `address2`)
      return (0, I.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, I.jsx)(`span`, { children: t }),
          (0, I.jsx)(D, {
            name: `address2`,
            label: t,
            value: z.address2 || ``,
            options: me,
            placeholder: `Select or type address 2`,
            customLabel: `address 2`,
            onChange: (e) => B((t) => ({ ...t, address2: e })),
          }),
        ],
      });
    if (e === `gender`)
      return (0, I.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, I.jsx)(`span`, { children: t }),
          (0, I.jsx)(D, {
            name: `gender`,
            label: `Gender`,
            value: z.gender || ``,
            options: [`Male`, `Female`, `Prefer not to say`],
            placeholder: `Select or type gender`,
            required: !0,
            customLabel: `gender`,
            onChange: (e) => B((t) => ({ ...t, gender: e })),
          }),
        ],
      });
    if (e === `maritalStatus`)
      return (0, I.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, I.jsx)(`span`, { children: t }),
          (0, I.jsx)(D, {
            name: `maritalStatus`,
            label: `Marital Status`,
            value: z.maritalStatus || ``,
            options: se,
            placeholder: `Select or type marital status`,
            customLabel: `marital status`,
            onChange: (e) => B((t) => ({ ...t, maritalStatus: e })),
          }),
        ],
      });
    if (e === `dependents`)
      return (0, I.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, I.jsx)(`span`, { children: t }),
          (0, I.jsx)(`input`, {
            name: `dependents`,
            type: `text`,
            inputMode: `numeric`,
            maxLength: 2,
            value: z.dependents || ``,
            placeholder: i || `Enter number of dependents`,
            onChange: (e) => {
              let t = e.target.value.replace(/\D/g, ``).slice(0, 2);
              B((e) => ({ ...e, dependents: t }));
            },
          }),
        ],
      });
    if (e === `whatsapp`)
      return (0, I.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, I.jsx)(`span`, { children: t }),
          (0, I.jsx)(Ne, {
            name: `whatsapp`,
            value: z.whatsapp || ``,
            country: fe(z.whatsapp || ``, z.whatsappCountry || z.country || `PK`),
            required: !0,
            placeholder: `+92 300 1234567`,
            onChange: (e, t) => B((n) => ({ ...n, whatsapp: e, whatsappCountry: t })),
          }),
        ],
      });
    if (e === `contact`)
      return (0, I.jsxs)(`label`, {
        className: `dashboard-field`,
        children: [
          (0, I.jsx)(`span`, { children: t }),
          (0, I.jsx)(Ne, {
            name: `contact`,
            value: z.contact || ``,
            country: fe(z.contact || ``, z.contactCountry || z.country || `PK`),
            required: !0,
            placeholder: `+92 300 1234567`,
            onChange: (e, t) => B((n) => ({ ...n, contact: e, contactCountry: t })),
          }),
        ],
      });
    let a = e === `contact`,
      o = e === `cnic`,
      s = e === `dob`,
      c = e === `age`;
    return s
      ? (0, I.jsxs)(`label`, {
          className: `dashboard-field`,
          children: [
            (0, I.jsx)(`span`, { children: t }),
            (0, I.jsx)(n, {
              name: e,
              label: t,
              value: z.dob || ``,
              min: `1900-01-01`,
              max: Se(),
              required: !0,
              onChange: (e) => B((t) => ({ ...t, dob: e })),
            }),
          ],
        })
      : (0, I.jsxs)(`label`, {
          className: `dashboard-field`,
          children: [
            (0, I.jsx)(`span`, { children: t }),
            (0, I.jsx)(`input`, {
              name: e,
              type: s ? `date` : r,
              value: c ? be(z.dob || ``) : z[e] || ``,
              placeholder: c ? `Calculated from date of birth` : i,
              inputMode: a || o ? `numeric` : void 0,
              maxLength: a ? 16 : o ? 15 : void 0,
              pattern: a ? `[0-9]{4} [0-9]{7}` : o ? `[0-9]{5}-[0-9]{7}-[0-9]` : void 0,
              title: a
                ? `Enter an 11-digit phone number.`
                : o
                  ? `Enter your 13-digit CNIC.`
                  : void 0,
              min: s ? `1900-01-01` : void 0,
              max: s ? Se() : void 0,
              readOnly: c,
              required: !c,
              onKeyDown: (e) => {
                if (!a && !o) return;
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
                  i = n.selectionStart,
                  c = i === null ? 0 : r.slice(0, i).replace(/\D/g, ``).length,
                  l = o ? _e(r) : r;
                (B((t) => ({ ...t, [e]: l, ...(s ? { age: be(l) } : {}) })),
                  (a || o) &&
                    i !== null &&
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
  return (0, I.jsxs)(`div`, {
    className: `candidate-dashboard${m === 1 ? ` is-cv` : m === 2 ? ` is-jobs` : m === 3 ? ` is-messages` : ``}${v ? ` is-profile-summary` : ``}`,
    "data-dashboard-section":
      m === 1
        ? `cv`
        : m === 2
          ? `jobs`
          : m === 3
            ? `messages`
            : m === 4
              ? `settings`
              : m === 5
                ? `privacy`
                : m === 6
                  ? `feedback`
                  : m === 7
                    ? `help`
                    : m === 8
                      ? `communities`
                      : m === 9
                        ? `connections`
                        : `profile`,
    children: [
      (0, I.jsx)(`div`, {
        className: `design-page dashboard-shared-header`,
        children: (0, I.jsx)(f, { logoSrc: `${St}dashboard-logo.png` }),
      }),
      (0, I.jsxs)(`main`, {
        className: `dashboard-shell`,
        children: [
          (0, I.jsxs)(`aside`, {
            className: `dashboard-sidebar`,
            children: [
              (0, I.jsx)(`div`, {
                className: `dashboard-sidebar-heading`,
                children: (0, I.jsx)(`h1`, { children: `My Dashboard` }),
              }),
              (0, I.jsxs)(`details`, {
                className: `dashboard-mobile-navigation`,
                ref: R,
                children: [
                  (0, I.jsxs)(`summary`, {
                    children: [
                      (0, I.jsx)(`span`, {
                        className: `dashboard-menu-current`,
                        children: (0, I.jsx)(`strong`, {
                          children: m === -1 ? `Dashboard` : wt[m],
                        }),
                      }),
                      (0, I.jsx)(`svg`, {
                        className: `dashboard-menu-chevron`,
                        "aria-hidden": `true`,
                        viewBox: `0 0 24 24`,
                        fill: `none`,
                        stroke: `currentColor`,
                        strokeWidth: `2`,
                        children: (0, I.jsx)(`path`, { d: `m6 9 6 6 6-6` }),
                      }),
                    ],
                  }),
                  (0, I.jsx)(`div`, {
                    className: `dashboard-menu-panel`,
                    children: Tt.map((e) => {
                      let t = wt[e],
                        n = !a && e > 0 && e < 4;
                      return (0, I.jsxs)(
                        `button`,
                        {
                          type: `button`,
                          disabled: n,
                          title: n ? `Complete Create Profile to unlock` : t,
                          "aria-label": t,
                          className: e === m ? `is-active` : ``,
                          "aria-current": e === m ? `page` : void 0,
                          onClick: () => ie(e),
                          children: [
                            (0, I.jsxs)(`span`, {
                              className: `dashboard-nav-label`,
                              children: [
                                (0, I.jsx)(Be, { item: t }),
                                (0, I.jsx)(`span`, { children: t }),
                                ((e === 2 && ze) || (e === 3 && Ge) || (e === 7 && it)) &&
                                  (0, I.jsx)(`span`, {
                                    className: `dashboard-nav-dot`,
                                    "aria-label": `New activity`,
                                  }),
                              ],
                            }),
                            e === m
                              ? (0, I.jsx)(`span`, {
                                  className: `dashboard-menu-check`,
                                  "aria-hidden": `true`,
                                  children: `✓`,
                                })
                              : n
                                ? (0, I.jsxs)(`svg`, {
                                    className: `dashboard-lock-icon`,
                                    "aria-hidden": `true`,
                                    viewBox: `0 0 16 16`,
                                    fill: `none`,
                                    stroke: `currentColor`,
                                    strokeWidth: `1.4`,
                                    children: [
                                      (0, I.jsx)(`rect`, {
                                        x: `3.5`,
                                        y: `7`,
                                        width: `9`,
                                        height: `7`,
                                        rx: `1.5`,
                                      }),
                                      (0, I.jsx)(`path`, { d: `M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7` }),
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
              (0, I.jsxs)(`nav`, {
                id: `candidate-sidebar-nav`,
                "aria-label": `Dashboard navigation`,
                ref: gt,
                children: [
                  (0, I.jsx)(`span`, {
                    className: `dashboard-sidebar-indicator`,
                    ref: vt,
                    "aria-hidden": `true`,
                  }),
                  Tt.map((e) => {
                    let t = wt[e],
                      n = !a && e > 0 && e < 4;
                    return (0, I.jsxs)(
                      `button`,
                      {
                        type: `button`,
                        className: e === m ? `is-active` : ``,
                        "aria-current": e === m ? `page` : void 0,
                        disabled: n,
                        title: n ? `Complete Create Profile to unlock` : t,
                        "aria-label": t,
                        onClick: n ? void 0 : () => ie(e),
                        children: [
                          (0, I.jsxs)(`span`, {
                            className: `dashboard-nav-label`,
                            children: [
                              (0, I.jsx)(Be, { item: t }),
                              (0, I.jsx)(`span`, { children: t }),
                              ((e === 2 && ze) || (e === 3 && Ge) || (e === 7 && it)) &&
                                (0, I.jsx)(`span`, {
                                  className: `dashboard-nav-dot`,
                                  "aria-label": `New activity`,
                                }),
                            ],
                          }),
                          n
                            ? (0, I.jsxs)(`svg`, {
                                className: `dashboard-lock-icon`,
                                "aria-hidden": `true`,
                                viewBox: `0 0 16 16`,
                                fill: `none`,
                                stroke: `currentColor`,
                                strokeWidth: `1.4`,
                                children: [
                                  (0, I.jsx)(`rect`, {
                                    x: `3.5`,
                                    y: `7`,
                                    width: `9`,
                                    height: `7`,
                                    rx: `1.5`,
                                  }),
                                  (0, I.jsx)(`path`, { d: `M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7` }),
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
          (0, I.jsxs)(`div`, {
            className: `dashboard-content-transition`,
            "data-section": m,
            children: [
              (0, I.jsx)(`div`, {
                className: `dashboard-content-panel${m === 0 ? ` is-active` : ``}`,
                "aria-hidden": m !== 0,
                inert: m !== 0,
                children: x
                  ? v
                    ? (0, I.jsx)(He, {
                        draft: r,
                        photoUrl: C,
                        videoUrl: T,
                        onEdit: gn,
                        academics: qt(r).map((e) => [
                          e.degree,
                          e.fieldOfStudy,
                          e.institution,
                          e.completionYear,
                        ]),
                        certifications: qt({ academics: r.certifications || `` }).map((e) => [
                          e.degree,
                          e.fieldOfStudy,
                          e.institution,
                          e.completionYear,
                        ]),
                        professions: Ft(r)
                          .filter((e) => Object.values(e).some((e) => e.trim()))
                          .map((e) => [e.profession, e.sector, e.experience]),
                        experiences: Ut(r)
                          .filter((e) => Object.values(e).some((e) => e.trim()))
                          .map((e) => [
                            e.designation,
                            e.organization,
                            e.city,
                            Xt(e.from),
                            Xt(e.to),
                            Wt(e.from, e.to),
                            e.expertise,
                            e.country || ``,
                          ]),
                        expertise: Bt(r).map((e) => [e.responsibility, e.details]),
                        skills: Rt(r).map((e) => [
                          e.skill,
                          e.tools,
                          e.level,
                          e.practiced,
                          e.company,
                        ]),
                      })
                    : (0, I.jsxs)(`section`, {
                        className: `dashboard-profile`,
                        children: [
                          (0, I.jsx)(`h2`, {
                            children:
                              sessionStorage.getItem(`hrwala-profile-mode`) === `edit`
                                ? `Edit Profile`
                                : `Create Profile`,
                          }),
                          (0, I.jsxs)(`form`, {
                            className: `dashboard-step-form${Z >= 1 && Z < Y.length ? ` is-academics` : ``}`,
                            onSubmit: mn,
                            children: [
                              (0, I.jsx)(`div`, {
                                className: `dashboard-steps${on ? ` has-cv-details` : ``}`,
                                role: `tablist`,
                                "aria-label": `Profile setup steps`,
                                children: Y.map((e, t) => {
                                  let n = !a && t > pn;
                                  return (0, I.jsx)(
                                    `button`,
                                    {
                                      type: `button`,
                                      role: `tab`,
                                      "aria-selected": t === Z,
                                      className: `${t === Z ? `is-active` : ``}${t < pn && t !== Z ? ` is-complete` : ``}`,
                                      disabled: n,
                                      title: n ? `Complete the current step first` : void 0,
                                      onClick: () => bn(t),
                                      children: e,
                                    },
                                    e,
                                  );
                                }),
                              }),
                              (0, I.jsx)(
                                `div`,
                                {
                                  className: `dashboard-step-content`,
                                  children:
                                    Z === 0
                                      ? (0, I.jsxs)(`div`, {
                                          className: `dashboard-personal-layout`,
                                          children: [
                                            (0, I.jsxs)(`div`, {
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
                                                (0, I.jsxs)(`label`, {
                                                  className: `dashboard-field`,
                                                  children: [
                                                    (0, I.jsx)(`span`, { children: `Country` }),
                                                    (0, I.jsx)(Fe, {
                                                      name: `country`,
                                                      value: z.country || ``,
                                                      onChange: (e) =>
                                                        B((t) => ({ ...t, country: e })),
                                                    }),
                                                  ],
                                                }),
                                                $(
                                                  `city`,
                                                  `Address 1`,
                                                  `text`,
                                                  `Select or type address 1`,
                                                ),
                                                (0, I.jsxs)(`label`, {
                                                  className: `dashboard-field`,
                                                  children: [
                                                    (0, I.jsx)(`span`, {
                                                      children: `Country (Address 2)`,
                                                    }),
                                                    (0, I.jsx)(Fe, {
                                                      name: `country2`,
                                                      value: z.country2 || ``,
                                                      onChange: (e) =>
                                                        B((t) => ({ ...t, country2: e })),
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
                                            (0, I.jsxs)(`div`, {
                                              className: `dashboard-uploads`,
                                              children: [
                                                (0, I.jsxs)(`div`, {
                                                  className: `dashboard-photo-control`,
                                                  children: [
                                                    (0, I.jsxs)(`label`, {
                                                      className: `dashboard-upload${C ? ` has-photo` : ``}`,
                                                      children: [
                                                        (0, I.jsx)(`input`, {
                                                          type: `file`,
                                                          name: `profilePicture`,
                                                          accept: `image/*`,
                                                          disabled: Te,
                                                          onChange: (e) => {
                                                            let t = e.target.files?.[0];
                                                            ((e.target.value = ``), _n(t));
                                                          },
                                                        }),
                                                        C
                                                          ? (0, I.jsxs)(I.Fragment, {
                                                              children: [
                                                                (0, I.jsx)(`img`, {
                                                                  className: `dashboard-upload-preview`,
                                                                  src: C,
                                                                  alt: `Your profile picture`,
                                                                }),
                                                                (0, I.jsxs)(`span`, {
                                                                  className: `dashboard-photo-status`,
                                                                  children: [
                                                                    (0, I.jsx)(`span`, {
                                                                      "aria-hidden": `true`,
                                                                      children: `✓`,
                                                                    }),
                                                                    ` Uploaded`,
                                                                  ],
                                                                }),
                                                                (0, I.jsx)(`strong`, {
                                                                  className: `dashboard-photo-change`,
                                                                  children: `Change`,
                                                                }),
                                                              ],
                                                            })
                                                          : (0, I.jsxs)(I.Fragment, {
                                                              children: [
                                                                (0, I.jsx)(`span`, {
                                                                  className: `dashboard-upload-icon`,
                                                                  "aria-hidden": `true`,
                                                                  children: (0, I.jsx)(`svg`, {
                                                                    viewBox: `0 0 24 24`,
                                                                    fill: `none`,
                                                                    children: (0, I.jsx)(`path`, {
                                                                      d: `M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4.5`,
                                                                    }),
                                                                  }),
                                                                }),
                                                                (0, I.jsx)(`strong`, {
                                                                  children: Te
                                                                    ? `Saving picture...`
                                                                    : `Upload Picture`,
                                                                }),
                                                                (0, I.jsx)(`span`, {
                                                                  children: `Required · Max upload size: 4 MB`,
                                                                }),
                                                              ],
                                                            }),
                                                      ],
                                                    }),
                                                    C &&
                                                      (0, I.jsx)(`button`, {
                                                        type: `button`,
                                                        className: `dashboard-photo-edit`,
                                                        onClick: () => Le(!0),
                                                        children: `Edit crop`,
                                                      }),
                                                    ke &&
                                                      C &&
                                                      (0, I.jsx)(Re, {
                                                        src: C,
                                                        name: `profile-picture`,
                                                        onClose: () => Le(!1),
                                                        onSave: async (e) => {
                                                          let t = await xe(e);
                                                          (w(t),
                                                            Ce(e),
                                                            z.profileComplete === `true` &&
                                                              (await Ue(z, t)),
                                                            F(``));
                                                        },
                                                      }),
                                                  ],
                                                }),
                                                (0, I.jsxs)(`label`, {
                                                  className: `dashboard-upload${T ? ` is-uploaded` : ``}`,
                                                  children: [
                                                    T &&
                                                      (0, I.jsx)(`button`, {
                                                        type: `button`,
                                                        className: `dashboard-video-remove`,
                                                        "aria-label": `Remove uploaded video`,
                                                        title: `Remove video`,
                                                        disabled: j,
                                                        onClick: (e) => {
                                                          (e.preventDefault(),
                                                            e.stopPropagation(),
                                                            vn());
                                                        },
                                                        children: (0, I.jsx)(`svg`, {
                                                          viewBox: `0 0 16 16`,
                                                          width: `12`,
                                                          height: `12`,
                                                          "aria-hidden": `true`,
                                                          children: (0, I.jsx)(`path`, {
                                                            d: `m4 4 8 8M12 4l-8 8`,
                                                            fill: `none`,
                                                            stroke: `currentColor`,
                                                            strokeWidth: `2`,
                                                            strokeLinecap: `round`,
                                                          }),
                                                        }),
                                                      }),
                                                    (0, I.jsx)(`input`, {
                                                      type: `file`,
                                                      name: `profileVideo`,
                                                      accept: `video/*`,
                                                      disabled: j,
                                                      onChange: (e) => {
                                                        let t = e.target.files?.[0];
                                                        ((e.target.value = ``), yn(t));
                                                      },
                                                    }),
                                                    (0, I.jsx)(`span`, {
                                                      className: `dashboard-video-success`,
                                                      hidden: !T,
                                                      children: (0, I.jsx)(`svg`, {
                                                        width: `18`,
                                                        height: `18`,
                                                        viewBox: `0 0 24 24`,
                                                        fill: `none`,
                                                        "aria-hidden": `true`,
                                                        children: (0, I.jsx)(`path`, {
                                                          d: `m5 12 4 4L19 6`,
                                                          stroke: `white`,
                                                          strokeWidth: `3`,
                                                          strokeLinecap: `round`,
                                                          strokeLinejoin: `round`,
                                                        }),
                                                      }),
                                                    }),
                                                    !T &&
                                                      (0, I.jsx)(`img`, {
                                                        src: `${St}dashboard-video-upload.svg`,
                                                        alt: ``,
                                                        width: `22`,
                                                        height: `22`,
                                                      }),
                                                    (0, I.jsx)(`strong`, {
                                                      role: `status`,
                                                      children:
                                                        k === `uploading`
                                                          ? `Uploading video...`
                                                          : k === `deleting`
                                                            ? `Deleting video...`
                                                            : T
                                                              ? `Video uploaded`
                                                              : `Upload Video`,
                                                    }),
                                                    (0, I.jsx)(`span`, {
                                                      className: `dashboard-video-filename`,
                                                      children: T ? de : `Max upload size: 40 MB`,
                                                    }),
                                                    (0, I.jsx)(`small`, {
                                                      children: T ? `Click to change` : ``,
                                                    }),
                                                  ],
                                                }),
                                              ],
                                            }),
                                          ],
                                        })
                                      : Z === 2
                                        ? (0, I.jsxs)(`div`, {
                                            className: `dashboard-academics dashboard-qualifications`,
                                            "data-node-id": `694:848`,
                                            children: [
                                              (0, I.jsx)(`div`, {
                                                className: `dashboard-academic-entries`,
                                                children: V.map((e, t) =>
                                                  (0, I.jsxs)(
                                                    `div`,
                                                    {
                                                      className: `dashboard-academic-entry${Q(t, V.length) ? ` is-compact` : ``}`,
                                                      children: [
                                                        (t > 0 || t < V.length - 1) &&
                                                          (0, I.jsxs)(`div`, {
                                                            className: `dashboard-academic-entry-title`,
                                                            children: [
                                                              (0, I.jsxs)(`h4`, {
                                                                children: [`Qualification `, t + 1],
                                                              }),
                                                              (0, I.jsxs)(`span`, {
                                                                className: `dashboard-entry-actions`,
                                                                children: [
                                                                  (0, I.jsx)(`button`, {
                                                                    type: `button`,
                                                                    onClick: () =>
                                                                      Q(t, V.length) ? dn(t) : un(),
                                                                    children: Q(t, V.length)
                                                                      ? `Edit`
                                                                      : `Save`,
                                                                  }),
                                                                  (0, I.jsx)(`button`, {
                                                                    type: `button`,
                                                                    onClick: () =>
                                                                      H((e) =>
                                                                        e.filter((e, n) => n !== t),
                                                                      ),
                                                                    "aria-label": `Remove qualification ${t + 1}`,
                                                                    children: `Remove`,
                                                                  }),
                                                                ],
                                                              }),
                                                            ],
                                                          }),
                                                        (0, I.jsxs)(`div`, {
                                                          className: `dashboard-academic-fields`,
                                                          children: [
                                                            (0, I.jsxs)(`label`, {
                                                              className: `dashboard-field`,
                                                              children: [
                                                                (0, I.jsx)(`span`, {
                                                                  children: `Degree`,
                                                                }),
                                                                (0, I.jsx)(D, {
                                                                  name: `academics[${t}].degree`,
                                                                  label: `Degree`,
                                                                  value: e.degree,
                                                                  options: Dt,
                                                                  placeholder: `Select or type degree`,
                                                                  customLabel: `degree`,
                                                                  onChange: (e) =>
                                                                    H((n) =>
                                                                      n.map((n, r) =>
                                                                        r === t
                                                                          ? { ...n, degree: e }
                                                                          : n,
                                                                      ),
                                                                    ),
                                                                }),
                                                              ],
                                                            }),
                                                            (0, I.jsxs)(`label`, {
                                                              className: `dashboard-field`,
                                                              children: [
                                                                (0, I.jsx)(`span`, {
                                                                  children: `Field of Study`,
                                                                }),
                                                                (0, I.jsx)(D, {
                                                                  name: `academics[${t}].fieldOfStudy`,
                                                                  label: `Field of Study`,
                                                                  value: e.fieldOfStudy,
                                                                  options: Ot,
                                                                  placeholder: `Select or type field of study`,
                                                                  customLabel: `field of study`,
                                                                  onChange: (e) =>
                                                                    H((n) =>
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
                                                            (0, I.jsxs)(`label`, {
                                                              className: `dashboard-field`,
                                                              children: [
                                                                (0, I.jsx)(`span`, {
                                                                  children: `Institution`,
                                                                }),
                                                                (0, I.jsx)(D, {
                                                                  name: `academics[${t}].institution`,
                                                                  label: `Institution`,
                                                                  value: e.institution,
                                                                  options: kt,
                                                                  placeholder: `Select or type institution`,
                                                                  grouped: jt,
                                                                  onChange: (e) =>
                                                                    H((n) =>
                                                                      n.map((n, r) =>
                                                                        r === t
                                                                          ? { ...n, institution: e }
                                                                          : n,
                                                                      ),
                                                                    ),
                                                                }),
                                                              ],
                                                            }),
                                                            (0, I.jsxs)(`label`, {
                                                              className: `dashboard-field`,
                                                              children: [
                                                                (0, I.jsx)(`span`, {
                                                                  children: `Completion Year`,
                                                                }),
                                                                (0, I.jsx)(n, {
                                                                  yearOnly: !0,
                                                                  name: `academics[${t}].completionYear`,
                                                                  label: `Completion year`,
                                                                  value: e.completionYear,
                                                                  min: `1950`,
                                                                  max: String(
                                                                    new Date().getFullYear() + 10,
                                                                  ),
                                                                  onChange: (e) =>
                                                                    H((n) =>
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
                                              (0, I.jsx)(`div`, {
                                                className: `dashboard-academic-add`,
                                                children: (0, I.jsx)(`button`, {
                                                  type: `button`,
                                                  onClick: (e) => {
                                                    if (!e.currentTarget.form?.reportValidity())
                                                      return;
                                                    let t = e.currentTarget.form;
                                                    (H((e) => {
                                                      let t = [...e, Gt()];
                                                      return (
                                                        X((e) => ({ ...e, [Z]: t.length - 1 })), t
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
                                          ? (0, I.jsxs)(`div`, {
                                              className: `dashboard-academics dashboard-certifications`,
                                              "data-node-id": `695:358`,
                                              children: [
                                                (0, I.jsx)(`div`, {
                                                  className: `dashboard-academic-entries`,
                                                  children: U.map((e, t) =>
                                                    (0, I.jsxs)(
                                                      `div`,
                                                      {
                                                        className: `dashboard-academic-entry${Q(t, U.length) ? ` is-compact` : ``}`,
                                                        children: [
                                                          (t > 0 || t < U.length - 1) &&
                                                            (0, I.jsxs)(`div`, {
                                                              className: `dashboard-academic-entry-title`,
                                                              children: [
                                                                (0, I.jsxs)(`h4`, {
                                                                  children: [
                                                                    `Qualification `,
                                                                    t + 1,
                                                                  ],
                                                                }),
                                                                (0, I.jsxs)(`span`, {
                                                                  className: `dashboard-entry-actions`,
                                                                  children: [
                                                                    (0, I.jsx)(`button`, {
                                                                      type: `button`,
                                                                      onClick: () =>
                                                                        Q(t, U.length)
                                                                          ? dn(t)
                                                                          : un(),
                                                                      children: Q(t, U.length)
                                                                        ? `Edit`
                                                                        : `Save`,
                                                                    }),
                                                                    (0, I.jsx)(`button`, {
                                                                      type: `button`,
                                                                      onClick: () =>
                                                                        W((e) =>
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
                                                          (0, I.jsxs)(`div`, {
                                                            className: `dashboard-academic-fields`,
                                                            children: [
                                                              (0, I.jsxs)(`label`, {
                                                                className: `dashboard-field`,
                                                                children: [
                                                                  (0, I.jsx)(`span`, {
                                                                    children: `Certification`,
                                                                  }),
                                                                  (0, I.jsx)(D, {
                                                                    name: `certifications[${t}].degree`,
                                                                    label: `Certification`,
                                                                    value: e.degree,
                                                                    options: At,
                                                                    placeholder: `Select or type certification`,
                                                                    customLabel: `certification`,
                                                                    onChange: (e) =>
                                                                      W((n) =>
                                                                        n.map((n, r) =>
                                                                          r === t
                                                                            ? { ...n, degree: e }
                                                                            : n,
                                                                        ),
                                                                      ),
                                                                  }),
                                                                ],
                                                              }),
                                                              (0, I.jsxs)(`label`, {
                                                                className: `dashboard-field`,
                                                                children: [
                                                                  (0, I.jsx)(`span`, {
                                                                    children: `Field`,
                                                                  }),
                                                                  (0, I.jsx)(D, {
                                                                    name: `certifications[${t}].fieldOfStudy`,
                                                                    label: `Certification field`,
                                                                    value: e.fieldOfStudy,
                                                                    options: Ot,
                                                                    placeholder: `Select or type field of study`,
                                                                    customLabel: `field of study`,
                                                                    onChange: (e) =>
                                                                      W((n) =>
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
                                                              (0, I.jsxs)(`label`, {
                                                                className: `dashboard-field`,
                                                                children: [
                                                                  (0, I.jsx)(`span`, {
                                                                    children: `Institution`,
                                                                  }),
                                                                  (0, I.jsx)(D, {
                                                                    name: `certifications[${t}].institution`,
                                                                    label: `Certification institution`,
                                                                    value: e.institution,
                                                                    options: kt,
                                                                    placeholder: `Select or type institution`,
                                                                    grouped: jt,
                                                                    onChange: (e) =>
                                                                      W((n) =>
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
                                                              (0, I.jsxs)(`label`, {
                                                                className: `dashboard-field`,
                                                                children: [
                                                                  (0, I.jsx)(`span`, {
                                                                    children: `Completion Year`,
                                                                  }),
                                                                  (0, I.jsx)(n, {
                                                                    yearOnly: !0,
                                                                    name: `certifications[${t}].completionYear`,
                                                                    label: `Certification completion year`,
                                                                    value: e.completionYear,
                                                                    min: `1950`,
                                                                    max: String(
                                                                      new Date().getFullYear() + 10,
                                                                    ),
                                                                    onChange: (e) =>
                                                                      W((n) =>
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
                                                (0, I.jsx)(`div`, {
                                                  className: `dashboard-academic-add`,
                                                  children: (0, I.jsx)(`button`, {
                                                    type: `button`,
                                                    onClick: (e) => {
                                                      if (!e.currentTarget.form?.reportValidity())
                                                        return;
                                                      let t = e.currentTarget.form;
                                                      (W((e) => {
                                                        let t = [...e, Gt()];
                                                        return (
                                                          X((e) => ({ ...e, [Z]: t.length - 1 })), t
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
                                            ? (0, I.jsxs)(`div`, {
                                                className: `dashboard-experience-section`,
                                                children: [
                                                  (0, I.jsx)(`div`, {
                                                    className: `dashboard-academics dashboard-experience`,
                                                    "data-node-id": `695:90`,
                                                    children: (0, I.jsx)(`div`, {
                                                      className: `dashboard-academic-entries`,
                                                      children: J.map((e, t) => {
                                                        let n = (e, n) =>
                                                            rn((r) =>
                                                              r.map((r, i) =>
                                                                i === t ? { ...r, [e]: n } : r,
                                                              ),
                                                            ),
                                                          r = t === 0 && e.to === `Present`;
                                                        return (0, I.jsxs)(
                                                          `div`,
                                                          {
                                                            className: `dashboard-academic-entry${Q(t, J.length) ? ` is-compact` : ``}`,
                                                            children: [
                                                              (t > 0 || t < J.length - 1) &&
                                                                (0, I.jsxs)(`div`, {
                                                                  className: `dashboard-academic-entry-title`,
                                                                  children: [
                                                                    (0, I.jsxs)(`h4`, {
                                                                      children: [
                                                                        `Experience `,
                                                                        t + 1,
                                                                      ],
                                                                    }),
                                                                    (0, I.jsxs)(`span`, {
                                                                      className: `dashboard-entry-actions`,
                                                                      children: [
                                                                        (0, I.jsx)(`button`, {
                                                                          type: `button`,
                                                                          onClick: () =>
                                                                            Q(t, J.length)
                                                                              ? dn(t)
                                                                              : un(),
                                                                          children: Q(t, J.length)
                                                                            ? `Edit`
                                                                            : `Save`,
                                                                        }),
                                                                        (0, I.jsx)(`button`, {
                                                                          type: `button`,
                                                                          onClick: () => {
                                                                            (rn((e) =>
                                                                              e.filter(
                                                                                (e, n) => n !== t,
                                                                              ),
                                                                            ),
                                                                              nn((e) =>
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
                                                              (0, I.jsxs)(`div`, {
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
                                                                    (0, I.jsxs)(
                                                                      `label`,
                                                                      {
                                                                        className: `dashboard-field`,
                                                                        children: [
                                                                          (0, I.jsx)(`span`, {
                                                                            children: i,
                                                                          }),
                                                                          r === `country`
                                                                            ? (0, I.jsx)(Fe, {
                                                                                name: `experiences[${t}].country`,
                                                                                value:
                                                                                  e.country || ``,
                                                                                onChange: (e) =>
                                                                                  n(`country`, e),
                                                                              })
                                                                            : r === `city`
                                                                              ? (0, I.jsx)(D, {
                                                                                  name: `experiences[${t}].city`,
                                                                                  label: `City`,
                                                                                  value: e.city,
                                                                                  options: me,
                                                                                  placeholder: `Select or type city`,
                                                                                  onChange: (e) =>
                                                                                    n(`city`, e),
                                                                                })
                                                                              : (0, I.jsx)(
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
                                                                  (0, I.jsxs)(`div`, {
                                                                    className: `dashboard-experience-dates`,
                                                                    children: [
                                                                      (0, I.jsx)(
                                                                        Zt,
                                                                        {
                                                                          label: `From`,
                                                                          name: `experiences[${t}].from`,
                                                                          value: e.from,
                                                                          readOnly: Q(t, J.length),
                                                                          onChange: (e) =>
                                                                            n(`from`, e),
                                                                        },
                                                                        `from`,
                                                                      ),
                                                                      r
                                                                        ? (0, I.jsxs)(`label`, {
                                                                            className: `dashboard-field dashboard-month-field`,
                                                                            children: [
                                                                              (0, I.jsx)(`span`, {
                                                                                children: `To`,
                                                                              }),
                                                                              (0, I.jsx)(`input`, {
                                                                                name: `experiences[${t}].to`,
                                                                                value: `Present`,
                                                                                readOnly: !0,
                                                                              }),
                                                                            ],
                                                                          })
                                                                        : (0, I.jsx)(Zt, {
                                                                            label: `To`,
                                                                            name: `experiences[${t}].to`,
                                                                            value: e.to,
                                                                            minimum: e.from,
                                                                            readOnly: Q(
                                                                              t,
                                                                              J.length,
                                                                            ),
                                                                            onChange: (e) =>
                                                                              n(`to`, e),
                                                                          }),
                                                                      (0, I.jsxs)(`div`, {
                                                                        className: `dashboard-experience-period-wrap`,
                                                                        children: [
                                                                          (0, I.jsxs)(`label`, {
                                                                            className: `dashboard-field dashboard-experience-period`,
                                                                            children: [
                                                                              (0, I.jsx)(`span`, {
                                                                                children: `Period`,
                                                                              }),
                                                                              (0, I.jsx)(`input`, {
                                                                                name: `experiences[${t}].period`,
                                                                                value: Wt(
                                                                                  e.from,
                                                                                  e.to,
                                                                                ),
                                                                                placeholder: `Auto-calculated`,
                                                                                readOnly: !0,
                                                                              }),
                                                                            ],
                                                                          }),
                                                                          t === 0 &&
                                                                            (0, I.jsxs)(`label`, {
                                                                              className: `dashboard-current-job`,
                                                                              children: [
                                                                                (0, I.jsx)(
                                                                                  `input`,
                                                                                  {
                                                                                    type: `checkbox`,
                                                                                    name: `experiences[0].currentJob`,
                                                                                    checked: r,
                                                                                    disabled: Q(
                                                                                      t,
                                                                                      J.length,
                                                                                    ),
                                                                                    onChange: (
                                                                                      e,
                                                                                    ) => {
                                                                                      let n =
                                                                                        e.target
                                                                                          .checked;
                                                                                      rn((e) =>
                                                                                        e.map(
                                                                                          (e, r) =>
                                                                                            r === t
                                                                                              ? ot(
                                                                                                  e,
                                                                                                  n,
                                                                                                )
                                                                                              : e,
                                                                                        ),
                                                                                      );
                                                                                    },
                                                                                  },
                                                                                ),
                                                                                (0, I.jsx)(`span`, {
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
                                                              (0, I.jsxs)(`label`, {
                                                                className: `dashboard-field dashboard-experience-expertise`,
                                                                children: [
                                                                  (0, I.jsxs)(`span`, {
                                                                    children: [
                                                                      `Expertise `,
                                                                      (0, I.jsx)(`span`, {
                                                                        className: `dashboard-responsibilities-guidance`,
                                                                        children: `(Keywords - separated by commas) — Add keywords to help companies find you`,
                                                                      }),
                                                                    ],
                                                                  }),
                                                                  (0, I.jsx)(Mt, {
                                                                    name: `experiences[${t}].expertise`,
                                                                    label: `Expertise keywords`,
                                                                    value: e.expertise,
                                                                    placeholder: `e.g. Administration, Training`,
                                                                    maxLength: 400,
                                                                    readOnly: Q(t, J.length),
                                                                    onChange: (e) =>
                                                                      n(`expertise`, e),
                                                                  }),
                                                                ],
                                                              }),
                                                              (0, I.jsx)(c, {
                                                                name: `experiences[${t}].responsibilities`,
                                                                readOnly: Q(t, J.length),
                                                                value: q[t]
                                                                  ? [
                                                                      q[t].responsibility,
                                                                      q[t].details,
                                                                    ].filter(Boolean).join(`
`)
                                                                  : ``,
                                                                onChange: (e) =>
                                                                  nn((n) => {
                                                                    let r = [...n];
                                                                    for (; r.length <= t;)
                                                                      r.push(zt());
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
                                                  (0, I.jsx)(`div`, {
                                                    className: `dashboard-academic-add`,
                                                    children: (0, I.jsx)(`button`, {
                                                      type: `button`,
                                                      onClick: (e) => {
                                                        let t = e.currentTarget.form;
                                                        if (!t?.reportValidity()) return;
                                                        let n = fn(1);
                                                        n
                                                          ? G(n)
                                                          : (rn((e) => {
                                                              let t = [...e, Ht()];
                                                              return (
                                                                X((e) => ({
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
                                              ? (0, I.jsxs)(`div`, {
                                                  className: `dashboard-academics dashboard-skill-set`,
                                                  "data-node-id": `695:265`,
                                                  children: [
                                                    (0, I.jsx)(`div`, {
                                                      className: `dashboard-academic-entries`,
                                                      children: K.map((e, t) => {
                                                        let n = (e, n) =>
                                                          tn((r) =>
                                                            r.map((r, i) =>
                                                              i === t ? { ...r, [e]: n } : r,
                                                            ),
                                                          );
                                                        return (0, I.jsxs)(
                                                          `div`,
                                                          {
                                                            className: `dashboard-academic-entry${Q(t, K.length) ? ` is-compact` : ``}`,
                                                            children: [
                                                              (t > 0 || t < K.length - 1) &&
                                                                (0, I.jsxs)(`div`, {
                                                                  className: `dashboard-academic-entry-title`,
                                                                  children: [
                                                                    (0, I.jsxs)(`h4`, {
                                                                      children: [`Skill `, t + 1],
                                                                    }),
                                                                    (0, I.jsxs)(`span`, {
                                                                      className: `dashboard-entry-actions`,
                                                                      children: [
                                                                        (0, I.jsx)(`button`, {
                                                                          type: `button`,
                                                                          onClick: () =>
                                                                            Q(t, K.length)
                                                                              ? dn(t)
                                                                              : un(),
                                                                          children: Q(t, K.length)
                                                                            ? `Edit`
                                                                            : `Save`,
                                                                        }),
                                                                        (0, I.jsx)(`button`, {
                                                                          type: `button`,
                                                                          "aria-label": `Remove skill ${t + 1}`,
                                                                          onClick: () =>
                                                                            tn((e) =>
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
                                                              (0, I.jsxs)(`div`, {
                                                                className: `dashboard-skill-fields`,
                                                                children: [
                                                                  (0, I.jsxs)(`label`, {
                                                                    className: `dashboard-field`,
                                                                    children: [
                                                                      (0, I.jsx)(`span`, {
                                                                        children: `Skill`,
                                                                      }),
                                                                      (0, I.jsx)(Mt, {
                                                                        name: `skills[${t}].skill`,
                                                                        label: `Skills`,
                                                                        value: e.skill,
                                                                        placeholder: `Separate skills with commas (,)`,
                                                                        onChange: (e) =>
                                                                          n(`skill`, e),
                                                                      }),
                                                                    ],
                                                                  }),
                                                                  (0, I.jsxs)(`label`, {
                                                                    className: `dashboard-field`,
                                                                    children: [
                                                                      (0, I.jsx)(`span`, {
                                                                        children: `Years Practiced`,
                                                                      }),
                                                                      (0, I.jsx)(Nt, {
                                                                        name: `skills[${t}].practiced`,
                                                                        label: `Years practiced`,
                                                                        value: e.practiced,
                                                                        onChange: (e) =>
                                                                          n(`practiced`, e),
                                                                      }),
                                                                    ],
                                                                  }),
                                                                  (0, I.jsxs)(`label`, {
                                                                    className: `dashboard-field`,
                                                                    children: [
                                                                      (0, I.jsx)(`span`, {
                                                                        children: `Skills Level`,
                                                                      }),
                                                                      (0, I.jsx)(D, {
                                                                        name: `skills[${t}].level`,
                                                                        label: `Skills Level`,
                                                                        value: e.level,
                                                                        options: It,
                                                                        placeholder: `Select or type skill level`,
                                                                        required: !1,
                                                                        customLabel: `skill level`,
                                                                        onChange: (e) =>
                                                                          n(`level`, e),
                                                                      }),
                                                                    ],
                                                                  }),
                                                                  (0, I.jsxs)(`label`, {
                                                                    className: `dashboard-field`,
                                                                    children: [
                                                                      (0, I.jsx)(`span`, {
                                                                        children: `Company`,
                                                                      }),
                                                                      (0, I.jsx)(Mt, {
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
                                                    (0, I.jsx)(`div`, {
                                                      className: `dashboard-academic-add`,
                                                      children: (0, I.jsx)(`button`, {
                                                        type: `button`,
                                                        onClick: (e) => {
                                                          let t = e.currentTarget.form;
                                                          t?.reportValidity() &&
                                                            (tn((e) => {
                                                              let t = [...e, Lt()];
                                                              return (
                                                                X((e) => ({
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
                                              : Z === Ct.length && on
                                                ? (0, I.jsx)(`div`, {
                                                    className: `dashboard-cv-details`,
                                                    children: an.length
                                                      ? an.map((e, t) =>
                                                          (0, I.jsx)(
                                                            at,
                                                            {
                                                              section: e,
                                                              first: t === 0,
                                                              onChange: (e) =>
                                                                sn(
                                                                  e.fields.length
                                                                    ? an.map((t) =>
                                                                        t.id === e.id ? e : t,
                                                                      )
                                                                    : an.filter(
                                                                        (t) => t.id !== e.id,
                                                                      ),
                                                                ),
                                                              onRemove: () =>
                                                                sn(an.filter((t) => t.id !== e.id)),
                                                            },
                                                            e.id,
                                                          ),
                                                        )
                                                      : (0, I.jsx)(`p`, {
                                                          className: `dashboard-details-hint`,
                                                          children: `No additional CV information to include.`,
                                                        }),
                                                  })
                                                : null,
                                },
                                Z,
                              ),
                              ge &&
                                Z === 0 &&
                                (0, I.jsx)(`p`, {
                                  className: `dashboard-media-notice`,
                                  role: `alert`,
                                  children: ge,
                                }),
                              we &&
                                Z === 0 &&
                                (0, I.jsx)(`p`, {
                                  className: `dashboard-media-notice`,
                                  role: `alert`,
                                  children: we,
                                }),
                              (0, I.jsxs)(`div`, {
                                className: `dashboard-form-actions${Z >= 1 && Z < Y.length ? ` has-back` : ``}`,
                                children: [
                                  Z >= 1 &&
                                    Z < Y.length &&
                                    (0, I.jsx)(`button`, {
                                      className: `dashboard-back`,
                                      type: `button`,
                                      onClick: () => bn(Z - 1),
                                      children: `Back`,
                                    }),
                                  Qt &&
                                    (0, I.jsx)(`p`, {
                                      className: `dashboard-save-notice`,
                                      role: `status`,
                                      children: Qt,
                                    }),
                                  (0, I.jsx)(`button`, {
                                    type: `submit`,
                                    className: $t ? `is-saving` : void 0,
                                    disabled: Te || j || $t,
                                    "aria-busy": $t,
                                    children: $t
                                      ? (0, I.jsxs)(I.Fragment, {
                                          children: [
                                            (0, I.jsx)(`span`, {
                                              className: `dashboard-btn-spinner`,
                                              "aria-hidden": `true`,
                                            }),
                                            `Saving...`,
                                          ],
                                        })
                                      : b
                                        ? `Save`
                                        : Z === Y.length - 1
                                          ? `Create`
                                          : `Save & Next`,
                                  }),
                                ],
                              }),
                            ],
                          }),
                        ],
                      })
                  : (0, I.jsxs)(`section`, {
                      className: `dashboard-profile`,
                      "aria-busy": !ae,
                      children: [
                        ae
                          ? (0, I.jsx)(`p`, { role: `alert`, children: ae })
                          : (0, I.jsx)(`div`, {
                              className: `profile-loading-placeholder`,
                              "aria-label": `Profile`,
                            }),
                        ae &&
                          (0, I.jsx)(`button`, {
                            type: `button`,
                            onClick: () => window.location.reload(),
                            children: `Try again`,
                          }),
                      ],
                    }),
              }),
              (0, I.jsx)(`div`, {
                className: `dashboard-content-panel${m === 1 ? ` is-active` : ``}`,
                "aria-hidden": m !== 1,
                inert: m !== 1,
                children: (0, I.jsx)(st, { owner: z.email || `` }),
              }),
              (0, I.jsx)(`div`, {
                className: `dashboard-content-panel${m === 2 ? ` is-active` : ``}`,
                "aria-hidden": m !== 2,
                inert: m !== 2,
                children: (0, I.jsx)(ft, {}),
              }),
              (0, I.jsx)(`div`, {
                className: `dashboard-content-panel${m === 3 ? ` is-active` : ``}`,
                "aria-hidden": m !== 3,
                inert: m !== 3,
                children: (0, I.jsx)(Me, { active: m === 3 }),
              }),
              (0, I.jsx)(`div`, {
                className: `dashboard-content-panel${m === 4 ? ` is-active` : ``}`,
                "aria-hidden": m !== 4,
                inert: m !== 4,
                children: (0, I.jsx)(_t, { mode: `settings` }),
              }),
              (0, I.jsx)(`div`, {
                className: `dashboard-content-panel${m === 5 ? ` is-active` : ``}`,
                "aria-hidden": m !== 5,
                inert: m !== 5,
                children: (0, I.jsx)(_t, { mode: `privacy` }),
              }),
              (0, I.jsx)(`div`, {
                className: `dashboard-content-panel${m === 6 ? ` is-active` : ``}`,
                "aria-hidden": m !== 6,
                inert: m !== 6,
                children: (0, I.jsx)(Oe, {
                  role: `candidate`,
                  userName: r.fullName || z.fullName,
                  userEmail: r.email || z.email,
                  active: m === 6,
                }),
              }),
              (0, I.jsx)(`div`, {
                className: `dashboard-content-panel${m === 7 ? ` is-active` : ``}`,
                "aria-hidden": m !== 7,
                inert: m !== 7,
                children: (0, I.jsx)(Pe, {
                  role: `candidate`,
                  userName: r.fullName || z.fullName,
                  userEmail: r.email || z.email,
                  active: m === 7,
                  initialTicketId: s,
                  onUnreadChange: ct,
                }),
              }),
              [8, 9].map((e) =>
                (0, I.jsx)(
                  `div`,
                  {
                    className: `dashboard-content-panel${m === e ? ` is-active` : ``}`,
                    "aria-hidden": m !== e,
                    inert: m !== e,
                    children: (0, I.jsxs)(`section`, {
                      className: `dashboard-profile dashboard-network-section`,
                      children: [
                        (0, I.jsx)(`h2`, { children: wt[e] }),
                        (0, I.jsxs)(`div`, {
                          className: `dashboard-network-empty`,
                          children: [
                            (0, I.jsx)(Be, { item: wt[e] }),
                            (0, I.jsx)(`p`, {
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
      (0, I.jsx)(je, {
        toast: lt,
        onOpen: () => {
          (ut(null), ie(lt?.targetSection ?? 3));
        },
        onDismiss: () => ut(null),
      }),
    ],
  });
}
export { Qt as default };
