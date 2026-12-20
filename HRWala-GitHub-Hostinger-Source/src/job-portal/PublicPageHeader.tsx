import { useEffect, useState } from "react";
import SiteHeader from "../SiteHeader";
import "./job-portal.css";
import "./public-jobs.css";
export default function PublicPageHeader() {
  const [width, setWidth] = useState(() =>
    typeof document === "undefined" ? 1440 : document.documentElement.clientWidth,
  );
  useEffect(() => {
    const resize = () => setWidth(document.documentElement.clientWidth);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  return (
    <div className="public-page-header all-jobs-page">
      <div className="jp-page jobs-header-wrap">
        <div className="design-page jp-shared-header" style={{ zoom: width / 1440 }}>
          <SiteHeader />
        </div>
      </div>
    </div>
  );
}
