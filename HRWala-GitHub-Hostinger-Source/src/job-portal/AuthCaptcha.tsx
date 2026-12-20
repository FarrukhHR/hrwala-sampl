import { useEffect, useRef, useState } from "react";
import { createCaptchaLoader } from "./captcha-loader";
import "./auth-captcha.css";
const provider = import.meta.env.VITE_CAPTCHA_PROVIDER || "turnstile";
const sitekey = import.meta.env.VITE_CAPTCHA_SITE_KEY || "0x4AAAAAAGhc_XkgBgKa9z0A";
export const captchaEnabled = Boolean(sitekey);
const loadCaptcha = createCaptchaLoader(provider);
export default function AuthCaptcha({ onToken }: { onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null),
    tokenCallback = useRef(onToken),
    retries = useRef(0);
  tokenCallback.current = onToken;
  const [failed, setFailed] = useState(false),
    [loading, setLoading] = useState(true),
    [slow, setSlow] = useState(false),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const online = () => {
      retries.current = 0;
      setAttempt((n) => n + 1);
    };
    window.addEventListener("online", online);
    return () => window.removeEventListener("online", online);
  }, []);
  useEffect(() => {
    if (!sitekey) return;
    let active = true,
      cleanup: (() => void) | undefined,
      retryTimer: number | undefined;
    tokenCallback.current("");
    setFailed(false);
    setLoading(true);
    setSlow(false);
    const slowTimer = window.setTimeout(() => {
      if (active) setSlow(true);
    }, 12000);
    const failedConnection = () => {
      if (!active) return;
      setFailed(true);
      setLoading(false);
      if (retries.current < 2) {
        retries.current++;
        retryTimer = window.setTimeout(() => {
          if (active) setAttempt((n) => n + 1);
        }, 2000 * retries.current);
      }
    };
    void loadCaptcha()
      .then((api) => {
        if (!active || !container.current) return;
        const id = api.render(container.current, {
          sitekey,
          size: provider === "turnstile" ? "flexible" : "normal",
          theme: "light",
          ...(provider === "turnstile"
            ? {
                retry: "auto",
                "retry-interval": 8000,
                "refresh-expired": "auto",
                "refresh-timeout": "auto",
              }
            : {}),
          callback: (token: string) => {
            if (active) {
              window.clearTimeout(slowTimer);
              setFailed(false);
              setLoading(false);
              setSlow(false);
              retries.current = 0;
              tokenCallback.current(token);
            }
          },
          "expired-callback": () => {
            if (active) {
              tokenCallback.current("");
              setLoading(true);
            }
          },
          "timeout-callback": () => {
            if (active) {
              tokenCallback.current("");
              setSlow(true);
            }
          },
          "error-callback": () => {
            if (active) {
              tokenCallback.current("");
              setFailed(true);
              setLoading(false);
            }
          },
        });
        cleanup = () => api.remove(id);
      })
      .catch(failedConnection);
    return () => {
      active = false;
      window.clearTimeout(slowTimer);
      window.clearTimeout(retryTimer);
      cleanup?.();
    };
  }, [attempt]);
  if (!sitekey) return null;
  return (
    <div className="portal-auth-captcha">
      <div ref={container} />
      {failed || slow ? (
        <p role="status">
          {navigator.onLine === false
            ? "You are offline. Verification will retry when you reconnect."
            : failed
              ? "Verification could not connect. Retrying is available."
              : "Verification is taking a little longer."}{" "}
          <button
            type="button"
            onClick={() => {
              retries.current = 0;
              setAttempt((n) => n + 1);
            }}
          >
            Retry verification
          </button>
        </p>
      ) : (
        loading && <p role="status">Preparing security verification...</p>
      )}
    </div>
  );
}
