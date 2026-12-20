import { Lt as e, Sn as t, Tn as n, Xt as r, kn as i, xn as a } from "./index-CNEeGKrp.js";
import { n as o, t as s } from "./AuthCaptcha-Dl6Maxib.js";
import { n as c, r as l, t as u } from "./portal-login-BxGiUie5.js";
var d = i(n(), 1);
function f(e, t) {
  let n = new URL(`/reset-password`, e);
  return (n.searchParams.set(`intent`, t), n.toString());
}
async function p(e, t, n, r) {
  let i = e.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i)) throw Error(`Enter a valid email address.`);
  let { error: o } = await a.auth.resetPasswordForEmail(i, {
    redirectTo: f(t, n),
    ...(r ? { captchaToken: r } : {}),
  });
  if (o) throw o;
}
async function m(e) {
  let t = new URL(e),
    n = new URLSearchParams(t.hash.slice(1));
  if (t.searchParams.has(`error`) || n.has(`error`))
    throw Error(`This reset link has expired or is invalid. Request a new reset email.`);
  let r = t.searchParams.get(`token_hash`);
  if (r) {
    let { error: e } = await a.auth.verifyOtp({ token_hash: r, type: `recovery` });
    if (e)
      throw Error(`This reset link has expired or was already used. Request a new reset email.`);
  }
  let {
      data: { session: i },
      error: o,
    } = await a.auth.getSession(),
    s = t.searchParams.get(`code`);
  if (!i && s) {
    let e = await a.auth.exchangeCodeForSession(s);
    ((i = e.data.session), (o = e.error));
  }
  if (o || !i)
    throw Error(
      `Open the Reset password button in your email to set a new password. If the link expired, request a new one.`,
    );
  let c = await a.auth.getUser();
  if (c.error || !c.data.user)
    throw Error(`This reset link is no longer valid. Request a new reset email.`);
  return c.data.user;
}
async function h(e, t) {
  if (!l(e)) throw Error(u);
  if (e !== t) throw Error(`Passwords do not match.`);
  let { error: n } = await a.auth.updateUser({ password: e });
  if (n) throw Error(c(n));
  await r();
}
var g = t();
function _({ mode: t }) {
  let [n, r] = (0, d.useState)(() =>
      new URLSearchParams(window.location.search).get(`intent`) === `post` ? `post` : `find`,
    ),
    [i, a] = (0, d.useState)(() => String(history.state?.recoveryEmail || ``)),
    [c, l] = (0, d.useState)(``),
    [u, f] = (0, d.useState)(``),
    [_, v] = (0, d.useState)(!1),
    [y, b] = (0, d.useState)(!1),
    [x, S] = (0, d.useState)(!1),
    [C, w] = (0, d.useState)(!1),
    [T, E] = (0, d.useState)(``),
    [D, O] = (0, d.useState)(t === `request`),
    [k, A] = (0, d.useState)(``),
    [j, M] = (0, d.useState)(0),
    N = (0, d.useRef)(null);
  (0, d.useEffect)(() => {
    if (t !== `reset`) return;
    let e = !0;
    return (
      (N.current ||= m(window.location.href)),
      N.current
        .then((t) => {
          if (!e) return;
          let i = t.user_metadata?.portal_role === `employer` ? `post` : n;
          (r(i), O(!0), history.replaceState({}, ``, `/reset-password?intent=${i}`));
        })
        .catch((t) => {
          e &&
            E(
              t instanceof Error
                ? t.message
                : `Unable to verify the reset link. Request a new one.`,
            );
        }),
      () => {
        e = !1;
      }
    );
  }, [t]);
  function P(e) {
    (history.replaceState({}, ``, e), window.dispatchEvent(new PopStateEvent(`popstate`)));
  }
  async function F(e) {
    if ((e.preventDefault(), !x)) {
      if ((E(``), t === `request` && o && !k)) E(`Complete the security check first.`);
      else if (t !== `reset` || D) {
        S(!0);
        try {
          t === `request`
            ? (await p(i, window.location.origin, n, k), w(!0))
            : (await h(c, u), l(``), f(``), P(`/login?intent=${n}&password=updated`));
        } catch (e) {
          E(e instanceof Error ? e.message : `Please try again.`);
        } finally {
          (S(!1), t === `request` && (A(``), M((e) => e + 1)));
        }
      }
    }
  }
  return (0, g.jsxs)(`div`, {
    className: `portal-login-page portal-recovery-page`,
    children: [
      (0, g.jsx)(`div`, {
        className: `design-page portal-shared-header`,
        children: (0, g.jsx)(e, { logoSrc: `/assets/portal-account/dashboard-logo.png` }),
      }),
      (0, g.jsx)(`main`, {
        className: `portal-recovery-main`,
        children: (0, g.jsxs)(`form`, {
          className: `portal-login-form portal-recovery-form`,
          onSubmit: F,
          children: [
            (0, g.jsx)(`h1`, {
              children: C
                ? `Check your email`
                : t === `request`
                  ? `Forgot password?`
                  : `Set a new password`,
            }),
            (0, g.jsx)(`p`, {
              className: `portal-login-intro`,
              children: C
                ? `If an account exists for this email, a password reset link will arrive shortly.`
                : t === `request`
                  ? `Enter your account email to receive a reset link.`
                  : `Choose a new password for your HRWala account.`,
            }),
            t === `request` &&
              !C &&
              (0, g.jsxs)(g.Fragment, {
                children: [
                  (0, g.jsxs)(`label`, {
                    className: `portal-login-field`,
                    children: [
                      `Email address`,
                      (0, g.jsx)(`input`, {
                        type: `email`,
                        autoComplete: `email`,
                        required: !0,
                        value: i,
                        onChange: (e) => a(e.target.value),
                        placeholder: `Enter your email address`,
                        disabled: x,
                      }),
                    ],
                  }),
                  (0, g.jsx)(s, { onToken: A }, j),
                  (0, g.jsx)(`button`, {
                    className: `portal-login-submit`,
                    type: `submit`,
                    disabled: x || (o && !k),
                    children: x ? `Sending reset email...` : `Send reset email`,
                  }),
                ],
              }),
            t === `reset` &&
              !D &&
              !T &&
              (0, g.jsx)(`p`, {
                className: `portal-recovery-status`,
                role: `status`,
                children: `Verifying your reset link...`,
              }),
            t === `reset` &&
              D &&
              (0, g.jsxs)(g.Fragment, {
                children: [
                  (0, g.jsxs)(`label`, {
                    className: `portal-login-field`,
                    children: [
                      `New password`,
                      (0, g.jsxs)(`span`, {
                        className: `portal-login-password`,
                        children: [
                          (0, g.jsx)(`input`, {
                            type: _ ? `text` : `password`,
                            name: `newPassword`,
                            autoComplete: `new-password`,
                            required: !0,
                            minLength: 6,
                            maxLength: 128,
                            value: c,
                            onChange: (e) => l(e.target.value),
                            disabled: x,
                          }),
                          (0, g.jsx)(`button`, {
                            type: `button`,
                            onClick: () => v((e) => !e),
                            "aria-label": _ ? `Hide new password` : `Show new password`,
                            children: _ ? `Hide` : `Show`,
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, g.jsx)(`p`, {
                    className: `portal-recovery-hint`,
                    children: `Use at least 6 characters with an uppercase letter, a lowercase letter, a number and a symbol.`,
                  }),
                  (0, g.jsxs)(`label`, {
                    className: `portal-login-field`,
                    children: [
                      `Confirm new password`,
                      (0, g.jsxs)(`span`, {
                        className: `portal-login-password`,
                        children: [
                          (0, g.jsx)(`input`, {
                            type: y ? `text` : `password`,
                            name: `confirmPassword`,
                            autoComplete: `new-password`,
                            required: !0,
                            minLength: 6,
                            maxLength: 128,
                            value: u,
                            onChange: (e) => f(e.target.value),
                            disabled: x,
                          }),
                          (0, g.jsx)(`button`, {
                            type: `button`,
                            onClick: () => b((e) => !e),
                            "aria-label": y ? `Hide confirmation` : `Show confirmation`,
                            children: y ? `Hide` : `Show`,
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, g.jsx)(`button`, {
                    className: `portal-login-submit`,
                    type: `submit`,
                    disabled: x,
                    children: x ? `Saving password...` : `Next`,
                  }),
                ],
              }),
            T &&
              (0, g.jsx)(`p`, { className: `portal-recovery-error`, role: `alert`, children: T }),
            t === `reset` &&
              T &&
              !D &&
              (0, g.jsx)(`button`, {
                className: `portal-login-submit`,
                type: `button`,
                onClick: () => P(`/forgot-password?intent=${n}`),
                children: `Request a new reset link`,
              }),
            C &&
              (0, g.jsx)(`button`, {
                type: `button`,
                className: `portal-recovery-link`,
                onClick: () => {
                  (w(!1), E(``));
                },
                children: `Send another reset email`,
              }),
            (0, g.jsx)(`button`, {
              type: `button`,
              className: `portal-recovery-link`,
              disabled: x,
              onClick: () => P(`/login?intent=${n}`),
              children: `Back to login`,
            }),
          ],
        }),
      }),
    ],
  });
}
export { _ as default };
