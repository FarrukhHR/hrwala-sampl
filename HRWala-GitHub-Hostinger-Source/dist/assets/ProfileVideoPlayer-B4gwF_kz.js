import { Tn as e, bn as t, vn as n, xn as r } from "./index-DVvFCWxS.js";
var i = e(r(), 1),
  a = t(),
  o = n();
function s({ src: e, className: t = ``, label: n = `Profile video` }) {
  let [r, s] = (0, i.useState)(!1),
    [c, l] = (0, i.useState)(!1),
    [u, d] = (0, i.useState)(!1),
    f = (0, i.useRef)(null),
    p = (0, i.useRef)(null),
    m = (0, i.useRef)(null),
    h = (0, i.useRef)(null),
    g = () => {
      let e = f.current;
      e && ((e.muted = !0), (e.defaultMuted = !0), e.play().catch(() => {}));
    };
  return (
    (0, i.useEffect)(() => {
      g();
      let e = () => {
        !document.hidden && !r && g();
      };
      return (
        document.addEventListener(`visibilitychange`, e),
        () => {
          document.removeEventListener(`visibilitychange`, e);
        }
      );
    }, [r]),
    (0, i.useEffect)(() => {
      if (!r) return;
      let e = document.body.style.overflow;
      ((document.body.style.overflow = `hidden`), h.current?.focus());
      let t = (e) => {
        if ((e.key === `Escape` && s(!1), e.key === `Tab`)) {
          let t = h.current,
            n = p.current;
          e.shiftKey && document.activeElement === t
            ? (e.preventDefault(), n?.focus())
            : !e.shiftKey && document.activeElement === n && (e.preventDefault(), t?.focus());
        }
      };
      return (
        window.addEventListener(`keydown`, t),
        () => {
          ((document.body.style.overflow = e),
            window.removeEventListener(`keydown`, t),
            m.current?.focus({ preventScroll: !0 }));
        }
      );
    }, [r]),
    (0, o.jsxs)(o.Fragment, {
      children: [
        (0, o.jsxs)(`div`, {
          className: `hr-video-preview ${t}`,
          onMouseEnter: () => {
            r || g();
          },
          children: [
            (0, o.jsx)(`video`, {
              ref: f,
              src: e,
              autoPlay: !0,
              muted: !0,
              loop: !0,
              playsInline: !0,
              preload: `auto`,
              "aria-hidden": `true`,
              tabIndex: -1,
              onLoadedData: g,
              onCanPlay: () => {
                r || g();
              },
              onError: () => d(!0),
            }),
            (0, o.jsx)(`button`, {
              ref: m,
              type: `button`,
              className: `hr-video-trigger`,
              "aria-label": `Play video in larger player`,
              "aria-haspopup": `dialog`,
              onClick: () => {
                (f.current?.pause(), s(!0));
              },
              children: (0, o.jsx)(`span`, { className: `hr-video-play`, children: `Play video` }),
            }),
            u &&
              (0, o.jsx)(`span`, {
                className: `hr-video-error`,
                children: `Video load nahi hui — MP4 file ka path check karein.`,
              }),
          ],
        }),
        r &&
          (0, a.createPortal)(
            (0, o.jsx)(`div`, {
              className: `hr-video-backdrop`,
              onClick: (e) => {
                e.target === e.currentTarget && s(!1);
              },
              children: (0, o.jsxs)(`section`, {
                className: `hr-video-dialog`,
                role: `dialog`,
                "aria-modal": `true`,
                "aria-label": n,
                children: [
                  (0, o.jsxs)(`div`, {
                    className: `hr-video-actions`,
                    children: [
                      (0, o.jsx)(`button`, {
                        ref: h,
                        type: `button`,
                        className: `hr-video-close`,
                        onClick: () => s(!1),
                        children: `Close ✕`,
                      }),
                      (0, o.jsx)(`button`, {
                        type: `button`,
                        className: `hr-video-close`,
                        "aria-label": c ? `Turn sound on` : `Turn sound off`,
                        "aria-pressed": c,
                        onClick: () => l((e) => !e),
                        children: c ? `Volume off` : `Volume on`,
                      }),
                    ],
                  }),
                  (0, o.jsx)(`video`, {
                    ref: p,
                    src: e,
                    autoPlay: !0,
                    muted: c,
                    controls: !1,
                    disablePictureInPicture: !0,
                    disableRemotePlayback: !0,
                    onContextMenu: (e) => e.preventDefault(),
                    loop: !0,
                    playsInline: !0,
                    preload: `auto`,
                    tabIndex: 0,
                  }),
                ],
              }),
            }),
            document.body,
          ),
      ],
    })
  );
}
export { s as t };
