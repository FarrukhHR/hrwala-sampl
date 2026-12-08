import { useEffect, useRef, useState } from "react";

const provider = import.meta.env.VITE_CAPTCHA_PROVIDER || "turnstile";
// Public Turnstile site key; include it in every build, including prerendering.
const sitekey = import.meta.env.VITE_CAPTCHA_SITE_KEY || "0x4AAAAAAGhc_XkgBgKa9z0A";
export const captchaEnabled = Boolean(sitekey);
type CaptchaApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
let loading: Promise<CaptchaApi> | undefined;
function loadCaptcha(): Promise<CaptchaApi> {
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    if (provider !== "turnstile" && provider !== "hcaptcha") {
      reject(new Error("Unsupported CAPTCHA provider"));
      return;
    }
    const script = document.createElement("script");
    script.src = provider === "hcaptcha"
      ? "https://js.hcaptcha.com/1/api.js?render=explicit"
      : "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => {
      const api = (window as unknown as Record<string, CaptchaApi>)[provider];
      if (api) resolve(api); else reject(new Error("CAPTCHA unavailable"));
    };
    script.onerror = () => { loading = undefined; script.remove(); reject(new Error("CAPTCHA unavailable")); };
    document.head.appendChild(script);
  });
  return loading;
}

export default function AuthCaptcha({ onToken }: { onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!sitekey) return;
    let active = true;
    let cleanup: (() => void) | undefined;
    onToken("");
    setFailed(false);
    void loadCaptcha().then(api => {
      if (!active || !container.current) return;
      const id = api.render(container.current, {
        sitekey,
        size: "compact",
        callback: (token: string) => { if (active) { setFailed(false); onToken(token); } },
        "expired-callback": () => { if (active) onToken(""); },
        "error-callback": () => { if (active) { onToken(""); setFailed(true); } },
      });
      cleanup = () => api.remove(id);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; cleanup?.(); };
  }, [onToken, attempt]);
  if (!sitekey) return null;
  return <div className="portal-auth-captcha">
    <div ref={container} />
    {failed && <p role="status">Verification could not load. <button type="button" onClick={() => setAttempt(n => n + 1)}>Try again</button></p>}
  </div>;
}
