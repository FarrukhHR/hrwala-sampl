import { supabase } from "../supabase";

export type PortalMessage = {
  id: string;
  applicationId: string;
  senderId: string;
  body: string;
  createdAt: string;
};

export const MESSAGES_UPDATED_EVENT = "hrwala-messages-updated";

function normalizeMessages(
  rows: Array<{
    id: string;
    application_id: string;
    sender_id: string;
    body: string;
    created_at: string;
  }> | null,
): PortalMessage[] {
  return (rows || []).map(row => ({
    id: row.id,
    applicationId: row.application_id,
    senderId: row.sender_id,
    body: row.body,
    createdAt: row.created_at,
  }));
}

export async function loadMessages(applicationIds: string[]): Promise<PortalMessage[]> {
  const ids = [...new Set(applicationIds.filter(Boolean))];
  if (!ids.length) return [];

  const result: PortalMessage[] = [];
  for (let batch = 0; batch < ids.length; batch += 100) {
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await supabase.from('hrwala_messages')
        .select('id,application_id,sender_id,body,created_at')
        .in('application_id', ids.slice(batch, batch + 100))
        .order('created_at', { ascending: true }).order('id')
        .range(offset, offset + 499);
      if (error) throw new Error('Messages could not be loaded. Please try again.');
      result.push(...normalizeMessages(data));
      if (!data || data.length < 500) break;
    }
  }
  return result.sort((a,b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
}

export async function sendMessage(applicationId: string, body: string, messageId = crypto.randomUUID()): Promise<PortalMessage> {
  const message = body.trim();
  if (!message) throw new Error("Please enter a message.");
  if (message.length > 5000) throw new Error("Messages must be 5,000 characters or fewer.");

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) throw new Error("Please sign in again to send a message.");

  const { data, error } = await supabase
    .from("hrwala_messages")
    .insert({
      id: messageId,
      application_id: applicationId,
      sender_id: user.id,
      body: message,
    })
    .select("id,application_id,sender_id,body,created_at")
    .single();

  if (error || !data) {
    throw new Error("Your message could not be sent. Please try again.");
  }

  window.dispatchEvent(new CustomEvent(MESSAGES_UPDATED_EVENT));
  return normalizeMessages([data])[0];
}

export function subscribeMessages(listener: () => void): () => void {
  const channel = supabase
    .channel(`hrwala-messages-${crypto.randomUUID()}`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "hrwala_messages" },
      listener,
    )
    .subscribe();
  const onUpdate = () => listener();
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === "hrwala-messages-last-sent") onUpdate();
  };
  const polling = window.setInterval(() => { if (!document.hidden) onUpdate(); }, 15000);
  window.addEventListener(MESSAGES_UPDATED_EVENT, onUpdate);
  window.addEventListener("storage", onStorage);

  return () => {
    window.clearInterval(polling);
    void supabase.removeChannel(channel);
    window.removeEventListener(MESSAGES_UPDATED_EVENT, onUpdate);
    window.removeEventListener("storage", onStorage);
  };
}

const NOTIFIED_PREFIX = "hrwala-notified-messages:";

export function readNotifiedMessageIds(userId: string): Set<string> {
  if (!userId) return new Set();
  try {
    const raw = JSON.parse(localStorage.getItem(`${NOTIFIED_PREFIX}${userId}`) || "[]");
    return Array.isArray(raw) ? new Set(raw.filter((id): id is string => typeof id === "string")) : new Set();
  } catch {
    return new Set();
  }
}

export function markMessageNotified(userId: string, messageId: string): void {
  if (!userId || !messageId) return;
  try {
    const existing = readNotifiedMessageIds(userId);
    existing.add(messageId);
    const trimmed = [...existing].slice(-200);
    localStorage.setItem(`${NOTIFIED_PREFIX}${userId}`, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota / privacy mode failures.
  }
}

export function isRecentMessage(createdAt: string, maxAgeMs = 5 * 60 * 1000): boolean {
  const ts = Date.parse(createdAt);
  return Number.isFinite(ts) && Date.now() - ts <= maxAgeMs;
}
