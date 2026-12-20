import { En as e, Sn as t, Tn as n, kn as r, xn as i } from "./index-CNEeGKrp.js";
var a = r(n(), 1),
  o = t();
function s() {
  let [t, n] = (0, a.useState)(`Preparing user dashboard...`);
  return (
    (0, a.useEffect)(() => {
      if (!e || new URLSearchParams(location.search).has(`ended`)) {
        n(`This dashboard session has ended. Close it to return to Admin Dashboard.`);
        return;
      }
      let t = !1,
        r = async (r) => {
          if (
            !(
              r.origin !== location.origin ||
              r.source !== parent ||
              r.data?.nonce !== e ||
              r.data?.type !== `HRWALA_ADMIN_START` ||
              t
            )
          ) {
            t = !0;
            try {
              let { tokenHash: t, role: n, target: a, expiresAt: o } = r.data;
              if (
                typeof t != `string` ||
                ![`candidate`, `employer`].includes(n) ||
                Date.parse(o) <= Date.now()
              )
                throw Error(`Invalid admin workspace request.`);
              let { data: s, error: c } = await i.auth.verifyOtp({
                token_hash: t,
                type: `magiclink`,
              });
              if (c || s.user?.id !== a || !s.session)
                throw Error(`The user dashboard could not be opened.`);
              (sessionStorage.setItem(`expiresAt`, String(Date.parse(o))),
                localStorage.setItem(`hrwala-portal-role`, n),
                parent.postMessage(
                  {
                    type: `HRWALA_ADMIN_STARTED`,
                    nonce: e,
                    target: a,
                    targetToken: s.session.access_token,
                  },
                  location.origin,
                ),
                window.setTimeout(
                  () => {
                    (i.auth.signOut({ scope: `local` }),
                      localStorage.clear(),
                      sessionStorage.clear(),
                      location.replace(`/admin-session?ended=1`));
                  },
                  Math.max(0, Date.parse(o) - Date.now()),
                ),
                history.replaceState(
                  {},
                  ``,
                  n === `employer` ? `/employer-dashboard` : `/dashboard`,
                ),
                window.dispatchEvent(new PopStateEvent(`popstate`)));
            } catch (t) {
              (n(t instanceof Error ? t.message : `User dashboard unavailable.`),
                parent.postMessage({ type: `HRWALA_ADMIN_ERROR`, nonce: e }, location.origin));
            }
          }
        };
      return (
        window.addEventListener(`message`, r),
        parent.postMessage({ type: `HRWALA_ADMIN_READY`, nonce: e }, location.origin),
        () => window.removeEventListener(`message`, r)
      );
    }, []),
    (0, o.jsx)(`main`, {
      style: { padding: 40, fontFamily: `DashboardPoppins,sans-serif`, color: `#526780` },
      role: `status`,
      children: t,
    })
  );
}
export { s as default };
