import { isManagementSessionActive, type PortalUsersDirectoryResult } from "./management-api";
const KEY = "hrwala-management-directory-summary-v1";
const SESSION_KEY = "hrwala-management-session-v1";
export type DirectorySummary = { stats: PortalUsersDirectoryResult["stats"] };
function owner(): string {
  if (!isManagementSessionActive()) return "";
  const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  return typeof session?.signedInAt === "string" ? session.signedInAt : "";
}
export function readDirectorySummary(): DirectorySummary | null {
  try {
    const currentOwner = owner();
    const cached = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (!currentOwner || cached?.owner !== currentOwner || Date.now() - cached.savedAt > 600000)
      return null;
    const stats = cached.stats;
    if (
      !stats ||
      ![stats.total, stats.companies, stats.candidates].every(
        (value) => Number.isSafeInteger(value) && value >= 0,
      )
    )
      return null;
    return {
      stats: {
        total: stats.total,
        companies: stats.companies,
        candidates: stats.candidates,
        ...(Number.isSafeInteger(stats.totalJobs) && stats.totalJobs >= 0
          ? { totalJobs: stats.totalJobs }
          : {}),
      },
    };
  } catch {
    return null;
  }
}
export function saveDirectorySummary(
  directory: PortalUsersDirectoryResult,
): DirectorySummary | null {
  if (directory.source !== "portal") return null;
  try {
    const currentOwner = owner();
    if (!currentOwner) return null;
    const { total, companies, candidates, totalJobs } = directory.stats;
    const summary = { stats: { total, companies, candidates, totalJobs } };
    sessionStorage.setItem(
      KEY,
      JSON.stringify({ ...summary, owner: currentOwner, savedAt: Date.now() }),
    );
    return summary;
  } catch {
    return null;
  }
}
