import "./job-portal/admin-workspace";
import {lazyRoute} from "./job-portal/lazy-route";
import { installInputAssistance } from "./job-portal/input-assistance";
import React from 'react'
import ReactDOM from 'react-dom/client'
const App = lazyRoute(() => import('./App'))
import './index.css'
import './mobile-top.css'
import './job-portal/functional-controls.css'
import './job-portal/international-phone.css'
import JobPortalGate from'./job-portal/JobPortalGate';
import AuthSessionMonitor from './job-portal/AuthSessionMonitor';
import AuthReturnHandler from './job-portal/AuthReturnHandler';
import { installNotificationSoundPrimer } from './job-portal/notifications';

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
      ) return;
      event.preventDefault();
    };

    const onContextMenu = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('img, video')) {
        event.preventDefault();
      }
    };

    const onDrag = (event: DragEvent) => {
      if (event.target instanceof HTMLImageElement) event.preventDefault();
    };

    document.addEventListener('copy', onCopy);
    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('dragstart', onDrag);

    return () => {
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('dragstart', onDrag);
    };
  }, []);

  return null;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PrerenderHandoff />
    <ContentProtection />
    <AuthReturnHandler />
    <AuthSessionMonitor />
    <JobPortalGate>
      <React.Suspense fallback={null}><App /></React.Suspense>
    </JobPortalGate>
  </React.StrictMode>,
)
