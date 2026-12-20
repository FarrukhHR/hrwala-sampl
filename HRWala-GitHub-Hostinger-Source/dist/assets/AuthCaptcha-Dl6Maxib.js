import { Sn as e, Tn as t, kn as n } from "./index-CNEeGKrp.js";
var r = n(t(), 1);
function i(e, t = 6e4) {
  let n;
  return function () {
    let r = window[e];
    return typeof r?.render == `function`
      ? Promise.resolve(r)
      : n ||
          ((n = new Promise((n, r) => {
            if (![`turnstile`, `hcaptcha`].includes(e)) {
              r(Error(`Unsupported CAPTCHA provider`));
              return;
            }
            let i = document.createElement(`script`);
            ((i.src =
              e === `hcaptcha`
                ? `https://js.hcaptcha.com/1/api.js?render=explicit`
                : `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit`),
              (i.async = !0));
            let a = window.setTimeout(() => {
              (i.remove(),
                r(
                  Error(
                    `Verification connection timed out. Retry when your connection is available.`,
                  ),
                ));
            }, t);
            ((i.onload = () => {
              window.clearTimeout(a);
              let t = window[e];
              typeof t?.render == `function`
                ? n(t)
                : (i.remove(), r(Error(`Verification did not initialize.`)));
            }),
              (i.onerror = () => {
                (window.clearTimeout(a), i.remove(), r(Error(`Verification could not connect.`)));
              }),
              document.head.appendChild(i));
          }).catch((e) => {
            throw ((n = void 0), e);
          })),
          n);
  };
}
var a = e(),
  o = `turnstile`,
  s = `0x4AAAAAAGhc_XkgBgKa9z0A`,
  c = !!s,
  l = i(o);
function u({ onToken: e }) {
  let t = (0, r.useRef)(null),
    n = (0, r.useRef)(e),
    i = (0, r.useRef)(0);
  n.current = e;
  let [o, c] = (0, r.useState)(!1),
    [u, d] = (0, r.useState)(!0),
    [f, p] = (0, r.useState)(!1),
    [m, h] = (0, r.useState)(0);
  return (
    (0, r.useEffect)(() => {
      let e = () => {
        ((i.current = 0), h((e) => e + 1));
      };
      return (window.addEventListener(`online`, e), () => window.removeEventListener(`online`, e));
    }, []),
    (0, r.useEffect)(() => {
      let e = !0,
        r,
        a;
      (n.current(``), c(!1), d(!0), p(!1));
      let o = window.setTimeout(() => {
        e && p(!0);
      }, 12e3);
      return (
        l()
          .then((a) => {
            if (!e || !t.current) return;
            let l = a.render(t.current, {
              sitekey: s,
              size: `flexible`,
              theme: `light`,
              retry: `auto`,
              "retry-interval": 8e3,
              "refresh-expired": `auto`,
              "refresh-timeout": `auto`,
              callback: (t) => {
                e && (window.clearTimeout(o), c(!1), d(!1), p(!1), (i.current = 0), n.current(t));
              },
              "expired-callback": () => {
                e && (n.current(``), d(!0));
              },
              "timeout-callback": () => {
                e && (n.current(``), p(!0));
              },
              "error-callback": () => {
                e && (n.current(``), c(!0), d(!1));
              },
            });
            r = () => a.remove(l);
          })
          .catch(() => {
            e &&
              (c(!0),
              d(!1),
              i.current < 2 &&
                (i.current++,
                (a = window.setTimeout(() => {
                  e && h((e) => e + 1);
                }, 2e3 * i.current))));
          }),
        () => {
          ((e = !1), window.clearTimeout(o), window.clearTimeout(a), r?.());
        }
      );
    }, [m]),
    (0, a.jsxs)(`div`, {
      className: `portal-auth-captcha`,
      children: [
        (0, a.jsx)(`div`, { ref: t }),
        o || f
          ? (0, a.jsxs)(`p`, {
              role: `status`,
              children: [
                navigator.onLine === !1
                  ? `You are offline. Verification will retry when you reconnect.`
                  : o
                    ? `Verification could not connect. Retrying is available.`
                    : `Verification is taking a little longer.`,
                ` `,
                (0, a.jsx)(`button`, {
                  type: `button`,
                  onClick: () => {
                    ((i.current = 0), h((e) => e + 1));
                  },
                  children: `Retry verification`,
                }),
              ],
            })
          : u &&
            (0, a.jsx)(`p`, { role: `status`, children: `Preparing security verification...` }),
      ],
    })
  );
}
export { c as n, u as t };
