import type { JobApplication } from "./applications";
import type { PortalMessage } from "./messages";

type Cache = { userId: string; applications: JobApplication[]; messages: PortalMessage[] };
const memory = new Map<string, Cache>();
function owner() {
  try {
    const project = new URL(
      import.meta.env.VITE_SUPABASE_URL || "https://tuoefnaaroqhguyuwson.supabase.co",
    ).hostname.split(".")[0];
    return JSON.parse(localStorage.getItem(`sb-${project}-auth-token`) || "null")?.user?.id || "";
  } catch {
    return "";
  }
}
const key = (mode: string, userId: string) => `hrwala-conversations:v1:${mode}:${userId}`;
export function readConversationCache(mode: string): Cache | null {
  const userId = owner();
  if (!userId) return null;
  const cacheKey = key(mode, userId);
  try {
    const cached = memory.get(cacheKey) || JSON.parse(localStorage.getItem(cacheKey) || "null");
    return cached?.userId === userId &&
      Array.isArray(cached.applications) &&
      Array.isArray(cached.messages)
      ? cached
      : null;
  } catch {
    return null;
  }
}
export function storeConversationCache(
  mode: string,
  userId: string,
  applications: JobApplication[],
  messages: PortalMessage[],
) {
  if (!userId || userId !== owner()) return;
  const recent = messages.slice(-1000);
  const ids = new Set(recent.map((message) => message.applicationId));
  // Only retain conversation labels, never full candidate profiles or embedded media.
  const labels = applications
    .filter((app) => ids.has(app.id))
    .map(
      (app) =>
        ({
          id: app.id,
          jobTitle: app.jobTitle,
          companyName: app.companyName,
          candidateName: app.candidateName,
          candidateEmail: app.candidateEmail,
        }) as JobApplication,
    );
  const value = { userId, applications: labels, messages: recent };
  memory.set(key(mode, userId), value);
  try {
    localStorage.setItem(key(mode, userId), JSON.stringify(value));
  } catch {
    /* In-memory cache still works. */
  }
}
