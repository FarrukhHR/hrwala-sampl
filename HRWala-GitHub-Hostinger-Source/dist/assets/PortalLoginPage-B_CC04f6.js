const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "assets/cv-extra-sections-CudWEstB.js",
      "assets/index-DVvFCWxS.js",
      "assets/index-CceuICSx.css",
    ]),
) => i.map((i) => d[i]);
import {
  Bt as e,
  Gt as t,
  Ht as n,
  Jt as r,
  Rt as i,
  Tn as a,
  Ut as o,
  Vt as s,
  Yt as c,
  _n as l,
  an as u,
  hn as ee,
  o as d,
  qt as f,
  r as te,
  vn as p,
  xn as m,
  zt as ne,
} from "./index-DVvFCWxS.js";
import { n as h, t as g } from "./AuthCaptcha-iv-KVz5z.js";
import { n as re, r as ie, t as ae } from "./portal-login-BxGiUie5.js";
var _ = `/assets/pdf.worker.min-B5Yc7dP4.js`,
  v = new Map();
async function y(e, t) {
  if (typeof window > `u` || typeof Worker > `u`) return e;
  t?.(`Loading PDF reader...`);
  let n = v.get(e);
  return (
    n ||
      ((n = (async () => {
        for (let n = 0; n < 2; n++)
          try {
            let n = await fetch(e, { cache: `force-cache` });
            if (n.status === 404 || n.headers.get(`content-type`)?.includes(`text/html`))
              throw Object.assign(
                Error(
                  `The PDF reader was updated. Refresh this page once and select your CV again.`,
                ),
                { name: `CvReaderUpdateError` },
              );
            if (!n.ok) throw Error(`The PDF reader could not connect. Please retry scanning.`);
            if (!n.body) return await n.blob();
            let r = n.body.getReader(),
              i = [],
              a = 0;
            for (;;) {
              let { done: e, value: n } = await r.read();
              if (e) break;
              (i.push(n.slice().buffer),
                (a += n.byteLength),
                t?.(`Loading PDF reader... ${Math.round(a / 1024)} KB`));
            }
            return new Blob(i, { type: `text/javascript` });
          } catch (e) {
            if (e.name === `CvReaderUpdateError` || n === 1) throw e;
            t?.(`Reconnecting PDF reader...`);
          }
        throw Error(`The PDF reader could not load. Retry scanning.`);
      })().catch((t) => {
        throw (v.delete(e), t);
      })),
      v.set(e, n)),
    t?.(`Loading PDF reader...`),
    URL.createObjectURL(await n)
  );
}
async function oe(e, t) {
  if (/\.docx$/i.test(e.name)) {
    t?.(`Preparing Word reader...`);
    let { unzip: n, strFromU8: r } = await d(async () => {
      let { unzip: e, strFromU8: t } = await import(`./browser-CP6Mlmhy.js`);
      return { unzip: e, strFromU8: t };
    }, []);
    t?.(`Reading your Word document...`);
    let i = 0,
      a = new Uint8Array(await e.arrayBuffer()),
      o = await new Promise((e, t) =>
        n(
          a,
          {
            filter: (e) => {
              if (!/^word\/(?:document|header\d*|footer\d*)\.xml$/.test(e.name)) return !1;
              if (((i += e.originalSize), e.originalSize > 8388608 || i > 16777216))
                throw Error(
                  `This Word document is too large to scan. Please upload a smaller PDF or DOCX CV.`,
                );
              return !0;
            },
          },
          (n, r) => (n ? t(n) : e(r)),
        ),
      );
    if (!o[`word/document.xml`])
      throw Error(`This Word file could not be read. Please upload a readable PDF or DOCX CV.`);
    return Object.entries(o)
      .sort(([e], [t]) =>
        e === `word/document.xml` ? -1 : t === `word/document.xml` ? 1 : e.localeCompare(t),
      )
      .map(([, e]) => {
        let t = new DOMParser().parseFromString(r(e), `application/xml`);
        if (t.getElementsByTagName(`parsererror`).length)
          throw Error(`This Word file could not be read.`);
        function n(e) {
          return e.localName === `t`
            ? e.textContent || ``
            : [`tab`, `br`, `cr`].includes(e.localName)
              ? `
`
              : Array.from(e.children).map(n).join(``) +
                ([`p`, `tc`, `tr`].includes(e.localName)
                  ? `
`
                  : ``);
        }
        return n(t.documentElement);
      }).join(`
`);
  }
  if (/\.pdf$/i.test(e.name)) {
    t?.(`Preparing PDF reader...`);
    let [n, r] = await Promise.all([d(() => import(`./pdf-BtDmaPWW.js`), []), y(_, t)]);
    (t?.(`Opening your PDF...`), (n.GlobalWorkerOptions.workerSrc = r));
    let i = r.startsWith(`blob:`) ? new Worker(r, { type: `module` }) : void 0,
      a = i ? new n.PDFWorker({ port: i }) : void 0,
      o = i
        ? new Promise((e, t) => {
            (i.addEventListener(
              `error`,
              () =>
                t(
                  Error(
                    `The PDF reader could not start on this device. Retry scanning or upload a DOCX CV.`,
                  ),
                ),
              { once: !0 },
            ),
              i.addEventListener(
                `messageerror`,
                () => t(Error(`The PDF reader connection was interrupted. Please retry scanning.`)),
                { once: !0 },
              ));
          })
        : void 0,
      s = n.getDocument({
        data: new Uint8Array(await e.arrayBuffer()),
        useSystemFonts: !0,
        ...(a ? { worker: a } : {}),
      });
    try {
      let e = await (o ? Promise.race([s.promise, o]) : s.promise);
      if (e.numPages > 30)
        throw Error(`Scanning supports CVs up to 30 pages. Please upload a shorter CV.`);
      let n = [];
      for (let r = 1; r <= e.numPages; r++) {
        t?.(`Reading PDF page ${r} of ${e.numPages}...`);
        let i = await e.getPage(r),
          a = await i.getTextContent(),
          o = ``,
          s,
          c;
        for (let e of a.items) {
          if (!(`str` in e) || (!e.str.trim() && !e.hasEOL)) continue;
          let t = e.transform[5],
            n =
              s !== void 0 &&
              Math.abs(t - s) <= 3 &&
              !o.endsWith(`
`);
          (s !== void 0 &&
            !n &&
            !o.endsWith(`
`) &&
            (o += `
`),
            n &&
              c !== void 0 &&
              e.str.trim() &&
              e.transform[4] - c > Math.max(18, Math.abs(e.transform[0]) * 1.8) &&
              (o += ` | `),
            (o +=
              e.str +
              (e.hasEOL
                ? `
`
                : ` `)),
            (s = t),
            (c = e.transform[4] + e.width));
        }
        (n.push(o), i.cleanup());
      }
      let r = n.join(`
`);
      if (r.trim().length < 20)
        throw Error(`This CV has no readable text. Please upload a text-based PDF or DOCX CV.`);
      return r;
    } finally {
      try {
        await s.destroy();
      } finally {
        (a?.destroy(), i?.terminate(), r.startsWith(`blob:`) && URL.revokeObjectURL(r));
      }
    }
  }
  throw Error(
    `Please upload a text-based PDF or DOCX CV; convert older DOC files to DOCX or PDF first.`,
  );
}
var b = a(m(), 1),
  x = p(),
  S = `/assets/portal-account/`;
function se() {
  return new URLSearchParams(typeof window > `u` ? `` : window.location.search).get(`intent`) ===
    `post`
    ? `post`
    : `find`;
}
function C() {
  try {
    let e = sessionStorage.getItem(`hrwala-return-url`);
    return e?.startsWith(`/jobs`) ? e : ``;
  } catch {
    return ``;
  }
}
function w(e, t) {
  try {
    let n = sessionStorage.getItem(`hrwala-post-login-redirect`) || ``;
    return (e === `employer` ? n.startsWith(`/employer-dashboard`) : n.startsWith(`/dashboard`))
      ? (t && sessionStorage.removeItem(`hrwala-post-login-redirect`), n)
      : ``;
  } catch {
    return ``;
  }
}
function T(e) {
  try {
    let t = JSON.parse(localStorage.getItem(e) || `{}`);
    return t && typeof t == `object` && !Array.isArray(t) ? t : {};
  } catch {
    return {};
  }
}
function E({ initialMode: a = `login`, initialIntent: p }) {
  let m = p || se(),
    _ = m === `post`,
    v = _ ? `employer` : `candidate`,
    y =
      new URLSearchParams(typeof window > `u` ? `` : window.location.search).get(`next`) ===
      `job-post`
        ? `/employer-dashboard?tab=job-post`
        : `/employer-dashboard`,
    [E, D] = (0, b.useState)(!1),
    [O, ce] = (0, b.useState)(!1),
    [k, A] = (0, b.useState)(() =>
      typeof window < `u` && new URLSearchParams(window.location.search).has(`link`)
        ? ``
        : e(v).email,
    ),
    [j, M] = (0, b.useState)(() => e(v).remember),
    [le, N] = (0, b.useState)(``),
    [P, F] = (0, b.useState)(``),
    [I, L] = (0, b.useState)(null),
    [R, z] = (0, b.useState)(!1),
    [ue, B] = (0, b.useState)(``),
    V = (0, b.useRef)(0),
    H = (0, b.useRef)({}),
    [U, W] = (0, b.useState)(!1),
    [G, K] = (0, b.useState)(() =>
      typeof window < `u` &&
      new URLSearchParams(window.location.search).get(`password`) === `updated`
        ? `Password updated. Please log in with your new password.`
        : ``,
    ),
    [q, J] = (0, b.useState)(!1),
    [Y, X] = (0, b.useState)(``),
    [de, fe] = (0, b.useState)(0),
    Z = (0, b.useRef)(!1);
  ((0, b.useEffect)(() => {
    let t = e(v);
    (A(new URLSearchParams(window.location.search).has(`link`) ? `` : t.email),
      M(t.remember),
      N(``));
  }, [v]),
    (0, b.useEffect)(() => {
      let e = ne();
      if (e) {
        K(e);
        return;
      }
      let t = !0;
      return (
        c().then(async (e) => {
          let r = { user: e };
          if (!t || !r.user || !r.user.email_confirmed_at || (await ee(r.user))) return;
          let i = r.user.user_metadata?.portal_role;
          if (i !== `candidate` && i !== `employer`) return;
          let a = n(r.user);
          if (a && a !== v) return;
          (r.user.email && s(r.user.email, v), localStorage.setItem(`hrwala-portal-role`, v));
          let o = w(v, !0) || (_ ? y : C() || `/dashboard`);
          (history.replaceState({}, ``, o), window.dispatchEvent(new PopStateEvent(`popstate`)));
        }),
        () => {
          t = !1;
        }
      );
    }, [_, v]));
  function pe() {
    (history.pushState({ recoveryEmail: k.trim() }, ``, `/forgot-password?intent=${m}`),
      window.dispatchEvent(new PopStateEvent(`popstate`)));
  }
  function Q(e, t, n = ``, r = v) {
    if (r === `employer`) {
      localStorage.setItem(`hrwala-portal-role`, `employer`);
      let r = T(`hrwala-employer-draft`),
        i = String(r.accountEmail || r.email || ``).toLowerCase(),
        a = !!i && i === e.toLowerCase(),
        o = (a && r.companyName) || n || t;
      (localStorage.setItem(
        `hrwala-employer-draft`,
        JSON.stringify({
          ...(a ? r : {}),
          companyName: o,
          email: (a && r.email) || e,
          accountEmail: e.toLowerCase(),
        }),
      ),
        window.dispatchEvent(new CustomEvent(`hrwala-profile-updated`)),
        history.pushState({}, ``, w(`employer`, !0) || y));
    } else {
      localStorage.setItem(`hrwala-portal-role`, `candidate`);
      let n = T(`hrwala-candidate-draft`),
        r = typeof n.email == `string` && n.email.toLowerCase() === e.toLowerCase(),
        i = (r && n.fullName) || t;
      (localStorage.setItem(
        `hrwala-candidate-draft`,
        JSON.stringify({ ...(r ? n : {}), fullName: i, email: e }),
      ),
        window.dispatchEvent(new CustomEvent(`hrwala-profile-updated`)),
        history.pushState({}, ``, w(`candidate`, !0) || C() || `/dashboard`));
    }
    (window.dispatchEvent(new PopStateEvent(`popstate`)),
      window.scrollTo({ top: 0, behavior: `auto` }));
  }
  async function me(e) {
    if ((e.preventDefault(), q)) return;
    let r = new FormData(e.currentTarget),
      i = String(r.get(`email`) || ``).trim(),
      a = String(r.get(`password`) || ``);
    if (h && !Y) K(`Please complete the security verification.`);
    else {
      (J(!0), K(``));
      try {
        let e = i.trim().toLowerCase() === `adminhrwala@gmail.com` ? { ok: !0 } : await t(i, v);
        if (!e.ok) {
          (J(!1), K(e.message));
          return;
        }
        o(v, i, j);
        let { data: r, error: c } = await l.auth.signInWithPassword({
          email: i,
          password: a,
          options: { captchaToken: Y },
        });
        if (c) {
          if ((J(!1), F(``), c.code === `email_not_confirmed`)) {
            K(
              `Email verification is temporarily disabled for new signups. This account still needs confirmation in Supabase before it can sign in.`,
            );
            return;
          }
          if (c.code === `invalid_credentials` || /invalid login credentials/i.test(c.message)) {
            (K(`Wrong password`), F(`wrong-password`));
            return;
          }
          K(re(c));
          return;
        }
        if (await ee(r.user)) return;
        let u = n(r.user);
        if (u && u !== v) {
          let e = String(r.user?.user_metadata?.full_name || r.user?.user_metadata?.name || ``);
          (s(r.user?.email || i, u),
            o(u, i, j),
            Q(r.user?.email || i, e, String(r.user?.user_metadata?.company_name || ``), u));
          return;
        }
        let d = u || v;
        (r.user &&
          !r.user.user_metadata?.portal_role &&
          (await l.auth.updateUser({ data: { portal_role: d } }).catch(() => {})),
          await te());
        let f = r.user?.email || i;
        (s(f, v),
          J(!1),
          Q(
            f,
            r.user?.user_metadata?.full_name || r.user?.user_metadata?.name || ``,
            r.user?.user_metadata?.company_name || ``,
          ));
      } catch {
        K(`Unable to sign in. Check your connection and try again.`);
      } finally {
        (J(!1), X(``), fe((e) => e + 1));
      }
    }
  }
  async function he() {
    if (q) return;
    (J(!0), K(``), localStorage.setItem(`hrwala-portal-role`, v), r(v));
    let { error: e } = await l.auth.signInWithOAuth({
      provider: `google`,
      options: {
        redirectTo: `${window.location.origin}${w(v, !1) || (_ ? y : C() || `/dashboard`)}`,
      },
    });
    e && (f(), K(e.message), J(!1));
  }
  function ge(e) {
    (K(``), N(``), L(null), (V.current += 1), (H.current = {}), z(!1), W(!1));
    let t = e === `signup` ? `/signup` : `/login`;
    (history.pushState({}, ``, `${t}${window.location.search}`),
      window.dispatchEvent(new PopStateEvent(`popstate`)),
      window.scrollTo({ top: 0, behavior: `auto` }));
  }
  async function _e(e) {
    if (!e) return;
    let t = ++V.current;
    if (
      ((H.current = {}),
      z(!1),
      W(!1),
      K(``),
      !/\.(pdf|docx)$/i.test(e.name) || e.size === 0 || e.size > 4194304)
    )
      (L(null),
        W(!0),
        K(
          `Please upload a readable PDF or Word (.docx) CV up to 4 MB. Convert older .doc files to .docx or PDF first.`,
        ));
    else {
      (L(e), z(!0), B(`Preparing CV reader...`));
      try {
        let n = await (async () => {
          let [
            n,
            [
              { parseCvText: r },
              { applyExecutiveProfile: i },
              { extractCvSections: a },
              { profileCities: o },
            ],
          ] = await Promise.all([
            oe(e, (e) => {
              t === V.current && B(e);
            }),
            Promise.all([
              d(() => import(`./cv-profile-parser-CRcEBQ_g.js`), []),
              d(() => import(`./cv-executive-profile-Di0ZFP2a.js`), []),
              d(
                () => import(`./cv-extra-sections-CudWEstB.js`).then((e) => e.t),
                __vite__mapDeps([0, 1, 2]),
              ),
              d(() => import(`./index-DVvFCWxS.js`).then((e) => e.pt), __vite__mapDeps([1, 2])),
            ]),
          ]);
          if (t !== V.current) return {};
          if (
            (B(`Matching your profile fields...`),
            await new Promise((e) => window.setTimeout(e, 0)),
            n.trim().length < 20)
          )
            throw Error(`This CV has no readable text. Please upload a text-based PDF or DOCX CV.`);
          let s = r(n, o, !0),
            c = i(n, s, a(n));
          if ((c.length && (s.cvSections = JSON.stringify(c)), !Object.keys(s).length))
            throw Error(
              `No profile information could be identified in this CV. Please choose a readable CV with clear section headings.`,
            );
          return s;
        })();
        if (t !== V.current) return;
        ((H.current = { ...n, cvFetched: `true` }), B(`Scan complete`));
      } catch (e) {
        t === V.current &&
          ((H.current = {}),
          W(!0),
          B(`Scan incomplete. Retry scanning or choose another readable CV.`),
          K(
            e instanceof Error &&
              /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk|module script/i.test(
                e.message,
              )
              ? `The website was updated while this page was open. Refresh the page once, then select your CV again.`
              : e instanceof Error
                ? e.message
                : `Unable to scan this CV. Please retry or choose another file.`,
          ));
      } finally {
        t === V.current && z(!1);
      }
    }
  }
  async function ve(e) {
    if ((e.preventDefault(), q || Z.current || R)) return;
    if (!_ && !I) {
      (W(!0), K(`Please upload your CV before creating your profile.`));
      return;
    }
    if (!_ && H.current.cvFetched !== `true`) {
      (W(!0),
        K(
          `Please complete CV scanning before creating your profile. Retry scanning or upload a readable PDF or DOCX CV.`,
        ));
      return;
    }
    let n = new FormData(e.currentTarget),
      r = String(n.get(`email`) || ``)
        .trim()
        .toLowerCase(),
      i = String(n.get(`company`) || ``).trim(),
      a = String(n.get(`name`) || ``).trim(),
      o = String(n.get(`password`) || ``),
      s = String(n.get(`confirmPassword`) || ``);
    if (_ ? !i : !a) K(_ ? `Please enter your company name.` : `Please enter your full name.`);
    else if (!ie(o)) K(ae);
    else if (o !== s) K(`Passwords do not match.`);
    else if (h && !Y) K(`Please complete the security verification.`);
    else {
      ((Z.current = !0), J(!0), K(``));
      try {
        let e = await t(r, v);
        if (!e.ok) {
          K(e.message);
          return;
        }
        let { data: n, error: s } = await l.auth.signUp({
          email: r,
          password: o,
          options: {
            captchaToken: Y,
            data: _
              ? { portal_role: `employer`, company_name: i, full_name: i }
              : { portal_role: `candidate`, full_name: a },
            emailRedirectTo: `${window.location.origin}/login?intent=${m}`,
          },
        });
        if (
          (X(``),
          fe((e) => e + 1),
          (s && /already.*(registered|exists|in use)/i.test(s.message)) ||
            (n.user && Array.isArray(n.user.identities) && n.user.identities.length === 0))
        ) {
          K(`Account already exists with this email. Please log in.`);
          return;
        }
        if (s) {
          K(
            s.code === `over_email_send_rate_limit` || /email rate limit/i.test(s.message)
              ? `We could not reach the signup service cleanly right now. Please try again shortly, or log in if you already registered.`
              : s.status === 429
                ? `Too many requests. Please wait a moment before trying again.`
                : re(s),
          );
          return;
        }
        if (_)
          localStorage.setItem(
            `hrwala-employer-draft`,
            JSON.stringify({ companyName: i, email: r, accountEmail: r.toLowerCase() }),
          );
        else {
          if (I)
            try {
              await u(r, [I]);
            } catch {}
          let { mergeCvDraft: e } = await d(async () => {
            let { mergeCvDraft: e } = await import(`./cv-profile-parser-CRcEBQ_g.js`);
            return { mergeCvDraft: e };
          }, []);
          localStorage.setItem(
            `hrwala-candidate-draft`,
            JSON.stringify({
              ...e({ fullName: a, email: r }, H.current, !0),
              cvFetched: H.current.cvFetched || ``,
              fullName: a,
              email: r,
            }),
          );
        }
        if (!n.session || !n.user?.email_confirmed_at) {
          K(
            `OTP entry is disabled for now, but account creation is still waiting for Supabase email confirmation. In Supabase, open Authentication → Sign In / Providers → Email and turn off Confirm email, then new accounts can go straight to Create Profile.`,
          );
          return;
        }
        Q(r, _ ? i : a, i);
      } catch {
        K(`We could not reach the signup service. Please check your connection and try again.`);
      } finally {
        ((Z.current = !1), J(!1));
      }
    }
  }
  let $ = a === `signup`;
  return (0, x.jsxs)(`div`, {
    className: `portal-login-page${$ ? ` is-signup` : ``}`,
    "data-node-id": $ ? `622:40` : `622:2`,
    children: [
      (0, x.jsx)(`div`, {
        className: `design-page portal-shared-header`,
        children: (0, x.jsx)(i, { logoSrc: $ ? `${S}signup-logo.png` : void 0 }),
      }),
      (0, x.jsxs)(`main`, {
        className: `portal-login-main`,
        children: [
          (0, x.jsx)(`img`, {
            className: `portal-login-photo`,
            src: `${S}${$ ? `signup-professionals.png` : `professionals.png`}`,
            alt: $ ? `Three HRwala professionals` : `Chef, engineer and healthcare professional`,
          }),
          (0, x.jsxs)(`section`, {
            className: `portal-login-content`,
            "aria-labelledby": `portal-login-heading`,
            children: [
              (0, x.jsx)(`h1`, {
                id: `portal-login-heading`,
                children: $
                  ? (0, x.jsxs)(x.Fragment, {
                      children: [`Put Your `, (0, x.jsx)(`span`, { children: `Talent Forward` })],
                    })
                  : (0, x.jsxs)(x.Fragment, {
                      children: [
                        `Your Next Move `,
                        (0, x.jsx)(`span`, { children: `Starts Here` }),
                      ],
                    }),
              }),
              (0, x.jsx)(`p`, {
                className: `portal-login-tagline`,
                children: $
                  ? `Your skills could be exactly what someone is looking for. Let them be seen.`
                  : `Bring what you’ve learned to a role that challenges you to grow.`,
              }),
              $
                ? (0, x.jsxs)(`form`, {
                    className: `portal-login-form portal-signup-form${_ ? ` is-employer` : ``}`,
                    onSubmit: (e) => void ve(e),
                    children: [
                      (0, x.jsx)(`h2`, { children: `Create Your HRwala Profile` }),
                      (0, x.jsx)(`p`, {
                        className: `portal-login-intro`,
                        children: _
                          ? `Start building your company profile.`
                          : `Start building your HRwala profile.`,
                      }),
                      (0, x.jsxs)(`div`, {
                        className: `portal-signup-contact`,
                        children: [
                          (0, x.jsxs)(`div`, {
                            className: `portal-signup-fields`,
                            children: [
                              (0, x.jsxs)(`label`, {
                                className: `portal-login-field`,
                                children: [
                                  _ ? `Company Name` : `Full Name`,
                                  (0, x.jsx)(`input`, {
                                    type: `text`,
                                    name: _ ? `company` : `name`,
                                    autoComplete: _ ? `organization` : `name`,
                                    placeholder: _
                                      ? `Enter your company name`
                                      : `Enter your full name`,
                                    required: !0,
                                  }),
                                ],
                              }),
                              (0, x.jsxs)(`label`, {
                                className: `portal-login-field`,
                                children: [
                                  `Email Address`,
                                  (0, x.jsx)(`input`, {
                                    type: `email`,
                                    id: `login-email`,
                                    name: `email`,
                                    autoComplete: `email`,
                                    placeholder: `Enter your email (e.g. name@gmail.com)`,
                                    required: !0,
                                  }),
                                ],
                              }),
                            ],
                          }),
                          !_ &&
                            (0, x.jsxs)(`label`, {
                              className: `portal-cv-upload${I ? ` is-uploaded` : ``}${U ? ` is-error` : ``}${R ? ` is-scanning` : ``}`,
                              children: [
                                (0, x.jsx)(`input`, {
                                  type: `file`,
                                  name: `cv`,
                                  disabled: q || R,
                                  "aria-required": `true`,
                                  accept: `.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document`,
                                  onChange: (e) => {
                                    let t = e.target.files?.[0];
                                    ((e.target.value = ``), _e(t));
                                  },
                                }),
                                R
                                  ? (0, x.jsxs)(`span`, {
                                      className: `portal-cv-scanning`,
                                      role: `status`,
                                      children: [
                                        (0, x.jsx)(`span`, {
                                          className: `portal-cv-scan-document`,
                                          "aria-hidden": `true`,
                                        }),
                                        (0, x.jsx)(`strong`, { children: `Scanning CV...` }),
                                        (0, x.jsx)(`small`, {
                                          children: ue || `Preparing your CV...`,
                                        }),
                                      ],
                                    })
                                  : I
                                    ? (0, x.jsxs)(x.Fragment, {
                                        children: [
                                          !U &&
                                            (0, x.jsx)(`span`, {
                                              className: `portal-cv-upload-check`,
                                              "aria-hidden": `true`,
                                              children: (0, x.jsx)(`svg`, {
                                                width: `15`,
                                                height: `15`,
                                                viewBox: `0 0 24 24`,
                                                fill: `none`,
                                                children: (0, x.jsx)(`path`, {
                                                  d: `m5 12 4 4L19 6`,
                                                  stroke: `white`,
                                                  strokeWidth: `3`,
                                                  strokeLinecap: `round`,
                                                  strokeLinejoin: `round`,
                                                }),
                                              }),
                                            }),
                                          (0, x.jsx)(`strong`, {
                                            children: U ? `CV scan incomplete` : `CV Uploaded`,
                                          }),
                                          (0, x.jsx)(`span`, {
                                            className: `portal-cv-filename`,
                                            title: I.name,
                                            children: I.name,
                                          }),
                                          (0, x.jsx)(`small`, {
                                            role: `status`,
                                            children: ue || `Click to change`,
                                          }),
                                        ],
                                      })
                                    : (0, x.jsxs)(x.Fragment, {
                                        children: [
                                          (0, x.jsx)(`img`, {
                                            src: `${S}upload-cv.svg`,
                                            alt: ``,
                                            width: `24`,
                                            height: `25`,
                                          }),
                                          (0, x.jsxs)(`strong`, {
                                            children: [
                                              `Upload CV `,
                                              (0, x.jsx)(`span`, {
                                                className: `portal-cv-required`,
                                                children: `*`,
                                              }),
                                            ],
                                          }),
                                          (0, x.jsx)(`span`, { children: `Max 4 MB` }),
                                        ],
                                      }),
                              ],
                            }),
                          !_ &&
                            I &&
                            U &&
                            !R &&
                            (0, x.jsx)(`button`, {
                              type: `button`,
                              className: `portal-cv-retry`,
                              disabled: q,
                              onClick: () => void _e(I),
                              children: `Retry CV scanning`,
                            }),
                        ],
                      }),
                      (0, x.jsxs)(`label`, {
                        className: `portal-login-field`,
                        children: [
                          `Password`,
                          (0, x.jsxs)(`span`, {
                            className: `portal-login-password`,
                            children: [
                              (0, x.jsx)(`input`, {
                                type: E ? `text` : `password`,
                                name: `password`,
                                "aria-label": `Password`,
                                autoComplete: `new-password`,
                                placeholder: `Create a password`,
                                minLength: 6,
                                required: !0,
                              }),
                              (0, x.jsx)(`button`, {
                                type: `button`,
                                onClick: () => D((e) => !e),
                                "aria-label": E ? `Hide password` : `Show password`,
                                "aria-pressed": E,
                                children: E ? `Hide` : `Show`,
                              }),
                            ],
                          }),
                        ],
                      }),
                      (0, x.jsxs)(`label`, {
                        className: `portal-login-field`,
                        children: [
                          `Confirm Password`,
                          (0, x.jsxs)(`span`, {
                            className: `portal-login-password`,
                            children: [
                              (0, x.jsx)(`input`, {
                                type: O ? `text` : `password`,
                                name: `confirmPassword`,
                                "aria-label": `Confirm password`,
                                autoComplete: `new-password`,
                                placeholder: `Re-enter your password`,
                                minLength: 6,
                                required: !0,
                              }),
                              (0, x.jsx)(`button`, {
                                type: `button`,
                                onClick: () => ce((e) => !e),
                                "aria-label": O ? `Hide confirm password` : `Show confirm password`,
                                "aria-pressed": O,
                                children: O ? `Hide` : `Show`,
                              }),
                            ],
                          }),
                        ],
                      }),
                      (0, x.jsxs)(`label`, {
                        className: `portal-signup-terms`,
                        children: [
                          (0, x.jsx)(`input`, { type: `checkbox`, name: `terms`, required: !0 }),
                          (0, x.jsxs)(`span`, {
                            children: [
                              `I agree to the `,
                              (0, x.jsx)(`a`, {
                                href: `/terms`,
                                target: `_blank`,
                                rel: `noopener noreferrer`,
                                children: `Terms of Service`,
                              }),
                              ` and `,
                              (0, x.jsx)(`a`, {
                                href: `/privacy-policy`,
                                target: `_blank`,
                                rel: `noopener noreferrer`,
                                children: `Privacy Policy`,
                              }),
                            ],
                          }),
                        ],
                      }),
                      (0, x.jsx)(g, { onToken: X }, `${a}:${de}`),
                      (0, x.jsx)(`button`, {
                        className: `portal-login-submit`,
                        type: `submit`,
                        disabled: q || R || (h && !Y),
                        children: q
                          ? `Creating Profile...`
                          : R
                            ? `Scanning CV...`
                            : `Create Profile`,
                      }),
                      G &&
                        (0, x.jsx)(`p`, {
                          className: `portal-login-message${G === `Password updated. Please log in with your new password.` ? ` is-success` : ``}`,
                          role: `status`,
                          children: G,
                        }),
                      (0, x.jsxs)(`p`, {
                        className: `portal-login-switch`,
                        children: [
                          `Already have an account?`,
                          (0, x.jsx)(`button`, {
                            type: `button`,
                            onClick: () => ge(`login`),
                            children: `Log in`,
                          }),
                        ],
                      }),
                    ],
                  })
                : (0, x.jsxs)(`form`, {
                    className: `portal-login-form`,
                    autoComplete: j ? `on` : `off`,
                    onSubmit: (e) => void me(e),
                    children: [
                      (0, x.jsx)(`h2`, { children: `Log in to HRwala` }),
                      (0, x.jsx)(`p`, {
                        className: `portal-login-intro`,
                        children: `Access your profile`,
                      }),
                      (0, x.jsxs)(`label`, {
                        className: `portal-login-field`,
                        children: [
                          `Email Address`,
                          (0, x.jsx)(`input`, {
                            type: `email`,
                            name: `email`,
                            autoComplete: `email`,
                            value: k,
                            onChange: (e) => {
                              (A(e.target.value), P === `missing-account` && (F(``), K(``)));
                            },
                            placeholder: `Enter your email (e.g. name@gmail.com)`,
                            required: !0,
                          }),
                        ],
                      }),
                      (0, x.jsxs)(`label`, {
                        className: `portal-login-field`,
                        children: [
                          `Password`,
                          (0, x.jsxs)(`span`, {
                            className: `portal-login-password`,
                            children: [
                              (0, x.jsx)(`input`, {
                                type: E ? `text` : `password`,
                                id: `login-password`,
                                name: `password`,
                                "aria-label": `Password`,
                                "aria-invalid": P === `wrong-password`,
                                className: P === `wrong-password` ? `has-login-error` : void 0,
                                autoComplete: j ? `current-password` : `off`,
                                value: le,
                                onChange: (e) => {
                                  (N(e.target.value), P && (F(``), K(``)));
                                },
                                placeholder: `Enter your password`,
                                required: !0,
                              }),
                              (0, x.jsx)(`button`, {
                                type: `button`,
                                onClick: () => D((e) => !e),
                                "aria-label": E ? `Hide password` : `Show password`,
                                "aria-pressed": E,
                                children: E ? `Hide` : `Show`,
                              }),
                            ],
                          }),
                        ],
                      }),
                      (0, x.jsxs)(`div`, {
                        className: `portal-login-options`,
                        children: [
                          (0, x.jsxs)(`label`, {
                            children: [
                              (0, x.jsx)(`input`, {
                                type: `checkbox`,
                                name: `remember`,
                                checked: j,
                                onChange: (e) => {
                                  let t = e.target.checked;
                                  (M(t), t || N(``), o(v, k, t));
                                },
                              }),
                              `Remember me`,
                            ],
                          }),
                          (0, x.jsx)(`button`, {
                            type: `button`,
                            onClick: pe,
                            children: `Forgot password?`,
                          }),
                        ],
                      }),
                      (0, x.jsx)(g, { onToken: X }, `${a}:${de}`),
                      (0, x.jsx)(`button`, {
                        className: `portal-login-submit`,
                        type: `submit`,
                        disabled: q || (h && !Y),
                        children: q ? `Logging in...` : `Log In`,
                      }),
                      (0, x.jsxs)(`button`, {
                        className: `portal-login-google`,
                        type: `button`,
                        onClick: () => void he(),
                        disabled: q,
                        children: [
                          (0, x.jsx)(`img`, { src: `${S}google.svg`, alt: `` }),
                          `Log in with Google`,
                        ],
                      }),
                      (0, x.jsxs)(`p`, {
                        className: `portal-login-switch`,
                        children: [
                          `New to HRwala?`,
                          (0, x.jsx)(`button`, {
                            type: `button`,
                            onClick: () => ge(`signup`),
                            children: `Sign in`,
                          }),
                        ],
                      }),
                      G &&
                        (0, x.jsx)(`p`, {
                          className: `portal-login-message${G === `Password updated. Please log in with your new password.` ? ` is-success` : ``}`,
                          role: `status`,
                          children: G,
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
export { E as default };
