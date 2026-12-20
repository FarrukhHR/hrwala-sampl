export type CaptchaApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
/** One in-flight provider script, shared by auth forms. Slow downloads are not abandoned at 15s. */
export function createCaptchaLoader(provider: string, timeoutMs = 60000) {
  let pending: Promise<CaptchaApi> | undefined;
  return function load(): Promise<CaptchaApi> {
    const api = (window as unknown as Record<string, CaptchaApi | undefined>)[provider];
    if (typeof api?.render === "function") return Promise.resolve(api);
    if (pending) return pending;
    pending = new Promise<CaptchaApi>((resolve, reject) => {
      if (!["turnstile", "hcaptcha"].includes(provider)) {
        reject(new Error("Unsupported CAPTCHA provider"));
        return;
      }
      const script = document.createElement("script");
      script.src =
        provider === "hcaptcha"
          ? "https://js.hcaptcha.com/1/api.js?render=explicit"
          : "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      const timer = window.setTimeout(() => {
        script.remove();
        reject(
          new Error("Verification connection timed out. Retry when your connection is available."),
        );
      }, timeoutMs);
      script.onload = () => {
        window.clearTimeout(timer);
        const ready = (window as unknown as Record<string, CaptchaApi | undefined>)[provider];
        if (typeof ready?.render === "function") resolve(ready);
        else {
          script.remove();
          reject(new Error("Verification did not initialize."));
        }
      };
      script.onerror = () => {
        window.clearTimeout(timer);
        script.remove();
        reject(new Error("Verification could not connect."));
      };
      document.head.appendChild(script);
    }).catch((error) => {
      pending = undefined;
      throw error;
    });
    return pending;
  };
}
