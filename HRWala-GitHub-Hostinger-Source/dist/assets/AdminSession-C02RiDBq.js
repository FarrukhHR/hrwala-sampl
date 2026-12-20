import { Sn as e, Tn as t, _n as n, vn as r, xn as i } from "./index-DVvFCWxS.js";
var a = t(i(), 1),
  o = r();
function s() {
  let [t, r] = (0, a.useState)(`Preparing user dashboard...`);
  return (
    (0, a.useEffect)(() => {
      if (!e || new URLSearchParams(location.search).has(`ended`)) {
        r(`This dashboard session has ended. Close it to return to Admin Dashboard.`);
        return;
      }
      let t = !1,
        i = async (i) => {
          if (
            !(
              i.origin !== location.origin ||
              i.source !== parent ||
              i.data?.nonce !== e ||
              i.data?.type !== `HRWALA_ADMIN_START` ||
              t
            )
          ) {
            t = !0;
            try {
              let { tokenHash: t, role: r, target: a, expiresAt: o } = i.data;
              if (
                typeof t != `string` ||
                ![`candidate`, `employer`].includes(r) ||
                Date.parse(o) <= Date.now()
              )
                throw Error(`Invalid admin workspace request.`);
              let { data: s, error: c } = await n.auth.verifyOtp({
                token_hash: t,
                type: `magiclink`,
              });
              if (c || s.user?.id !== a || !s.session)
                throw Error(`The user dashboard could not be opened.`);
              (sessionStorage.setItem(`expiresAt`, String(Date.parse(o))),
                localStorage.setItem(`hrwala-portal-role`, r),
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
                    (n.auth.signOut({ scope: `local` }),
                      localStorage.clear(),
                      sessionStorage.clear(),
                      location.replace(`/admin-session?ended=1`));
                  },
                  Math.max(0, Date.parse(o) - Date.now()),
                ),
                history.replaceState(
                  {},
                  ``,
                  r === `employer` ? `/employer-dashboard` : `/dashboard`,
                ),
                window.dispatchEvent(new PopStateEvent(`popstate`)));
            } catch (t) {
              (r(t instanceof Error ? t.message : `User dashboard unavailable.`),
                parent.postMessage({ type: `HRWALA_ADMIN_ERROR`, nonce: e }, location.origin));
            }
          }
        };
      return (
        window.addEventListener(`message`, i),
        parent.postMessage({ type: `HRWALA_ADMIN_READY`, nonce: e }, location.origin),
        () => window.removeEventListener(`message`, i)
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
