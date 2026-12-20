import {
  M as e,
  Rt as t,
  Tn as n,
  _ as r,
  _n as i,
  mn as a,
  pn as o,
  vn as s,
  xn as c,
} from "./index-DVvFCWxS.js";
import { n as l, t as u } from "./AuthCaptcha-iv-KVz5z.js";
import { c as d, n as f } from "./live-candidates-DoLz-HcC.js";
import { t as p } from "./candidate-profile-record-uYsfIhkF.js";
import { t as m } from "./candidate-dashboard-Z9VaJKPT.js";
var h = n(c(), 1),
  g = s(),
  _ = (e) =>
    e
      .replace(/([a-z])([A-Z])/g, `$1 $2`)
      .replace(/_/g, ` `)
      .replace(/^./, (e) => e.toUpperCase());
function v(e) {
  if (typeof e == `string` && /^[\[{]/.test(e.trim()))
    try {
      return JSON.parse(e);
    } catch {}
  return e;
}
function y({ name: t, value: n, onChange: r, depth: i = 0, readOnly: a = !1 }) {
  let o = v(n),
    s = (e) => r(typeof n == `string` && typeof o == `object` ? JSON.stringify(e) : e);
  if (i > 7) return (0, g.jsxs)(`p`, { children: [_(t), `: `, JSON.stringify(o)] });
  if (Array.isArray(o))
    return (0, g.jsxs)(`fieldset`, {
      className: `admin-fieldset`,
      children: [
        (0, g.jsx)(`legend`, { children: _(t) }),
        o.map((e, t) =>
          (0, g.jsxs)(
            `div`,
            {
              className: `admin-array-row`,
              children: [
                (0, g.jsx)(y, {
                  name: String(t + 1),
                  value: e,
                  depth: i + 1,
                  onChange: (e) => s(o.map((n, r) => (r === t ? e : n))),
                }),
                (0, g.jsx)(`button`, {
                  type: `button`,
                  className: `admin-text-button`,
                  onClick: () => s(o.filter((e, n) => n !== t)),
                  children: `Remove`,
                }),
              ],
            },
            t,
          ),
        ),
        (0, g.jsx)(`button`, {
          type: `button`,
          className: `admin-secondary`,
          onClick: () => {
            let e = o[0];
            s([
              ...o,
              typeof e == `object` && e && !Array.isArray(e)
                ? Object.fromEntries(Object.keys(e).map((e) => [e, ``]))
                : ``,
            ]);
          },
          children: `Add entry`,
        }),
      ],
    });
  if (o && typeof o == `object`)
    return (0, g.jsxs)(`fieldset`, {
      className: `admin-fieldset`,
      children: [
        (0, g.jsx)(`legend`, { children: _(t) }),
        (0, g.jsx)(`div`, {
          className: `admin-fields`,
          children: Object.entries(o).map(([e, t]) =>
            (0, g.jsx)(
              y,
              { name: e, value: t, depth: i + 1, onChange: (t) => s({ ...o, [e]: t }) },
              e,
            ),
          ),
        }),
      ],
    });
  if (typeof o == `boolean` || o === `true` || o === `false`)
    return (0, g.jsxs)(`label`, {
      className: `admin-field`,
      children: [
        (0, g.jsx)(`span`, { children: _(t) }),
        (0, g.jsxs)(`select`, {
          value: String(o),
          onChange: (e) => s(typeof o == `boolean` ? e.target.value === `true` : e.target.value),
          children: [
            (0, g.jsx)(`option`, { value: `true`, children: `Yes` }),
            (0, g.jsx)(`option`, { value: `false`, children: `No` }),
          ],
        }),
      ],
    });
  let c = o == null ? `` : String(o);
  return /^data:image\//i.test(c)
    ? (0, g.jsxs)(`div`, {
        className: `admin-field`,
        children: [
          (0, g.jsx)(`span`, { children: _(t) }),
          (0, g.jsx)(`img`, { className: `admin-stored-image`, src: c, alt: _(t) }),
          (0, g.jsx)(`small`, { children: `Change this image in the user's dashboard.` }),
        ],
      })
    : /<\/?(?:p|div|ul|li|strong|span)\b/i.test(c)
      ? (0, g.jsx)(`div`, {
          className: `admin-field is-wide`,
          children: (0, g.jsx)(e, { name: t, label: _(t), value: c, maxChars: 1e5, onChange: s }),
        })
      : (0, g.jsxs)(`label`, {
          className: `admin-field${c.length > 120 ? ` is-wide` : ``}`,
          children: [
            (0, g.jsx)(`span`, { children: _(t) }),
            c.length > 120
              ? (0, g.jsx)(`textarea`, {
                  value: c,
                  readOnly: a,
                  rows: 4,
                  onChange: (e) => s(e.target.value),
                })
              : (0, g.jsx)(`input`, { value: c, readOnly: a, onChange: (e) => s(e.target.value) }),
          ],
        });
}
function b({ user: e, detail: t, onBack: n, onRefresh: i, onOpenDashboard: a }) {
  let s = e.role === `employer` ? `employer` : `candidate`,
    c = t[s],
    [l, u] = (0, h.useState)(c?.payload || {}),
    [m, v] = (0, h.useState)(`profile`),
    [b, x] = (0, h.useState)(!1),
    [S, C] = (0, h.useState)(``),
    [w, T] = (0, h.useState)(!1),
    [E, D] = (0, h.useState)(``);
  async function O() {
    (x(!0), C(``));
    try {
      (await o(`save_profile`, {
        target: e.id,
        role: s,
        payload: l,
        updatedAt: c?.updated_at || null,
      }),
        await i(),
        T(!1),
        C(`Profile saved.`));
    } catch (e) {
      (T(!0), C(e instanceof Error ? e.message : `Unable to save profile.`));
    } finally {
      x(!1);
    }
  }
  let k = c?.payload || {},
    A = s === `candidate` ? f(e.id, k, c?.photo_data || ``, c?.updated_at, !0) : null,
    j = t.files.find((e) => e.kind === `video` && e.available)?.url,
    M = Object.fromEntries(
      [
        `companyName`,
        `contact`,
        `whatsapp`,
        `email`,
        `city`,
        `country`,
        `ntn`,
        `sector`,
        `address`,
        `website`,
        `overview`,
        `contactCountry`,
        `whatsappCountry`,
      ].map((e) => [e, String(k[e] || ``)]),
    );
  return (0, g.jsxs)(`section`, {
    className: `admin-user-panel`,
    children: [
      (0, g.jsxs)(`div`, {
        className: `admin-panel-heading`,
        children: [
          (0, g.jsxs)(`div`, {
            children: [
              (0, g.jsx)(`button`, {
                className: `admin-text-button`,
                onClick: n,
                children: `Back to users`,
              }),
              (0, g.jsx)(`h2`, { children: e.name }),
              (0, g.jsxs)(`p`, {
                children: [e.email, ` · `, e.role === `candidate` ? `Employee` : _(e.role)],
              }),
            ],
          }),
          (0, g.jsx)(`button`, {
            className: `admin-primary`,
            disabled: ![`candidate`, `employer`].includes(e.role),
            onClick: a,
            children: `Open user dashboard`,
          }),
        ],
      }),
      (0, g.jsx)(`nav`, {
        className: `admin-tabs`,
        "aria-label": `User details`,
        children: [`profile`, `edit`, `files`, `account`].map((e) =>
          (0, g.jsx)(
            `button`,
            {
              className: m === e ? `is-active` : ``,
              onClick: () => v(e),
              children: {
                profile: `Profile`,
                edit: `Edit details`,
                files: `Photos, video & files`,
                account: `Registration details`,
              }[e],
            },
            e,
          ),
        ),
      }),
      S &&
        (0, g.jsx)(`p`, {
          role: `status`,
          className: w ? `admin-error` : `admin-success`,
          children: S,
        }),
      m === `profile` &&
        (s === `employer` && c
          ? (0, g.jsx)(r, {
              profile: M,
              logoUrl: c.logo_data || ``,
              bannerUrl: String(k.bannerUrl || ``),
            })
          : A
            ? (0, g.jsx)(d, { ...p({ ...A, videoUrl: j || A.videoUrl }) })
            : (0, g.jsx)(`p`, {
                children: `This user has not saved a profile yet. Open their dashboard to complete it.`,
              })),
      m === `edit` &&
        (0, g.jsxs)(`form`, {
          onSubmit: (e) => {
            (e.preventDefault(), O());
          },
          children: [
            (0, g.jsx)(`p`, {
              className: `admin-helper`,
              children: `Changes are saved to this user's profile. Use Open user dashboard for the full profile builder, photo/video uploads, settings, jobs and applications.`,
            }),
            (0, g.jsx)(`div`, {
              className: `admin-fields`,
              children: Object.entries(l).map(([e, t]) =>
                (0, g.jsx)(
                  y,
                  {
                    name: e,
                    value: t,
                    readOnly: e === `email`,
                    onChange: (t) => u((n) => ({ ...n, [e]: t })),
                  },
                  e,
                ),
              ),
            }),
            (0, g.jsxs)(`div`, {
              className: `admin-add-field`,
              children: [
                (0, g.jsx)(`input`, {
                  "aria-label": `New field name`,
                  value: E,
                  placeholder: `Add a profile field`,
                  onChange: (e) => D(e.target.value),
                }),
                (0, g.jsx)(`button`, {
                  type: `button`,
                  className: `admin-secondary`,
                  onClick: () => {
                    let e = E.trim();
                    e &&
                      ![`__proto__`, `constructor`, `prototype`].includes(e) &&
                      !(e in l) &&
                      (u((t) => ({ ...t, [e]: `` })), D(``));
                  },
                  children: `Add field`,
                }),
              ],
            }),
            (0, g.jsx)(`div`, {
              className: `admin-save-row`,
              children: (0, g.jsx)(`button`, {
                className: `admin-primary`,
                disabled: b || ![`candidate`, `employer`].includes(e.role),
                children: b ? `Saving...` : `Save profile`,
              }),
            }),
          ],
        }),
      m === `files` &&
        (0, g.jsxs)(`div`, {
          className: `admin-media-grid`,
          children: [
            c?.photo_data &&
              (0, g.jsxs)(`figure`, {
                children: [
                  (0, g.jsx)(`img`, { src: c.photo_data, alt: `${e.name} portrait` }),
                  (0, g.jsx)(`figcaption`, { children: `Profile picture` }),
                ],
              }),
            c?.logo_data &&
              (0, g.jsxs)(`figure`, {
                children: [
                  (0, g.jsx)(`img`, { src: c.logo_data, alt: `${e.name} logo` }),
                  (0, g.jsx)(`figcaption`, { children: `Company logo` }),
                ],
              }),
            typeof k.bannerUrl == `string` &&
              k.bannerUrl &&
              (0, g.jsxs)(`figure`, {
                children: [
                  (0, g.jsx)(`img`, { src: k.bannerUrl, alt: `Company banner` }),
                  (0, g.jsx)(`figcaption`, { children: `Company banner` }),
                ],
              }),
            t.files.map((e, t) =>
              (0, g.jsxs)(
                `article`,
                {
                  children: [
                    (0, g.jsx)(`h3`, { children: e.name || e.kind }),
                    e.kind === `video` &&
                      e.url &&
                      (0, g.jsx)(`video`, { controls: !0, preload: `metadata`, src: e.url }),
                    (0, g.jsx)(`p`, { children: e.kind }),
                    e.available
                      ? (0, g.jsxs)(`a`, {
                          className: `admin-secondary`,
                          href: e.url,
                          target: `_blank`,
                          rel: `noopener noreferrer`,
                          children: [`Open `, e.kind === `video` ? `video` : `file`],
                        })
                      : (0, g.jsx)(`p`, { children: `File unavailable. Refresh to retry.` }),
                  ],
                },
                e.path + t,
              ),
            ),
            !c?.photo_data &&
              !c?.logo_data &&
              !t.files.length &&
              (0, g.jsx)(`p`, { children: `No uploaded files found.` }),
          ],
        }),
      m === `account` &&
        (0, g.jsxs)(g.Fragment, {
          children: [
            (0, g.jsx)(`dl`, {
              className: `admin-account-info`,
              children: [
                [`Email`, t.account.email],
                [`Registered`, t.account.created_at],
                [`Email confirmed`, t.account.email_confirmed_at || `Pending`],
                [`Last sign in`, t.account.last_sign_in_at || `Not signed in yet`],
                [`Account ID`, t.account.id],
              ].map(([e, t]) =>
                (0, g.jsxs)(
                  `div`,
                  {
                    children: [
                      (0, g.jsx)(`dt`, { children: e }),
                      (0, g.jsx)(`dd`, { children: t }),
                    ],
                  },
                  e,
                ),
              ),
            }),
            (0, g.jsx)(`h3`, { children: `Information supplied at registration` }),
            (0, g.jsx)(`dl`, {
              className: `admin-account-info`,
              children: Object.entries(t.account.user_metadata || {}).map(([e, t]) =>
                (0, g.jsxs)(
                  `div`,
                  {
                    children: [
                      (0, g.jsx)(`dt`, { children: _(e) }),
                      (0, g.jsx)(`dd`, {
                        children: typeof t == `object` ? JSON.stringify(t) : String(t),
                      }),
                    ],
                  },
                  e,
                ),
              ),
            }),
          ],
        }),
    ],
  });
}
function x() {
  let [e, n] = (0, h.useState)(`loading`),
    [r, s] = (0, h.useState)(``),
    [c, d] = (0, h.useState)(!1),
    [f, p] = (0, h.useState)(``),
    [_, v] = (0, h.useState)(`adminhrwala@gmail.com`),
    [y, x] = (0, h.useState)(``),
    [S, C] = (0, h.useState)(`overview`),
    [w, T] = (0, h.useState)(``),
    [E, D] = (0, h.useState)(0),
    [O, k] = (0, h.useState)(null),
    [A, j] = (0, h.useState)(0),
    [M, N] = (0, h.useState)(null),
    [P, F] = (0, h.useState)(null),
    [I, L] = (0, h.useState)([]),
    [R, z] = (0, h.useState)(null),
    [B, V] = (0, h.useState)(``),
    H = (0, h.useRef)(null),
    U = (0, h.useRef)(``),
    W = (0, h.useRef)(``);
  ((W.current = R?.nonce || ``),
    (0, h.useEffect)(() => {
      let e = !0;
      return (
        i.auth.getUser().then(async ({ data: { user: t } }) => {
          if (!t) e && n(`login`);
          else
            try {
              let t = await a();
              e && n(t ? `allowed` : `denied`);
            } catch (t) {
              e && (n(`denied`), s(String(t instanceof Error ? t.message : t)));
            }
        }),
        () => {
          e = !1;
        }
      );
    }, []),
    (0, h.useEffect)(() => {
      if (e !== `allowed`) return;
      let t = !0,
        n = setTimeout(() => {
          (d(!0),
            s(``),
            S === `audit`
              ? o(`audit`)
                  .then((e) => {
                    t && L(e.entries);
                  })
                  .catch((e) => {
                    t && s(e.message);
                  })
                  .finally(() => {
                    t && d(!1);
                  })
              : o(`users`, {
                  search: w,
                  role: S === `overview` ? `all` : S,
                  offset: E * 30,
                  limit: 30,
                })
                  .then((e) => {
                    t && k(e);
                  })
                  .catch((e) => {
                    t && s(e.message);
                  })
                  .finally(() => {
                    t && d(!1);
                  }));
        }, 300);
      return () => {
        ((t = !1), clearTimeout(n));
      };
    }, [e, S, w, E, A]));
  async function G(e) {
    (N(e), F(null), s(``));
    try {
      F(await o(`detail`, { target: e.id }));
    } catch (e) {
      s(e instanceof Error ? e.message : `Account could not be loaded.`);
    }
  }
  async function K() {
    if (!R) return;
    let e = R.nonce;
    ((W.current = ``), z(null), (U.current = ``));
    try {
      await o(`end_session`, { sessionKey: e });
    } catch (e) {
      s(e instanceof Error ? e.message : `Session cleanup failed.`);
    } finally {
      let t = `hrwala-admin-workspace:${e}:`;
      (Object.keys(sessionStorage)
        .filter((e) => e.startsWith(t))
        .forEach((e) => sessionStorage.removeItem(e)),
        j((e) => e + 1));
    }
  }
  (0, h.useEffect)(() => {
    if (!R) return;
    let e = async (e) => {
      if (
        e.origin === location.origin &&
        e.source === H.current?.contentWindow &&
        e.data?.nonce === R.nonce
      )
        try {
          if (e.data.type === `HRWALA_ADMIN_READY` && U.current !== R.nonce) {
            U.current = R.nonce;
            let e = await o(`start_session`, { target: R.user.id, sessionKey: R.nonce });
            H.current?.contentWindow?.postMessage(
              { type: `HRWALA_ADMIN_START`, nonce: R.nonce, ...e },
              location.origin,
            );
          } else
            e.data.type === `HRWALA_ADMIN_STARTED`
              ? (await o(`confirm_session`, {
                  target: R.user.id,
                  sessionKey: R.nonce,
                  targetToken: e.data.targetToken,
                }),
                W.current !== R.nonce && (await o(`end_session`, { sessionKey: R.nonce })))
              : e.data.type === `HRWALA_ADMIN_ERROR` &&
                V(`The user dashboard could not be opened. Close and retry.`);
        } catch (e) {
          V(e instanceof Error ? e.message : `Dashboard unavailable.`);
        }
    };
    window.addEventListener(`message`, e);
    let t = setTimeout(() => void K(), 9e5);
    return () => {
      (window.removeEventListener(`message`, e), clearTimeout(t));
    };
  }, [R]);
  async function q(e) {
    (e.preventDefault(), d(!0), s(``));
    try {
      let { error: e } = await i.auth.signInWithPassword({
        email: _.trim(),
        password: y,
        options: { captchaToken: f },
      });
      if (e) throw e;
      if (!(await a())) throw Error(`This account does not have administrator access.`);
      (x(``), n(`allowed`));
    } catch (e) {
      s(e instanceof Error ? e.message : `Login failed.`);
    } finally {
      d(!1);
    }
  }
  let J = async () => {
    (await i.auth.signOut({ scope: `local` }), n(`login`), k(null), F(null), N(null));
  };
  return e === `loading`
    ? (0, g.jsx)(`main`, { className: `admin-auth`, children: `Checking administrator access...` })
    : e === `allowed`
      ? (0, g.jsxs)(`div`, {
          className: `admin-dashboard-page`,
          children: [
            (0, g.jsx)(`div`, {
              className: `design-page dashboard-shared-header`,
              children: (0, g.jsx)(t, { logoSrc: `/assets/portal-account/dashboard-logo.png` }),
            }),
            (0, g.jsxs)(`div`, {
              className: `platform-admin dashboard-shell`,
              children: [
                (0, g.jsxs)(`aside`, {
                  className: `admin-sidebar`,
                  children: [
                    (0, g.jsx)(`h1`, { children: `Admin Dashboard` }),
                    (0, g.jsx)(`nav`, {
                      "aria-label": `Admin navigation`,
                      children: [
                        [`overview`, `Overview`],
                        [`all`, `All registered users`],
                        [`employer`, `Employers`],
                        [`candidate`, `Employees`],
                        [`audit`, `Activity log`],
                      ].map(([e, t]) =>
                        (0, g.jsxs)(
                          `button`,
                          {
                            className: S === e ? `active` : ``,
                            onClick: () => {
                              (C(e), D(0), N(null), F(null));
                            },
                            children: [
                              (0, g.jsx)(m, {
                                item: {
                                  overview: `Jobs`,
                                  all: `My Communities`,
                                  employer: `Company Profile`,
                                  candidate: `Profile`,
                                  audit: `CV`,
                                }[e],
                              }),
                              (0, g.jsx)(`span`, { children: t }),
                            ],
                          },
                          e,
                        ),
                      ),
                    }),
                    (0, g.jsx)(`button`, {
                      className: `admin-text-button`,
                      onClick: () => void J(),
                      children: `Sign out`,
                    }),
                  ],
                }),
                (0, g.jsxs)(`main`, {
                  children: [
                    (0, g.jsxs)(`header`, {
                      children: [
                        (0, g.jsx)(`div`, {
                          children: (0, g.jsx)(`h2`, {
                            children: M
                              ? `Account details`
                              : S === `audit`
                                ? `Activity log`
                                : S === `employer`
                                  ? `Employers`
                                  : S === `candidate`
                                    ? `Employees`
                                    : S === `overview`
                                      ? `Overview`
                                      : `All Registered Users`,
                          }),
                        }),
                        (0, g.jsx)(`button`, {
                          className: `admin-secondary`,
                          onClick: () => {
                            (j((e) => e + 1), M && G(M));
                          },
                          children: `Refresh`,
                        }),
                      ],
                    }),
                    r &&
                      (0, g.jsxs)(`div`, {
                        className: `admin-notice`,
                        role: `alert`,
                        children: [
                          (0, g.jsx)(`strong`, { children: `Accounts could not be loaded` }),
                          (0, g.jsx)(`p`, { children: r }),
                          (0, g.jsx)(`button`, {
                            onClick: () => j((e) => e + 1),
                            children: `Try again`,
                          }),
                        ],
                      }),
                    !M &&
                      O &&
                      (0, g.jsx)(`div`, {
                        className: `admin-stats`,
                        children: [
                          [`Total registered users`, O.stats.total, `all`],
                          [`Employers`, O.stats.employers, `employer`],
                          [`Employees`, O.stats.employees, `candidate`],
                          [`Pending profiles`, O.stats.unassigned, `unassigned`],
                        ].map(([e, t, n]) =>
                          (0, g.jsxs)(
                            `button`,
                            {
                              onClick: () => {
                                (C(String(n)), D(0));
                              },
                              children: [
                                (0, g.jsx)(`span`, { children: e }),
                                (0, g.jsx)(`strong`, { children: t }),
                              ],
                            },
                            String(n),
                          ),
                        ),
                      }),
                    M
                      ? P
                        ? (0, g.jsx)(
                            b,
                            {
                              user: M,
                              detail: P,
                              onBack: () => {
                                (N(null), F(null));
                              },
                              onRefresh: () => G(M),
                              onOpenDashboard: () => {
                                (V(``), z({ nonce: crypto.randomUUID(), user: M }));
                              },
                            },
                            M.id + P.candidate?.updated_at + P.employer?.updated_at,
                          )
                        : (0, g.jsx)(`p`, {
                            role: `status`,
                            children: r ? `Use Refresh to retry.` : `Loading account details...`,
                          })
                      : S === `audit`
                        ? (0, g.jsx)(`div`, {
                            className: `admin-audit`,
                            children: I.map((e, t) =>
                              (0, g.jsxs)(
                                `article`,
                                {
                                  children: [
                                    (0, g.jsx)(`strong`, { children: String(e.action) }),
                                    (0, g.jsx)(`time`, {
                                      children: new Date(String(e.created_at)).toLocaleString(),
                                    }),
                                    (0, g.jsxs)(`p`, {
                                      children: [`Account: `, String(e.target_id || `Platform`)],
                                    }),
                                  ],
                                },
                                String(e.id || t),
                              ),
                            ),
                          })
                        : (0, g.jsxs)(g.Fragment, {
                            children: [
                              (0, g.jsxs)(`div`, {
                                className: `admin-list-tools`,
                                children: [
                                  (0, g.jsxs)(`label`, {
                                    children: [
                                      `Search users`,
                                      (0, g.jsx)(`input`, {
                                        type: `search`,
                                        placeholder: `Name, email or city`,
                                        value: w,
                                        onChange: (e) => {
                                          (T(e.target.value), D(0));
                                        },
                                      }),
                                    ],
                                  }),
                                  (0, g.jsxs)(`p`, {
                                    children: [
                                      O
                                        ? `${O.count} accounts`
                                        : c
                                          ? `Loading accounts...`
                                          : `Accounts unavailable`,
                                      ` `,
                                      c ? ` / Updating...` : ``,
                                    ],
                                  }),
                                ],
                              }),
                              (0, g.jsxs)(`div`, {
                                className: `admin-table-wrap`,
                                children: [
                                  (0, g.jsxs)(`table`, {
                                    children: [
                                      (0, g.jsx)(`thead`, {
                                        children: (0, g.jsxs)(`tr`, {
                                          children: [
                                            (0, g.jsx)(`th`, { children: `Registered user` }),
                                            (0, g.jsx)(`th`, { children: `Account type` }),
                                            (0, g.jsx)(`th`, { children: `Registered` }),
                                            (0, g.jsx)(`th`, { children: `Profile` }),
                                            (0, g.jsx)(`th`, { children: `Action` }),
                                          ],
                                        }),
                                      }),
                                      (0, g.jsx)(`tbody`, {
                                        children: O?.users.map((e) =>
                                          (0, g.jsxs)(
                                            `tr`,
                                            {
                                              children: [
                                                (0, g.jsxs)(`td`, {
                                                  children: [
                                                    (0, g.jsx)(`button`, {
                                                      className: `admin-user-name`,
                                                      onClick: () => void G(e),
                                                      children: e.name || `Unnamed account`,
                                                    }),
                                                    (0, g.jsx)(`span`, { children: e.email }),
                                                  ],
                                                }),
                                                (0, g.jsx)(`td`, {
                                                  children:
                                                    e.role === `candidate` ? `Employee` : e.role,
                                                }),
                                                (0, g.jsx)(`td`, {
                                                  children: new Date(
                                                    e.created_at,
                                                  ).toLocaleDateString(),
                                                }),
                                                (0, g.jsx)(`td`, {
                                                  children: e.profile_complete
                                                    ? `Available`
                                                    : `Incomplete`,
                                                }),
                                                (0, g.jsx)(`td`, {
                                                  children: (0, g.jsx)(`button`, {
                                                    className: `admin-secondary`,
                                                    onClick: () => void G(e),
                                                    children: `View account`,
                                                  }),
                                                }),
                                              ],
                                            },
                                            e.id,
                                          ),
                                        ),
                                      }),
                                    ],
                                  }),
                                  !c &&
                                    O?.count === 0 &&
                                    (0, g.jsx)(`p`, { children: `No matching accounts.` }),
                                ],
                              }),
                              (0, g.jsxs)(`footer`, {
                                children: [
                                  (0, g.jsx)(`button`, {
                                    disabled: c || E === 0,
                                    onClick: () => D((e) => e - 1),
                                    children: `Previous`,
                                  }),
                                  (0, g.jsxs)(`span`, { children: [`Page `, E + 1] }),
                                  (0, g.jsx)(`button`, {
                                    disabled: c || !O || (E + 1) * 30 >= O.count,
                                    onClick: () => D((e) => e + 1),
                                    children: `Next`,
                                  }),
                                ],
                              }),
                            ],
                          }),
                  ],
                }),
                R &&
                  (0, g.jsxs)(`section`, {
                    className: `admin-workspace`,
                    "aria-label": `User dashboard`,
                    children: [
                      (0, g.jsxs)(`header`, {
                        children: [
                          (0, g.jsxs)(`div`, {
                            children: [
                              (0, g.jsxs)(`strong`, {
                                children: [R.user.name, ` - user dashboard`],
                              }),
                              (0, g.jsx)(`p`, {
                                children: `Changes save to this user's account. Your administrator session stays separate.`,
                              }),
                            ],
                          }),
                          (0, g.jsx)(`button`, {
                            onClick: () => void K(),
                            children: `Close dashboard`,
                          }),
                        ],
                      }),
                      B && (0, g.jsx)(`p`, { role: `alert`, children: B }),
                      (0, g.jsx)(`iframe`, {
                        ref: H,
                        title: `Editable user dashboard`,
                        name: `hrwala-admin-workspace:` + R.nonce,
                        src: `/admin-session`,
                      }),
                    ],
                  }),
              ],
            }),
          ],
        })
      : (0, g.jsx)(`main`, {
          className: `admin-auth`,
          children: (0, g.jsxs)(`form`, {
            onSubmit: q,
            children: [
              (0, g.jsxs)(`a`, {
                href: `/`,
                children: [`HRwala`, (0, g.jsx)(`span`, { children: `.net` })],
              }),
              (0, g.jsx)(`h1`, { children: `Admin Dashboard` }),
              e === `denied`
                ? (0, g.jsxs)(g.Fragment, {
                    children: [
                      (0, g.jsx)(`p`, {
                        children: `This account cannot access administrator tools.`,
                      }),
                      (0, g.jsx)(`button`, {
                        type: `button`,
                        onClick: () => void J(),
                        children: `Use admin account`,
                      }),
                    ],
                  })
                : (0, g.jsxs)(g.Fragment, {
                    children: [
                      (0, g.jsx)(`p`, { children: `Sign in with your administrator account.` }),
                      (0, g.jsxs)(`label`, {
                        children: [
                          `Email address`,
                          (0, g.jsx)(`input`, {
                            type: `email`,
                            required: !0,
                            value: _,
                            onChange: (e) => v(e.target.value),
                          }),
                        ],
                      }),
                      (0, g.jsxs)(`label`, {
                        children: [
                          `Password`,
                          (0, g.jsx)(`input`, {
                            type: `password`,
                            required: !0,
                            autoComplete: `current-password`,
                            value: y,
                            onChange: (e) => x(e.target.value),
                          }),
                        ],
                      }),
                      (0, g.jsx)(u, { onToken: p }),
                      (0, g.jsx)(`button`, {
                        disabled: c || (l && !f),
                        children: c ? `Signing in...` : `Log in`,
                      }),
                    ],
                  }),
              r && (0, g.jsx)(`p`, { role: `alert`, children: r }),
            ],
          }),
        });
}
export { x as default };
