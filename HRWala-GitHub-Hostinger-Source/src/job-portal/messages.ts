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

  const { data, error } = await supabase
    .from("hrwala_messages")
    .select("id,application_id,sender_id,body,created_at")
    .in("application_id", ids)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error("Messages could not be loaded. Please try again.");
  }
  return normalizeMessages(data);
}

export async function sendMessage(applicationId: string, body: string): Promise<PortalMessage> {
  const message = body.trim();
  if (!message) throw new Error("Please enter a message.");

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) throw new Error("Please sign in again to send a message.");

  const { data, error } = await supabase
    .from("hrwala_messages")
    .insert({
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
    .channel("hrwala-messages")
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
  window.addEventListener(MESSAGES_UPDATED_EVENT, onUpdate);
  window.addEventListener("storage", onStorage);

  return () => {
    void supabase.removeChannel(channel);
    window.removeEventListener(MESSAGES_UPDATED_EVENT, onUpdate);
    window.removeEventListener("storage", onStorage);
  };
}
