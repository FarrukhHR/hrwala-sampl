import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import SearchableSelect from "./SearchableSelect";
import {
  createSupportTicket,
  hasUnreadSupportReply,
  HELP_CATEGORIES,
  HRWALA_CONTACT,
  isSupportTicketUnread,
  loadSupportMessages,
  loadUserSupportTickets,
  markSupportTicketRead,
  readSupportReadMap,
  sendSupportReply,
  subscribeSupportUpdates,
  type SupportMessage,
  type SupportPortalRole,
  type SupportTicket,
  type SupportTicketStatus,
} from "./support";
import "./dashboard-support.css";

interface DashboardHelpTabProps {
  role: SupportPortalRole;
  userName: string;
  userEmail: string;
  active: boolean;
  initialTicketId?: string;
  onUnreadChange?: (hasUnread: boolean) => void;
}

function statusMeta(status: SupportTicketStatus): { label: string; className: string } {
  if (status === "replied") {
    return { label: "HRwala Replied", className: "is-replied" };
  }
  if (status === "closed") {
    return { label: "Resolved", className: "is-closed" };
  }
  return { label: "Waiting for HRwala", className: "is-open" };
}

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function DashboardHelpTab({
  role,
  userName,
  userEmail,
  active,
  initialTicketId = "",
  onUnreadChange,
}: DashboardHelpTabProps) {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedId, setSelectedId] = useState<string>(initialTicketId);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);

  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [queryBody, setQueryBody] = useState("");
  const [replyBody, setReplyBody] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [banner, setBanner] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null,
  );

  const threadEndRef = useRef<HTMLDivElement>(null);

  const syncTickets = useCallback(async () => {
    try {
      const list = await loadUserSupportTickets();
      setTickets(list);
      onUnreadChange?.(hasUnreadSupportReply(list));
      setSelectedId((current) => {
        if (initialTicketId && list.some((t) => t.id === initialTicketId)) {
          return initialTicketId;
        }
        if (current && list.some((t) => t.id === current)) {
          return current;
        }
        return list[0]?.id || "";
      });
    } catch (error) {
      setBanner({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to load support queries.",
      });
    } finally {
      setLoadingTickets(false);
    }
  }, [initialTicketId, onUnreadChange]);

  useEffect(() => {
    void syncTickets();
    return subscribeSupportUpdates(() => {
      void syncTickets();
    });
  }, [syncTickets]);

  useEffect(() => {
    if (initialTicketId) {
      setSelectedId(initialTicketId);
      setShowNewForm(false);
    }
  }, [initialTicketId]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) || null,
    [tickets, selectedId],
  );

  useEffect(() => {
    if (!selectedTicket) {
      setMessages([]);
      return;
    }

    let cancelled = false;
    setLoadingMessages(true);
    void loadSupportMessages(selectedTicket.id)
      .then((rows) => {
        if (cancelled) return;
        setMessages(rows);
        if (active) {
          const latestTs = rows[rows.length - 1]?.createdAt || selectedTicket.lastMessageAt;
          markSupportTicketRead(selectedTicket.id, latestTs);
          onUnreadChange?.(hasUnreadSupportReply(tickets));
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setBanner({
            type: "error",
            text: error instanceof Error ? error.message : "Unable to load messages.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingMessages(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedTicket?.id, selectedTicket?.lastMessageAt, active, tickets, onUnreadChange]);

  useEffect(() => {
    if (!active || !selectedTicket || showNewForm) return;
    const url = new URL(window.location.href);
    if (
      url.searchParams.get("tab") === "help" &&
      url.searchParams.get("ticket") !== selectedTicket.id
    ) {
      url.searchParams.set("ticket", selectedTicket.id);
      history.replaceState({}, "", url.pathname + url.search + url.hash);
    }
  }, [active, selectedTicket, showNewForm]);

  useEffect(() => {
    if (!active || !messages.length) return;
    threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [active, messages.length]);

  async function handleCreateTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setBanner(null);
    setSubmitting(true);
    try {
      const { ticket, message } = await createSupportTicket({
        role,
        userName,
        userEmail,
        category,
        subject,
        body: queryBody,
      });
      setSubject("");
      setQueryBody("");
      setShowNewForm(false);
      setTickets((prev) => [ticket, ...prev.filter((item) => item.id !== ticket.id)]);
      setSelectedId(ticket.id);
      setMessages([message]);
      setBanner({
        type: "success",
        text: "Your query has been sent to HRwala Support. When HRwala replies, it will appear here and you will also receive an email notification.",
      });
    } catch (error) {
      setBanner({
        type: "error",
        text: error instanceof Error ? error.message : "Could not submit your query.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendReply(event?: FormEvent) {
    event?.preventDefault();
    if (!selectedTicket || sendingReply) return;
    if (!replyBody.trim()) return;
    setBanner(null);
    setSendingReply(true);
    try {
      const { message } = await sendSupportReply({
        ticketId: selectedTicket.id,
        senderType: "user",
        senderName: userName || userEmail,
        body: replyBody,
      });
      setReplyBody("");
      setMessages((prev) => [...prev, message]);
      await syncTickets();
    } catch (error) {
      setBanner({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to send reply.",
      });
    } finally {
      setSendingReply(false);
    }
  }

  const readMap = readSupportReadMap();
  const isComposerOpen = showNewForm || (!loadingTickets && tickets.length === 0);

  return (
    <div className="support-wrap dashboard-support">
      <section className="support-card" aria-label="HRwala Help & Support">
        <div className="support-header">
          <div>
            <h2>Help &amp; Support</h2>
            <p>
              Send your query anytime. HRwala will reply in this thread and email you with a direct
              link back to the conversation.
            </p>
          </div>

          <button
            type="button"
            className="support-primary-btn"
            onClick={() => {
              setBanner(null);
              setShowNewForm((open) => !open);
            }}
          >
            {isComposerOpen && tickets.length > 0 ? "Back to Conversations" : "+ New Query"}
          </button>
        </div>

        {banner && (
          <div className={`support-banner is-${banner.type}`} role="status">
            {banner.text}
          </div>
        )}

        {isComposerOpen ? (
          <form className="support-new-form" onSubmit={handleCreateTicket}>
            <div className="support-form-grid">
              <label className="support-field">
                <span>Topic / Category</span>
                <SearchableSelect
                  name="supportCategory"
                  label="Topic / Category"
                  value={category}
                  options={HELP_CATEGORIES}
                  placeholder="Select or type category"
                  allowCustom
                  customLabel="category"
                  onChange={setCategory}
                />
              </label>

              <label className="support-field">
                <span>Subject</span>
                <input
                  type="text"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="Brief title of your question"
                  maxLength={240}
                  required
                />
              </label>
            </div>

            <label className="support-field">
              <span>Your Query</span>
              <textarea
                value={queryBody}
                onChange={(event) => setQueryBody(event.target.value)}
                placeholder="Write your question or issue in detail so HRwala Support can assist you..."
                maxLength={5000}
                required
              />
            </label>

            <div className="support-form-actions">
              {tickets.length > 0 && (
                <button
                  type="button"
                  className="support-outline-btn"
                  onClick={() => setShowNewForm(false)}
                >
                  Cancel
                </button>
              )}
              <button type="submit" className="support-primary-btn" disabled={submitting}>
                {submitting ? "Sending Query..." : "Send Query"}
              </button>
            </div>
          </form>
        ) : loadingTickets ? (
          <div className="support-empty">
            <p>Loading your support conversations...</p>
          </div>
        ) : (
          <div className="support-inbox">
            <div className="support-list-pane" role="listbox" aria-label="Your help queries">
              {tickets.map((ticket) => {
                const badge = statusMeta(ticket.status);
                const unread = isSupportTicketUnread(ticket, readMap);
                const isSelected = ticket.id === selectedTicket?.id;
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`support-ticket-item${isSelected ? " is-active" : ""}`}
                    onClick={() => {
                      setBanner(null);
                      setSelectedId(ticket.id);
                    }}
                  >
                    <div className="support-ticket-top">
                      <span className={`support-status-badge ${badge.className}`}>
                        {badge.label}
                      </span>
                      {unread && (
                        <span
                          className="support-unread-dot"
                          title="New reply from HRwala Support"
                        />
                      )}
                    </div>
                    <div className="support-ticket-subject">{ticket.subject}</div>
                    <div className="support-ticket-meta">
                      <span>{ticket.category}</span>
                      <span>{formatDateTime(ticket.lastMessageAt)}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="support-thread-pane">
              {selectedTicket ? (
                <>
                  <div className="support-thread-head">
                    <div>
                      <h3>{selectedTicket.subject}</h3>
                      <div className="support-thread-sub">
                        <span
                          className={`support-status-badge ${
                            statusMeta(selectedTicket.status).className
                          }`}
                        >
                          {statusMeta(selectedTicket.status).label}
                        </span>
                        <span>{selectedTicket.category}</span>
                        <span>· Started {formatDateTime(selectedTicket.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="support-thread-messages">
                    {loadingMessages ? (
                      <p className="support-contact-sub">Loading messages...</p>
                    ) : (
                      messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`support-bubble ${
                            msg.senderType === "admin" ? "is-admin" : "is-user"
                          }`}
                        >
                          <div className="support-bubble-meta">
                            <span className="support-bubble-author">
                              {msg.senderType === "admin" ? "HRwala Support" : "You"}
                            </span>
                            <span className="support-bubble-time">
                              {formatDateTime(msg.createdAt)}
                            </span>
                          </div>
                          <div>{msg.body}</div>
                        </div>
                      ))
                    )}
                    <div ref={threadEndRef} />
                  </div>

                  <form className="support-composer" onSubmit={handleSendReply}>
                    <textarea
                      value={replyBody}
                      onChange={(event) => setReplyBody(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                          event.preventDefault();
                          void handleSendReply();
                        }
                      }}
                      placeholder="Write a follow-up reply to HRwala Support..."
                      maxLength={5000}
                      rows={2}
                    />
                    <button
                      type="submit"
                      className="support-primary-btn"
                      disabled={sendingReply || !replyBody.trim()}
                    >
                      {sendingReply ? "Sending..." : "Send Reply"}
                    </button>
                  </form>
                </>
              ) : (
                <div className="support-empty">
                  <h3>Select a conversation</h3>
                  <p>
                    Choose any query on the left to read HRwala&apos;s reply or write a follow-up.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="support-card support-contact-card" aria-label="Contact HRwala Directly">
        <h3>Contact HRwala Directly</h3>
        <p className="support-contact-sub">
          Prefer direct contact? Click below to call, start a WhatsApp chat, or send us an email.
        </p>

        <div className="support-contact-grid">
          <a href={HRWALA_CONTACT.phoneHref} className="support-contact-item is-phone">
            <span className="support-contact-icon" aria-hidden="true">
              <img src="/assets/contact-icons/phone.svg" alt="" width="22" height="22" />
            </span>
            <div>
              <strong>Phone Call</strong>
              <span>{HRWALA_CONTACT.phoneDisplay}</span>
            </div>
          </a>

          <a
            href={HRWALA_CONTACT.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="support-contact-item is-whatsapp"
          >
            <span className="support-contact-icon" aria-hidden="true">
              <img src="/assets/contact-icons/whatsapp.svg" alt="" width="22" height="22" />
            </span>
            <div>
              <strong>WhatsApp Chat</strong>
              <span>{HRWALA_CONTACT.whatsappDisplay}</span>
            </div>
          </a>

          <a href={HRWALA_CONTACT.emailHref} className="support-contact-item is-email">
            <span className="support-contact-icon" aria-hidden="true">
              <img src="/assets/contact-icons/envelope.svg" alt="" width="22" height="22" />
            </span>
            <div>
              <strong>Email Support</strong>
              <span>{HRWALA_CONTACT.email}</span>
            </div>
          </a>
        </div>
      </section>
    </div>
  );
}
