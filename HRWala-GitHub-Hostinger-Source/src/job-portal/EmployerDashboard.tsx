import { resolveEmployerApplicationLink } from "./employer-application-link";
import { getVerifiedAuthUser, hasStoredAuthSession } from "./auth-session";
import { professionalCompanyOverview } from "./company-overview";
import ResponsibilitiesEditor, { richTextToPlainText } from "./ResponsibilitiesEditor";
import JobPreviewSheet from "./JobPreviewSheet";
import {
  jobFromRecord,
  updatePublishedJob,
  deletePublishedJob,
  readCachedEmployerJobs,
  readCachedRemoteApplications,
} from "./live-jobs";
import {
  publishJob,
  migrateLocalJobs,
  loadEmployerJobs,
  loadRemoteApplications,
  setPublishedJobStatus,
  setRemoteApplicationStatus,
} from "./live-jobs";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ChangeEvent,
} from "react";
import SiteHeader from "../SiteHeader";
import { isUnreadMessage } from "./message-read-state";
import { supabase, authStorageKey } from "../supabase";
import "./candidate-dashboard.css";
import "./employer-dashboard.css";
import {
  loadSelfCandidatePhoto,
  readApplications,
  subscribeApplications,
  type ApplicationStatus,
  type JobApplication,
} from "./applications";
import { verifyDashboardSessionRole } from "./auth-role";
import { validateRoleEmailSync } from "./email-validation";
import EmployerBannerModal from "./EmployerBannerModal";
import EmployerCandidates, { type JobFilterSelection } from "./EmployerCandidates";
import EmployerJobPost, {
  readEmployerJobs,
  writeEmployerJobs,
  type PostedJobRecord,
} from "./EmployerJobPost";
import EmployerJobs from "./EmployerJobs";
import EmployerProfile from "./EmployerProfile";
import EmployerSettings from "./EmployerSettings";
import CandidateMessages from "./CandidateMessages";
import DashboardHelpTab from "./DashboardHelpTab";
import DashboardFeedbackTab from "./DashboardFeedbackTab";
import MessageToast, { type IncomingMessageToast } from "./MessageToast";
import { readEmployerPrefs } from "./dashboard-prefs";
import {
  hasUnreadSupportReply,
  isSupportTicketUnread,
  loadUserSupportTickets,
  subscribeSupportUpdates,
} from "./support";
import {
  isRecentMessage,
  loadMessages,
  markMessageNotified,
  readNotifiedMessageIds,
  subscribeMessages,
} from "./messages";
import { formatInternationalPhone, countryCodeForPhone, profileCities } from "./personal-details";
import InternationalPhoneInput, { isValidInternationalPhone } from "./InternationalPhoneInput";
import {
  loadProfilePhoto,
  profilePhotoUrl,
  storeProfilePhoto,
  dataUrlToFile,
  normalizeSquareImage,
} from "./profile-photo";
import SquareImageEditor from "./SquareImageEditor";
import { loadOwnEmployerProfile, syncEmployerProfile } from "./live-employers";
import { listCandidateDirectory } from "./live-candidates";
import { notificationEnabled, playNotificationSound } from "./notifications";
import SearchableSelect from "./SearchableSelect";
import DashboardNavIcon from "./DashboardNavIcon";

import TeamNotifications, { useTeamNotifications } from "./TeamNotifications";
const assets = "/assets/portal-account/";
const sidebarItems = [
  "Company Profile",
  "Job Post",
  "Jobs",
  "Candidates",
  "Messages",
  "Settings",
  "Account",
  "Feedback",
  "Help",
  "My Communities",
  "My Connections",
  "Notifications",
] as const;

const sidebarDisplayOrder = [0, 1, 2, 3, 4, 9, 10, 5, 6, 11, 7, 8] as const;

const sectionKeys = [
  "company-profile",
  "job-post",
  "jobs",
  "candidates",
  "messages",
  "settings",
  "privacy",
  "feedback",
  "help",
  "communities",
  "connections",
  "notifications",
] as const;

const sectorOptions = [
  "Technology & Digital Services",
  "Business Development",
  "Information Technology",
  "Manufacturing",
  "Recruitment",
  "Services",
  "Education",
  "Banking",
  "Finance",
  "Real Estate",
  "Healthcare",
  "Insurance",
  "Marketing & Advertising",
  "Telecommunications",
  "Logistics & Supply Chain",
  "N.G.O.",
  "Retail",
  "Accounting",
  "Travel",
  "Call Center",
  "Construction",
  "BPO",
  "Consultants",
  "Electronics",
  "Hospitality",
  "Other",
] as const;

function formatNTN(value: string) {
  const characters = value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 8);
  return characters.length > 7 ? `${characters.slice(0, 7)}-${characters.slice(7)}` : characters;
}

type EmployerDraft = {
  country: string;
  companyName: string;
  contact: string;
  whatsapp: string;
  contactCountry?: string;
  whatsappCountry?: string;
  email: string;
  accountEmail?: string;
  bannerUrl?: string;
  city: string;
  ntn: string;
  sector: string;
  address: string;
  website: string;
  overview: string;
  profileComplete: string;
};

const emptyDraft: EmployerDraft = {
  country: "",
  companyName: "",
  contact: "",
  whatsapp: "",
  contactCountry: "PK",
  whatsappCountry: "PK",
  email: "",
  city: "",
  ntn: "",
  sector: "",
  address: "",
  website: "",
  overview: "",
  profileComplete: "",
};

function readEmployerDraft(): EmployerDraft {
  try {
    const raw = JSON.parse(localStorage.getItem("hrwala-employer-draft") || "{}");
    const merged = { ...emptyDraft, ...(raw && typeof raw === "object" ? raw : {}) };
    return {
      ...merged,
      contact: formatInternationalPhone(
        merged.contact || "",
        merged.contactCountry || merged.country || "PK",
      ),
      whatsapp: formatInternationalPhone(
        merged.whatsapp || "",
        merged.whatsappCountry || merged.country || "PK",
      ),
      ntn: formatNTN(merged.ntn || ""),
    };
  } catch {
    return emptyDraft;
  }
}

function hasCurrentEmployerProfileCache(draft: EmployerDraft): boolean {
  if (draft.profileComplete !== "true") return false;
  const owner = (draft.accountEmail || draft.email || "").trim().toLowerCase();
  if (!owner) return false;
  try {
    const session = JSON.parse(localStorage.getItem(authStorageKey) || "null");
    return Boolean(session?.user?.email && session.user.email.toLowerCase() === owner);
  } catch {
    return false;
  }
}

function sectionFromSearch(search: string): number {
  const tab = new URLSearchParams(search).get("tab");
  if (!tab || tab === "dashboard") return 0;
  if (tab === "help") return 8;
  if (tab === "communities") return 9;
  if (tab === "connections") return 10;
  if (tab === "notifications") return 11;
  if (tab === "feedback") return 7;
  if (tab === "privacy") return 6;
  if (tab === "settings") return 5;
  if (tab === "messages") return 4;
  if (tab === "candidates") return 3;
  if (tab === "jobs") return 2;
  if (tab === "job-post") return 1;
  return 0;
}

export default function EmployerDashboard() {
  const teamNotifications = useTeamNotifications("employer");
  const initialDraft = readEmployerDraft();
  const [savedProfile, setSavedProfile] = useState<EmployerDraft>(initialDraft);
  const [draft, setDraft] = useState<EmployerDraft>(initialDraft);
  const isProfileComplete = savedProfile.profileComplete === "true";
  const [helpTicketId, setHelpTicketId] = useState(
    () => new URLSearchParams(window.location.search).get("ticket") || "",
  );
  const [activeSection, setActiveSection] = useState(() => {
    const target = sectionFromSearch(window.location.search);
    if (target >= 5) return target;
    return initialDraft.profileComplete === "true" ? target : 0;
  });
  const [showProfile, setShowProfile] = useState(
    () =>
      hasCurrentEmployerProfileCache(initialDraft) &&
      sessionStorage.getItem("hrwala-employer-profile-mode") !== "edit",
  );
  const [profileReady, setProfileReady] = useState(() =>
    hasCurrentEmployerProfileCache(initialDraft),
  );
  const [profileLoadError, setProfileLoadError] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [pendingLogoFile, setPendingLogoFile] = useState<File | null>(null);
  const [logoEditorOpen, setLogoEditorOpen] = useState(false);
  const [logoSourceFile, setLogoSourceFile] = useState<File | null>(null);
  const [logoSourceUrl, setLogoSourceUrl] = useState("");
  useEffect(() => {
    let active = true;
    setLogoSourceUrl("");
    setLogoSourceFile(null);
    const owner = draft.accountEmail || draft.email;
    if (owner)
      void loadProfilePhoto(`employer-logo-original:${owner}`)
        .then((blob) => (blob ? profilePhotoUrl(blob) : ""))
        .then((url) => {
          if (active) setLogoSourceUrl(url);
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, [draft.accountEmail, draft.email]);
  const [bannerUrl, setBannerUrl] = useState("");
  const [logoBusy, setLogoBusy] = useState(false);
  const [bannerBusy, setBannerBusy] = useState(false);
  const [bannerModal, setBannerModal] = useState<{ open: boolean; step: "prompt" | "crop" }>({
    open: false,
    step: "prompt",
  });
  const [notice, setNotice] = useState<{ error: boolean; text: string } | null>(null);
  const [editJob, setEditJob] = useState<PostedJobRecord | null>(null);
  const [newPostVersion, setNewPostVersion] = useState(0);
  const [viewJob, setViewJob] = useState<PostedJobRecord | null>(null);
  const [postedJobs, setPostedJobs] = useState<PostedJobRecord[]>(() => {
    const cached = readCachedEmployerJobs();
    if (cached.length > 0) return cached;
    if (!hasCurrentEmployerProfileCache(initialDraft)) return [];
    const company = initialDraft.companyName.trim().toLowerCase();
    if (!company) return [];
    return readEmployerJobs().filter((job) => job.companyName.trim().toLowerCase() === company);
  });
  const [jobsLoading, setJobsLoading] = useState(() => readCachedEmployerJobs().length === 0);
  const [applications, setApplications] = useState<JobApplication[]>(() =>
    readCachedRemoteApplications(),
  );
  const [applicationsError, setApplicationsError] = useState("");
  const [selfPhotoUrl, setSelfPhotoUrl] = useState("");
  const [selectedJobFilter, setSelectedJobFilter] = useState<JobFilterSelection | null>(null);
  const [chatProfileRequest, setChatProfileRequest] = useState<JobApplication | null>(null);
  const [applicationLinkSearch, setApplicationLinkSearch] = useState(() => window.location.search);
  const openedEmailApplication = useRef("");
  useEffect(() => {
    if (activeSection !== 3 || !isProfileComplete) return;
    const target = resolveEmployerApplicationLink(applicationLinkSearch, applications);
    if (!target || openedEmailApplication.current === target.key) return;
    // The resolver only accepts applications loaded through the employer's RLS-scoped query.
    const { application } = target;
    openedEmailApplication.current = target.key;
    setSelectedJobFilter({
      jobId: application.jobId,
      jobTitle: application.jobTitle,
      jobCategory: application.jobCategory,
    });
    setChatProfileRequest({ ...application });
  }, [applications, activeSection, isProfileComplete, applicationLinkSearch]);
  const [candidatesUnread, setCandidatesUnread] = useState(false);
  const [messagesUnread, setMessagesUnread] = useState(false);
  const [helpUnread, setHelpUnread] = useState(false);
  const [messageToast, setMessageToast] = useState<IncomingMessageToast | null>(null);
  const [remoteAppsReady, setRemoteAppsReady] = useState(
    () => readCachedRemoteApplications().length > 0,
  );

  useEffect(() => {
    document.querySelector(".dashboard-content-transition")?.scrollTo({ top: 0, behavior: "auto" });
  }, [activeSection]);
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const sidebarNavRef = useRef<HTMLElement>(null);
  const sidebarIndicatorRef = useRef<HTMLSpanElement>(null);
  const knownMessageIds = useRef<Set<string> | null>(null);
  const knownApplicationIds = useRef<Set<string> | null>(null);
  const knownSupportTimestamps = useRef<Record<string, string> | null>(null);
  const activeSectionRef = useRef(activeSection);
  activeSectionRef.current = activeSection;
  const applicationsRef = useRef(applications);
  applicationsRef.current = applications;
  const selfPhotoUrlRef = useRef(selfPhotoUrl);
  selfPhotoUrlRef.current = selfPhotoUrl;
  const checkMessagesRef = useRef<() => void>(() => {});

  useEffect(() => {
    const updateSection = () => {
      setApplicationLinkSearch(window.location.search);
      const params = new URLSearchParams(window.location.search);
      setHelpTicketId(params.get("ticket") || "");
      const target = sectionFromSearch(window.location.search);
      const complete = readEmployerDraft().profileComplete === "true";
      if (!complete && target > 0 && target < 5) {
        setActiveSection(0);
        return;
      }
      setActiveSection(target);
    };
    if (isProfileComplete) updateSection();
    window.addEventListener("popstate", updateSection);
    return () => window.removeEventListener("popstate", updateSection);
  }, [isProfileComplete]);

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !mobileMenu.current?.contains(event.target) &&
        mobileMenu.current
      ) {
        mobileMenu.current.open = false;
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && mobileMenu.current?.open) {
        mobileMenu.current.open = false;
        mobileMenu.current.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  useEffect(() => {
    let active = true;
    // Fast initial preview from local IndexedDB when this device already has the current user's cache.
    if (hasCurrentEmployerProfileCache(initialDraft)) {
      const ownerKeys = Array.from(
        new Set(
          [initialDraft.email, initialDraft.accountEmail]
            .map((v) => (v || "").trim().toLowerCase())
            .filter(Boolean),
        ),
      );
      void (async () => {
        for (const email of ownerKeys) {
          const logo = await loadProfilePhoto(`employer-logo:${email}`).catch(() => undefined);
          if (logo && active) {
            const url = await profilePhotoUrl(logo).catch(() => "");
            if (url && active) {
              setLogoUrl((prev) => prev || url);
              break;
            }
          }
        }
        for (const email of ownerKeys) {
          const banner = await loadProfilePhoto(`employer-banner:${email}`).catch(() => undefined);
          if (banner && active) {
            const url = await profilePhotoUrl(banner).catch(() => "");
            if (url && active) {
              setBannerUrl((prev) => prev || url);
              break;
            }
          }
        }
      })();
    }

    const stored = readEmployerDraft();
    void getVerifiedAuthUser().then(async (user) => {
      if (!active) return;
      if (user) {
        const verification = await verifyDashboardSessionRole(user, "employer");
        if (!active) return;
        if (!verification.ok) {
          history.replaceState({}, "", verification.redirectTo);
          window.setTimeout(() => window.dispatchEvent(new PopStateEvent("popstate")), 0);
          return;
        }
        const authEmail = (user.email || "").trim().toLowerCase();
        const storedOwner = (stored.accountEmail || stored.email || "").trim().toLowerCase();
        const ownStored: Partial<EmployerDraft> =
          storedOwner && storedOwner === authEmail ? stored : {};
        try {
          const remote = await loadOwnEmployerProfile(user.id);
          if (!active) return;
          const meta = user.user_metadata as Record<string, unknown> | undefined;
          const remotePayload = remote?.payload || {};
          const hasRemote = Object.keys(remotePayload).length > 0;
          const rawSource: EmployerDraft = hasRemote
            ? {
                ...emptyDraft,
                ...ownStored,
                ...remotePayload,
                profileComplete:
                  String(remotePayload.profileComplete || "") === "true"
                    ? "true"
                    : ownStored.profileComplete === "true"
                      ? "true"
                      : "",
              }
            : { ...emptyDraft, ...ownStored };

          const resolvedEmail = (
            (hasRemote && remotePayload.email) ||
            ownStored.email ||
            user.email ||
            ""
          ).trim();

          const nextDraft: EmployerDraft = {
            ...rawSource,
            contact: formatInternationalPhone(
              rawSource.contact || "",
              rawSource.contactCountry || rawSource.country || "PK",
            ),
            whatsapp: formatInternationalPhone(
              rawSource.whatsapp || "",
              rawSource.whatsappCountry || rawSource.country || "PK",
            ),
            ntn: formatNTN(rawSource.ntn || ""),
            companyName:
              rawSource.companyName ||
              (typeof meta?.company_name === "string" ? meta.company_name : "") ||
              (typeof meta?.full_name === "string" ? meta.full_name : "") ||
              (typeof meta?.name === "string" ? meta.name : ""),
            email: resolvedEmail,
            accountEmail: authEmail || rawSource.accountEmail || "",
          };

          const cacheEmails = Array.from(
            new Set(
              [nextDraft.email, authEmail]
                .map((v) => (v || "").trim().toLowerCase())
                .filter(Boolean),
            ),
          );

          let resolvedLogo = remote?.logo_data || "";
          if (resolvedLogo.startsWith("data:image/")) {
            const logoFile = dataUrlToFile(resolvedLogo, "employer-logo");
            if (logoFile) {
              await Promise.all(
                cacheEmails.map((email) =>
                  storeProfilePhoto(`employer-logo:${email}`, logoFile).catch(() => {}),
                ),
              );
            }
          } else if (!resolvedLogo) {
            for (const email of cacheEmails) {
              const localLogo = await loadProfilePhoto(`employer-logo:${email}`).catch(
                () => undefined,
              );
              if (localLogo) {
                resolvedLogo = await profilePhotoUrl(localLogo).catch(() => "");
                if (resolvedLogo) break;
              }
            }
          }

          let resolvedBanner =
            typeof remotePayload.bannerUrl === "string"
              ? remotePayload.bannerUrl
              : nextDraft.bannerUrl || "";
          if (resolvedBanner.startsWith("data:image/")) {
            const bannerFile = dataUrlToFile(resolvedBanner, "employer-banner");
            if (bannerFile) {
              await Promise.all(
                cacheEmails.map((email) =>
                  storeProfilePhoto(`employer-banner:${email}`, bannerFile).catch(() => {}),
                ),
              );
            }
          } else if (!resolvedBanner) {
            for (const email of cacheEmails) {
              const localBanner = await loadProfilePhoto(`employer-banner:${email}`).catch(
                () => undefined,
              );
              if (localBanner) {
                resolvedBanner = await profilePhotoUrl(localBanner).catch(() => "");
                if (resolvedBanner) break;
              }
            }
          }
          if (!active) return;

          const draftToStore: EmployerDraft = {
            ...nextDraft,
            ...(resolvedBanner ? { bannerUrl: resolvedBanner } : {}),
          };

          localStorage.setItem("hrwala-portal-role", "employer");
          try {
            localStorage.setItem("hrwala-employer-draft", JSON.stringify(draftToStore));
          } catch {
            // Keep clean in-memory state if localStorage quota is full due to banner dataUrl
            try {
              const { bannerUrl: _omitBanner, ...lightDraft } = draftToStore;
              localStorage.setItem("hrwala-employer-draft", JSON.stringify(lightDraft));
            } catch {}
          }

          setLogoUrl(resolvedLogo);
          setBannerUrl(resolvedBanner);
          setSavedProfile(draftToStore);
          setDraft(draftToStore);
          const complete = draftToStore.profileComplete === "true";
          sessionStorage.removeItem("hrwala-employer-profile-mode");
          setShowProfile(complete);
          setProfileLoadError("");
          setProfileReady(true);

          const needsCloudBackfill =
            complete &&
            (String(remotePayload.profileComplete || "") !== "true" ||
              (!remote?.logo_data && Boolean(resolvedLogo)) ||
              (!remotePayload.bannerUrl && Boolean(resolvedBanner)));
          if (needsCloudBackfill) {
            void syncEmployerProfile(draftToStore, resolvedLogo, resolvedBanner).catch(() => {});
          }
          window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
        } catch (error) {
          if (!active) return;
          if (ownStored.profileComplete === "true") {
            setProfileReady(true);
            setShowProfile(true);
          } else {
            const msg =
              error instanceof Error && !/failed to fetch/i.test(error.message)
                ? error.message
                : "Unable to load your company profile right now. Please check your connection and try again.";
            setProfileLoadError(msg);
          }
        }
        return;
      }
      if (hasStoredAuthSession()) return;
      history.replaceState({}, "", "/login?intent=post");
      window.setTimeout(() => window.dispatchEvent(new PopStateEvent("popstate")), 0);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    let version = 0;
    const syncApps = () => {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      const request = ++version;
      if (active)
        void loadRemoteApplications()
          .then((apps) => {
            if (active && request === version) setApplications(apps);
          })
          .catch(() => {});
    };
    const syncSelfPhoto = () => {
      void loadSelfCandidatePhoto().then((url) => {
        if (active) setSelfPhotoUrl(url);
      });
    };
    syncApps();
    syncSelfPhoto();
    const unsub = subscribeApplications(syncApps);
    window.addEventListener("hrwala-profile-updated", syncSelfPhoto);
    return () => {
      active = false;
      unsub();
      window.removeEventListener("hrwala-profile-updated", syncSelfPhoto);
    };
  }, []);

  useLayoutEffect(() => {
    const nav = sidebarNavRef.current;
    const indicator = sidebarIndicatorRef.current;
    if (!nav || !indicator || window.innerWidth <= 800) return;
    const active = nav.querySelector<HTMLButtonElement>('button[aria-current="page"]');
    if (!active) return;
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
  }, [activeSection]);

  useEffect(() => {
    let active = true;
    let busy = false;
    let migrated = false;
    async function sync() {
      if (busy) return;
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        if (active) setJobsLoading(false);
        return;
      }
      busy = true;
      try {
        if (!migrated) {
          migrated = true;
          void migrateLocalJobs(readEmployerJobs()).catch(() => {});
        }
        const [jobsResult, appsResult] = await Promise.allSettled([
          loadEmployerJobs(),
          loadRemoteApplications(),
        ]);
        if (active) {
          if (jobsResult.status === "fulfilled") {
            setPostedJobs(jobsResult.value);
          }
          if (appsResult.status === "fulfilled") {
            setApplicationsError("");
            const apps = appsResult.value;
            const currentIds = new Set(apps.map((app) => app.id));
            const previousIds = knownApplicationIds.current;
            const newest = previousIds
              ? apps.find((app) => !previousIds.has(app.id) && app.status === "Applied")
              : null;
            if (newest && notificationEnabled("employer", "applications")) {
              void playNotificationSound("employer", "applications");
              setMessageToast({
                id: newest.id,
                senderName: newest.candidateName,
                photoUrl: newest.avatarUrl || newest.profile?.photoUrl,
                action: "applied for your job",
                targetSection: 3,
              });
            }
            if (!knownApplicationIds.current) {
              knownApplicationIds.current = new Set(currentIds);
            } else {
              for (const id of currentIds) knownApplicationIds.current.add(id);
            }
            setApplications(apps);
            setRemoteAppsReady(true);
          } else {
            setApplicationsError(
              applicationsRef.current.length
                ? ""
                : "Candidates could not be loaded. Please try again.",
            );
          }
          setJobsLoading(false);
        }
      } catch {
        // Keep currently loaded jobs & candidates intact during transient network interruptions.
        if (active) setJobsLoading(false);
      } finally {
        busy = false;
      }
    }
    void sync();
    const interval = window.setInterval(() => {
      if (!document.hidden && navigator.onLine !== false) void sync();
    }, 30000);
    const refresh = () => {
      if (navigator.onLine !== false) void sync();
    };
    const applicationsChannel = supabase
      .channel(`hrwala-employer-applications-${crypto.randomUUID()}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "hrwala_job_applications" },
        () => void sync(),
      )
      .subscribe();
    const employerJobsChannel = supabase
      .channel(`hrwala-employer-jobs-${crypto.randomUUID()}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "hrwala_jobs" },
        () => void sync(),
      )
      .subscribe();
    window.addEventListener("online", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("hrwala-jobs-updated", refresh);
    return () => {
      active = false;
      clearInterval(interval);
      void supabase.removeChannel(applicationsChannel);
      void supabase.removeChannel(employerJobsChannel);
      window.removeEventListener("online", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("hrwala-jobs-updated", refresh);
    };
  }, [savedProfile.email]);

  useEffect(() => {
    const key = "hrwala-employer-candidates-seen-at";
    if (activeSection === 3) {
      localStorage.setItem(key, new Date().toISOString());
      setCandidatesUnread(false);
      return;
    }
    const seenAt = localStorage.getItem(key) || "";
    const hasNew = applications.some((app) =>
      seenAt ? Boolean(app.appliedAt && app.appliedAt > seenAt) : app.status === "Applied",
    );
    setCandidatesUnread(hasNew);
  }, [activeSection, applications]);

  useEffect(() => {
    if (remoteAppsReady) checkMessagesRef.current();
  }, [remoteAppsReady, applications, activeSection]);

  useEffect(() => {
    if (!remoteAppsReady) return;
    let active = true;
    let busy = false;
    let rerun = false;
    async function checkMessages() {
      const currentApps = applicationsRef.current;
      if (!currentApps.length) {
        if (active) setMessagesUnread(false);
        return;
      }
      if (busy) {
        rerun = true;
        return;
      }
      busy = true;
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        const userId = user?.id || "";
        const msgs = await loadMessages(currentApps.map((a) => a.id));
        if (!active || !userId) return;

        let readMap: Record<string, string> = {};
        try {
          readMap = JSON.parse(localStorage.getItem("hrwala-read-messages") || "{}") as Record<
            string,
            string
          >;
        } catch {}

        const latestByApp = new Map<string, (typeof msgs)[number]>();
        for (const m of msgs) latestByApp.set(m.applicationId, m);

        let hasUnread = false;
        for (const [appId, latest] of latestByApp) {
          if (isUnreadMessage(latest, userId, readMap)) {
            hasUnread = true;
            break;
          }
        }
        setMessagesUnread(hasUnread);

        const currentIds = new Set(msgs.map((m) => m.id));
        if (!knownMessageIds.current) {
          knownMessageIds.current = currentIds;
        } else {
          const previousIds = new Set(knownMessageIds.current);
          for (const id of currentIds) knownMessageIds.current.add(id);
          const notifiedIds = readNotifiedMessageIds(userId);
          const incoming = msgs.filter(
            (m) =>
              !previousIds.has(m.id) &&
              m.senderId !== userId &&
              !notifiedIds.has(m.id) &&
              m.createdAt > (readMap[m.applicationId] || "") &&
              isRecentMessage(m.createdAt),
          );
          const newest = incoming[incoming.length - 1];
          const prefs = readEmployerPrefs();
          if (
            newest &&
            activeSectionRef.current !== 4 &&
            prefs.candidateMessages &&
            prefs.conversationNotifications
          ) {
            markMessageNotified(userId, newest.id);
            const app = currentApps.find((a) => a.id === newest.applicationId);
            let candidatePhoto = app?.avatarUrl || app?.profile?.photoUrl || "";
            if (!candidatePhoto && app?.candidateEmail) {
              const dir = await listCandidateDirectory().catch(() => []);
              const targetEmail = app.candidateEmail.toLowerCase();
              candidatePhoto =
                dir.find((c) => c.email.toLowerCase() === targetEmail)?.photoUrl || "";
            }
            if (!active) return;
            setMessageToast({
              id: newest.id,
              senderName: app?.candidateName || "Candidate",
              photoUrl: candidatePhoto || selfPhotoUrlRef.current || undefined,
            });
            void playNotificationSound("employer", "messages");
          }
        }
      } catch {
        // Keep the existing baseline intact when a transient fetch fails.
      } finally {
        busy = false;
        if (rerun && active) {
          rerun = false;
          void checkMessages();
        }
      }
    }

    checkMessagesRef.current = () => {
      void checkMessages();
    };
    void checkMessages();
    const unsubscribe = subscribeMessages(() => void checkMessages());
    const onRead = (event: Event) => {
      const detail = (event as CustomEvent<{ mode?: string; unread?: boolean }>).detail;
      if (detail?.mode === "employer" && typeof detail.unread === "boolean")
        setMessagesUnread(detail.unread);
      void checkMessages();
    };
    window.addEventListener("hrwala-messages-read", onRead);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("hrwala-messages-read", onRead);
    };
  }, [remoteAppsReady]);

  useEffect(() => {
    let active = true;
    async function checkSupportActivity() {
      try {
        const tickets = await loadUserSupportTickets();
        if (!active) return;
        setHelpUnread(hasUnreadSupportReply(tickets));
        const nextTimestamps: Record<string, string> = {};
        for (const ticket of tickets) {
          if (ticket.lastSender === "admin") nextTimestamps[ticket.id] = ticket.lastMessageAt;
        }
        if (!knownSupportTimestamps.current) {
          knownSupportTimestamps.current = nextTimestamps;
        } else {
          const prev = knownSupportTimestamps.current;
          knownSupportTimestamps.current = nextTimestamps;
          const freshReply = tickets.find(
            (t) =>
              t.lastSender === "admin" &&
              isSupportTicketUnread(t) &&
              prev[t.id] !== t.lastMessageAt,
          );
          if (freshReply && activeSectionRef.current !== 8) {
            setMessageToast({
              id: `support-${freshReply.id}-${freshReply.lastMessageAt}`,
              senderName: "HRwala Support",
              action: "replied to your query",
              targetSection: 8,
            });
            void playNotificationSound("employer", "messages");
          }
        }
      } catch {
        // Ignore transient support polling errors
      }
    }
    void checkSupportActivity();
    const unsubSupport = subscribeSupportUpdates(() => void checkSupportActivity());
    return () => {
      active = false;
      unsubSupport();
    };
  }, []);

  function selectSection(index: number) {
    if (!isProfileComplete && index > 0 && index < 5) return;
    if (index === 0 && savedProfile.profileComplete === "true") {
      sessionStorage.removeItem("hrwala-employer-profile-mode");
      setShowProfile(true);
    }
    if (index === 3) {
      setSelectedJobFilter(null);
    }
    if (index === activeSection) {
      if (mobileMenu.current) mobileMenu.current.open = false;
      return;
    }
    const url = new URL(window.location.href);
    const key = index === -1 ? "dashboard" : sectionKeys[index];
    if (key !== "help") url.searchParams.delete("ticket");
    if (key === "company-profile") url.searchParams.set("tab", "company-profile");
    else url.searchParams.set("tab", key);
    history.pushState({}, "", url.pathname + url.search + url.hash);
    setActiveSection(index);
    if (mobileMenu.current) mobileMenu.current.open = false;
  }

  function editProfile() {
    setNotice(null);
    sessionStorage.setItem("hrwala-employer-profile-mode", "edit");
    setDraft(savedProfile);
    setShowProfile(false);
    setActiveSection(0);
  }

  async function handleJobPosted(job: PostedJobRecord) {
    if (editJob?.id === job.id) await updatePublishedJob(job);
    else await publishJob(job);
    const next = [job, ...postedJobs.filter((existing) => existing.id !== job.id)];
    writeEmployerJobs(next);
    setPostedJobs(next);
  }

  async function handleJobStatusChange(jobId: string, nextStatus: "Open" | "Closed") {
    try {
      await setPublishedJobStatus(jobId, nextStatus);
      setPostedJobs((current) => {
        const next = current.map((job) =>
          job.id === jobId ? { ...job, status: nextStatus } : job,
        );
        writeEmployerJobs(next);
        return next;
      });
    } catch (error) {
      setNotice({
        error: true,
        text: error instanceof Error ? error.message : "Unable to update job.",
      });
      throw error;
    }
  }

  async function handleJobDelete(jobId: string) {
    try {
      await deletePublishedJob(jobId);
      setPostedJobs((current) => {
        const next = current.filter((job) => job.id !== jobId);
        writeEmployerJobs(next);
        return next;
      });
      setNotice({ error: false, text: "Job deleted." });
    } catch (error) {
      setNotice({
        error: true,
        text: error instanceof Error ? error.message : "Unable to delete this job.",
      });
      throw error;
    }
  }

  async function handleApplicationStatusChange(
    applicationId: string,
    nextStatus: ApplicationStatus,
  ) {
    try {
      await setRemoteApplicationStatus(applicationId, nextStatus);
      setApplications((current) =>
        current.map((app) => (app.id === applicationId ? { ...app, status: nextStatus } : app)),
      );
    } catch (error) {
      setNotice({
        error: true,
        text: error instanceof Error ? error.message : "Unable to update application.",
      });
    }
  }

  function openJobCandidates(job: PostedJobRecord, newOnly = false) {
    setSelectedJobFilter({
      jobId: job.id,
      jobTitle: job.jobTitle,
      jobCategory: job.industry,
      newOnly,
      ...(newOnly
        ? {
            applicationIds: applicationsRef.current
              .filter((app) => app.jobId === job.id && app.status === "Applied")
              .map((app) => app.id),
          }
        : {}),
    });
    if (activeSection !== 3) {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "candidates");
      history.pushState({}, "", url.pathname + url.search + url.hash);
      setActiveSection(3);
    }
    if (mobileMenu.current) mobileMenu.current.open = false;
  }

  function formattedFieldHandlers(
    fieldName: "contact" | "whatsapp" | "ntn",
    formatter: (value: string) => string,
  ) {
    return {
      onKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => {
        const field = event.currentTarget;
        const start = field.selectionStart;
        if (
          event.key === "Backspace" &&
          start &&
          start === field.selectionEnd &&
          /[ -]/.test(field.value[start - 1])
        ) {
          field.setSelectionRange(Math.max(0, start - 2), start);
        }
      },
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        const field = event.currentTarget;
        const raw = field.value;
        const caret = field.selectionStart;
        const digitsBefore = caret === null ? 0 : raw.slice(0, caret).replace(/\D/g, "").length;
        const value = formatter(raw);
        setDraft((current) => ({ ...current, [fieldName]: value }));
        if (caret !== null) {
          requestAnimationFrame(() => {
            let position = 0;
            let digits = 0;
            while (position < value.length && digits < digitsBefore) {
              if (/\d/.test(value[position])) digits++;
              position++;
            }
            if (document.activeElement === field) field.setSelectionRange(position, position);
          });
        }
      },
    };
  }

  async function uploadCompanyImage(kind: "logo" | "banner", file?: File) {
    if (!file) return;
    setNotice(null);
    if (!file.type.startsWith("image/")) {
      setNotice({ error: true, text: "Please choose a valid image file." });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setNotice({ error: true, text: "Image must be 4 MB or smaller." });
      return;
    }
    const setBusy = kind === "logo" ? setLogoBusy : setBannerBusy;
    const setPreview = kind === "logo" ? setLogoUrl : setBannerUrl;
    setBusy(true);
    try {
      if (kind === "logo") {
        const squareFile = await normalizeSquareImage(file, 1200, false);
        setLogoSourceFile(file);
        setLogoSourceUrl(await profilePhotoUrl(file));
        setLogoUrl(await profilePhotoUrl(squareFile));
        setPendingLogoFile(squareFile);
        return;
      }
      const cacheEmails = Array.from(
        new Set(
          [draft.email, draft.accountEmail, "default"]
            .map((v) => (v || "").trim().toLowerCase())
            .filter(Boolean),
        ),
      );
      await Promise.all(
        cacheEmails.map((email) =>
          storeProfilePhoto(`employer-${kind}:${email}`, file).catch(() => {}),
        ),
      );
      const nextPreviewUrl = await profilePhotoUrl(file);
      setPreview(nextPreviewUrl);
      if (savedProfile.profileComplete === "true") {
        const updatedProfile = { ...savedProfile, bannerUrl: nextPreviewUrl };
        await syncEmployerProfile(updatedProfile, logoUrl, nextPreviewUrl);
        setSavedProfile(updatedProfile);
      }
    } catch {
      setNotice({
        error: true,
        text: `Your company ${kind} could not be saved. Please try again.`,
      });
    } finally {
      setBusy(false);
    }
  }

  async function saveCompanyProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);

    const trimmedCompany = draft.companyName.trim();
    const formattedContact = formatInternationalPhone(
      draft.contact || "",
      draft.contactCountry || draft.country || "PK",
    );
    const trimmedEmail = draft.email.trim();
    const formattedNtn = formatNTN(draft.ntn || "");
    const trimmedAddress = draft.address.trim();
    const trimmedWebsite = draft.website.trim();
    const trimmedOverview = professionalCompanyOverview(draft);
    if (draft.whatsapp && !isValidInternationalPhone(draft.whatsapp)) {
      setNotice({ error: true, text: "Enter a valid international WhatsApp number." });
      return;
    }

    if (!trimmedCompany) {
      setNotice({ error: true, text: "Please enter your company name." });
      return;
    }
    if (!isValidInternationalPhone(formattedContact)) {
      setNotice({ error: true, text: "Please enter a valid international contact number." });
      return;
    }
    const emailCheck = validateRoleEmailSync(trimmedEmail, "employer");
    if (!emailCheck.ok) {
      setNotice({ error: true, text: emailCheck.message });
      return;
    }
    if (!draft.city.trim()) {
      setNotice({ error: true, text: "Please select your city." });
      return;
    }
    if (formattedNtn && !/^[A-Z0-9]{7}(-[A-Z0-9])?$/.test(formattedNtn)) {
      setNotice({
        error: true,
        text: "Enter a 7-character NTN, optionally followed by a check character.",
      });
      return;
    }
    if (!draft.sector.trim()) {
      setNotice({ error: true, text: "Please select your sector." });
      return;
    }
    if (!trimmedAddress) {
      setNotice({ error: true, text: "Please enter your company address." });
      return;
    }
    if (!trimmedWebsite) {
      setNotice({ error: true, text: "Please enter your company website." });
      return;
    }
    if (!richTextToPlainText(trimmedOverview).trim()) {
      setNotice({ error: true, text: "Please write your company overview." });
      return;
    }
    if (!logoUrl) {
      setNotice({
        error: true,
        text: "Please upload your company logo before creating your profile.",
      });
      return;
    }
    if (!bannerUrl) {
      setNotice({
        error: true,
        text: "Please upload your company banner before creating your profile.",
      });
      return;
    }
    const snapshot: EmployerDraft = {
      ...draft,
      companyName: trimmedCompany,
      contact: formattedContact,
      whatsapp: formatInternationalPhone(
        draft.whatsapp || "",
        draft.whatsappCountry || draft.country || "PK",
      ),
      email: trimmedEmail,
      ntn: formattedNtn,
      address: trimmedAddress,
      website: trimmedWebsite,
      overview: trimmedOverview,
      profileComplete: "true",
    };
    let resolvedLogoUrl = logoUrl;
    try {
      if (pendingLogoFile) {
        if (logoSourceFile)
          await storeProfilePhoto(
            `employer-logo-original:${snapshot.accountEmail || snapshot.email}`,
            logoSourceFile,
          ).catch(() => {});
        setLogoBusy(true);
        const logoEmails = Array.from(
          new Set(
            [snapshot.email, snapshot.accountEmail, "default"]
              .map((v) => (v || "").trim().toLowerCase())
              .filter(Boolean),
          ),
        );
        await Promise.all(
          logoEmails.map((email) =>
            storeProfilePhoto(`employer-logo:${email}`, pendingLogoFile).catch(() => {}),
          ),
        );
        resolvedLogoUrl = await profilePhotoUrl(pendingLogoFile);
        setLogoUrl(resolvedLogoUrl);
        setPendingLogoFile(null);
      }
      await syncEmployerProfile(snapshot, resolvedLogoUrl, bannerUrl);
      localStorage.setItem("hrwala-portal-role", "employer");
      try {
        const { bannerUrl: _omitBanner, ...lightSnapshot } = snapshot;
        localStorage.setItem("hrwala-employer-draft", JSON.stringify(lightSnapshot));
      } catch {
        // Cloud save already succeeded above; localStorage caching is optional.
      }
      setSavedProfile(snapshot);
      setDraft(snapshot);
      sessionStorage.removeItem("hrwala-employer-profile-mode");
      setShowProfile(true);
      window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setNotice({
        error: true,
        text:
          error instanceof Error
            ? error.message
            : "Your company profile could not be saved online. Please check your connection and try again.",
      });
    } finally {
      setLogoBusy(false);
    }
  }

  const sectionKey = sectionKeys[activeSection] || "company-profile";
  const isEditMode = sessionStorage.getItem("hrwala-employer-profile-mode") === "edit";
  const candidateAccessEnabled = postedJobs.length > 0;

  return (
    <div
      className={`candidate-dashboard employer-dashboard${showProfile && activeSection === 0 ? " is-company-summary" : ""}`}
      data-dashboard-section={sectionKey}
    >
      <div className="design-page dashboard-shared-header">
        <SiteHeader logoSrc={`${assets}dashboard-logo.png`} />
      </div>

      <main className="dashboard-shell">
        <aside className="dashboard-sidebar">
          <h1>My Dashboard</h1>
          <details className="dashboard-mobile-navigation" ref={mobileMenu}>
            <summary>
              <span className="dashboard-menu-current">
                <strong>{activeSection === -1 ? "Dashboard" : sidebarItems[activeSection]}</strong>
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
              {sidebarDisplayOrder.map((index) => {
                const item = sidebarItems[index];
                const isLocked =
                  (!isProfileComplete && index > 0 && index < 5) ||
                  (index === 3 && !candidateAccessEnabled);
                const hasDot =
                  (index === 11 && teamNotifications.unread) ||
                  (index === 3 && candidatesUnread) ||
                  (index === 4 && messagesUnread) ||
                  (index === 8 && helpUnread);
                return (
                  <button
                    key={item}
                    type="button"
                    disabled={isLocked}
                    title={
                      isLocked
                        ? index === 3
                          ? "Post at least one job to unlock candidate search"
                          : "Complete Company Profile to unlock"
                        : item
                    }
                    aria-label={item}
                    className={index === activeSection ? "is-active" : ""}
                    aria-current={index === activeSection ? "page" : undefined}
                    onClick={() => {
                      if (index === 1) {
                        setEditJob(null);
                        setNewPostVersion((version) => version + 1);
                      }
                      selectSection(index);
                    }}
                  >
                    <span className="dashboard-nav-label">
                      <DashboardNavIcon item={item} />
                      <span>{item}</span>
                      {hasDot && <span className="dashboard-nav-dot" aria-label="New activity" />}
                    </span>
                    {index === activeSection ? (
                      <span className="dashboard-menu-check" aria-hidden="true">
                        &#10003;
                      </span>
                    ) : isLocked ? (
                      <svg
                        className="dashboard-lock-icon"
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      >
                        <rect x="3.5" y="7" width="9" height="7" rx="1.5" />
                        <path d="M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7" />
                      </svg>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </details>

          <nav aria-label="Dashboard navigation" ref={sidebarNavRef}>
            <span
              className="dashboard-sidebar-indicator"
              ref={sidebarIndicatorRef}
              aria-hidden="true"
            />
            {sidebarDisplayOrder.map((index) => {
              const item = sidebarItems[index];
              const isLocked =
                (!isProfileComplete && index > 0 && index < 5) ||
                (index === 3 && !candidateAccessEnabled);
              const hasDot =
                (index === 11 && teamNotifications.unread) ||
                (index === 3 && candidatesUnread) ||
                (index === 4 && messagesUnread) ||
                (index === 8 && helpUnread);
              return (
                <button
                  key={item}
                  type="button"
                  disabled={isLocked}
                  title={
                    isLocked
                      ? index === 3
                        ? "Post at least one job to unlock candidate search"
                        : "Complete Company Profile to unlock"
                      : item
                  }
                  aria-label={item}
                  className={index === activeSection ? "is-active" : ""}
                  aria-current={index === activeSection ? "page" : undefined}
                  onClick={() => selectSection(index)}
                >
                  <span className="dashboard-nav-label">
                    <DashboardNavIcon item={item} />
                    <span>{item}</span>
                    {hasDot && <span className="dashboard-nav-dot" aria-label="New activity" />}
                  </span>
                  {isLocked ? (
                    <svg
                      className="dashboard-lock-icon"
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    >
                      <rect x="3.5" y="7" width="9" height="7" rx="1.5" />
                      <path d="M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7" />
                    </svg>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="dashboard-content-transition" data-section={activeSection}>
          {(activeSection === 2 || activeSection === 3) &&
            !applications.length &&
            applicationsError && (
              <div className="employer-applications-error" role="alert">
                <p>{applicationsError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setApplicationsError("");
                    void loadRemoteApplications()
                      .then((apps) => {
                        setApplications(apps);
                        setRemoteAppsReady(true);
                      })
                      .catch(() =>
                        setApplicationsError(
                          applicationsRef.current.length
                            ? ""
                            : "Candidates could not be loaded. Please try again.",
                        ),
                      );
                  }}
                >
                  Retry loading candidates
                </button>
              </div>
            )}
          <div
            className={`dashboard-content-panel${activeSection === 0 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 0}
            inert={activeSection !== 0}
          >
            {!profileReady ? (
              <section className="dashboard-profile" aria-busy={!profileLoadError}>
                {profileLoadError ? (
                  <p role="alert">{profileLoadError}</p>
                ) : (
                  <div className="profile-loading-placeholder" aria-label="Company Profile" />
                )}
                {profileLoadError && (
                  <button type="button" onClick={() => window.location.reload()}>
                    Try again
                  </button>
                )}
              </section>
            ) : showProfile ? (
              <EmployerProfile
                profile={savedProfile}
                logoUrl={logoUrl}
                bannerUrl={bannerUrl}
                onEdit={editProfile}
                onAdjustBanner={() =>
                  setBannerModal({ open: true, step: bannerUrl ? "crop" : "prompt" })
                }
              />
            ) : (
              <section className="employer-profile-section" aria-label="Company Profile">
                <h2>{isEditMode ? "Edit Profile" : "Create Profile"}</h2>
                <form className="employer-profile-form" onSubmit={saveCompanyProfile}>
                  <div className="employer-form-layout">
                    <div className="employer-fields">
                      <label className="dashboard-field">
                        <span>
                          Company Name
                          <span className="employer-required-mark" aria-hidden="true">
                            *
                          </span>
                        </span>
                        <input
                          type="text"
                          name="companyName"
                          value={draft.companyName}
                          placeholder="Enter company name"
                          required
                          onChange={(event) =>
                            setDraft((current) => ({ ...current, companyName: event.target.value }))
                          }
                        />
                      </label>

                      <label className="dashboard-field">
                        <span>
                          Contact #
                          <span className="employer-required-mark" aria-hidden="true">
                            *
                          </span>
                        </span>
                        <InternationalPhoneInput
                          name="contact"
                          value={draft.contact}
                          country={countryCodeForPhone(
                            draft.contact,
                            draft.contactCountry || draft.country || "PK",
                          )}
                          required
                          placeholder="+92 300 1234567"
                          onChange={(value, country) =>
                            setDraft((current) => ({
                              ...current,
                              contact: value,
                              contactCountry: country,
                            }))
                          }
                        />
                      </label>

                      <label className="dashboard-field">
                        <span>WhatsApp number</span>
                        <InternationalPhoneInput
                          name="whatsapp"
                          value={draft.whatsapp || ""}
                          country={countryCodeForPhone(
                            draft.whatsapp || "",
                            draft.whatsappCountry || draft.country || "PK",
                          )}
                          placeholder="+92 300 1234567"
                          onChange={(value, country) =>
                            setDraft((current) => ({
                              ...current,
                              whatsapp: value,
                              whatsappCountry: country,
                            }))
                          }
                        />
                      </label>

                      <label className="dashboard-field">
                        <span>
                          Email address
                          <span className="employer-required-mark" aria-hidden="true">
                            *
                          </span>
                        </span>
                        <input
                          type="email"
                          name="email"
                          value={draft.email}
                          placeholder="company@example.com"
                          required
                          onChange={(event) =>
                            setDraft((current) => ({ ...current, email: event.target.value }))
                          }
                        />
                      </label>

                      <label className="dashboard-field">
                        <span>Country</span>
                        <CountrySelect
                          name="country"
                          value={draft.country || ""}
                          onChange={(country) => setDraft((current) => ({ ...current, country }))}
                        />
                      </label>
                      <label className="dashboard-field">
                        <span>
                          City
                          <span className="employer-required-mark" aria-hidden="true">
                            *
                          </span>
                        </span>
                        <SearchableSelect
                          name="city"
                          label="City"
                          value={draft.city}
                          options={profileCities}
                          placeholder="Select or type city"
                          required
                          customLabel="city"
                          onChange={(value) => setDraft((current) => ({ ...current, city: value }))}
                        />
                      </label>

                      <label className="dashboard-field">
                        <span>NTN - no.</span>
                        <input
                          type="text"
                          name="ntn"
                          inputMode="text"
                          maxLength={9}
                          pattern="[A-Za-z0-9]{7}(-[A-Za-z0-9])?"
                          title="Enter 7 letters or digits, optionally followed by a check character."
                          value={draft.ntn}
                          placeholder="XXXXXXX-X"
                          {...formattedFieldHandlers("ntn", formatNTN)}
                        />
                      </label>

                      <label className="dashboard-field">
                        <span>
                          Sector
                          <span className="employer-required-mark" aria-hidden="true">
                            *
                          </span>
                        </span>
                        <SearchableSelect
                          name="sector"
                          label="Sector"
                          value={draft.sector}
                          options={sectorOptions}
                          placeholder="Select or type sector"
                          required
                          customLabel="sector"
                          onChange={(value) =>
                            setDraft((current) => ({ ...current, sector: value }))
                          }
                        />
                      </label>

                      <label className="dashboard-field">
                        <span>
                          Address
                          <span className="employer-required-mark" aria-hidden="true">
                            *
                          </span>
                        </span>
                        <input
                          type="text"
                          name="address"
                          value={draft.address}
                          placeholder="Enter company address"
                          required
                          onChange={(event) =>
                            setDraft((current) => ({ ...current, address: event.target.value }))
                          }
                        />
                      </label>

                      <label className="dashboard-field">
                        <span>
                          Website
                          <span className="employer-required-mark" aria-hidden="true">
                            *
                          </span>
                        </span>
                        <input
                          type="text"
                          inputMode="url"
                          name="website"
                          value={draft.website}
                          placeholder="www.yourcompany.com"
                          required
                          onChange={(event) =>
                            setDraft((current) => ({ ...current, website: event.target.value }))
                          }
                        />
                      </label>

                      <div className="dashboard-field employer-overview-field">
                        <span>
                          Overview
                          <span className="employer-required-mark" aria-hidden="true">
                            *
                          </span>
                        </span>
                        <ResponsibilitiesEditor
                          fixedFontSize="12px"
                          name="overview"
                          label="Company overview"
                          hideLabel
                          guidance=""
                          maxChars={null}
                          value={draft.overview}
                          placeholder="Write company overview"
                          required
                          onChange={(overview) => setDraft((current) => ({ ...current, overview }))}
                        />
                      </div>
                    </div>

                    <div className="employer-side-column">
                      <div className="employer-uploads">
                        <div className="dashboard-photo-control">
                          <label
                            className={`dashboard-upload employer-upload-box${logoUrl ? " has-photo" : ""}`}
                          >
                            <input
                              type="file"
                              name="companyLogo"
                              accept="image/*"
                              disabled={logoBusy}
                              onChange={(event) => {
                                const file = event.target.files?.[0];
                                event.target.value = "";
                                void uploadCompanyImage("logo", file);
                              }}
                            />
                            {logoUrl ? (
                              <>
                                <img
                                  className="dashboard-upload-preview"
                                  src={logoUrl}
                                  alt="Company logo"
                                />
                                <span className="dashboard-photo-status">
                                  <span aria-hidden="true">✓</span> Uploaded
                                </span>
                                <strong className="dashboard-photo-change">Change</strong>
                              </>
                            ) : (
                              <>
                                <img
                                  src={`${assets}employer-logo-upload.svg`}
                                  alt=""
                                  width="18"
                                  height="17"
                                />
                                <strong>
                                  {logoBusy ? "Saving logo..." : "Upload Logo"}
                                  <span className="employer-required-mark" aria-hidden="true">
                                    *
                                  </span>
                                </strong>
                                <span>Required · Max upload size: 4 MB</span>
                                <small>Image is automatically cropped to a square</small>
                              </>
                            )}
                          </label>
                          {logoUrl && (
                            <button
                              type="button"
                              className="dashboard-photo-edit"
                              onClick={() => setLogoEditorOpen(true)}
                            >
                              Edit crop
                            </button>
                          )}
                          {logoEditorOpen && logoUrl && (
                            <SquareImageEditor
                              src={logoSourceUrl || logoUrl}
                              portrait={false}
                              name="company-logo"
                              onClose={() => setLogoEditorOpen(false)}
                              onSave={async (file) => {
                                setLogoUrl(await profilePhotoUrl(file));
                                setPendingLogoFile(file);
                              }}
                            />
                          )}
                        </div>

                        <button
                          type="button"
                          className={`dashboard-upload employer-upload-box${bannerUrl ? " has-photo" : ""}`}
                          disabled={bannerBusy}
                          onClick={() => setBannerModal({ open: true, step: "prompt" })}
                        >
                          {bannerUrl ? (
                            <>
                              <img
                                className="dashboard-upload-preview"
                                src={bannerUrl}
                                alt="Company banner"
                              />
                              <span className="dashboard-photo-status">
                                <span aria-hidden="true">✓</span> Uploaded
                              </span>
                              <strong className="dashboard-photo-change">Change</strong>
                            </>
                          ) : (
                            <>
                              <img
                                src={`${assets}employer-banner-upload.svg`}
                                alt=""
                                width="19"
                                height="18"
                              />
                              <strong>
                                {bannerBusy ? "Saving banner..." : "Upload Banner"}
                                <span className="employer-required-mark" aria-hidden="true">
                                  *
                                </span>
                              </strong>
                              <span>Required · Max upload size: 4 MB</span>
                              <small>1017 x 127</small>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="employer-submit-wrap">
                        <button
                          className="employer-submit-btn"
                          type="submit"
                          disabled={logoBusy || bannerBusy}
                        >
                          {isEditMode ? "Save Profile" : "Create Profile"}
                        </button>
                      </div>
                    </div>
                  </div>
                  {notice && (
                    <p
                      className={`employer-form-notice${notice.error ? " is-error" : ""}`}
                      role={notice.error ? "alert" : "status"}
                    >
                      {notice.text}
                    </p>
                  )}
                </form>
              </section>
            )}
          </div>

          <div
            className={`dashboard-content-panel${activeSection === 1 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 1}
            inert={activeSection !== 1}
          >
            <EmployerJobPost
              key={`${savedProfile.email}:${editJob?.id || `new-job-${newPostVersion}`}`}
              editJob={editJob}
              jobs={postedJobs}
              ownerEmail={savedProfile.email}
              companyName={savedProfile.companyName}
              defaultCity={savedProfile.city}
              defaultSector={savedProfile.sector}
              sectorOptions={sectorOptions}
              onViewAllJobs={() => {
                setEditJob(null);
                selectSection(2);
              }}
              onJobPosted={handleJobPosted}
            />
          </div>

          <div
            className={`dashboard-content-panel${activeSection === 2 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 2}
            inert={activeSection !== 2}
          >
            <EmployerJobs
              jobs={postedJobs}
              loading={jobsLoading}
              applicationsReady={remoteAppsReady}
              applications={applications}
              candidateAccessEnabled={candidateAccessEnabled}
              fallbackCompanyName={savedProfile.companyName}
              onEditJob={(job) => {
                setNotice(null);
                setEditJob(job);
                selectSection(1);
                window.scrollTo({ top: 0, behavior: "auto" });
              }}
              onViewJob={setViewJob}
              onDeleteJob={handleJobDelete}
              onPostJob={() => {
                setEditJob(null);
                setNewPostVersion((version) => version + 1);
                selectSection(1);
              }}
              onSearchCandidates={() => {}}
              onSelectJob={openJobCandidates}
              onChangeStatus={handleJobStatusChange}
            />
          </div>

          <div
            className={`dashboard-content-panel${activeSection === 3 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 3}
            inert={activeSection !== 3}
          >
            <EmployerCandidates
              profileRequest={chatProfileRequest}
              applications={applications}
              selfPhotoUrl={selfPhotoUrl}
              selectedJob={selectedJobFilter}
              onClearJobFilter={() => setSelectedJobFilter(null)}
              onSelectJobFilter={(job) => setSelectedJobFilter(job)}
              onChangeStatus={handleApplicationStatusChange}
            />
          </div>

          <div
            className={`dashboard-content-panel${activeSection === 4 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 4}
            inert={activeSection !== 4}
          >
            <CandidateMessages
              onOpenCandidateProfile={(application) => setChatProfileRequest({ ...application })}
              mode="employer"
              applications={applications}
              active={activeSection === 4}
            />
          </div>

          <div
            className={`dashboard-content-panel${activeSection === 5 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 5}
            inert={activeSection !== 5}
          >
            <EmployerSettings mode="settings" employerEmail={savedProfile.email} />
          </div>

          <div
            className={`dashboard-content-panel${activeSection === 6 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 6}
            inert={activeSection !== 6}
          >
            <EmployerSettings mode="privacy" employerEmail={savedProfile.email} />
          </div>

          <div
            className={`dashboard-content-panel${activeSection === 7 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 7}
            inert={activeSection !== 7}
          >
            <DashboardFeedbackTab
              role="employer"
              userName={savedProfile.companyName || draft.companyName}
              userEmail={savedProfile.email || draft.email}
              active={activeSection === 7}
            />
          </div>

          <div
            className={`dashboard-content-panel${activeSection === 8 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 8}
            inert={activeSection !== 8}
          >
            <DashboardHelpTab
              role="employer"
              userName={savedProfile.companyName || draft.companyName}
              userEmail={savedProfile.email || draft.email}
              active={activeSection === 8}
              initialTicketId={helpTicketId}
              onUnreadChange={setHelpUnread}
            />
          </div>
          <div
            className={`dashboard-content-panel${activeSection === 11 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 11}
            inert={activeSection !== 11}
          >
            <TeamNotifications feed={teamNotifications} />
          </div>
          {[9, 10].map((index) => (
            <div
              key={index}
              className={`dashboard-content-panel${activeSection === index ? " is-active" : ""}`}
              aria-hidden={activeSection !== index}
              inert={activeSection !== index}
            >
              <section className="dashboard-profile dashboard-network-section">
                <h2>{sidebarItems[index]}</h2>
                <div className="dashboard-network-empty">
                  <DashboardNavIcon item={sidebarItems[index]} />
                  <p>
                    {index === 9
                      ? "Your communities will appear here."
                      : "Your connections will appear here."}
                  </p>
                </div>
              </section>
            </div>
          ))}
        </div>
      </main>
      {viewJob && <JobPreviewSheet job={jobFromRecord(viewJob)} onClose={() => setViewJob(null)} />}

      <EmployerBannerModal
        open={bannerModal.open}
        initialStep={bannerModal.step}
        existingBannerUrl={bannerUrl}
        companyName={draft.companyName || savedProfile.companyName}
        sector={draft.sector || savedProfile.sector}
        busy={bannerBusy}
        onClose={() => setBannerModal((current) => ({ ...current, open: false }))}
        onSaveBanner={(file) => uploadCompanyImage("banner", file)}
      />

      <MessageToast
        toast={messageToast}
        onOpen={() => {
          setMessageToast(null);
          selectSection(messageToast?.targetSection ?? 4);
        }}
        onDismiss={() => setMessageToast(null)}
      />
    </div>
  );
}
import CountrySelect from "./CountrySelect";
