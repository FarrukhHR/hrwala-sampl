import JobDetailPage from "./job-portal/JobDetailPage";
import JobLandingPage from "./job-portal/JobLandingPage";
import type { Job } from "./job-portal/jobs";
import type { PostedJobRecord } from "./job-portal/EmployerJobPost";
import { renderToString } from "react-dom/server";
import App from "./App";
import JobPortalPage from "./job-portal/JobPortalPage";
import AllJobsPage from "./job-portal/AllJobsPage";
import SelectProfilePage from "./job-portal/SelectProfilePage";
import PortalLoginPage from "./job-portal/PortalLoginPage";
import PublicContentPage from "./job-portal/PublicContentPage";
import PublicPageHeader from "./job-portal/PublicPageHeader";
import { publicPages, cityPages, sectorPages } from "./job-portal/public-content";
export function renderPublicRoute(
  path: string,
  jobs: Job[] = [],
  job: PostedJobRecord | null = null,
  intent: "find" | "post" = "find",
): string | null {
  if (path === "/") return renderToString(<JobPortalPage initialJobs={jobs} />);
  if ([...cityPages, ...sectorPages].some((page) => page.path === path))
    return renderToString(<JobLandingPage path={path} initialJobs={jobs} />);
  if (path.startsWith("/jobs/"))
    return renderToString(<JobDetailPage path={path} initialJob={job} />);
  if (path === "/discover") return renderToString(<App />);
  if (path === "/jobs") return renderToString(<AllJobsPage initialJobs={jobs} />);
  if (path === "/select-profile") return renderToString(<SelectProfilePage />);
  if (path === "/login") return renderToString(<PortalLoginPage initialIntent={intent} />);
  if (path === "/signup")
    return renderToString(<PortalLoginPage initialMode="signup" initialIntent={intent} />);
  if (publicPages.some((page) => page.path === path))
    return renderToString(<PublicContentPage path={path} />);
  if (path === "/dashboard" || path === "/employer-dashboard")
    return renderToString(
      <>
        <PublicPageHeader />
        <main
          aria-busy="true"
          style={{ minHeight: "70vh", background: "#eff5ff", borderRadius: 28, margin: 20 }}
        />
      </>,
    );
  return null;
}
