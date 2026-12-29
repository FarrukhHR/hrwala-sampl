import { profileJobMatch } from "../../supabase/functions/_shared/profile-job-matching";
import { visibleJobDeadline } from "./job-deadline";
import AlertPreferences from "./AlertPreferences";
import { loadAlertRule, defaultAlertRule, type AlertRule } from "./alert-preferences";
import { matchesAlert } from "../../supabase/functions/_shared/job-matching";
import { useEffect, useMemo, useState } from "react";
import { supabase, authStorageKey } from "../supabase";
import {
  APPLICATION_STATUS_META,
  subscribeApplications,
  type JobApplication,
} from "./applications";
import {
  jobFromRecord,
  listPublicJobs,
  loadRemoteApplications,
  readCachedRemoteApplications,
  JOBS_EVENT,
} from "./live-jobs";
import {
  listEmployerProfiles,
  loadAppliedCompanyProfile,
  type AppliedCompanyFallback,
} from "./live-employers";
import type { Job } from "./jobs";
import JobPreviewSheet from "./JobPreviewSheet";
import CompanyProfileDialog from "./CompanyProfileDialog";
import { formatJobDeadline } from "./EmployerJobPost";
import { jobTypeLabel } from "./job-format";
import { readPrerenderJobs } from "./prerender-data";
import "./candidate-jobs.css";

const tabs = [
  { label: "Applied For", key: "applied" },
  { label: "Saved Jobs", key: "saved" },
  { label: "Jobs Alert", key: "alerts" },
] as const;

type CompanyTarget = {
  jobId: string;
  fallback?: AppliedCompanyFallback;
};

function initialsOf(name?: string) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CO";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function CandidateJobs() {
  const [companyTarget, setCompanyTarget] = useState<CompanyTarget | null>(() => {
    const id = new URLSearchParams(window.location.search).get("companyJob") || "";
    return id ? { jobId: id } : null;
  });
  const [tab, setTab] = useState(() =>
    new URLSearchParams(window.location.search).get("view") === "alerts" ? 2 : 0,
  );
  const [jobs, setJobs] = useState<Job[]>(readPrerenderJobs);
  const [saved, setSaved] = useState<Job[]>(() => {
    try {
      const uid = JSON.parse(localStorage.getItem(authStorageKey) || "null")?.user?.id;
      return uid ? JSON.parse(localStorage.getItem(`hrwala-saved-jobs:${uid}`) || "[]") : [];
    } catch {
      return [];
    }
  });
  const [applications, setApplications] = useState<JobApplication[]>(readCachedRemoteApplications);
  const [appliedLogoMap, setAppliedLogoMap] = useState<Record<string, string>>({});
  const [logoMap, setLogoMap] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<Job | null>(null);
  const [cleared, setCleared] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [rule, setRule] = useState<AlertRule>(defaultAlertRule);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [dismissing, setDismissing] = useState<string[]>([]);
  const [owner, setOwner] = useState("");
  const [alertProfile, setAlertProfile] = useState<Record<string, unknown> | null>(null);
  useEffect(() => {
    let active = true;
    const refresh = () =>
      void loadAlertRule()
        .then((rule) => {
          if (active) {
            setRule(rule);
            setCleared(false);
          }
        })
        .catch(() => {});
    refresh();
    const refreshProfile = () =>
      void supabase.auth.getUser().then(({ data: { user } }) => {
        if (active && user) {
          setOwner(user.id);
          void supabase
            .from("hrwala_candidate_profiles")
            .select("payload")
            .eq("id", user.id)
            .maybeSingle()
            .then(({ data }) => {
              if (active) setAlertProfile(data?.payload || null);
            });
          try {
            setDismissed(
              JSON.parse(localStorage.getItem(`hrwala-dismissed-alerts:${user.id}`) || "[]"),
            );
          } catch {}
        }
      });
    refreshProfile();
    const refreshAll = () => {
      refresh();
      refreshProfile();
    };
    window.addEventListener("hrwala-alert-preferences-updated", refreshAll);
    window.addEventListener("hrwala-profile-updated", refreshAll);
    return () => {
      active = false;
      window.removeEventListener("hrwala-alert-preferences-updated", refreshAll);
      window.removeEventListener("hrwala-profile-updated", refreshAll);
    };
  }, []);
  const alertJobs = jobs.filter(
    (job) =>
      !dismissed.includes(job.id) &&
      job.record &&
      matchesAlert(job.record as unknown as Record<string, unknown>, rule) &&
      (!rule.profileBased ||
        Boolean(
          alertProfile &&
          profileJobMatch(alertProfile, job.record as unknown as Record<string, unknown>).eligible,
        )) &&
      !applications.some((app) => app.jobId === job.id),
  );
  function dismissAlert(id: string) {
    setDismissing((current) => [...current, id]);
    window.setTimeout(
      () =>
        setDismissed((current) => {
          const next = [...current, id];
          if (owner) localStorage.setItem(`hrwala-dismissed-alerts:${owner}`, JSON.stringify(next));
          return next;
        }),
      220,
    );
  }

  useEffect(() => {
    const onPop = () => {
      const id = new URLSearchParams(window.location.search).get("companyJob") || "";
      setCompanyTarget((current) =>
        id ? (current?.jobId === id ? current : { jobId: id }) : null,
      );
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    let active = true;
    let version = 0;
    async function syncApplications() {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      const request = ++version;
      try {
        const [
          apps,
          {
            data: { session },
          },
        ] = await Promise.all([loadRemoteApplications(), supabase.auth.getSession()]);
        if (!active || request !== version) return;
        setApplications(apps);
        if (session?.user) {
          try {
            setSaved(
              JSON.parse(localStorage.getItem(`hrwala-saved-jobs:${session.user.id}`) || "[]"),
            );
          } catch {
            setSaved([]);
          }
        }
      } catch {
        // Keep the last confirmed server status during a temporary network error.
      }
    }
    void syncApplications();
    const update = () => {
      if (navigator.onLine !== false) void syncApplications();
    };
    const unsub = subscribeApplications(update);
    window.addEventListener("online", update);
    window.addEventListener("hrwala-saved-jobs-updated", update);
    window.addEventListener(JOBS_EVENT, update);
    window.addEventListener("focus", update);
    return () => {
      active = false;
      unsub();
      window.removeEventListener("online", update);
      window.removeEventListener("hrwala-saved-jobs-updated", update);
      window.removeEventListener(JOBS_EVENT, update);
      window.removeEventListener("focus", update);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadOptionalJobData() {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      const [rowsResult, employersResult] = await Promise.allSettled([
        listPublicJobs(),
        listEmployerProfiles(),
      ]);
      if (!active) return;
      if (rowsResult.status === "fulfilled") {
        setJobs(rowsResult.value);
      }
      if (employersResult.status === "fulfilled" && employersResult.value.length > 0) {
        const logos: Record<string, string> = {};
        for (const emp of employersResult.value) {
          const key = emp.companyName.trim().toLowerCase();
          if (key && emp.logoUrl) logos[key] = emp.logoUrl;
        }
        setLogoMap(logos);
      }
    }
    const reload = () => {
      if (navigator.onLine !== false) void loadOptionalJobData();
    };
    void loadOptionalJobData();
    const jobsChannel = supabase
      .channel(`hrwala-candidate-jobs-${crypto.randomUUID()}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hrwala_jobs" }, reload)
      .subscribe();
    window.addEventListener("online", reload);
    window.addEventListener("hrwala-profile-updated", reload);
    window.addEventListener(JOBS_EVENT, reload);
    window.addEventListener("focus", reload);
    return () => {
      active = false;
      void supabase.removeChannel(jobsChannel);
      window.removeEventListener("online", reload);
      window.removeEventListener("hrwala-profile-updated", reload);
      window.removeEventListener(JOBS_EVENT, reload);
      window.removeEventListener("focus", reload);
    };
  }, []);

  // Job IDs identify the actual employer even when its display name changes.
  useEffect(() => {
    let active = true;
    let version = 0;
    async function refreshAppliedLogos() {
      const request = ++version;
      const ids = [...new Set(applications.map((app) => app.jobId).filter(Boolean))];
      const results = await Promise.allSettled(
        ids.map(async (id) => {
          const company = await loadAppliedCompanyProfile(id);
          return [id, company.logoUrl] as const;
        }),
      );
      if (!active || request !== version) return;
      setAppliedLogoMap((current) => {
        const next = { ...current };
        results.forEach((result) => {
          if (result.status === "fulfilled") {
            const [id, logo] = result.value;
            if (logo) next[id] = logo;
            else delete next[id];
          }
        });
        return next;
      });
    }
    void refreshAppliedLogos();
    window.addEventListener("focus", refreshAppliedLogos);
    window.addEventListener("hrwala-profile-updated", refreshAppliedLogos);
    return () => {
      active = false;
      window.removeEventListener("focus", refreshAppliedLogos);
      window.removeEventListener("hrwala-profile-updated", refreshAppliedLogos);
    };
  }, [applications]);

  const jobById = useMemo(() => {
    const map = new Map<string, Job>();
    for (const j of jobs) map.set(j.id, j);
    return map;
  }, [jobs]);

  const appliedByJobId = useMemo(() => {
    const map = new Map<string, JobApplication>();
    for (const a of applications) map.set(a.jobId, a);
    return map;
  }, [applications]);

  const appliedByCompany = useMemo(() => {
    const map = new Map<string, JobApplication>();
    for (const a of applications) {
      const key = a.companyName.trim().toLowerCase();
      if (key && !map.has(key)) map.set(key, a);
    }
    return map;
  }, [applications]);

  function openCompanyProfile(jobId: string, fallback?: AppliedCompanyFallback) {
    const url = new URL(window.location.href);
    url.searchParams.set("companyJob", jobId);
    window.history.pushState(null, "", url.pathname + url.search + url.hash);
    setCompanyTarget({ jobId, fallback });
  }

  function closeCompanyProfile() {
    setCompanyTarget(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has("companyJob")) {
      url.searchParams.delete("companyJob");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }

  const matchedApp = companyTarget ? appliedByJobId.get(companyTarget.jobId) : undefined;
  const matchedJob = companyTarget ? jobById.get(companyTarget.jobId) : undefined;
  const resolvedFallback: AppliedCompanyFallback | undefined =
    companyTarget?.fallback ||
    (matchedApp
      ? {
          companyName: matchedApp.companyName,
          city: matchedApp.jobLocation,
          sector: matchedJob?.sector,
        }
      : undefined);

  return (
    <section className="candidate-jobs" aria-label="Jobs">
      {companyTarget && (
        <CompanyProfileDialog
          jobId={companyTarget.jobId}
          fallback={resolvedFallback}
          onClose={closeCompanyProfile}
        />
      )}
      <div className="candidate-jobs-toolbar">
        <div className="candidate-jobs-tabs" role="tablist" aria-label="Job lists">
          {tabs.map((item, i) => {
            const count =
              item.key === "applied"
                ? applications.length
                : item.key === "saved"
                  ? saved.length
                  : cleared
                    ? 0
                    : alertJobs.length;

            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={tab === i}
                className={tab === i ? "is-active" : ""}
                onClick={() => setTab(i)}
              >
                <span>{item.label}</span>
                <span className="candidate-jobs-tab-count" aria-label={`${count} items`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        {tab === 2 && (
          <div className="candidate-jobs-alert-actions">
            {!cleared && alertJobs.length > 0 && (
              <button
                type="button"
                className="candidate-jobs-clear"
                onClick={() => {
                  alertJobs.forEach((job) => dismissAlert(job.id));
                  setCleared(true);
                }}
              >
                Clear alerts
              </button>
            )}
            <button
              type="button"
              className="candidate-jobs-alert-settings"
              onClick={() => setAlertOpen(true)}
            >
              <span className="candidate-jobs-alert-settings-icon" aria-hidden="true">
                +
              </span>
              Set alert
            </button>
          </div>
        )}
      </div>
      <div className="candidate-jobs-divider" aria-hidden="true" />
      <div className="candidate-jobs-content" key={tab}>
        <div className="candidate-job-list">
          {tab === 0 &&
            applications.map((app) => {
              const meta = APPLICATION_STATUS_META[app.status];
              const jobDetail = app.jobSnapshot
                ? jobFromRecord(app.jobSnapshot)
                : jobById.get(app.jobId);
              const deadline =
                jobById.get(app.jobId)?.record?.timeline || jobDetail?.record?.timeline;
              const companyLogo =
                appliedLogoMap[app.jobId] || logoMap[app.companyName.trim().toLowerCase()] || "";
              const fallback: AppliedCompanyFallback = {
                companyName: app.companyName,
                city: app.jobLocation,
                sector: jobDetail?.sector,
              };

              return (
                <article
                  key={app.id}
                  className="candidate-job-row is-applied"
                  tabIndex={jobDetail ? 0 : undefined}
                  aria-label={`View ${app.jobTitle} job`}
                  onClick={() => {
                    if (jobDetail) setSelected(jobDetail);
                  }}
                  onKeyDown={(event) => {
                    if (
                      event.target === event.currentTarget &&
                      (event.key === "Enter" || event.key === " ")
                    ) {
                      event.preventDefault();
                      if (jobDetail) setSelected(jobDetail);
                    }
                  }}
                >
                  <button
                    type="button"
                    className="candidate-job-logo-btn"
                    aria-label={`Open ${app.companyName} company profile`}
                    onClick={(event) => {
                      event.stopPropagation();
                      openCompanyProfile(app.jobId, fallback);
                    }}
                  >
                    {companyLogo ? (
                      <img src={companyLogo} alt="" className="candidate-job-logo" />
                    ) : (
                      <span className="candidate-job-initials" aria-hidden="true">
                        {initialsOf(app.companyName)}
                      </span>
                    )}
                  </button>

                  <div className="candidate-job-main">
                    <h2>
                      {jobDetail ? (
                        <button
                          type="button"
                          className="candidate-job-title-link"
                          onClick={() => setSelected(jobDetail)}
                        >
                          {app.jobTitle}
                        </button>
                      ) : (
                        app.jobTitle
                      )}
                    </h2>
                    <div className="candidate-job-company-line">
                      <button
                        type="button"
                        className="candidate-company-link"
                        title={`View ${app.companyName} employer profile`}
                        onClick={(event) => {
                          event.stopPropagation();
                          openCompanyProfile(app.jobId, fallback);
                        }}
                      >
                        <span>{app.companyName}</span>
                        <span className="candidate-company-link-arrow" aria-hidden="true">
                          &#8599;
                        </span>
                      </button>
                      {app.jobLocation && (
                        <>
                          <span className="candidate-job-dot" aria-hidden="true">
                            &middot;
                          </span>
                          <span className="candidate-job-location">{app.jobLocation}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="candidate-job-date candidate-job-applied-date">
                    <span aria-label={`Applied on ${app.appliedDate}`}>{app.appliedDate}</span>
                    {visibleJobDeadline(deadline) && (
                      <span className="candidate-job-deadline">
                        Deadline: {formatJobDeadline(deadline || "")}
                      </span>
                    )}
                  </div>
                  <div className="candidate-job-status-stack" aria-label="Application status">
                    <span className="candidate-job-status" style={{ color: "#263c59" }}>
                      <span
                        className="candidate-job-status-dot"
                        style={{ background: meta.dotColor || meta.pillText }}
                        aria-hidden="true"
                      />
                      <span>{meta.label}</span>
                    </span>
                  </div>
                </article>
              );
            })}

          {tab === 0 && !applications.length && (
            <div className="candidate-jobs-empty">
              <span className="candidate-jobs-empty-icon" aria-hidden="true">
                ↗
              </span>
              <strong>No applications yet</strong>
              <span>Apply for a job and track its progress from here.</span>
            </div>
          )}

          {(tab === 1 ? saved : tab === 2 && !cleared ? alertJobs : []).map((job) => {
            const companyLogo = logoMap[job.company.trim().toLowerCase()] || "";
            const appliedApp =
              appliedByJobId.get(job.id) || appliedByCompany.get(job.company.trim().toLowerCase());
            const fallback: AppliedCompanyFallback = {
              companyName: job.company,
              city: job.city,
              sector: job.sector,
            };

            return (
              <article
                key={job.id}
                className={`candidate-job-row ${tab === 1 ? "is-saved" : "is-alert"}${dismissing.includes(job.id) ? " is-dismissing" : ""}`}
              >
                {companyLogo ? (
                  <img src={companyLogo} alt="" className="candidate-job-logo" />
                ) : (
                  <span className="candidate-job-initials" aria-hidden="true">
                    {initialsOf(job.company)}
                  </span>
                )}

                <div className="candidate-job-main">
                  <h2>
                    <button
                      type="button"
                      className="candidate-job-title-link"
                      onClick={() => setSelected(job)}
                    >
                      {job.title}
                    </button>
                  </h2>
                  <div className="candidate-job-company-line">
                    {appliedApp ? (
                      <button
                        type="button"
                        className="candidate-company-link"
                        title={`View ${job.company} employer profile`}
                        onClick={() => openCompanyProfile(appliedApp.jobId, fallback)}
                      >
                        <span>{job.company}</span>
                        <span className="candidate-company-link-arrow" aria-hidden="true">
                          &#8599;
                        </span>
                      </button>
                    ) : (
                      <span className="candidate-job-company-text">{job.company}</span>
                    )}
                    {job.city && (
                      <>
                        <span className="candidate-job-dot" aria-hidden="true">
                          &middot;
                        </span>
                        <span className="candidate-job-location">{job.city}</span>
                      </>
                    )}
                  </div>
                  {(job.sector || job.type) && (
                    <div className="candidate-job-tags">
                      {job.sector && <span className="candidate-job-tag">{job.sector}</span>}
                      {job.type && (
                        <span className="candidate-job-tag">{jobTypeLabel(job.type)}</span>
                      )}
                    </div>
                  )}
                </div>

                {visibleJobDeadline(job.record?.timeline) && (
                  <p className="candidate-job-date candidate-job-deadline candidate-job-list-deadline">
                    Deadline: {formatJobDeadline(job.record?.timeline || "")}
                  </p>
                )}
                <div
                  className={`candidate-job-side ${tab === 2 ? "is-alert-side" : "is-saved-side"}`}
                >
                  {tab === 2 ? (
                    <button
                      type="button"
                      className="candidate-alert-dismiss"
                      aria-label={`Clear alert for ${job.title}`}
                      onClick={() => dismissAlert(job.id)}
                    >
                      <span aria-hidden="true">&times;</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className={`candidate-job-action${tab === 1 ? " is-apply-action" : ""}`}
                    onClick={() => setSelected(job)}
                  >
                    {tab === 1 ? "Apply" : "View job"}
                  </button>
                </div>
              </article>
            );
          })}

          {tab === 1 && !saved.length && (
            <div className="candidate-jobs-empty">
              <span className="candidate-jobs-empty-icon" aria-hidden="true">
                ☆
              </span>
              <strong>No saved jobs yet</strong>
              <span>Save jobs while browsing and they will appear here.</span>
            </div>
          )}
          {tab === 2 && (cleared || !alertJobs.length) && (
            <div className="candidate-jobs-empty">
              <span className="candidate-jobs-empty-icon" aria-hidden="true">
                ✓
              </span>
              <strong>You’re all caught up</strong>
              <span>New jobs matching your preferences will appear here.</span>
            </div>
          )}
        </div>
      </div>
      {alertOpen && (
        <AlertPreferences
          onClose={() => {
            setAlertOpen(false);
            setCleared(false);
          }}
        />
      )}
      {selected && <JobPreviewSheet job={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
