import { recordInterest } from "./job-relevance";
import { compareOptionLabels } from "./option-search";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Job } from "./jobs";
import { formatJobDeadline } from "./EmployerJobPost";
import { readLocalSignedInRole, resolveUserRole } from "./auth-role";
import { submitJobApplication } from "./submit-application";
import {
  readCandidateCvChoices,
  resolveCandidateCv,
  type CandidateCvChoice,
} from "./candidate-cv-storage";
import { supabase } from "../supabase";
import { jobTypeLabel, jobWorkMode, salaryLabel } from "./job-format";
import "./public-jobs.css";
import AppliedCompanyProfile from "./AppliedCompanyProfile";
import ApplicationCelebration from "./ApplicationCelebration";
const assets = "/assets/job-listings/";
function ApplicationIcon({ cv = false }: { cv?: boolean }) {
  return (
    <div className="job-application-icon-wrap" aria-hidden="true">
      <svg className="job-application-icon" width="32" height="32" viewBox="0 0 36 36" fill="none">
        {cv ? (
          <>
            <path
              d="M11 6h10l6 6v18a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"
              fill="#fff"
              stroke="#0144ab"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M21 6v6h6"
              stroke="#0144ab"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M13 18h10M13 22.5h10M13 27h6"
              stroke="#0144ab"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M7 12v17a4 4 0 0 0 4 4h11"
              stroke="#f6ac04"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <rect
              x="4"
              y="7"
              width="28"
              height="22"
              rx="4"
              fill="#fff"
              stroke="#0144ab"
              strokeWidth="1.9"
            />
            <circle cx="13" cy="15.5" r="3.2" stroke="#0144ab" strokeWidth="1.8" />
            <path
              d="M8.5 24.5c.8-4.8 8.2-4.8 9 0"
              stroke="#0144ab"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M20.5 14h6.5M20.5 18.5h6.5M20.5 23h4.5"
              stroke="#0144ab"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="m24.5 25.5 2.2 2.2 4.3-4.7"
              stroke="#f6ac04"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </svg>
    </div>
  );
}
function CheckIcon({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="m3.5 8.5 3 3 6-7"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function formatExperienceLabel(experience?: string) {
  const trimmed = experience?.trim() || "";
  if (!trimmed) return "";
  return /experience/i.test(trimmed) ? trimmed : `Experience: ${trimmed}`;
}
function JobCopy({ text }: { text: string }) {
  if (/<(?:p|div|ul|ol|li|strong|b|span|h[1-6])(?:\s|>)/i.test(text))
    return <RichResponsibilities html={text} />;
  const blocks: Array<{ bullet: boolean; lines: string[] }> = [];
  for (const line of text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)) {
    const bullet = /^(?:[-*\u2022\u25cf]\s+|\d+[.)]\s+)/.test(line);
    const value = bullet ? line.replace(/^(?:[-*\u2022\u25cf]\s+|\d+[.)]\s+)/, "") : line;
    const previous = blocks.at(-1);
    if (bullet && previous?.bullet) previous.lines.push(value);
    else blocks.push({ bullet, lines: [value] });
  }
  return (
    <>
      {blocks.map((block, index) =>
        block.bullet ? (
          <ul key={index}>
            {block.lines.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        ) : (
          <p key={index}>{block.lines[0]}</p>
        ),
      )}
    </>
  );
}
export default function JobPreviewSheet({ job, onClose }: { job: Job; onClose: () => void }) {
  const record = job.record;
  const [companyOpen, setCompanyOpen] = useState(false);
  const [closing, setClosing] = useState(false),
    [applyOpen, setApplyOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [success, setSuccess] = useState(false),
    [remainingVacancies, setRemainingVacancies] = useState(() =>
      Math.max(0, Number(record?.vacancies || 1) || 1),
    );
  const [cvs, setCvs] = useState<CandidateCvChoice[]>([]),
    [cv, setCv] = useState<CandidateCvChoice>(),
    [saved, setSaved] = useState(false),
    [isEmployer, setIsEmployer] = useState(() => readLocalSignedInRole() === "employer");
  const [attachCv, setAttachCv] = useState(false);
  const [cvLoading, setCvLoading] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [shareAppsOpen, setShareAppsOpen] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  const shareWrap = useRef<HTMLDivElement>(null);
  const copyTimer = useRef<number | undefined>(undefined);
  const sheet = useRef<HTMLDivElement>(null),
    apply = useRef<HTMLDivElement>(null),
    closeTimer = useRef<number | undefined>(undefined);
  function close() {
    if (busy) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, 230);
  }
  function getJobShareUrl() {
    return new URL(jobSharePath(job), window.location.origin).toString();
  }
  async function copyJobLink() {
    const url = getJobShareUrl();
    setShareAppsOpen(false);
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
      else {
        const temporary = document.createElement("textarea");
        temporary.value = url;
        temporary.style.position = "fixed";
        temporary.style.opacity = "0";
        document.body.appendChild(temporary);
        temporary.select();
        const copied = document.execCommand("copy");
        temporary.remove();
        if (!copied) throw new Error("Copy unavailable");
      }
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      setShareMessage("Link copied");
      copyTimer.current = window.setTimeout(() => setShareMessage(""), 2400);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      setShareMessage("Could not copy link");
      copyTimer.current = window.setTimeout(() => setShareMessage(""), 2400);
    }
  }
  async function openShareApps() {
    const url = getJobShareUrl();
    const shareTitle = job.company ? `${job.title} — ${job.company}` : job.title;
    const shareText = `Job opening on HRwala: ${job.title}${job.company ? ` at ${job.company}` : ""}`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    setShareAppsOpen((current) => !current);
  }
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const root = document.getElementById("root");
    const wasInert = root?.inert;
    if (root) root.inert = true;
    // Lock the viewport, not body: body overflow creates a new scroll
    // ancestor and makes the listing's sticky panels jump off screen.
    const viewport = document.documentElement;
    const overflow = viewport.style.overflow;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    viewport.style.overflow = "hidden";
    sheet.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (success && e.key === "Tab") {
        e.preventDefault();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        if (!busy) {
          if (success) close();
          else if (companyOpen) setCompanyOpen(false);
          else if (applyOpen) setApplyOpen(false);
          else close();
        }
      }
      if (e.key === "Tab") {
        const container = applyOpen ? apply.current : sheet.current;
        const items = Array.from(
          container?.querySelectorAll<HTMLElement>(
            "button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled)",
          ) || [],
        ).filter((x) => x.getClientRects().length);
        const first = items[0],
          last = items.at(-1);
        if (!first) return;
        if (
          e.shiftKey &&
          (document.activeElement === first || !container?.contains(document.activeElement))
        ) {
          e.preventDefault();
          last?.focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === last || !container?.contains(document.activeElement))
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      viewport.style.overflow = overflow;
      window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
      if (root) root.inert = !!wasInert;
      previous?.focus({ preventScroll: true });
    };
  }, [applyOpen, busy, companyOpen, success]);
  useEffect(
    () => () => {
      window.clearTimeout(closeTimer.current);
      window.clearTimeout(copyTimer.current);
    },
    [],
  );
  useEffect(() => {
    if (!shareAppsOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Node && !shareWrap.current?.contains(e.target)) {
        setShareAppsOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        setShareAppsOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onEscape, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onEscape, true);
    };
  }, [shareAppsOpen]);
  useEffect(() => {
    if (applyOpen) apply.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [applyOpen]);
  useEffect(() => {
    void recordInterest(job.title);
  }, [job.id]);
  async function beginApply() {
    setMessage("");
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const user = session?.user;
    const employerActive =
      (user && resolveUserRole(user) === "employer") || readLocalSignedInRole() === "employer";
    if (employerActive) {
      setIsEmployer(true);
      setMessage("Employer accounts cannot apply for jobs. Please switch to a candidate account.");
      return;
    }
    if (!user) {
      sessionStorage.setItem("hrwala-return-job", job.id);
      sessionStorage.setItem("hrwala-return-url", `/jobs?job=${encodeURIComponent(job.id)}`);
      window.location.assign("/login?intent=find");
      return;
    }
    setCvs([]);
    setCv(undefined);
    setAttachCv(false);
    setApplyOpen(true);
    setCvLoading(true);
    try {
      const files = await readCandidateCvChoices(user.email || "");
      setCvs(files);
      setCv(files[0]);
    } catch {
      /* Profile-only applications remain available if CV storage is offline. */
    } finally {
      setCvLoading(false);
    }
  }
  async function send(kind: "profile" | "cv") {
    if (!record || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const attachment = kind === "cv" && cv ? await resolveCandidateCv(cv) : undefined;
      await submitJobApplication(record, kind, attachment);
      setRemainingVacancies((current) => Math.max(0, current - 1));
      setSuccess(true);
      setMessage("Application sent successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to send your application.");
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Please log in to save this job.");
      return;
    }
    const key = `hrwala-saved-jobs:${user.id}`;
    let jobs: Job[] = [];
    try {
      jobs = JSON.parse(localStorage.getItem(key) || "[]");
    } catch {}
    const next = jobs.some((j) => j.id === job.id)
      ? jobs.filter((j) => j.id !== job.id)
      : [job, ...jobs];
    localStorage.setItem(key, JSON.stringify(next));
    setSaved(next.some((j) => j.id === job.id));
    window.dispatchEvent(new CustomEvent("hrwala-saved-jobs-updated"));
  }
  useEffect(() => {
    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        if (resolveUserRole(user) === "employer") {
          setIsEmployer(true);
        }
        try {
          setSaved(
            JSON.parse(localStorage.getItem(`hrwala-saved-jobs:${user.id}`) || "[]").some(
              (j: Job) => j.id === job.id,
            ),
          );
        } catch {}
      }
    });
  }, [job.id]);
  return createPortal(
    <div
      className={`job-sheet-backdrop${closing ? " is-closing" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby={companyOpen ? undefined : "job-preview-title"}
        aria-label={companyOpen ? "Company profile" : undefined}
        className="job-preview-sheet"
      >
        <div
          ref={content}
          className="job-preview-content"
          aria-hidden={applyOpen || undefined}
          inert={applyOpen || undefined}
        >
          {companyOpen ? (
            <AppliedCompanyProfile
              jobId={job.id}
              onClose={() => setCompanyOpen(false)}
              backLabel="Back to job"
            />
          ) : (
            <>
              <button type="button" className="job-back" onClick={close}>
                <img src={`${assets}back.svg`} alt="" />
                Back to jobs
              </button>
              <section className="job-summary">
                <div>
                  <div className="job-preview-title-row">
                    <h1 id="job-preview-title">{job.title}</h1>
                  </div>
                  {(job.company || job.city) && (
                    <p className="job-summary-identity">
                      {job.company && <span className="job-summary-company">{job.company}</span>}
                      {job.company && job.city && (
                        <span className="job-summary-separator" aria-hidden="true">
                          &middot;
                        </span>
                      )}
                      {job.city && <span>{job.city}</span>}
                    </p>
                  )}
                  <div
                    className="job-share-row"
                    ref={shareWrap}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                        setShareAppsOpen(false);
                      }
                    }}
                  >
                    <button
                      type="button"
                      className={`job-copy-link-btn${shareMessage === "Link copied" ? " is-copied" : ""}`}
                      onClick={() => void copyJobLink()}
                    >
                      {shareMessage === "Link copied" ? "Link copied" : "Copy Link"}
                    </button>
                    <button
                      type="button"
                      className="job-share-icon-btn"
                      onClick={() => void openShareApps()}
                      aria-label={`Share ${job.title}`}
                      title="Share this job"
                      aria-expanded={shareAppsOpen || undefined}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="18" cy="5" r="3" />
                        <circle cx="6" cy="12" r="3" />
                        <circle cx="18" cy="19" r="3" />
                        <path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2" />
                      </svg>
                    </button>
                    {shareAppsOpen &&
                      (() => {
                        const shareUrl = typeof window !== "undefined" ? getJobShareUrl() : "";
                        const shareText = `Job opening on HRwala: ${job.title}${job.company ? ` at ${job.company}` : ""}`;
                        const encUrl = encodeURIComponent(shareUrl);
                        const encText = encodeURIComponent(`${shareText} ${shareUrl}`);
                        return (
                          <div
                            className="job-share-apps-menu"
                            role="menu"
                            aria-label="Share job via"
                          >
                            <a
                              role="menuitem"
                              href={`https://wa.me/?text=${encText}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setShareAppsOpen(false)}
                            >
                              WhatsApp
                            </a>
                            <a
                              role="menuitem"
                              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setShareAppsOpen(false)}
                            >
                              LinkedIn
                            </a>
                            <a
                              role="menuitem"
                              href={`https://www.facebook.com/sharer/sharer.php?u=${encUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setShareAppsOpen(false)}
                            >
                              Facebook
                            </a>
                            <a
                              role="menuitem"
                              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setShareAppsOpen(false)}
                            >
                              X (Twitter)
                            </a>
                            <a
                              role="menuitem"
                              href={`mailto:?subject=${encodeURIComponent(job.title)}&body=${encText}`}
                              onClick={() => setShareAppsOpen(false)}
                            >
                              Email
                            </a>
                          </div>
                        );
                      })()}
                  </div>
                </div>
                <div className="job-summary-action">
                  <strong>
                    {salaryLabel(record?.salaryRange, record?.jobType || job.type) ||
                      "Salary not disclosed"}
                  </strong>
                  <p>
                    {record?.timeline
                      ? `Apply by ${formatJobDeadline(record.timeline)}`
                      : "Applications open"}
                  </p>
                  <div>
                    <button
                      type="button"
                      className="jobs-primary"
                      onClick={() => void beginApply()}
                      disabled={!record || isEmployer || record.status === "Closed"}
                      title={isEmployer ? "Employer accounts cannot apply for jobs" : undefined}
                    >
                      {record?.status === "Closed" ? "Applications closed" : "Apply now"}
                    </button>
                    <button
                      type="button"
                      className="jobs-save"
                      onClick={() => void save()}
                      aria-pressed={saved}
                    >
                      <img src={`${assets}save.svg`} alt="" />
                      {saved ? "Saved" : "Save job"}
                    </button>
                  </div>
                </div>
              </section>
              <div className="job-preview-columns">
                <div className="job-role-copy">
                  <section>
                    <h2>About the role</h2>
                    <JobCopy
                      text={job.description || record?.roleSpecs || "No description provided."}
                    />
                  </section>
                  {job.description?.trim() &&
                    record?.roleSpecs?.trim() &&
                    record.roleSpecs.replace(/\s+/g, " ").trim() !==
                      job.description.replace(/\s+/g, " ").trim() && (
                      <section>
                        <h2>What you’ll do</h2>
                        <JobCopy text={record.roleSpecs} />
                      </section>
                    )}
                  <section>
                    <h2>What you’ll need</h2>
                    <ul>
                      {[
                        formatExperienceLabel(job.experience),
                        record?.education,
                        record?.certification,
                        record?.skills,
                        record?.technicalSkills,
                        record?.licenseRegistration,
                      ]
                        .filter(Boolean)
                        .map((v, i) => (
                          <li key={i}>{v}</li>
                        ))}
                    </ul>
                  </section>
                  {record?.benefits && (
                    <section>
                      <h2>Benefits</h2>
                      <JobCopy text={record.benefits} />
                    </section>
                  )}
                </div>
                <aside className="job-details">
                  <div className="job-details-heading">
                    <h2>Job details</h2>
                    <span>
                      {remainingVacancies} open{" "}
                      {remainingVacancies === 1 ? "position" : "positions"}
                    </span>
                  </div>
                  <dl>
                    {[
                      ...[
                        ["Company", job.company],
                        ["Location", job.city],
                        ["Job type", jobTypeLabel(job.type)],
                        [
                          "Work mode",
                          record?.workMode ||
                            (job.remote ? "Remote" : jobWorkMode(job.type, job.city)),
                        ],
                        ["Experience", job.experience?.replace(/^experience\s*:\s*/i, "")],
                      ].filter(([, value]) => Boolean(value)),
                      ["Department", job.role],
                      ["Industry", job.sector],
                      ["Job level", record?.jobLevel],
                      ["Age range", record?.ageRange || "Open to all ages"],
                      ...(record?.gender ? [["Gender", record.gender]] : []),
                      ["Reports to", record?.reportingTo || "Not specified"],
                      ...(record?.maritalStatus ? [["Marital Status", record.maritalStatus]] : []),
                      ...(record?.customFields || [])
                        .filter((field) => field.name && field.value)
                        .map((field) => [field.name, field.value]),
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className={label === "Reports to" ? "job-detail-wide" : undefined}
                      >
                        <dt>{label}</dt>
                        <dd>{value || "Not specified"}</dd>
                      </div>
                    ))}
                  </dl>
                </aside>
              </div>
              {message && !applyOpen && <p role="status">{message}</p>}
            </>
          )}
        </div>
      </div>
      {applyOpen && !success && (
        <div className="job-apply-backdrop">
          <div
            ref={apply}
            className="job-apply-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="apply-title"
          >
            <div className="job-apply-header">
              <div className="job-apply-heading">
                <h2 id="apply-title">Apply for this job</h2>
                <p className="job-apply-subtitle">
                  <span className="job-apply-role">{job.title}</span>
                  <span className="job-apply-dot" aria-hidden="true">
                    ·
                  </span>
                  <span className="job-apply-company">{job.company}</span>
                  {job.city ? (
                    <>
                      <span className="job-apply-dot" aria-hidden="true">
                        ·
                      </span>
                      <span>{job.city}</span>
                    </>
                  ) : null}
                </p>
              </div>
              <button
                type="button"
                className="job-apply-close"
                onClick={() => setApplyOpen(false)}
                disabled={busy}
                aria-label="Close application options"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M4 4l8 8M12 4l-8 8"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
            {
              <>
                <div className="job-application-options">
                  <div className="job-send-profile">
                    <span className="job-choice-check" aria-label="Profile always included">
                      <CheckIcon />
                    </span>
                    <ApplicationIcon />
                    <strong>Apply with my profile</strong>
                    <small>Your complete HRWala profile is included with every application.</small>
                    <div className="job-profile-included-pill">
                      <CheckIcon size={13} />
                      <span>Always included</span>
                    </div>
                  </div>
                  <div
                    className={`job-send-cv${attachCv ? " is-selected" : ""}`}
                    role="checkbox"
                    aria-checked={attachCv}
                    aria-label="Attach a CV"
                    aria-disabled={busy}
                    tabIndex={busy ? -1 : 0}
                    onClick={(event) => {
                      if (!busy && !(event.target as HTMLElement).closest("select,label,input")) {
                        setAttachCv((value) => !value);
                      }
                    }}
                    onKeyDown={(event) => {
                      if (
                        !busy &&
                        event.target === event.currentTarget &&
                        ["Enter", " "].includes(event.key)
                      ) {
                        event.preventDefault();
                        setAttachCv((value) => !value);
                      }
                    }}
                  >
                    <span className="job-choice-check" aria-hidden="true">
                      {attachCv ? <CheckIcon /> : null}
                    </span>
                    <ApplicationIcon cv />
                    <strong>Attach a CV</strong>
                    <p>Send your CV along with your profile.</p>
                    <div className="job-cv-select-wrap">
                      <svg
                        className="job-cv-select-icon"
                        width="15"
                        height="15"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M4.5 2h4.8l3.2 3.2V13.5a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9.2 2v3.3h3.3"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <select
                        aria-label="Choose saved CV"
                        disabled={busy || cvLoading}
                        value={cvs.indexOf(cv!)}
                        onClick={() => {
                          if (!busy) setAttachCv(true);
                        }}
                        onChange={(e) => {
                          setCv(cvs[Number(e.target.value)]);
                          setAttachCv(true);
                        }}
                      >
                        {!cvs.length && (
                          <option value={-1}>
                            {cvLoading ? "Loading saved CVs..." : "No saved CVs"}
                          </option>
                        )}
                        {[...cvs.entries()]
                          .sort(([, a], [, b]) => compareOptionLabels(a.name, b.name))
                          .map(([i, file]) => (
                            <option value={i} key={i}>
                              {file.name}
                            </option>
                          ))}
                        {cvs.length === 1 && <option disabled>No more saved CVs</option>}
                      </select>
                      <svg
                        className="job-cv-select-chevron"
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="m4.5 6.2 3.5 3.6 3.5-3.6"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <label className="job-cv-upload">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M8 10.5V3m0 0L5.2 5.8M8 3l2.8 2.8"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M3 10.8v1.5A1.2 1.2 0 0 0 4.2 13.5h7.6a1.2 1.2 0 0 0 1.2-1.2v-1.5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="job-cv-upload-text">Upload a CV</span>
                      <span className="job-cv-upload-meta">PDF · Max 4 MB</span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        disabled={busy || cvLoading}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const choice = { name: file.name, file };
                            setCvs((files) => [...files, choice]);
                            setCv(choice);
                            setAttachCv(true);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                {message && (
                  <p className="job-apply-alert" role="alert">
                    {message}
                  </p>
                )}
                <div className="job-apply-footer">
                  <button
                    type="button"
                    className="job-apply-secondary"
                    disabled={busy}
                    onClick={() => setApplyOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="jobs-primary job-application-confirm"
                    disabled={busy || (attachCv && !cv)}
                    onClick={() => void send(attachCv ? "cv" : "profile")}
                  >
                    {busy ? "Applying..." : "Confirm"}
                  </button>
                </div>
              </>
            }
          </div>
        </div>
      )}
      {success && <ApplicationCelebration onComplete={close} />}
    </div>,
    document.body,
  );
}
import { RichResponsibilities } from "./ResponsibilitiesEditor";
import { jobSharePath } from "./job-sharing";
