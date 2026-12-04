export const PREFS_UPDATED_EVENT = "hrwala-prefs-updated";

export type CandidatePrefs = {
  application: boolean;
  interviews: boolean;
  messages: boolean;
  conversationNotifications: boolean;
  enterToSend: boolean;
  notificationSound: boolean;
  frequency: "Daily" | "Weekly" | "Off";
  visibility: "applications" | "all";
  showPhone: boolean;
};

export type EmployerPrefs = {
  newApplications: boolean;
  candidateMessages: boolean;
  conversationNotifications: boolean;
  interviewUpdates: boolean;
  jobListingExpiry: boolean;
  enterToSend: boolean;
  notificationSound: boolean;
  companyVisibility: "everyone" | "candidates";
};

export const defaultCandidatePrefs: CandidatePrefs = {
  application: true,
  interviews: true,
  messages: true,
  conversationNotifications: true,
  enterToSend: true,
  notificationSound: true,
  frequency: "Weekly",
  visibility: "applications",
  showPhone: false,
};

export const defaultEmployerPrefs: EmployerPrefs = {
  newApplications: true,
  candidateMessages: true,
  conversationNotifications: true,
  interviewUpdates: true,
  jobListingExpiry: true,
  enterToSend: true,
  notificationSound: true,
  companyVisibility: "everyone",
};

export function readCandidatePrefs(): CandidatePrefs {
  try {
    return {
      ...defaultCandidatePrefs,
      ...JSON.parse(localStorage.getItem("hrwala-settings") || "{}"),
    };
  } catch {
    return defaultCandidatePrefs;
  }
}

export function readEmployerPrefs(): EmployerPrefs {
  try {
    const raw = JSON.parse(localStorage.getItem("hrwala-employer-settings") || "{}");
    const merged = { ...defaultEmployerPrefs, ...(raw && typeof raw === "object" ? raw : {}) };
    return {
      ...merged,
      companyVisibility: merged.companyVisibility === "candidates" ? "candidates" : "everyone",
    };
  } catch {
    return defaultEmployerPrefs;
  }
}
