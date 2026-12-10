import { supabase } from "../supabase";
import { useEffect, useState, type CSSProperties } from "react";
import { loadRemoteApplications } from "./live-jobs";
import type { JobApplication } from "./applications";
import type { PostedJobRecord } from "./EmployerJobPost";
export default function DashboardOverview({
  role,
  onNavigate,
  applications: supplied,
  jobs = [],
}: {
  role: "candidate" | "employer";
  onNavigate: (section: number) => void;
  applications?: JobApplication[];
  jobs?: PostedJobRecord[];
}) {
  const [applications, setApplications] = useState<JobApplication[]>(supplied || []);
  const [saved, setSaved] = useState(0);
  useEffect(() => {
    if (supplied) {
      setApplications(supplied);
      return;
    }
    let active = true;
    const refresh = async () => {
      try {
        const [
          rows,
          {
            data: { user },
          },
        ] = await Promise.all([loadRemoteApplications(), supabase.auth.getUser()]);
        if (!active) return;
        setApplications(rows);
        if (user) {
          const stored = JSON.parse(localStorage.getItem(`hrwala-saved-jobs:${user.id}`) || "[]");
          setSaved(Array.isArray(stored) ? stored.length : 0);
        }
      } catch {
        /* Existing figures remain visible while offline. */
      }
    };
    void refresh();
    const update = () => {
      void refresh();
    };
    for (const event of ["hrwala-applications-updated", "hrwala-saved-jobs-updated", "focus"])
      window.addEventListener(event, update);
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 30000);
    return () => {
      active = false;
      clearInterval(timer);
      for (const event of ["hrwala-applications-updated", "hrwala-saved-jobs-updated", "focus"])
        window.removeEventListener(event, update);
    };
  }, [supplied]);
  const reviewed = applications.filter((a) => a.status !== "Applied").length;
  const employer = role === "employer";
  const metrics = employer
    ? [
        { label: "Posted jobs", value: jobs.length, section: 2 },
        { label: "Applications", value: applications.length, section: 3 },
        {
          label: "Open vacancies",
          value: jobs.filter((j) => j.status === "Open").length,
          section: 2,
        },
      ]
    : [
        { label: "Applications", value: applications.length, section: 2 },
        { label: "Saved jobs", value: saved, section: 2 },
        { label: "Reviewed applications", value: reviewed, section: 2 },
      ];
  const chart = employer
    ? [
        { label: "Open jobs", value: jobs.filter((j) => j.status === "Open").length, section: 2 },
        { label: "New applicants", value: applications.length - reviewed, section: 3 },
        { label: "Reviewed", value: reviewed, section: 3 },
      ]
    : [
        { label: "Applied", value: applications.length, section: 2 },
        { label: "In review", value: reviewed, section: 2 },
        { label: "Saved", value: saved, section: 2 },
      ];
  const max = Math.max(1, ...chart.map((m) => m.value));
  const ratio = applications.length ? Math.round((reviewed / applications.length) * 100) : 0;
  return (
    <section className="dashboard-overview">
      <h2>Your dashboard</h2>
      <p>
        {employer
          ? "Your hiring activity, all in one place."
          : "Your career activity, all in one place."}
      </p>
      <div className="dashboard-metrics">
        {metrics.map((m) => (
          <button className="dashboard-metric" key={m.label} onClick={() => onNavigate(m.section)}>
            <span>{m.label}</span>
            <strong>{m.value}</strong>
            <small>View details &rarr;</small>
          </button>
        ))}
      </div>
      <div className="dashboard-visuals">
        <div className="dashboard-chart">
          <h3>{employer ? "Hiring overview" : "Application overview"}</h3>
          {chart.map((m) => (
            <button
              className="dashboard-chart-row"
              key={m.label}
              onClick={() => onNavigate(m.section)}
            >
              <span>{m.label}</span>
              <i>
                <b style={{ width: `${(m.value / max) * 100}%` }} />
              </i>
              <strong>{m.value}</strong>
            </button>
          ))}
        </div>
        <div className="dashboard-ratio">
          <h3>Application review ratio</h3>
          <div className="dashboard-ring" style={{ "--ratio": `${ratio}%` } as CSSProperties}>
            <strong>{ratio}%</strong>
          </div>
          <p>
            {reviewed} of {applications.length} applications reviewed
          </p>
        </div>
      </div>
    </section>
  );
}
