import "./job-portal/admin-workspace";
import { lazyRoute } from "./job-portal/lazy-route";
import { installInputAssistance } from "./job-portal/input-assistance";
import React from "react";
import ReactDOM from "react-dom/client";
const App = lazyRoute(() => import("./App"));
import "./index.css";
import "./mobile-top.css";
import "./job-portal/functional-controls.css";
import "./job-portal/international-phone.css";
import JobPortalGate from "./job-portal/JobPortalGate";
import AIChatbot from "./job-portal/AIChatbot";
import AuthSessionMonitor from "./job-portal/AuthSessionMonitor";
import AuthReturnHandler from "./job-portal/AuthReturnHandler";
import { installNotificationSoundPrimer } from "./job-portal/notifications";
import { cityPages, sectorPages } from "./job-portal/public-content";
import { jobIdFromPath } from "./job-portal/job-seo";

// Indexed URLs enter the same interactive pages as shared links.
const entryPath = window.location.pathname.replace(/\/$/, "") || "/";
const cityEntry = cityPages.find(
  (page) => page.path === entryPath || page.path === entryPath.replace(/^\/jobs-in-/, "/jobs/"),
);
const sectorEntry = sectorPages.find((page) => page.path === entryPath);
if (entryPath === "/about") {
  history.replaceState({}, "", "/discover");
} else if (cityEntry) {
  const cityName = entryPath
    .split("/")
    .at(-1)!
    .replace(/^jobs-in-/, "")
    .replace(/-/g, " ");
  history.replaceState({}, "", `/jobs?city=${encodeURIComponent(cityName)}`);
} else if (sectorEntry) {
  history.replaceState({}, "", `/jobs?q=${encodeURIComponent(sectorEntry.sector)}`);
} else if (/^\/jobs\/[^/]+$/.test(entryPath)) {
  const jobId = jobIdFromPath(entryPath);
  if (jobId) history.replaceState({}, "", `/jobs?job=${encodeURIComponent(jobId)}`);
}

installNotificationSoundPrimer();
installInputAssistance();

function PrerenderHandoff() {
  React.useLayoutEffect(() => {
    document.getElementById("root")?.removeAttribute("data-prerender");
  }, []);
  return null;
}

function ContentProtection() {
  React.useEffect(() => {
    const onCopy = (event: ClipboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      )
        return;
      event.preventDefault();
    };

    const onContextMenu = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("img, video")) {
        event.preventDefault();
      }
    };

    const onDrag = (event: DragEvent) => {
      if (event.target instanceof HTMLImageElement) event.preventDefault();
    };

    document.addEventListener("copy", onCopy);
    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("dragstart", onDrag);

    return () => {
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("dragstart", onDrag);
    };
  }, []);

  return null;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <PrerenderHandoff />
    <ContentProtection />
    <AuthReturnHandler />
    <AuthSessionMonitor />
    <AIChatbot />
    <JobPortalGate>
      <React.Suspense fallback={null}>
        <App />
      </React.Suspense>
    </JobPortalGate>
  </React.StrictMode>,
);
