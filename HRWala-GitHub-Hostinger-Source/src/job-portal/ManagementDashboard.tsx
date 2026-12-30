import { readDirectorySummary, saveDirectorySummary } from "./management-directory-summary";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from "react";
import SiteHeader from "../SiteHeader";
import AuthCaptcha, { captchaEnabled } from "./AuthCaptcha";
import DashboardNavIcon from "./DashboardNavIcon";
import SearchableSelect from "./SearchableSelect";
import { readCvText } from "./cv-text";
import type { CvDraft } from "./cv-profile-parser";
import {
  CaptchaRequiredError,
  MANAGER_EMAIL,
  ManagementSessionExpiredError,
  createManagedCandidate,
  createManagedCompany,
  deleteManagedAccount,
  enterManagedAccount,
  fetchCandidateProgress,
  fetchCompanyProgress,
  fetchPortalUsersDirectory,
  importManagedAccount,
  isManagementSessionActive,
  loginManagementSession,
  readManagedAccounts,
  setManagementSession,
  syncActiveBrowserSessionToManagedAccounts,
  syncManagedAccountsFromServer,
  type CandidateProgressReport,
  type CompanyProgressReport,
  type ManagedAccount,
  type ManagedAccountType,
  type MonthlyActivityPoint,
  type PortalUsersDirectoryResult,
} from "./management-api";
import "./candidate-dashboard.css";
import "./employer-dashboard.css";
import "./management-dashboard.css";

type MgmtTab = "accounts" | "progress" | "candidate-progress" | "total-users";
type ModalState =
  | null
  | { kind: "choice" }
  | { kind: "create-candidate" }
  | { kind: "create-company" }
  | { kind: "import" }
  | { kind: "verify-enter"; account: ManagedAccount }
  | { kind: "success"; account: ManagedAccount }
  | { kind: "delete-confirm"; account: ManagedAccount };

const SIDEBAR_TABS: Array<{ key: MgmtTab; label: string }> = [
  { key: "accounts", label: "Accounts" },
  { key: "progress", label: "Progress" },
  { key: "candidate-progress", label: "Candidate Progress" },
  { key: "total-users", label: "Total Users" },
];

type BarDatum = { label: string; value: number; color: string };

function PipelineBarChart({ title, data }: { title: string; data: BarDatum[] }) {
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const width = 620;
  const height = 250;
  const padLeft = 40;
  const padRight = 18;
  const padTop = 26;
  const padBottom = 56;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const slotW = plotW / Math.max(1, data.length);
  const barW = Math.min(44, slotW * 0.62);
  const gridSteps = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="mgmt-chart-card">
      <h3>{title}</h3>
      <svg
        className="mgmt-chart-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={title}
      >
        {gridSteps.map((step) => {
          const y = padTop + plotH - step * plotH;
          const tickVal = Math.round(step * maxVal);
          return (
            <g key={step}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#e6eef8"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#64748b"
                fontFamily="DashboardPoppins, sans-serif"
              >
                {tickVal}
              </text>
            </g>
          );
        })}
        {data.map((item, idx) => {
          const x = padLeft + idx * slotW + (slotW - barW) / 2;
          const barH = item.value > 0 ? Math.max(6, (item.value / maxVal) * plotH) : 2;
          const y = padTop + plotH - barH;
          const cx = x + barW / 2;
          return (
            <g key={item.label}>
              <rect x={x} y={y} width={barW} height={barH} rx={6} fill={item.color} />
              <text
                x={cx}
                y={y - 6}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="#0f172a"
                fontFamily="DashboardPoppins, sans-serif"
              >
                {item.value}
              </text>
              <text
                x={cx}
                y={padTop + plotH + 20}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#475569"
                fontFamily="DashboardPoppins, sans-serif"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function StatusDonutChart({
  title,
  centerLabel,
  centerValue,
  segments,
}: {
  title: string;
  centerLabel: string;
  centerValue: number;
  segments: BarDatum[];
}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const size = 190;
  const stroke = 24;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="mgmt-chart-card">
      <h3>{title}</h3>
      <div className="mgmt-donut-wrap">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={title}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#eef2f7"
            strokeWidth={stroke}
          />
          {total > 0 &&
            segments
              .filter((s) => s.value > 0)
              .map((seg) => {
                const len = (seg.value / total) * circumference;
                const dashOffset = -offset;
                offset += len;
                return (
                  <circle
                    key={seg.label}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={stroke}
                    strokeDasharray={`${len} ${circumference - len}`}
                    strokeDashoffset={dashOffset}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  />
                );
              })}
          <text
            x="50%"
            y="47%"
            textAnchor="middle"
            fontSize="26"
            fontWeight="700"
            fill="#0f172a"
            fontFamily="DashboardPoppins, sans-serif"
          >
            {centerValue}
          </text>
          <text
            x="50%"
            y="60%"
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="#64748b"
            fontFamily="DashboardPoppins, sans-serif"
          >
            {centerLabel}
          </text>
        </svg>

        <div className="mgmt-donut-legend">
          {segments.map((seg) => {
            const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
            return (
              <div className="mgmt-legend-item" key={seg.label}>
                <span className="mgmt-legend-left">
                  <span className="mgmt-legend-dot" style={{ backgroundColor: seg.color }} />
                  <span>{seg.label}</span>
                </span>
                <strong>
                  {seg.value} ({pct}%)
                </strong>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MonthlyTrendChart({
  title,
  points,
  includeJobs,
}: {
  title: string;
  points: MonthlyActivityPoint[];
  includeJobs: boolean;
}) {
  const series = includeJobs
    ? [
        { key: "jobs" as const, label: "Jobs", color: "#0144ab" },
        { key: "applications" as const, label: "Candidates", color: "#f6ac04" },
        { key: "messages" as const, label: "Messages", color: "#0d9488" },
      ]
    : [
        { key: "applications" as const, label: "Applied", color: "#0144ab" },
        { key: "messages" as const, label: "Messages", color: "#f6ac04" },
      ];

  const maxVal = Math.max(1, ...points.flatMap((p) => series.map((s) => p[s.key])));

  const width = 920;
  const height = 240;
  const padLeft = 40;
  const padRight = 20;
  const padTop = 22;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const groupW = plotW / Math.max(1, points.length);
  const innerBarW = Math.min(24, (groupW * 0.62) / series.length);
  const gap = 4;

  return (
    <div className="mgmt-chart-card is-wide">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <h3>{title}</h3>
        <div className="mgmt-trend-legend">
          {series.map((s) => (
            <span key={s.key}>
              <i className="mgmt-legend-dot" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>
      <svg
        className="mgmt-chart-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={title}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((step) => {
          const y = padTop + plotH - step * plotH;
          return (
            <g key={step}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#e6eef8"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#64748b"
                fontFamily="DashboardPoppins, sans-serif"
              >
                {Math.round(step * maxVal)}
              </text>
            </g>
          );
        })}
        {points.map((point, gIdx) => {
          const totalGroupBarsW = series.length * innerBarW + (series.length - 1) * gap;
          const groupStart = padLeft + gIdx * groupW + (groupW - totalGroupBarsW) / 2;
          return (
            <g key={point.label}>
              {series.map((s, sIdx) => {
                const value = point[s.key];
                const barH = value > 0 ? Math.max(5, (value / maxVal) * plotH) : 2;
                const x = groupStart + sIdx * (innerBarW + gap);
                const y = padTop + plotH - barH;
                return (
                  <g key={s.key}>
                    <rect x={x} y={y} width={innerBarW} height={barH} rx={4} fill={s.color} />
                    {value > 0 && (
                      <text
                        x={x + innerBarW / 2}
                        y={y - 5}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="700"
                        fill="#1e293b"
                        fontFamily="DashboardPoppins, sans-serif"
                      >
                        {value}
                      </text>
                    )}
                  </g>
                );
              })}
              <text
                x={padLeft + gIdx * groupW + groupW / 2}
                y={padTop + plotH + 22}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#475569"
                fontFamily="DashboardPoppins, sans-serif"
              >
                {point.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function readTabFromSearch(): MgmtTab {
  const tab = new URLSearchParams(window.location.search).get("tab");
  if (tab === "progress") return "progress";
  if (tab === "candidate-progress") return "candidate-progress";
  if (tab === "total-users") return "total-users";
  return "accounts";
}

function statusPillClass(status: string): string {
  return `mgmt-status-pill is-${status.toLowerCase()}`;
}

export default function ManagementDashboard() {
  const [authenticated, setAuthenticated] = useState<boolean>(() => isManagementSessionActive());
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [activeTab, setActiveTab] = useState<MgmtTab>(() => readTabFromSearch());
  const [accounts, setAccounts] = useState<ManagedAccount[]>(() => readManagedAccounts());
  const [syncingAccounts, setSyncingAccounts] = useState(false);
  const [banner, setBanner] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [enteringId, setEnteringId] = useState("");

  // Modals state
  const [modal, setModal] = useState<ModalState>(null);
  const [modalError, setModalError] = useState("");
  const [modalBusy, setModalBusy] = useState(false);
  const [showModalPw, setShowModalPw] = useState(false);
  const [modalCaptchaToken, setModalCaptchaToken] = useState("");
  const [modalCaptchaAttempt, setModalCaptchaAttempt] = useState(0);

  // Create Candidate fields
  const [candName, setCandName] = useState("");
  const [candEmail, setCandEmail] = useState("");
  const [candPassword, setCandPassword] = useState("");
  const [candTerms, setCandTerms] = useState(false);
  const [candCvFile, setCandCvFile] = useState<File | null>(null);
  const [candCvStatus, setCandCvStatus] = useState("");
  const [candCvError, setCandCvError] = useState(false);
  const [candCvScanning, setCandCvScanning] = useState(false);
  const candCvDraft = useRef<CvDraft>({});
  const candCvVersion = useRef(0);

  // Create Company fields
  const [compName, setCompName] = useState("");
  const [compEmail, setCompEmail] = useState("");
  const [compPassword, setCompPassword] = useState("");
  const [compTerms, setCompTerms] = useState(false);

  // Import fields
  const [importEmail, setImportEmail] = useState("");
  const [importPassword, setImportPassword] = useState("");

  // Progress state
  const [selectedCompanyEmail, setSelectedCompanyEmail] = useState("");
  const [companyReport, setCompanyReport] = useState<CompanyProgressReport | null>(null);
  const [companyLoading, setCompanyLoading] = useState(false);
  const [companyError, setCompanyError] = useState("");
  const [companyCaptchaNeeded, setCompanyCaptchaNeeded] = useState(false);
  const [companyCaptchaAttempt, setCompanyCaptchaAttempt] = useState(0);

  const [selectedCandidateEmail, setSelectedCandidateEmail] = useState("");
  const [candidateReport, setCandidateReport] = useState<CandidateProgressReport | null>(null);
  const [candidateLoading, setCandidateLoading] = useState(false);
  const [candidateError, setCandidateError] = useState("");
  const [candidateCaptchaNeeded, setCandidateCaptchaNeeded] = useState(false);
  const [candidateCaptchaAttempt, setCandidateCaptchaAttempt] = useState(0);

  // Total Users directory state
  const [directory, setDirectory] = useState<PortalUsersDirectoryResult | null>(null);
  const [directorySummary, setDirectorySummary] = useState(readDirectorySummary);
  const [directoryLoading, setDirectoryLoading] = useState(true);
  const [directoryError, setDirectoryError] = useState("");
  const [userFilter, setUserFilter] = useState<"all" | "company" | "candidate">("all");
  const [userSearch, setUserSearch] = useState("");

  const mobileMenuRef = useRef<HTMLDetailsElement>(null);
  const sidebarNavRef = useRef<HTMLElement>(null);
  const sidebarIndicatorRef = useRef<HTMLSpanElement>(null);

  const companyAccounts = useMemo(
    () => accounts.filter((acc) => acc.type === "company"),
    [accounts],
  );
  const candidateAccounts = useMemo(
    () => accounts.filter((acc) => acc.type === "candidate"),
    [accounts],
  );

  const effectiveDirectory = useMemo<PortalUsersDirectoryResult>(
    () =>
      directory || {
        source: "portal",
        stats: directorySummary?.stats || { total: 0, companies: 0, candidates: 0 },
        users: [],
      },
    [directory, directorySummary],
  );
  const hasDirectoryCounts = directory !== null || directorySummary !== null;

  const filteredDirectoryUsers = useMemo(() => {
    const base =
      userFilter === "all"
        ? effectiveDirectory.users
        : effectiveDirectory.users.filter((u) => u.type === userFilter);
    const query = userSearch.trim().toLowerCase();
    if (!query) return base;
    const tokens = query.split(/\s+/).filter(Boolean);
    const scored = base
      .map((user) => {
        const nameLower = user.name.toLowerCase();
        const emailLower = user.email.toLowerCase();
        const cityLower = user.city.toLowerCase();
        const typeText = user.type === "company" ? "company employer" : "candidate employee";
        const haystack = `${nameLower} ${emailLower} ${cityLower} ${typeText}`;
        if (!tokens.every((tok) => haystack.includes(tok))) return null;

        let score = 3;
        if (emailLower === query || nameLower === query) score = 0;
        else if (nameLower.startsWith(query) || emailLower.startsWith(query)) score = 1;
        else if (
          nameLower.split(/\s+/).some((word) => word.startsWith(tokens[0])) ||
          emailLower.split(/[.@_-]/).some((part) => part.startsWith(tokens[0]))
        ) {
          score = 2;
        }
        return { user, score };
      })
      .filter((entry): entry is { user: (typeof base)[number]; score: number } => entry !== null);

    scored.sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      return (b.user.createdAt || "").localeCompare(a.user.createdAt || "");
    });
    return scored.map((entry) => entry.user);
  }, [effectiveDirectory.users, userFilter, userSearch]);

  async function loadUsersDirectory() {
    setDirectoryLoading(true);
    setDirectoryError("");
    try {
      const result = await fetchPortalUsersDirectory();
      setDirectory(result);
      setDirectorySummary(saveDirectorySummary(result));
    } catch (error) {
      if (error instanceof ManagementSessionExpiredError) {
        setAuthenticated(false);
        setLoginError("Your session expired. Please log in again.");
        return;
      }
      setDirectoryError(
        error instanceof Error ? error.message : "Could not load portal users directory.",
      );
    } finally {
      setDirectoryLoading(false);
    }
  }

  useEffect(() => {
    if (authenticated && activeTab === "total-users") {
      void loadUsersDirectory();
    }
  }, [authenticated, activeTab]);

  useEffect(() => {
    const onPop = () => setActiveTab(readTabFromSearch());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  async function refreshAccountsFromServer(silent = true) {
    setSyncingAccounts(true);
    try {
      const { accounts: synced, synced: ok } = await syncManagedAccountsFromServer();
      setAccounts(synced);
      if (!silent) {
        setBanner({
          kind: ok ? "success" : "error",
          text: ok
            ? `Accounts synced from server (${synced.length} total).`
            : "Server sync is temporarily unavailable. Showing locally cached accounts.",
        });
      }
    } catch (error) {
      if (error instanceof ManagementSessionExpiredError) {
        setAuthenticated(false);
        setLoginError("Your session expired. Please log in again.");
        return;
      }
      if (!silent) {
        setBanner({
          kind: "error",
          text: error instanceof Error ? error.message : "Could not sync accounts from server.",
        });
      }
    } finally {
      setSyncingAccounts(false);
    }
  }

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    void (async () => {
      await syncActiveBrowserSessionToManagedAccounts();
      if (!active) return;
      await refreshAccountsFromServer(true);
    })();
    const onFocus = () => {
      void refreshAccountsFromServer(true);
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") void refreshAccountsFromServer(true);
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [authenticated]);

  useLayoutEffect(() => {
    const nav = sidebarNavRef.current;
    const indicator = sidebarIndicatorRef.current;
    if (!authenticated || !nav || !indicator || window.innerWidth <= 800) {
      if (indicator) indicator.dataset.positioned = "false";
      return;
    }
    const active = nav.querySelector<HTMLButtonElement>('button[aria-current="page"]');
    if (!active) {
      indicator.dataset.positioned = "false";
      return;
    }
    const update = () => {
      const firstPosition = indicator.dataset.positioned !== "true";
      if (firstPosition) indicator.style.transition = "none";
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.height = `${active.offsetHeight}px`;
      indicator.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
      indicator.style.visibility = "visible";
      if (firstPosition) {
        indicator.getBoundingClientRect();
        indicator.dataset.positioned = "true";
        indicator.style.transition = "";
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [authenticated, activeTab]);

  function switchTab(next: MgmtTab) {
    setActiveTab(next);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    history.replaceState({}, "", url.pathname + url.search);
    if (mobileMenuRef.current) mobileMenuRef.current.open = false;
    if (authenticated) void refreshAccountsFromServer(true);
  }

  async function handleManagerLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loginBusy) return;
    setLoginBusy(true);
    setLoginError("");
    try {
      const result = await loginManagementSession(loginEmail, loginPassword);
      if (!result.ok) {
        setLoginError("Invalid email or password.");
        return;
      }
      setLoginPassword("");
      setAccounts(result.accounts);
      setAuthenticated(true);
      if (!result.synced) {
        setBanner({
          kind: "error",
          text: "Logged in locally. Server sync endpoint is unreachable right now.",
        });
      }
    } finally {
      setLoginBusy(false);
    }
  }

  function handleSignOut() {
    setManagementSession(false);
    setAuthenticated(false);
    setLoginEmail("");
    setLoginPassword("");
    setCompanyReport(null);
    setCandidateReport(null);
    setSelectedCompanyEmail("");
    setSelectedCandidateEmail("");
    setDirectory(null);
    setUserFilter("all");
    setUserSearch("");
  }

  function resetModalCaptcha() {
    setModalCaptchaToken("");
    setModalCaptchaAttempt((n) => n + 1);
  }

  function resetModalForms() {
    setModalError("");
    setModalBusy(false);
    setShowModalPw(false);
    resetModalCaptcha();
    setCandName("");
    setCandEmail("");
    setCandPassword("");
    setCandTerms(false);
    setCandCvFile(null);
    setCandCvStatus("");
    setCandCvError(false);
    setCandCvScanning(false);
    candCvDraft.current = {};
    candCvVersion.current += 1;
    setCompName("");
    setCompEmail("");
    setCompPassword("");
    setCompTerms(false);
    setImportEmail("");
    setImportPassword("");
  }

  function openModal(next: ModalState) {
    resetModalForms();
    setModal(next);
  }

  function closeModal() {
    if (modalBusy) return;
    resetModalForms();
    setModal(null);
  }

  async function handleCandidateCvSelect(file?: File) {
    if (!file) return;
    const version = ++candCvVersion.current;
    candCvDraft.current = {};
    setCandCvError(false);
    setCandCvStatus("");
    if (!/\.(pdf|docx)$/i.test(file.name) || file.size === 0 || file.size > 4 * 1024 * 1024) {
      setCandCvFile(null);
      setCandCvError(true);
      setCandCvStatus("Upload a readable PDF or DOCX CV (max 4 MB).");
      return;
    }
    setCandCvFile(file);
    setCandCvScanning(true);
    setCandCvStatus("Reading CV...");
    try {
      const [
        text,
        [{ parseCvText }, { applyExecutiveProfile }, { extractCvSections }, { profileCities }],
      ] = await Promise.all([
        readCvText(file, (msg) => {
          if (version === candCvVersion.current) setCandCvStatus(msg);
        }),
        Promise.all([
          import("./cv-profile-parser"),
          import("./cv-executive-profile"),
          import("./cv-extra-sections"),
          import("./personal-details"),
        ]),
      ]);
      if (version !== candCvVersion.current) return;
      if (text.trim().length >= 20) {
        const extracted = parseCvText(text, profileCities, true);
        const sections = applyExecutiveProfile(text, extracted, extractCvSections(text));
        if (sections.length) extracted.cvSections = JSON.stringify(sections);
        candCvDraft.current = { ...extracted, cvFetched: "true" };
        if (!candName.trim() && extracted.fullName) setCandName(String(extracted.fullName));
        if (!candEmail.trim() && extracted.email) setCandEmail(String(extracted.email));
        setCandCvStatus("CV scanned successfully.");
      } else {
        setCandCvStatus("CV attached (manual profile details can be completed after login).");
      }
    } catch {
      if (version === candCvVersion.current) {
        setCandCvStatus("CV attached (auto-scan skipped).");
      }
    } finally {
      if (version === candCvVersion.current) setCandCvScanning(false);
    }
  }

  async function handleCreateCandidate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (modalBusy || candCvScanning) return;
    setModalError("");
    if (!candName.trim()) {
      setModalError("Please enter the candidate's full name.");
      return;
    }
    if (!candEmail.trim()) {
      setModalError("Please enter a valid email address.");
      return;
    }
    if (candPassword.length < 6) {
      setModalError("Password must be at least 6 characters.");
      return;
    }
    if (!candTerms) {
      setModalError("Please accept the Terms & Conditions before creating the account.");
      return;
    }
    if (captchaEnabled && !modalCaptchaToken) {
      setModalError("Please complete the security verification.");
      return;
    }
    setModalBusy(true);
    try {
      const created = await createManagedCandidate({
        fullName: candName,
        email: candEmail,
        password: candPassword,
        cvFile: candCvFile,
        cvDraft: candCvDraft.current,
        captchaToken: modalCaptchaToken,
      });
      setAccounts(readManagedAccounts());
      resetModalCaptcha();
      setModal({ kind: "success", account: created });
    } catch (error) {
      resetModalCaptcha();
      setModalError(error instanceof Error ? error.message : "Could not create candidate account.");
    } finally {
      setModalBusy(false);
    }
  }

  async function handleCreateCompany(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (modalBusy) return;
    setModalError("");
    if (!compName.trim()) {
      setModalError("Please enter the company name.");
      return;
    }
    if (!compEmail.trim()) {
      setModalError("Please enter a valid email address.");
      return;
    }
    if (compPassword.length < 6) {
      setModalError("Password must be at least 6 characters.");
      return;
    }
    if (!compTerms) {
      setModalError("Please accept the Terms & Conditions before creating the account.");
      return;
    }
    if (captchaEnabled && !modalCaptchaToken) {
      setModalError("Please complete the security verification.");
      return;
    }
    setModalBusy(true);
    try {
      const created = await createManagedCompany({
        companyName: compName,
        email: compEmail,
        password: compPassword,
        captchaToken: modalCaptchaToken,
      });
      setAccounts(readManagedAccounts());
      resetModalCaptcha();
      setModal({ kind: "success", account: created });
    } catch (error) {
      resetModalCaptcha();
      setModalError(error instanceof Error ? error.message : "Could not create company account.");
    } finally {
      setModalBusy(false);
    }
  }

  async function handleImportAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (modalBusy) return;
    setModalError("");
    if (!importEmail.trim() || !importPassword) {
      setModalError("Please enter both email and password.");
      return;
    }
    if (captchaEnabled && !modalCaptchaToken) {
      setModalError("Please complete the security verification.");
      return;
    }
    setModalBusy(true);
    try {
      const imported = await importManagedAccount({
        email: importEmail,
        password: importPassword,
        captchaToken: modalCaptchaToken,
      });
      setAccounts(readManagedAccounts());
      resetModalCaptcha();
      setModal(null);
      setBanner({
        kind: "success",
        text: `Imported ${imported.type === "company" ? "Company" : "Candidate"} account: ${imported.email}`,
      });
    } catch (error) {
      resetModalCaptcha();
      setModalError(error instanceof Error ? error.message : "Invalid email or password.");
    } finally {
      setModalBusy(false);
    }
  }

  async function handleEnterAccount(account: ManagedAccount, captchaToken?: string) {
    if (enteringId) return;
    setEnteringId(account.id);
    setBanner(null);
    try {
      await enterManagedAccount(account, captchaToken);
    } catch (error) {
      if (error instanceof CaptchaRequiredError) {
        openModal({ kind: "verify-enter", account });
        return;
      }
      setBanner({
        kind: "error",
        text: error instanceof Error ? error.message : "Unable to enter account dashboard.",
      });
    } finally {
      setEnteringId("");
    }
  }

  async function handleVerifyEnter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (modalBusy || modal?.kind !== "verify-enter") return;
    setModalError("");
    if (captchaEnabled && !modalCaptchaToken) {
      setModalError("Please complete the security verification.");
      return;
    }
    setModalBusy(true);
    try {
      await enterManagedAccount(modal.account, modalCaptchaToken);
      setAccounts(readManagedAccounts());
      resetModalCaptcha();
      setModal(null);
    } catch (error) {
      resetModalCaptcha();
      setModalError(
        error instanceof Error ? error.message : "Unable to verify and enter this account.",
      );
    } finally {
      setModalBusy(false);
    }
  }

  async function confirmDeleteAccount(account: ManagedAccount) {
    if (modalBusy) return;
    setModalBusy(true);
    setModalError("");
    try {
      const next = await deleteManagedAccount(account);
      setAccounts(next);
      if (selectedCompanyEmail === account.email) {
        setSelectedCompanyEmail("");
        setCompanyReport(null);
      }
      if (selectedCandidateEmail === account.email) {
        setSelectedCandidateEmail("");
        setCandidateReport(null);
      }
      setModal(null);
      setBanner({
        kind: "success",
        text: `Deleted ${account.email} from your Management Dashboard.`,
      });
    } catch (error) {
      setModalError(error instanceof Error ? error.message : "Could not delete this account.");
    } finally {
      setModalBusy(false);
    }
  }

  async function loadCompanyReport(emailValue: string, captchaToken?: string) {
    setSelectedCompanyEmail(emailValue);
    setCompanyError("");
    setCompanyCaptchaNeeded(false);
    if (!emailValue) {
      setCompanyReport(null);
      return;
    }
    const account = companyAccounts.find((acc) => acc.email === emailValue);
    if (!account) {
      setCompanyReport(null);
      return;
    }
    setCompanyLoading(true);
    try {
      const report = await fetchCompanyProgress(account, captchaToken);
      setAccounts(readManagedAccounts());
      setCompanyReport(report);
    } catch (error) {
      setCompanyReport(null);
      if (error instanceof CaptchaRequiredError) {
        setCompanyCaptchaNeeded(true);
        setCompanyCaptchaAttempt((n) => n + 1);
        return;
      }
      setCompanyError(error instanceof Error ? error.message : "Could not load company progress.");
    } finally {
      setCompanyLoading(false);
    }
  }

  async function loadCandidateReport(emailValue: string, captchaToken?: string) {
    setSelectedCandidateEmail(emailValue);
    setCandidateError("");
    setCandidateCaptchaNeeded(false);
    if (!emailValue) {
      setCandidateReport(null);
      return;
    }
    const account = candidateAccounts.find((acc) => acc.email === emailValue);
    if (!account) {
      setCandidateReport(null);
      return;
    }
    setCandidateLoading(true);
    try {
      const report = await fetchCandidateProgress(account, captchaToken);
      setAccounts(readManagedAccounts());
      setCandidateReport(report);
    } catch (error) {
      setCandidateReport(null);
      if (error instanceof CaptchaRequiredError) {
        setCandidateCaptchaNeeded(true);
        setCandidateCaptchaAttempt((n) => n + 1);
        return;
      }
      setCandidateError(
        error instanceof Error ? error.message : "Could not load candidate progress.",
      );
    } finally {
      setCandidateLoading(false);
    }
  }

  function formatDate(iso: string) {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  }

  if (!authenticated) {
    return (
      <main className="mgmt-auth-page">
        <section className="mgmt-auth-card" aria-labelledby="mgmt-login-heading">
          <a className="mgmt-auth-logo" href="/" aria-label="HRwala home">
            <img src="/assets/portal-account/dashboard-logo.png" alt="HRwala.net" />
          </a>
          <h1 id="mgmt-login-heading">Management Dashboard</h1>
          <p>Sign in with your manager credentials to manage accounts and track progress.</p>
          <form className="mgmt-auth-form" onSubmit={(e) => void handleManagerLogin(e)}>
            <label className="mgmt-auth-field">
              Email address
              <input
                type="email"
                required
                autoComplete="email"
                placeholder={MANAGER_EMAIL}
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </label>
            <label className="mgmt-auth-field">
              Password
              <span className="mgmt-password-wrap">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="mgmt-pw-toggle"
                  onClick={() => setShowLoginPassword((v) => !v)}
                >
                  {showLoginPassword ? "Hide" : "Show"}
                </button>
              </span>
            </label>
            {loginError && (
              <p className="mgmt-auth-error" role="alert">
                {loginError}
              </p>
            )}
            <button type="submit" className="mgmt-auth-submit" disabled={loginBusy}>
              {loginBusy ? "Signing in..." : "Log in"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  const activeTabLabel = SIDEBAR_TABS.find((t) => t.key === activeTab)?.label || "Accounts";

  return (
    <div
      className="candidate-dashboard employer-dashboard management-dashboard"
      data-dashboard-section={activeTab}
    >
      <div className="design-page dashboard-shared-header">
        <SiteHeader logoSrc="/assets/portal-account/dashboard-logo.png" />
      </div>

      <main className="dashboard-shell">
        <aside className="dashboard-sidebar">
          <h1>My Dashboard</h1>

          <details className="dashboard-mobile-navigation" ref={mobileMenuRef}>
            <summary>
              <span className="dashboard-menu-current">
                <strong>{activeTabLabel}</strong>
              </span>
              <svg
                className="dashboard-menu-chevron"
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <div className="dashboard-menu-panel">
              {SIDEBAR_TABS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={activeTab === item.key ? "is-active" : ""}
                  aria-current={activeTab === item.key ? "page" : undefined}
                  onClick={() => switchTab(item.key)}
                >
                  <span className="dashboard-nav-label">
                    <DashboardNavIcon item={item.label} />
                    <span>{item.label}</span>
                  </span>
                  {activeTab === item.key ? (
                    <span className="dashboard-menu-check" aria-hidden="true">
                      &#10003;
                    </span>
                  ) : null}
                </button>
              ))}
              <button type="button" className="mgmt-signout-btn" onClick={handleSignOut}>
                <span className="dashboard-nav-label">
                  <svg
                    className="dashboard-nav-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  <span>Sign out</span>
                </span>
              </button>
            </div>
          </details>

          <nav aria-label="Dashboard navigation" ref={sidebarNavRef}>
            <span
              className="dashboard-sidebar-indicator"
              ref={sidebarIndicatorRef}
              aria-hidden="true"
            />
            {SIDEBAR_TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={activeTab === item.key ? "is-active" : ""}
                aria-current={activeTab === item.key ? "page" : undefined}
                onClick={() => switchTab(item.key)}
              >
                <span className="dashboard-nav-label">
                  <DashboardNavIcon item={item.label} />
                  <span>{item.label}</span>
                </span>
              </button>
            ))}
            <button type="button" className="mgmt-signout-btn" onClick={handleSignOut}>
              <span className="dashboard-nav-label">
                <svg
                  className="dashboard-nav-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span>Sign out</span>
              </span>
            </button>
          </nav>
        </aside>

        <section className="dashboard-content-transition" aria-live="polite">
          {banner && (
            <div
              className={`mgmt-banner is-${banner.kind}`}
              role={banner.kind === "error" ? "alert" : "status"}
              style={{ marginBottom: 14 }}
            >
              <span>{banner.text}</span>
              <button type="button" aria-label="Dismiss message" onClick={() => setBanner(null)}>
                &times;
              </button>
            </div>
          )}

          {activeTab === "accounts" && (
            <div className="mgmt-section">
              <header className="mgmt-head">
                <h2>
                  Accounts <span className="mgmt-total-pill">Total: {accounts.length}</span>
                </h2>
                <div className="mgmt-head-actions">
                  <button
                    type="button"
                    className="mgmt-btn-outline"
                    disabled={syncingAccounts}
                    onClick={() => void refreshAccountsFromServer(false)}
                  >
                    {syncingAccounts ? "Syncing..." : "Sync"}
                  </button>
                  <button
                    type="button"
                    className="mgmt-btn-gold"
                    onClick={() => openModal({ kind: "import" })}
                  >
                    Import
                  </button>
                  <button
                    type="button"
                    className="mgmt-btn-primary"
                    onClick={() => openModal({ kind: "choice" })}
                  >
                    Create
                  </button>
                </div>
              </header>

              <div className="mgmt-accounts-col-head" aria-hidden="true">
                <span>Email</span>
                <span className="is-center">Type</span>
                <span className="is-right">Action</span>
              </div>

              {accounts.length === 0 ? (
                <div className="mgmt-empty">
                  <h3>{syncingAccounts ? "Syncing accounts..." : "No accounts added yet"}</h3>
                  <p>
                    {syncingAccounts
                      ? "Loading your synced accounts from the server."
                      : "Click Create to register a new Candidate or Company account, or Import to add an existing account."}
                  </p>
                  <div className="mgmt-head-actions" style={{ justifyContent: "center" }}>
                    <button
                      type="button"
                      className="mgmt-btn-gold"
                      onClick={() => openModal({ kind: "import" })}
                    >
                      Import
                    </button>
                    <button
                      type="button"
                      className="mgmt-btn-primary"
                      onClick={() => openModal({ kind: "choice" })}
                    >
                      Create
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mgmt-accounts-table">
                  {accounts.map((acc) => (
                    <article className="mgmt-account-row" key={acc.id}>
                      <div className="mgmt-account-email">
                        <strong title={acc.email}>{acc.email}</strong>
                        {acc.name && acc.name !== acc.email && <span>{acc.name}</span>}
                      </div>
                      <div className="mgmt-account-type-cell">
                        <span className={`mgmt-type-badge is-${acc.type}`}>
                          {acc.type === "company" ? "Company" : "Candidate"}
                        </span>
                      </div>
                      <div className="mgmt-account-action-cell">
                        <button
                          type="button"
                          className="mgmt-enter-btn"
                          disabled={enteringId === acc.id}
                          onClick={() => void handleEnterAccount(acc)}
                        >
                          {enteringId === acc.id ? "Entering..." : "Enter"}
                        </button>
                        <button
                          type="button"
                          className="mgmt-delete-btn"
                          disabled={enteringId === acc.id}
                          title={`Delete ${acc.email}`}
                          aria-label={`Delete ${acc.email}`}
                          onClick={() => openModal({ kind: "delete-confirm", account: acc })}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width="15"
                            height="15"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                          </svg>
                          <span>Delete</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "progress" && (
            <div className="mgmt-section">
              <header className="mgmt-head">
                <h2>Company Progress</h2>
              </header>

              <div className="mgmt-selector-bar">
                <div className="mgmt-selector-field">
                  <label htmlFor="mgmt-company-select">Select Account</label>
                  <SearchableSelect
                    label="Select Company Account"
                    value={selectedCompanyEmail}
                    onChange={(val) => void loadCompanyReport(val)}
                    options={companyAccounts.map((acc) => ({
                      value: acc.email,
                      label:
                        acc.name && acc.name !== acc.email
                          ? `${acc.name} (${acc.email})`
                          : acc.email,
                    }))}
                    placeholder="Select account"
                    allowCustom={false}
                    allowEmptyOption="Select account"
                    portalMenu
                  />
                </div>
                {selectedCompanyEmail && (
                  <button
                    type="button"
                    className="mgmt-btn-outline"
                    disabled={companyLoading}
                    onClick={() => void loadCompanyReport(selectedCompanyEmail)}
                  >
                    {companyLoading ? "Refreshing..." : "Refresh"}
                  </button>
                )}
              </div>

              {companyError && (
                <div className="mgmt-banner is-error" role="alert">
                  <span>{companyError}</span>
                </div>
              )}

              {companyCaptchaNeeded && selectedCompanyEmail ? (
                <div className="mgmt-captcha-box">
                  <h3>Security Verification Required</h3>
                  <p>
                    Complete the verification below to load live progress for{" "}
                    <strong>{selectedCompanyEmail}</strong>.
                  </p>
                  <AuthCaptcha
                    key={`company-progress:${selectedCompanyEmail}:${companyCaptchaAttempt}`}
                    onToken={(token) => {
                      if (token) void loadCompanyReport(selectedCompanyEmail, token);
                    }}
                  />
                </div>
              ) : !selectedCompanyEmail ? (
                <div className="mgmt-empty">
                  <h3>Select a company account</h3>
                  <p>
                    {companyAccounts.length === 0
                      ? "No company accounts have been created or imported yet. Add a company in the Accounts tab first."
                      : "Choose a company account from Select Account above to view its full progress report and graphs."}
                  </p>
                  {companyAccounts.length === 0 && (
                    <button
                      type="button"
                      className="mgmt-btn-primary"
                      onClick={() => switchTab("accounts")}
                    >
                      Go to Accounts
                    </button>
                  )}
                </div>
              ) : companyLoading && !companyReport ? (
                <div className="mgmt-empty" role="status">
                  <h3>Loading company progress...</h3>
                  <p>Fetching live jobs, candidates, shortlisted, interviews, and messages.</p>
                </div>
              ) : companyReport ? (
                <>
                  <div className="mgmt-kpi-grid">
                    <div className="mgmt-kpi-card">
                      <span>Jobs Posted</span>
                      <strong>{companyReport.totalJobs}</strong>
                      <small>
                        {companyReport.openJobs} Open · {companyReport.closedJobs} Closed
                      </small>
                    </div>
                    <div className="mgmt-kpi-card is-gold">
                      <span>Total Candidates</span>
                      <strong>{companyReport.totalCandidates}</strong>
                      <small>
                        {companyReport.viewed} Viewed · {companyReport.applied} New
                      </small>
                    </div>
                    <div className="mgmt-kpi-card is-purple">
                      <span>Shortlisted</span>
                      <strong>{companyReport.shortlisted}</strong>
                      <small>Candidates shortlisted</small>
                    </div>
                    <div className="mgmt-kpi-card is-orange">
                      <span>Interviews</span>
                      <strong>{companyReport.interviewed}</strong>
                      <small>Candidates interviewed</small>
                    </div>
                    <div className="mgmt-kpi-card">
                      <span>Messages</span>
                      <strong>{companyReport.totalMessages}</strong>
                      <small>{companyReport.activeConversations} active conversations</small>
                    </div>
                    <div className="mgmt-kpi-card is-green">
                      <span>Hired</span>
                      <strong>{companyReport.hired}</strong>
                      <small>{companyReport.rejected} Rejected</small>
                    </div>
                  </div>

                  <div className="mgmt-charts-grid">
                    <PipelineBarChart
                      title="Recruitment Overview"
                      data={[
                        { label: "Jobs", value: companyReport.totalJobs, color: "#0144ab" },
                        {
                          label: "Candidates",
                          value: companyReport.totalCandidates,
                          color: "#2563eb",
                        },
                        {
                          label: "Shortlisted",
                          value: companyReport.shortlisted,
                          color: "#7e22ce",
                        },
                        { label: "Interviews", value: companyReport.interviewed, color: "#ea580c" },
                        { label: "Hired", value: companyReport.hired, color: "#15803d" },
                        { label: "Messages", value: companyReport.totalMessages, color: "#f6ac04" },
                      ]}
                    />
                    <StatusDonutChart
                      title="Candidate Status Breakdown"
                      centerLabel="Candidates"
                      centerValue={companyReport.totalCandidates}
                      segments={[
                        { label: "Applied", value: companyReport.applied, color: "#dc2626" },
                        { label: "Viewed", value: companyReport.viewed, color: "#0144ab" },
                        {
                          label: "Shortlisted",
                          value: companyReport.shortlisted,
                          color: "#7e22ce",
                        },
                        {
                          label: "Interviewed",
                          value: companyReport.interviewed,
                          color: "#ea580c",
                        },
                        { label: "Hired", value: companyReport.hired, color: "#15803d" },
                        { label: "Rejected", value: companyReport.rejected, color: "#64748b" },
                      ]}
                    />
                    <MonthlyTrendChart
                      title="Last 6 Months Activity"
                      points={companyReport.monthlyActivity}
                      includeJobs
                    />
                  </div>

                  <div className="mgmt-data-card">
                    <h3>Job-wise Breakdown ({companyReport.jobBreakdown.length})</h3>
                    {companyReport.jobBreakdown.length === 0 ? (
                      <p style={{ margin: 0, color: "#64748b", fontSize: 13.5 }}>
                        No jobs posted by this company yet.
                      </p>
                    ) : (
                      <table className="mgmt-data-table">
                        <thead>
                          <tr>
                            <th>Job Title</th>
                            <th>Status</th>
                            <th>Candidates</th>
                            <th>Shortlisted</th>
                            <th>Interviews</th>
                            <th>Messages</th>
                          </tr>
                        </thead>
                        <tbody>
                          {companyReport.jobBreakdown.map((job) => (
                            <tr key={job.id}>
                              <td>
                                <strong>{job.title}</strong>
                                <div style={{ fontSize: 11.5, color: "#64748b" }}>
                                  {job.location} · {formatDate(job.createdAt)}
                                </div>
                              </td>
                              <td>
                                <span className={statusPillClass(job.status)}>{job.status}</span>
                              </td>
                              <td>{job.candidates}</td>
                              <td>{job.shortlisted}</td>
                              <td>{job.interviewed}</td>
                              <td>{job.messages}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          )}

          {activeTab === "candidate-progress" && (
            <div className="mgmt-section">
              <header className="mgmt-head">
                <h2>Candidate Progress</h2>
              </header>

              <div className="mgmt-selector-bar">
                <div className="mgmt-selector-field">
                  <label htmlFor="mgmt-candidate-select">Select Account</label>
                  <SearchableSelect
                    label="Select Candidate Account"
                    value={selectedCandidateEmail}
                    onChange={(val) => void loadCandidateReport(val)}
                    options={candidateAccounts.map((acc) => ({
                      value: acc.email,
                      label:
                        acc.name && acc.name !== acc.email
                          ? `${acc.name} (${acc.email})`
                          : acc.email,
                    }))}
                    placeholder="Select account"
                    allowCustom={false}
                    allowEmptyOption="Select account"
                    portalMenu
                  />
                </div>
                {selectedCandidateEmail && (
                  <button
                    type="button"
                    className="mgmt-btn-outline"
                    disabled={candidateLoading}
                    onClick={() => void loadCandidateReport(selectedCandidateEmail)}
                  >
                    {candidateLoading ? "Refreshing..." : "Refresh"}
                  </button>
                )}
              </div>

              {candidateError && (
                <div className="mgmt-banner is-error" role="alert">
                  <span>{candidateError}</span>
                </div>
              )}

              {candidateCaptchaNeeded && selectedCandidateEmail ? (
                <div className="mgmt-captcha-box">
                  <h3>Security Verification Required</h3>
                  <p>
                    Complete the verification below to load live progress for{" "}
                    <strong>{selectedCandidateEmail}</strong>.
                  </p>
                  <AuthCaptcha
                    key={`candidate-progress:${selectedCandidateEmail}:${candidateCaptchaAttempt}`}
                    onToken={(token) => {
                      if (token) void loadCandidateReport(selectedCandidateEmail, token);
                    }}
                  />
                </div>
              ) : !selectedCandidateEmail ? (
                <div className="mgmt-empty">
                  <h3>Select a candidate account</h3>
                  <p>
                    {candidateAccounts.length === 0
                      ? "No candidate accounts have been created or imported yet. Add a candidate in the Accounts tab first."
                      : "Choose a candidate account from Select Account above to view their full progress report and graphs."}
                  </p>
                  {candidateAccounts.length === 0 && (
                    <button
                      type="button"
                      className="mgmt-btn-primary"
                      onClick={() => switchTab("accounts")}
                    >
                      Go to Accounts
                    </button>
                  )}
                </div>
              ) : candidateLoading && !candidateReport ? (
                <div className="mgmt-empty" role="status">
                  <h3>Loading candidate progress...</h3>
                  <p>Fetching live applications, shortlisted, interviews, and messages.</p>
                </div>
              ) : candidateReport ? (
                <>
                  <div className="mgmt-kpi-grid">
                    <div className="mgmt-kpi-card">
                      <span>Jobs Applied</span>
                      <strong>{candidateReport.totalApplied}</strong>
                      <small>{candidateReport.applied} awaiting review</small>
                    </div>
                    <div className="mgmt-kpi-card is-gold">
                      <span>Viewed</span>
                      <strong>{candidateReport.viewed}</strong>
                      <small>Applications reviewed</small>
                    </div>
                    <div className="mgmt-kpi-card is-purple">
                      <span>Shortlisted</span>
                      <strong>{candidateReport.shortlisted}</strong>
                      <small>Shortlisted by employers</small>
                    </div>
                    <div className="mgmt-kpi-card is-orange">
                      <span>Interviews</span>
                      <strong>{candidateReport.interviewed}</strong>
                      <small>Interview invitations/completed</small>
                    </div>
                    <div className="mgmt-kpi-card">
                      <span>Messages</span>
                      <strong>{candidateReport.totalMessages}</strong>
                      <small>{candidateReport.activeConversations} active conversations</small>
                    </div>
                    <div className="mgmt-kpi-card is-green">
                      <span>Hired</span>
                      <strong>{candidateReport.hired}</strong>
                      <small>
                        Profile: {candidateReport.profileComplete ? "Complete" : "Incomplete"}
                      </small>
                    </div>
                  </div>

                  <div className="mgmt-charts-grid">
                    <PipelineBarChart
                      title="Candidate Application Metrics"
                      data={[
                        { label: "Applied", value: candidateReport.totalApplied, color: "#0144ab" },
                        { label: "Viewed", value: candidateReport.viewed, color: "#2563eb" },
                        {
                          label: "Shortlisted",
                          value: candidateReport.shortlisted,
                          color: "#7e22ce",
                        },
                        {
                          label: "Interviews",
                          value: candidateReport.interviewed,
                          color: "#ea580c",
                        },
                        { label: "Hired", value: candidateReport.hired, color: "#15803d" },
                        {
                          label: "Messages",
                          value: candidateReport.totalMessages,
                          color: "#f6ac04",
                        },
                      ]}
                    />
                    <StatusDonutChart
                      title="Application Status Breakdown"
                      centerLabel="Applications"
                      centerValue={candidateReport.totalApplied}
                      segments={[
                        { label: "Applied", value: candidateReport.applied, color: "#dc2626" },
                        { label: "Viewed", value: candidateReport.viewed, color: "#0144ab" },
                        {
                          label: "Shortlisted",
                          value: candidateReport.shortlisted,
                          color: "#7e22ce",
                        },
                        {
                          label: "Interviewed",
                          value: candidateReport.interviewed,
                          color: "#ea580c",
                        },
                        { label: "Hired", value: candidateReport.hired, color: "#15803d" },
                        { label: "Rejected", value: candidateReport.rejected, color: "#64748b" },
                      ]}
                    />
                    <MonthlyTrendChart
                      title="Last 6 Months Activity"
                      points={candidateReport.monthlyActivity}
                      includeJobs={false}
                    />
                  </div>

                  <div className="mgmt-data-card">
                    <h3>Applications History ({candidateReport.applications.length})</h3>
                    {candidateReport.applications.length === 0 ? (
                      <p style={{ margin: 0, color: "#64748b", fontSize: 13.5 }}>
                        No applications submitted by this candidate yet.
                      </p>
                    ) : (
                      <table className="mgmt-data-table">
                        <thead>
                          <tr>
                            <th>Job Title</th>
                            <th>Company</th>
                            <th>Location</th>
                            <th>Applied Date</th>
                            <th>Messages</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {candidateReport.applications.map((app) => (
                            <tr key={app.id}>
                              <td>
                                <strong>{app.jobTitle}</strong>
                              </td>
                              <td>{app.companyName}</td>
                              <td>{app.location}</td>
                              <td>{formatDate(app.createdAt)}</td>
                              <td>{app.messages}</td>
                              <td>
                                <span className={statusPillClass(app.status)}>{app.status}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          )}

          {activeTab === "total-users" && (
            <div className="mgmt-section">
              <header className="mgmt-head">
                <h2>
                  Total Users{" "}
                  <span className="mgmt-total-pill">
                    {effectiveDirectory.source === "portal"
                      ? "Live Portal Directory"
                      : "Managed Accounts"}
                  </span>
                </h2>
                <div className="mgmt-head-actions">
                  <button
                    type="button"
                    className="mgmt-btn-outline"
                    disabled={directoryLoading}
                    onClick={() => void loadUsersDirectory()}
                  >
                    {directoryLoading ? "Refreshing..." : "Refresh"}
                  </button>
                </div>
              </header>

              {effectiveDirectory.source === "managed" && !directoryLoading && (
                <div className="mgmt-banner is-info" role="status">
                  <span>
                    Showing synced Management Dashboard accounts. Deploy{" "}
                    <code>npm run deploy:mgmt-users</code> to load all registered HRwala portal
                    users live.
                  </span>
                </div>
              )}

              {directoryError && (
                <div className="mgmt-banner is-error" role="alert">
                  <span>{directoryError}</span>
                </div>
              )}

              <div className="mgmt-user-filter-grid" role="tablist" aria-label="Filter users">
                <button
                  type="button"
                  role="tab"
                  aria-selected={userFilter === "all"}
                  className={`mgmt-user-filter-card${userFilter === "all" ? " is-active" : ""}`}
                  onClick={() => setUserFilter("all")}
                >
                  <span>Total Users</span>
                  <strong>{hasDirectoryCounts ? effectiveDirectory.stats.total : "\u2014"}</strong>
                  <small>All registered accounts</small>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={userFilter === "company"}
                  className={`mgmt-user-filter-card${userFilter === "company" ? " is-active" : ""}`}
                  onClick={() => setUserFilter("company")}
                >
                  <div className="mgmt-company-job-totals">
                    <div>
                      <span>Companies / Employers</span>
                      <strong>
                        {hasDirectoryCounts ? effectiveDirectory.stats.companies : "\u2014"}
                      </strong>
                    </div>
                    <div>
                      <span>Total Jobs</span>
                      <strong>{effectiveDirectory.stats.totalJobs ?? "\u2014"}</strong>
                    </div>
                  </div>
                  <small>Click to view all companies</small>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={userFilter === "candidate"}
                  className={`mgmt-user-filter-card${userFilter === "candidate" ? " is-active" : ""}`}
                  onClick={() => setUserFilter("candidate")}
                >
                  <span>Candidates</span>
                  <strong>
                    {hasDirectoryCounts ? effectiveDirectory.stats.candidates : "\u2014"}
                  </strong>
                  <small>Click to view all candidates</small>
                </button>
              </div>

              <div className="mgmt-user-search-bar">
                <div className="mgmt-user-search-input-wrap">
                  <svg
                    viewBox="0 0 24 24"
                    width="17"
                    height="17"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder={
                      userFilter === "company"
                        ? "Search company by name or email..."
                        : userFilter === "candidate"
                          ? "Search candidate by name or email..."
                          : "Search by name or email..."
                    }
                    aria-label="Search users by name or email"
                  />
                  {userSearch && (
                    <button
                      type="button"
                      className="mgmt-user-search-clear"
                      aria-label="Clear search"
                      onClick={() => setUserSearch("")}
                    >
                      &times;
                    </button>
                  )}
                </div>
                <span className="mgmt-user-count-pill">
                  {!directory ? (
                    directoryError ? (
                      "Users unavailable"
                    ) : (
                      "Loading users..."
                    )
                  ) : (
                    <>
                      Showing {filteredDirectoryUsers.length} of{" "}
                      {userFilter === "all"
                        ? effectiveDirectory.stats.total
                        : userFilter === "company"
                          ? effectiveDirectory.stats.companies
                          : effectiveDirectory.stats.candidates}
                    </>
                  )}
                </span>
              </div>

              <div
                className={`mgmt-users-col-head${userFilter === "company" ? " is-company" : ""}`}
                aria-hidden="true"
              >
                <span>Name</span>
                <span>Email</span>
                {userFilter === "company" && <span className="is-center">Jobs Posted</span>}
                <span className="is-center">Type</span>
                <span className="is-right">Registered</span>
              </div>

              {!directory && directoryError ? (
                <div className="mgmt-empty">
                  <h3>Users directory unavailable</h3>
                  <p>Please use Refresh to try again.</p>
                </div>
              ) : directoryLoading && !directory ? (
                <div className="mgmt-empty" role="status">
                  <h3>Loading users directory...</h3>
                  <p>Fetching registered companies and candidates.</p>
                </div>
              ) : filteredDirectoryUsers.length === 0 ? (
                <div className="mgmt-empty">
                  <h3>No matching accounts found</h3>
                  <p>
                    {userSearch.trim()
                      ? `No results matched "${userSearch.trim()}". Try searching with another name or email.`
                      : userFilter === "company"
                        ? "No company accounts found."
                        : userFilter === "candidate"
                          ? "No candidate accounts found."
                          : "No registered accounts available yet."}
                  </p>
                  {userSearch.trim() && (
                    <button
                      type="button"
                      className="mgmt-btn-outline"
                      onClick={() => setUserSearch("")}
                    >
                      Clear Search
                    </button>
                  )}
                </div>
              ) : (
                <div className="mgmt-accounts-table">
                  {filteredDirectoryUsers.map((user) => {
                    const hasJobCount = typeof user.jobsPosted === "number";
                    const postedCount = user.jobsPosted ?? 0;
                    const openCount = user.openJobs ?? 0;
                    const closedCount = Math.max(0, postedCount - openCount);
                    const jobsTitle = hasJobCount
                      ? postedCount > 0 && typeof user.openJobs === "number"
                        ? `${openCount} open, ${closedCount} closed`
                        : `${postedCount} ${postedCount === 1 ? "job" : "jobs"} posted`
                      : "Refresh to load job count";
                    return (
                      <article
                        className={`mgmt-user-row${userFilter === "company" ? " is-company" : ""}`}
                        key={`${user.type}-${user.id}`}
                      >
                        <div className="mgmt-account-email">
                          <strong title={user.name}>{user.name}</strong>
                          {user.city && <span>{user.city}</span>}
                        </div>
                        <div className="mgmt-user-email-cell" title={user.email}>
                          {user.email}
                        </div>
                        {userFilter === "company" && (
                          <div className="mgmt-user-jobs-cell" title={jobsTitle}>
                            <span className="mgmt-user-jobs-mobile-label">Jobs Posted:</span>
                            <span
                              className={`mgmt-jobs-count-pill${
                                hasJobCount && postedCount > 0 ? " has-jobs" : ""
                              }`}
                            >
                              {hasJobCount ? postedCount : "\u2014"}
                            </span>
                          </div>
                        )}
                        <div className="mgmt-account-type-cell">
                          <span className={`mgmt-type-badge is-${user.type}`}>
                            {user.type === "company" ? "Company" : "Candidate"}
                          </span>
                        </div>
                        <div className="mgmt-user-date-cell">{formatDate(user.createdAt)}</div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {modal && (
        <div className="mgmt-modal-backdrop" role="presentation" onClick={() => closeModal()}>
          <div
            className="mgmt-modal"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="mgmt-modal-close"
              aria-label="Close popup"
              onClick={() => closeModal()}
            >
              &times;
            </button>

            {modal.kind === "choice" && (
              <>
                <h3>Create Account</h3>
                <p className="mgmt-modal-subtitle">
                  Choose which type of account you want to create.
                </p>
                <div className="mgmt-choice-grid">
                  <button
                    type="button"
                    className="mgmt-choice-card"
                    onClick={() => openModal({ kind: "create-candidate" })}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M5 20a7 7 0 0 1 14 0" />
                    </svg>
                    Candidate
                    <span>Name, email, password &amp; CV</span>
                  </button>
                  <button
                    type="button"
                    className="mgmt-choice-card"
                    onClick={() => openModal({ kind: "create-company" })}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 21h18" />
                      <path d="M5 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16" />
                      <path d="M16 9h3a2 2 0 0 1 2 2v10" />
                    </svg>
                    Company
                    <span>Company name, email &amp; password</span>
                  </button>
                </div>
              </>
            )}

            {modal.kind === "create-candidate" && (
              <>
                <h3>Create Candidate Account</h3>
                <p className="mgmt-modal-subtitle">
                  Enter the candidate details below to register their account.
                </p>
                <form className="mgmt-modal-form" onSubmit={(e) => void handleCreateCandidate(e)}>
                  <label className="mgmt-auth-field">
                    Name
                    <input
                      type="text"
                      required
                      placeholder="Full name"
                      value={candName}
                      onChange={(e) => setCandName(e.target.value)}
                    />
                  </label>
                  <label className="mgmt-auth-field">
                    Email
                    <input
                      type="email"
                      required
                      placeholder="candidate@example.com"
                      value={candEmail}
                      onChange={(e) => setCandEmail(e.target.value)}
                    />
                  </label>
                  <label className="mgmt-auth-field">
                    Password
                    <span className="mgmt-password-wrap">
                      <input
                        type={showModalPw ? "text" : "password"}
                        required
                        placeholder="Create password"
                        value={candPassword}
                        onChange={(e) => setCandPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="mgmt-pw-toggle"
                        onClick={() => setShowModalPw((v) => !v)}
                      >
                        {showModalPw ? "Hide" : "Show"}
                      </button>
                    </span>
                  </label>
                  <div className="mgmt-cv-upload">
                    <label
                      style={{ fontSize: 13, fontWeight: 600, color: "#1f3352" }}
                      htmlFor="mgmt-candidate-cv"
                    >
                      CV (PDF or DOCX)
                    </label>
                    <input
                      id="mgmt-candidate-cv"
                      type="file"
                      accept=".pdf,.docx"
                      onChange={(e) => void handleCandidateCvSelect(e.target.files?.[0])}
                    />
                    {candCvStatus && (
                      <p className={`mgmt-cv-status${candCvError ? " is-error" : ""}`}>
                        {candCvStatus}
                      </p>
                    )}
                  </div>
                  <label className="mgmt-terms-check">
                    <input
                      type="checkbox"
                      checked={candTerms}
                      onChange={(e) => setCandTerms(e.target.checked)}
                    />
                    <span>
                      I agree to the{" "}
                      <a href="/terms" target="_blank" rel="noopener noreferrer">
                        Terms &amp; Conditions
                      </a>{" "}
                      and{" "}
                      <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
                        Privacy Policy
                      </a>
                      .
                    </span>
                  </label>
                  <AuthCaptcha
                    key={`create-candidate:${modalCaptchaAttempt}`}
                    onToken={setModalCaptchaToken}
                  />
                  {modalError && (
                    <p className="mgmt-auth-error" role="alert">
                      {modalError}
                    </p>
                  )}
                  <div className="mgmt-modal-actions">
                    <button
                      type="button"
                      className="mgmt-btn-outline"
                      onClick={() => openModal({ kind: "choice" })}
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="mgmt-btn-primary"
                      disabled={
                        modalBusy || candCvScanning || (captchaEnabled && !modalCaptchaToken)
                      }
                    >
                      {modalBusy ? "Creating..." : "Create"}
                    </button>
                  </div>
                </form>
              </>
            )}

            {modal.kind === "create-company" && (
              <>
                <h3>Create Company Account</h3>
                <p className="mgmt-modal-subtitle">
                  Enter the company details below to register their account.
                </p>
                <form className="mgmt-modal-form" onSubmit={(e) => void handleCreateCompany(e)}>
                  <label className="mgmt-auth-field">
                    Company Name
                    <input
                      type="text"
                      required
                      placeholder="Company name"
                      value={compName}
                      onChange={(e) => setCompName(e.target.value)}
                    />
                  </label>
                  <label className="mgmt-auth-field">
                    Email
                    <input
                      type="email"
                      required
                      placeholder="company@example.com"
                      value={compEmail}
                      onChange={(e) => setCompEmail(e.target.value)}
                    />
                  </label>
                  <label className="mgmt-auth-field">
                    Password
                    <span className="mgmt-password-wrap">
                      <input
                        type={showModalPw ? "text" : "password"}
                        required
                        placeholder="Create password"
                        value={compPassword}
                        onChange={(e) => setCompPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="mgmt-pw-toggle"
                        onClick={() => setShowModalPw((v) => !v)}
                      >
                        {showModalPw ? "Hide" : "Show"}
                      </button>
                    </span>
                  </label>
                  <label className="mgmt-terms-check">
                    <input
                      type="checkbox"
                      checked={compTerms}
                      onChange={(e) => setCompTerms(e.target.checked)}
                    />
                    <span>
                      I agree to the{" "}
                      <a href="/terms" target="_blank" rel="noopener noreferrer">
                        Terms &amp; Conditions
                      </a>{" "}
                      and{" "}
                      <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
                        Privacy Policy
                      </a>
                      .
                    </span>
                  </label>
                  <AuthCaptcha
                    key={`create-company:${modalCaptchaAttempt}`}
                    onToken={setModalCaptchaToken}
                  />
                  {modalError && (
                    <p className="mgmt-auth-error" role="alert">
                      {modalError}
                    </p>
                  )}
                  <div className="mgmt-modal-actions">
                    <button
                      type="button"
                      className="mgmt-btn-outline"
                      onClick={() => openModal({ kind: "choice" })}
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="mgmt-btn-primary"
                      disabled={modalBusy || (captchaEnabled && !modalCaptchaToken)}
                    >
                      {modalBusy ? "Creating..." : "Create"}
                    </button>
                  </div>
                </form>
              </>
            )}

            {modal.kind === "import" && (
              <>
                <h3>Import Account</h3>
                <p className="mgmt-modal-subtitle">
                  Sign in with an existing HRwala account email and password to add it to this
                  dashboard.
                </p>
                <form className="mgmt-modal-form" onSubmit={(e) => void handleImportAccount(e)}>
                  <label className="mgmt-auth-field">
                    Email
                    <input
                      type="email"
                      required
                      placeholder="account@example.com"
                      value={importEmail}
                      onChange={(e) => setImportEmail(e.target.value)}
                    />
                  </label>
                  <label className="mgmt-auth-field">
                    Password
                    <span className="mgmt-password-wrap">
                      <input
                        type={showModalPw ? "text" : "password"}
                        required
                        placeholder="Enter password"
                        value={importPassword}
                        onChange={(e) => setImportPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="mgmt-pw-toggle"
                        onClick={() => setShowModalPw((v) => !v)}
                      >
                        {showModalPw ? "Hide" : "Show"}
                      </button>
                    </span>
                  </label>
                  <AuthCaptcha
                    key={`import:${modalCaptchaAttempt}`}
                    onToken={setModalCaptchaToken}
                  />
                  {modalError && (
                    <p className="mgmt-auth-error" role="alert">
                      {modalError}
                    </p>
                  )}
                  <div className="mgmt-modal-actions">
                    <button type="button" className="mgmt-btn-outline" onClick={() => closeModal()}>
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="mgmt-btn-gold"
                      disabled={modalBusy || (captchaEnabled && !modalCaptchaToken)}
                    >
                      {modalBusy ? "Importing..." : "Import"}
                    </button>
                  </div>
                </form>
              </>
            )}

            {modal.kind === "verify-enter" && (
              <>
                <h3>Security Verification</h3>
                <p className="mgmt-modal-subtitle">
                  Complete the verification below to open <strong>{modal.account.email}</strong>.
                </p>
                <form className="mgmt-modal-form" onSubmit={(e) => void handleVerifyEnter(e)}>
                  <AuthCaptcha
                    key={`verify-enter:${modalCaptchaAttempt}`}
                    onToken={setModalCaptchaToken}
                  />
                  {modalError && (
                    <p className="mgmt-auth-error" role="alert">
                      {modalError}
                    </p>
                  )}
                  <div className="mgmt-modal-actions">
                    <button type="button" className="mgmt-btn-outline" onClick={() => closeModal()}>
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="mgmt-btn-primary"
                      disabled={modalBusy || (captchaEnabled && !modalCaptchaToken)}
                    >
                      {modalBusy ? "Verifying..." : "Verify & Enter"}
                    </button>
                  </div>
                </form>
              </>
            )}

            {modal.kind === "success" && (
              <div className="mgmt-success-box">
                <div className="mgmt-success-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h3>Your account is created successfully.</h3>
                <p className="mgmt-modal-subtitle" style={{ marginBottom: 8 }}>
                  The account has been added to your Accounts list.
                </p>
                <div className="mgmt-success-meta">
                  <span>{modal.account.email}</span>
                  <span className={`mgmt-type-badge is-${modal.account.type}`}>
                    {(modal.account.type as ManagedAccountType) === "company"
                      ? "Company"
                      : "Candidate"}
                  </span>
                </div>
                <div className="mgmt-modal-actions" style={{ justifyContent: "center" }}>
                  <button type="button" className="mgmt-btn-outline" onClick={() => closeModal()}>
                    Done
                  </button>
                  <button
                    type="button"
                    className="mgmt-btn-primary"
                    onClick={() => {
                      const target = modal.account;
                      closeModal();
                      void handleEnterAccount(target);
                    }}
                  >
                    Enter Account
                  </button>
                </div>
              </div>
            )}

            {modal.kind === "delete-confirm" && (
              <div className="mgmt-success-box">
                <div className="mgmt-danger-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6" />
                    <path d="M14 11v6" />
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                  </svg>
                </div>
                <h3>Delete Account</h3>
                <p className="mgmt-modal-subtitle" style={{ marginBottom: 8 }}>
                  Are you sure you want to delete this account from your Management Dashboard?
                </p>
                <div className="mgmt-success-meta">
                  <span>{modal.account.email}</span>
                  <span className={`mgmt-type-badge is-${modal.account.type}`}>
                    {(modal.account.type as ManagedAccountType) === "company"
                      ? "Company"
                      : "Candidate"}
                  </span>
                </div>
                {modalError && (
                  <p className="mgmt-auth-error" role="alert" style={{ marginTop: 12 }}>
                    {modalError}
                  </p>
                )}
                <div className="mgmt-modal-actions" style={{ justifyContent: "center" }}>
                  <button
                    type="button"
                    className="mgmt-btn-outline"
                    disabled={modalBusy}
                    onClick={() => closeModal()}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="mgmt-btn-danger"
                    disabled={modalBusy}
                    onClick={() => void confirmDeleteAccount(modal.account)}
                  >
                    {modalBusy ? "Deleting..." : "Delete Account"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
