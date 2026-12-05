import { supabase } from "../supabase";

export type SupportPortalRole = "candidate" | "employer";
export type SupportTicketStatus = "open" | "replied" | "closed";
export type SupportSenderType = "user" | "admin";

export type SupportTicket = {
  id: string;
  userId: string;
  portalRole: SupportPortalRole;
  userName: string;
  userEmail: string;
  category: string;
  subject: string;
  status: SupportTicketStatus;
  lastSender: SupportSenderType;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
};

export type SupportMessage = {
  id: string;
  ticketId: string;
  senderType: SupportSenderType;
  senderId: string;
  senderName: string;
  body: string;
  createdAt: string;
};

export type FeedbackEntry = {
  id: string;
  userId: string;
  portalRole: SupportPortalRole;
  userName: string;
  userEmail: string;
  serviceTopic: string;
  message: string;
  createdAt: string;
};

export type SupportNotifyResult = {
  ok: boolean;
  sent?: boolean;
  skipped?: boolean;
  reason?: string;
  error?: string;
};

export const HRWALA_CONTACT = {
  phoneDisplay: "+92 300 8523878",
  phoneHref: "tel:+923008523878",
  whatsappDisplay: "+92 305 5243737",
  whatsappHref: "https://wa.me/923055243737",
  email: "hello@hrwala.net",
  emailHref: "mailto:hello@hrwala.net",
} as const;

export const HELP_CATEGORIES = [
  "Account & Login",
  "Job Applications & Alerts",
  "Job Posting & Candidates",
  "Profile & CV",
  "Messages & Notifications",
  "HRwala Services & Certifications",
  "Technical Issue",
  "Other",
];

export const FEEDBACK_TOPICS = [
  "HRwala Job Portal",
  "HRwala Software",
  "HR All-in-One",
  "Brand Standards",
  "HR Certification",
  "Your Advisor",
  "Head Hunting",
  "Hospitality Talent",
  "Website & Mobile Experience",
  "General Suggestion",
];

export const SUPPORT_UPDATED_EVENT = "hrwala-support-updated";
export const SUPPORT_READ_EVENT = "hrwala-support-read";
const READ_STORAGE_KEY = "hrwala-read-support-tickets";

type RawTicket = {
  id: string;
  user_id: string;
  portal_role: SupportPortalRole;
  user_name: string;
  user_email: string;
  category: string;
  subject: string;
  status: SupportTicketStatus;
  last_sender: SupportSenderType;
  last_message_at: string;
  created_at: string;
  updated_at: string;
};

type RawMessage = {
  id: string;
  ticket_id: string;
  sender_type: SupportSenderType;
  sender_id: string;
  sender_name: string;
  body: string;
  created_at: string;
};

type RawFeedback = {
  id: string;
  user_id: string;
  portal_role: SupportPortalRole;
  user_name: string;
  user_email: string;
  service_topic: string;
  message: string;
  created_at: string;
};

function mapTicket(row: RawTicket): SupportTicket {
  return {
    id: row.id,
    userId: row.user_id,
    portalRole: row.portal_role,
    userName: row.user_name || "",
    userEmail: row.user_email || "",
    category: row.category || "General Support",
    subject: row.subject || "Support Query",
    status: row.status,
    lastSender: row.last_sender,
    lastMessageAt: row.last_message_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMessage(row: RawMessage): SupportMessage {
  return {
    id: row.id,
    ticketId: row.ticket_id,
    senderType: row.sender_type,
    senderId: row.sender_id,
    senderName: row.sender_name || (row.sender_type === "admin" ? "HRwala Support" : "User"),
    body: row.body,
    createdAt: row.created_at,
  };
}

function mapFeedback(row: RawFeedback): FeedbackEntry {
  return {
    id: row.id,
    userId: row.user_id,
    portalRole: row.portal_role,
    userName: row.user_name || "",
    userEmail: row.user_email || "",
    serviceTopic: row.service_topic || "HRwala Platform",
    message: row.message,
    createdAt: row.created_at,
  };
}

function friendlySupportError(error: { code?: string; message?: string } | null, fallback: string): Error {
  const code = error?.code || "";
  const msg = (error?.message || "").toLowerCase();
  if (code === "PGRST205" || code === "42P01" || msg.includes("could not find the table")) {
    return new Error(
      "Support service database setup is pending. Please run the Help & Feedback SQL migration or contact hello@hrwala.net.",
    );
  }
  return new Error(error?.message || fallback);
}

export async function notifySupportEmail(payload: {
  event: "admin_reply" | "user_query" | "user_reply" | "feedback";
  ticketId?: string;
  messageId?: string;
  feedbackId?: string;
}): Promise<SupportNotifyResult> {
  try {
    const { data, error } = await supabase.functions.invoke("support-notify", {
      body: payload,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    return (data as SupportNotifyResult) || { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Email notification skipped.",
    };
  }
}

export async function loadUserSupportTickets(): Promise<SupportTicket[]> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return [];

  const { data, error } = await supabase
    .from("hrwala_support_tickets")
    .select("*")
    .eq("user_id", user.id)
    .order("last_message_at", { ascending: false });

  if (error) {
    throw friendlySupportError(error, "Unable to load your support queries right now.");
  }
  return ((data || []) as RawTicket[]).map(mapTicket);
}

export async function loadSupportMessages(ticketId: string): Promise<SupportMessage[]> {
  if (!ticketId) return [];
  const { data, error } = await supabase
    .from("hrwala_support_messages")
    .select("*")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: true });

  if (error) {
    throw friendlySupportError(error, "Unable to load conversation messages.");
  }
  return ((data || []) as RawMessage[]).map(mapMessage);
}

export async function createSupportTicket(params: {
  role: SupportPortalRole;
  userName: string;
  userEmail: string;
  category: string;
  subject: string;
  body: string;
}): Promise<{ ticket: SupportTicket; message: SupportMessage }> {
  const subject = params.subject.trim();
  const body = params.body.trim();
  const category = params.category.trim() || "General Support";
  if (!subject) throw new Error("Please enter a subject for your query.");
  if (subject.length > 240) throw new Error("Subject must be 240 characters or fewer.");
  if (!body) throw new Error("Please describe how HRwala can help you.");
  if (body.length > 5000) throw new Error("Message must be 5,000 characters or fewer.");

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error("Please sign in again to submit your query.");
  }

  const resolvedEmail = (params.userEmail || user.email || "").trim().toLowerCase();
  const resolvedName = (
    params.userName ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    resolvedEmail.split("@")[0] ||
    "HRwala User"
  ).trim();

  const { data: ticketRow, error: ticketError } = await supabase
    .from("hrwala_support_tickets")
    .insert({
      user_id: user.id,
      portal_role: params.role,
      user_name: resolvedName,
      user_email: resolvedEmail,
      category,
      subject,
      status: "open",
      last_sender: "user",
    })
    .select("*")
    .single();

  if (ticketError || !ticketRow) {
    throw friendlySupportError(ticketError, "Could not create your support query. Please try again.");
  }

  const { data: msgRow, error: msgError } = await supabase
    .from("hrwala_support_messages")
    .insert({
      ticket_id: ticketRow.id,
      sender_type: "user",
      sender_id: user.id,
      sender_name: resolvedName,
      body,
    })
    .select("*")
    .single();

  if (msgError || !msgRow) {
    throw friendlySupportError(msgError, "Your query was created, but the message failed to save.");
  }

  const ticket = mapTicket(ticketRow as RawTicket);
  const message = mapMessage(msgRow as RawMessage);

  markSupportTicketRead(ticket.id, message.createdAt);
  window.dispatchEvent(new CustomEvent(SUPPORT_UPDATED_EVENT));
  void notifySupportEmail({
    event: "user_query",
    ticketId: ticket.id,
    messageId: message.id,
  });

  return { ticket, message };
}

export async function sendSupportReply(params: {
  ticketId: string;
  senderType: SupportSenderType;
  senderName: string;
  body: string;
}): Promise<{ message: SupportMessage; emailResult: SupportNotifyResult }> {
  const body = params.body.trim();
  if (!body) throw new Error("Please write a reply before sending.");
  if (body.length > 5000) throw new Error("Reply must be 5,000 characters or fewer.");

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error("Please sign in again to send a reply.");
  }

  const resolvedName =
    params.senderName.trim() ||
    (params.senderType === "admin" ? "HRwala Support" : user.email?.split("@")[0] || "HRwala User");

  const { data: msgRow, error: msgError } = await supabase
    .from("hrwala_support_messages")
    .insert({
      ticket_id: params.ticketId,
      sender_type: params.senderType,
      sender_id: user.id,
      sender_name: resolvedName,
      body,
    })
    .select("*")
    .single();

  if (msgError || !msgRow) {
    throw friendlySupportError(msgError, "Reply could not be sent. Please try again.");
  }

  const message = mapMessage(msgRow as RawMessage);
  if (params.senderType === "user") {
    markSupportTicketRead(params.ticketId, message.createdAt);
  }
  window.dispatchEvent(new CustomEvent(SUPPORT_UPDATED_EVENT));

  const emailResult = await notifySupportEmail({
    event: params.senderType === "admin" ? "admin_reply" : "user_reply",
    ticketId: params.ticketId,
    messageId: message.id,
  });

  return { message, emailResult };
}

export async function updateSupportTicketStatus(
  ticketId: string,
  status: SupportTicketStatus,
): Promise<void> {
  const { error } = await supabase
    .from("hrwala_support_tickets")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", ticketId);

  if (error) {
    throw friendlySupportError(error, "Unable to update ticket status.");
  }
  window.dispatchEvent(new CustomEvent(SUPPORT_UPDATED_EVENT));
}

export async function loadUserFeedback(): Promise<FeedbackEntry[]> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return [];

  const { data, error } = await supabase
    .from("hrwala_feedback")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw friendlySupportError(error, "Unable to load your submitted feedback.");
  }
  return ((data || []) as RawFeedback[]).map(mapFeedback);
}

export async function submitFeedback(params: {
  role: SupportPortalRole;
  userName: string;
  userEmail: string;
  serviceTopic: string;
  message: string;
}): Promise<FeedbackEntry> {
  const serviceTopic = params.serviceTopic.trim() || "General Suggestion";
  const message = params.message.trim();
  if (!message) throw new Error("Please write your feedback or suggestion before sending.");
  if (message.length > 5000) throw new Error("Feedback must be 5,000 characters or fewer.");

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error("Please sign in again to send feedback.");
  }

  const resolvedEmail = (params.userEmail || user.email || "").trim().toLowerCase();
  const resolvedName = (
    params.userName ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    resolvedEmail.split("@")[0] ||
    "HRwala User"
  ).trim();

  const { data, error } = await supabase
    .from("hrwala_feedback")
    .insert({
      user_id: user.id,
      portal_role: params.role,
      user_name: resolvedName,
      user_email: resolvedEmail,
      service_topic: serviceTopic,
      message,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw friendlySupportError(error, "Unable to send feedback right now. Please try again.");
  }

  const entry = mapFeedback(data as RawFeedback);
  void notifySupportEmail({
    event: "feedback",
    feedbackId: entry.id,
  });

  return entry;
}

export async function checkIsSupportAdmin(): Promise<boolean> {
  const { data, error } = await supabase.rpc("is_hrwala_support_admin");
  if (error) return false;
  return Boolean(data);
}

export async function loadAllSupportTickets(): Promise<SupportTicket[]> {
  const { data, error } = await supabase
    .from("hrwala_support_tickets")
    .select("*")
    .order("last_message_at", { ascending: false });

  if (error) {
    throw friendlySupportError(error, "Unable to load support desk tickets.");
  }
  return ((data || []) as RawTicket[]).map(mapTicket);
}

export async function loadAllFeedback(): Promise<FeedbackEntry[]> {
  const { data, error } = await supabase
    .from("hrwala_feedback")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw friendlySupportError(error, "Unable to load submitted feedback.");
  }
  return ((data || []) as RawFeedback[]).map(mapFeedback);
}

export function readSupportReadMap(): Record<string, string> {
  try {
    const raw = JSON.parse(localStorage.getItem(READ_STORAGE_KEY) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function markSupportTicketRead(ticketId: string, timestamp?: string) {
  if (!ticketId) return;
  const ts = timestamp || new Date().toISOString();
  try {
    const map = readSupportReadMap();
    if ((map[ticketId] || "") >= ts) return;
    map[ticketId] = ts;
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent(SUPPORT_READ_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function isSupportTicketUnread(ticket: SupportTicket, readMap = readSupportReadMap()): boolean {
  return ticket.lastSender === "admin" && ticket.lastMessageAt > (readMap[ticket.id] || "");
}

export function hasUnreadSupportReply(tickets: SupportTicket[]): boolean {
  const readMap = readSupportReadMap();
  return tickets.some((ticket) => isSupportTicketUnread(ticket, readMap));
}

export function subscribeSupportUpdates(listener: () => void): () => void {
  const suffix = crypto.randomUUID();
  const channel = supabase
    .channel(`hrwala-support-${suffix}`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "hrwala_support_messages" },
      listener,
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "hrwala_support_tickets" },
      listener,
    )
    .subscribe();

  const onEvent = () => listener();
  const polling = window.setInterval(() => {
    if (!document.hidden) onEvent();
  }, 20000);

  window.addEventListener(SUPPORT_UPDATED_EVENT, onEvent);
  window.addEventListener(SUPPORT_READ_EVENT, onEvent);

  return () => {
    window.clearInterval(polling);
    void supabase.removeChannel(channel);
    window.removeEventListener(SUPPORT_UPDATED_EVENT, onEvent);
    window.removeEventListener(SUPPORT_READ_EVENT, onEvent);
  };
}
