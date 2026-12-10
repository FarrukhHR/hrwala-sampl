import { useEffect, useId, useState } from "react";
export default function ThemeToggle() {
  const [dark, setDark] = useState(
    () => typeof document !== "undefined" && document.documentElement.dataset.theme === "dark",
  );
  const mask = `theme-cutout-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  useEffect(() => {
    const sync = () => setDark(document.documentElement.dataset.theme === "dark");
    const storage = (event: StorageEvent) => {
      if (event.key !== "hrwala-theme") return;
      document.documentElement.dataset.theme = event.newValue === "dark" ? "dark" : "light";
      document.documentElement.style.colorScheme = document.documentElement.dataset.theme;
      sync();
    };
    window.addEventListener("hrwala-theme-changed", sync);
    window.addEventListener("storage", storage);
    sync();
    return () => {
      window.removeEventListener("hrwala-theme-changed", sync);
      window.removeEventListener("storage", storage);
    };
  }, []);
  function toggle() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute("content", next === "dark" ? "#101b2d" : "#0144ab");
    try {
      localStorage.setItem("hrwala-theme", next);
    } catch {}
    setDark(!dark);
    window.dispatchEvent(new Event("hrwala-theme-changed"));
  }
  return (
    <button
      type="button"
      className="site-theme-toggle"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      aria-pressed={dark}
      onClick={toggle}
    >
      <svg className="site-theme-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <defs>
          <mask id={mask}>
            <rect width="24" height="24" fill="white" />
            <circle className="theme-moon-cutout" cx="16" cy="8" r="6" fill="black" />
          </mask>
        </defs>
        <circle cx="12" cy="12" r="6.7" fill="currentColor" mask={`url(#${mask})`} />
        <g className="theme-sun-rays" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M12 1v2M12 21v2M1 12h2m18 0h2M4.2 4.2l1.4 1.4m12.8 12.8 1.4 1.4M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
        </g>
      </svg>
    </button>
  );
}
