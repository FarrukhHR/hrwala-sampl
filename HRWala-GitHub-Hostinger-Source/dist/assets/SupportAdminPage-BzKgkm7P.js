import { Rt as e, Tn as t, _n as n, vn as r, xn as i } from "./index-DVvFCWxS.js";
import { n as a, t as o } from "./AuthCaptcha-iv-KVz5z.js";
import {
  _ as s,
  c,
  h as ee,
  i as l,
  l as u,
  u as d,
  v as te,
} from "./dashboard-support-Dy7S2oif.js";
var f = t(i(), 1),
  p = r();
function m(e) {
  let t = new Date(e);
  return Number.isNaN(t.getTime())
    ? ``
    : new Intl.DateTimeFormat(`en-US`, {
        month: `short`,
        day: `numeric`,
        year: `numeric`,
        hour: `numeric`,
        minute: `2-digit`,
      }).format(t);
}
function ne(e) {
  return e === `replied`
    ? { label: `Replied`, className: `is-replied` }
    : e === `closed`
      ? { label: `Resolved`, className: `is-closed` }
      : { label: `Needs Reply`, className: `is-open` };
}
function h() {
  let [t, r] = (0, f.useState)(`checking`),
    [i, h] = (0, f.useState)(``),
    [g, re] = (0, f.useState)(`hello@hrwala.net`),
    [_, v] = (0, f.useState)(``),
    [y, b] = (0, f.useState)(!1),
    [x, S] = (0, f.useState)(``),
    [C, w] = (0, f.useState)(``),
    [T, ie] = (0, f.useState)(0),
    [E, D] = (0, f.useState)(`tickets`),
    [O, ae] = (0, f.useState)(`all`),
    [k, A] = (0, f.useState)(`all`),
    [j, M] = (0, f.useState)(``),
    [N, P] = (0, f.useState)([]),
    [F, I] = (0, f.useState)([]),
    [L, R] = (0, f.useState)(() => new URLSearchParams(window.location.search).get(`ticket`) || ``),
    [oe, z] = (0, f.useState)([]),
    [B, V] = (0, f.useState)(``),
    [H, U] = (0, f.useState)(!1),
    [W, G] = (0, f.useState)(!1),
    [K, q] = (0, f.useState)(null),
    J = (0, f.useCallback)(async () => {
      try {
        let {
          data: { user: e },
        } = await n.auth.getUser();
        if (!e) {
          (r(`signed-out`), h(``), P([]), I([]), z([]));
          return;
        }
        h(e.email || ``);
        let t = await l();
        (r(t ? `admin` : `denied`), t || (P([]), I([]), z([])));
      } catch {
        (r(`denied`), P([]), I([]), z([]), S(`Unable to verify support access. Please try again.`));
      }
    }, []);
  (0, f.useEffect)(() => {
    J();
    let { data: e } = n.auth.onAuthStateChange(() => {
      window.setTimeout(() => void J(), 0);
    });
    return () => e.subscription.unsubscribe();
  }, [J]);
  let Y = (0, f.useCallback)(async () => {
    if (t === `admin`)
      try {
        let [e, t] = await Promise.all([u(), c()]);
        (P(e),
          I(t),
          R((t) => {
            let n = new URLSearchParams(window.location.search).get(`ticket`) || ``;
            return n && e.some((e) => e.id === n)
              ? n
              : t && e.some((e) => e.id === t)
                ? t
                : e[0]?.id || ``;
          }));
      } catch (e) {
        q({
          type: `error`,
          text: e instanceof Error ? e.message : `Unable to load support desk data.`,
        });
      }
  }, [t]);
  (0, f.useEffect)(() => {
    if (t === `admin`)
      return (
        Y(),
        s(() => {
          Y();
        })
      );
  }, [t, Y]);
  let X = (0, f.useMemo)(() => N.find((e) => e.id === L) || null, [N, L]);
  (0, f.useEffect)(() => {
    if (!X || t !== `admin`) {
      z([]);
      return;
    }
    let e = !1;
    return (
      d(X.id)
        .then((t) => {
          e || z(t);
        })
        .catch(() => {
          e || z([]);
        }),
      () => {
        e = !0;
      }
    );
  }, [X?.id, X?.lastMessageAt, t]);
  let Z = (0, f.useMemo)(() => {
      let e = j.trim().toLowerCase();
      return N.filter((t) =>
        (O !== `all` && t.status !== O) || (k !== `all` && t.portalRole !== k)
          ? !1
          : !e ||
            t.subject.toLowerCase().includes(e) ||
            t.userName.toLowerCase().includes(e) ||
            t.userEmail.toLowerCase().includes(e) ||
            t.category.toLowerCase().includes(e),
      );
    }, [N, O, k, j]),
    Q = (0, f.useMemo)(() => {
      let e = j.trim().toLowerCase();
      return F.filter((t) =>
        k !== `all` && t.portalRole !== k
          ? !1
          : !e ||
            t.serviceTopic.toLowerCase().includes(e) ||
            t.userName.toLowerCase().includes(e) ||
            t.userEmail.toLowerCase().includes(e) ||
            t.message.toLowerCase().includes(e),
      );
    }, [F, k, j]);
  async function se(e) {
    if ((e.preventDefault(), !(y || (a && !C)))) {
      (S(``), b(!0));
      try {
        let { error: e } = await n.auth.signInWithPassword({
          email: g.trim(),
          password: _,
          options: { captchaToken: C },
        });
        e ? S(e.message) : (v(``), await J());
      } catch {
        S(`Unable to sign in. Check your connection and try again.`);
      } finally {
        (w(``), ie((e) => e + 1), b(!1));
      }
    }
  }
  async function ce(e) {
    if ((e.preventDefault(), X && !H && B.trim())) {
      (q(null), U(!0));
      try {
        let { message: e, emailResult: t } = await ee({
          ticketId: X.id,
          senderType: `admin`,
          senderName: `HRwala Support`,
          body: B,
        });
        (V(``),
          z((t) => [...t, e]),
          await Y(),
          q(
            t.sent
              ? {
                  type: `success`,
                  text: `Reply saved and email notification sent to ${X.userEmail} with a direct conversation button.`,
                }
              : {
                  type: `info`,
                  text: `Reply saved in the user's Help tab. Email delivery note: ${t.reason || t.error || `configure SMTP/Resend secrets on support-notify to also deliver emails.`}`,
                },
          ));
      } catch (e) {
        q({ type: `error`, text: e instanceof Error ? e.message : `Could not send reply.` });
      } finally {
        U(!1);
      }
    }
  }
  async function $(e) {
    if (X && !W) {
      G(!0);
      try {
        (await te(X.id, e), await Y());
      } catch (e) {
        q({
          type: `error`,
          text: e instanceof Error ? e.message : `Could not update ticket status.`,
        });
      } finally {
        G(!1);
      }
    }
  }
  return (0, p.jsxs)(`div`, {
    className: `support-admin-shell`,
    children: [
      (0, p.jsx)(`div`, {
        className: `design-page portal-shared-header`,
        children: (0, p.jsx)(e, { logoSrc: `/assets/portal-account/dashboard-logo.png` }),
      }),
      (0, p.jsxs)(`main`, {
        className: `support-admin-container`,
        children: [
          t === `checking` &&
            (0, p.jsx)(`div`, {
              className: `support-card`,
              children: (0, p.jsx)(`p`, {
                className: `support-contact-sub`,
                children: `Checking HRwala Support Desk access...`,
              }),
            }),
          t === `signed-out` &&
            (0, p.jsxs)(`section`, {
              className: `support-admin-login-card`,
              "aria-label": `Support Desk Sign In`,
              children: [
                (0, p.jsx)(`h1`, { children: `HRwala Support Desk` }),
                (0, p.jsx)(`p`, {
                  children: `Sign in with your authorized HRwala support email to view and reply to Employee & Employer Help queries.`,
                }),
                x && (0, p.jsx)(`div`, { className: `support-banner is-error`, children: x }),
                (0, p.jsxs)(`form`, {
                  className: `support-new-form`,
                  onSubmit: se,
                  children: [
                    (0, p.jsxs)(`label`, {
                      className: `support-field`,
                      children: [
                        (0, p.jsx)(`span`, { children: `Support Admin Email` }),
                        (0, p.jsx)(`input`, {
                          type: `email`,
                          value: g,
                          onChange: (e) => re(e.target.value),
                          required: !0,
                        }),
                      ],
                    }),
                    (0, p.jsxs)(`label`, {
                      className: `support-field`,
                      children: [
                        (0, p.jsx)(`span`, { children: `Password` }),
                        (0, p.jsx)(`input`, {
                          type: `password`,
                          value: _,
                          onChange: (e) => v(e.target.value),
                          required: !0,
                        }),
                      ],
                    }),
                    (0, p.jsx)(o, { onToken: w }, T),
                    (0, p.jsx)(`button`, {
                      type: `submit`,
                      className: `support-primary-btn`,
                      disabled: y || (a && !C),
                      children: y ? `Signing In...` : `Sign In to Support Desk`,
                    }),
                  ],
                }),
              ],
            }),
          t === `denied` &&
            (0, p.jsxs)(`section`, {
              className: `support-admin-login-card`,
              "aria-label": `Support Desk Access Denied`,
              children: [
                (0, p.jsx)(`h1`, { children: `Support Admin Access Required` }),
                (0, p.jsxs)(`p`, {
                  children: [
                    `You are currently signed in as `,
                    (0, p.jsx)(`strong`, { children: i || `a non-admin account` }),
                    `. Only accounts listed in `,
                    (0, p.jsx)(`code`, { children: `hrwala_support_admins` }),
                    ` (such as `,
                    (0, p.jsx)(`strong`, { children: `hello@hrwala.net` }),
                    `) can access Support Desk.`,
                  ],
                }),
                (0, p.jsx)(`button`, {
                  type: `button`,
                  className: `support-outline-btn`,
                  onClick: () => void n.auth.signOut(),
                  children: `Sign Out & Switch Account`,
                }),
              ],
            }),
          t === `admin` &&
            (0, p.jsxs)(p.Fragment, {
              children: [
                (0, p.jsxs)(`header`, {
                  className: `support-admin-topbar`,
                  children: [
                    (0, p.jsxs)(`div`, {
                      children: [
                        (0, p.jsx)(`h1`, { children: `HRwala Support Desk` }),
                        (0, p.jsxs)(`p`, {
                          children: [
                            `Signed in as `,
                            i,
                            ` · Reply anytime to notify users in-app and via email.`,
                          ],
                        }),
                      ],
                    }),
                    (0, p.jsxs)(`div`, {
                      className: `support-admin-tabs`,
                      children: [
                        (0, p.jsxs)(`button`, {
                          type: `button`,
                          className:
                            E === `tickets` ? `support-primary-btn` : `support-outline-btn`,
                          onClick: () => D(`tickets`),
                          children: [`Help Queries (`, N.length, `)`],
                        }),
                        (0, p.jsxs)(`button`, {
                          type: `button`,
                          className:
                            E === `feedback` ? `support-primary-btn` : `support-outline-btn`,
                          onClick: () => D(`feedback`),
                          children: [`Feedback & Suggestions (`, F.length, `)`],
                        }),
                        (0, p.jsx)(`button`, {
                          type: `button`,
                          className: `support-outline-btn`,
                          onClick: () => void n.auth.signOut(),
                          children: `Sign Out`,
                        }),
                      ],
                    }),
                  ],
                }),
                K &&
                  (0, p.jsx)(`div`, {
                    className: `support-banner is-${K.type}`,
                    role: `status`,
                    children: K.text,
                  }),
                (0, p.jsxs)(`section`, {
                  className: `support-card`,
                  children: [
                    (0, p.jsxs)(`div`, {
                      className: `support-admin-filter-row`,
                      children: [
                        (0, p.jsxs)(`div`, {
                          className: `support-chip-group`,
                          children: [
                            E === `tickets` &&
                              (0, p.jsx)(p.Fragment, {
                                children: [`all`, `open`, `replied`, `closed`].map((e) =>
                                  (0, p.jsx)(
                                    `button`,
                                    {
                                      type: `button`,
                                      className: `support-chip${O === e ? ` is-active` : ``}`,
                                      onClick: () => ae(e),
                                      children:
                                        e === `all`
                                          ? `All Statuses`
                                          : e === `open`
                                            ? `Needs Reply`
                                            : e === `replied`
                                              ? `Replied`
                                              : `Resolved`,
                                    },
                                    e,
                                  ),
                                ),
                              }),
                            [`all`, `candidate`, `employer`].map((e) =>
                              (0, p.jsx)(
                                `button`,
                                {
                                  type: `button`,
                                  className: `support-chip${k === e ? ` is-active` : ``}`,
                                  onClick: () => A(e),
                                  children:
                                    e === `all`
                                      ? `Both Portals`
                                      : e === `candidate`
                                        ? `Employees`
                                        : `Employers`,
                                },
                                e,
                              ),
                            ),
                          ],
                        }),
                        (0, p.jsx)(`input`, {
                          type: `search`,
                          className: `support-search-input`,
                          value: j,
                          onChange: (e) => M(e.target.value),
                          placeholder: `Search by name, email, subject, topic...`,
                        }),
                      ],
                    }),
                    E === `tickets`
                      ? Z.length === 0
                        ? (0, p.jsxs)(`div`, {
                            className: `support-empty`,
                            children: [
                              (0, p.jsx)(`h3`, { children: `No Help queries match your filter` }),
                              (0, p.jsx)(`p`, {
                                children: `New questions sent from Employee or Employer Help tabs will appear here immediately.`,
                              }),
                            ],
                          })
                        : (0, p.jsxs)(`div`, {
                            className: `support-inbox`,
                            children: [
                              (0, p.jsx)(`div`, {
                                className: `support-list-pane`,
                                children: Z.map((e) => {
                                  let t = ne(e.status),
                                    n = e.id === X?.id;
                                  return (0, p.jsxs)(
                                    `button`,
                                    {
                                      type: `button`,
                                      className: `support-ticket-item${n ? ` is-active` : ``}`,
                                      onClick: () => {
                                        (q(null), R(e.id));
                                      },
                                      children: [
                                        (0, p.jsxs)(`div`, {
                                          className: `support-ticket-top`,
                                          children: [
                                            (0, p.jsx)(`span`, {
                                              className: `support-status-badge ${t.className}`,
                                              children: t.label,
                                            }),
                                            (0, p.jsx)(`span`, {
                                              className: `support-role-pill${e.portalRole === `employer` ? ` is-employer` : ``}`,
                                              children:
                                                e.portalRole === `employer`
                                                  ? `Employer`
                                                  : `Employee`,
                                            }),
                                          ],
                                        }),
                                        (0, p.jsx)(`div`, {
                                          className: `support-ticket-subject`,
                                          children: e.subject,
                                        }),
                                        (0, p.jsxs)(`div`, {
                                          className: `support-ticket-meta`,
                                          children: [
                                            (0, p.jsx)(`span`, {
                                              children: e.userName || e.userEmail,
                                            }),
                                            (0, p.jsx)(`span`, { children: m(e.lastMessageAt) }),
                                          ],
                                        }),
                                      ],
                                    },
                                    e.id,
                                  );
                                }),
                              }),
                              (0, p.jsx)(`div`, {
                                className: `support-thread-pane`,
                                children: X
                                  ? (0, p.jsxs)(p.Fragment, {
                                      children: [
                                        (0, p.jsxs)(`div`, {
                                          className: `support-thread-head`,
                                          children: [
                                            (0, p.jsxs)(`div`, {
                                              children: [
                                                (0, p.jsx)(`h3`, { children: X.subject }),
                                                (0, p.jsxs)(`div`, {
                                                  className: `support-thread-sub`,
                                                  children: [
                                                    (0, p.jsx)(`span`, {
                                                      className: `support-role-pill${X.portalRole === `employer` ? ` is-employer` : ``}`,
                                                      children:
                                                        X.portalRole === `employer`
                                                          ? `Employer`
                                                          : `Employee`,
                                                    }),
                                                    (0, p.jsxs)(`span`, {
                                                      children: [
                                                        X.userName,
                                                        ` (`,
                                                        X.userEmail,
                                                        `)`,
                                                      ],
                                                    }),
                                                    (0, p.jsxs)(`span`, {
                                                      children: [`· `, X.category],
                                                    }),
                                                  ],
                                                }),
                                              ],
                                            }),
                                            X.status === `closed`
                                              ? (0, p.jsx)(`button`, {
                                                  type: `button`,
                                                  className: `support-outline-btn`,
                                                  disabled: W,
                                                  onClick: () => void $(`open`),
                                                  children: `Reopen`,
                                                })
                                              : (0, p.jsx)(`button`, {
                                                  type: `button`,
                                                  className: `support-outline-btn`,
                                                  disabled: W,
                                                  onClick: () => void $(`closed`),
                                                  children: `Mark Resolved`,
                                                }),
                                          ],
                                        }),
                                        (0, p.jsx)(`div`, {
                                          className: `support-thread-messages`,
                                          children: oe.map((e) =>
                                            (0, p.jsxs)(
                                              `div`,
                                              {
                                                className: `support-bubble ${e.senderType === `admin` ? `is-admin` : `is-user`}`,
                                                children: [
                                                  (0, p.jsxs)(`div`, {
                                                    className: `support-bubble-meta`,
                                                    children: [
                                                      (0, p.jsx)(`span`, {
                                                        className: `support-bubble-author`,
                                                        children:
                                                          e.senderType === `admin`
                                                            ? `HRwala Support`
                                                            : X.userName || X.userEmail,
                                                      }),
                                                      (0, p.jsx)(`span`, {
                                                        className: `support-bubble-time`,
                                                        children: m(e.createdAt),
                                                      }),
                                                    ],
                                                  }),
                                                  (0, p.jsx)(`div`, { children: e.body }),
                                                ],
                                              },
                                              e.id,
                                            ),
                                          ),
                                        }),
                                        (0, p.jsxs)(`form`, {
                                          className: `support-composer`,
                                          onSubmit: ce,
                                          children: [
                                            (0, p.jsx)(`textarea`, {
                                              value: B,
                                              onChange: (e) => V(e.target.value),
                                              placeholder: `Write HRwala's reply to ${X.userName || X.userEmail}...`,
                                              maxLength: 5e3,
                                              rows: 3,
                                            }),
                                            (0, p.jsx)(`button`, {
                                              type: `submit`,
                                              className: `support-primary-btn`,
                                              disabled: H || !B.trim(),
                                              children: H ? `Sending...` : `Send Reply & Email`,
                                            }),
                                          ],
                                        }),
                                      ],
                                    })
                                  : (0, p.jsxs)(`div`, {
                                      className: `support-empty`,
                                      children: [
                                        (0, p.jsx)(`h3`, { children: `Select a query` }),
                                        (0, p.jsx)(`p`, {
                                          children: `Choose a Help query from the list to view history and reply.`,
                                        }),
                                      ],
                                    }),
                              }),
                            ],
                          })
                      : Q.length === 0
                        ? (0, p.jsxs)(`div`, {
                            className: `support-empty`,
                            children: [
                              (0, p.jsx)(`h3`, { children: `No feedback submissions yet` }),
                              (0, p.jsx)(`p`, {
                                children: `One-way feedback sent by Employees and Employers will appear here.`,
                              }),
                            ],
                          })
                        : (0, p.jsx)(`div`, {
                            className: `feedback-history`,
                            children: Q.map((e) =>
                              (0, p.jsxs)(
                                `article`,
                                {
                                  className: `feedback-entry`,
                                  children: [
                                    (0, p.jsxs)(`div`, {
                                      className: `feedback-entry-top`,
                                      children: [
                                        (0, p.jsxs)(`div`, {
                                          style: {
                                            display: `flex`,
                                            alignItems: `center`,
                                            gap: 8,
                                            flexWrap: `wrap`,
                                          },
                                          children: [
                                            (0, p.jsx)(`span`, {
                                              className: `feedback-topic-pill`,
                                              children: e.serviceTopic,
                                            }),
                                            (0, p.jsx)(`span`, {
                                              className: `support-role-pill${e.portalRole === `employer` ? ` is-employer` : ``}`,
                                              children:
                                                e.portalRole === `employer`
                                                  ? `Employer`
                                                  : `Employee`,
                                            }),
                                            (0, p.jsxs)(`strong`, {
                                              style: { fontSize: 13, color: `#0f172a` },
                                              children: [e.userName, ` (`, e.userEmail, `)`],
                                            }),
                                          ],
                                        }),
                                        (0, p.jsx)(`span`, {
                                          className: `feedback-entry-date`,
                                          children: m(e.createdAt),
                                        }),
                                      ],
                                    }),
                                    (0, p.jsx)(`p`, { children: e.message }),
                                  ],
                                },
                                e.id,
                              ),
                            ),
                          }),
                  ],
                }),
              ],
            }),
        ],
      }),
    ],
  });
}
export { h as default };
