import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import SiteHeader from "../SiteHeader";
import { supabase } from "../supabase";
import AuthCaptcha, { captchaEnabled } from "./AuthCaptcha";
import {
  checkIsSupportAdmin,
  loadAllFeedback,
  loadAllSupportTickets,
  loadSupportMessages,
  sendSupportReply,
  subscribeSupportUpdates,
  updateSupportTicketStatus,
  type FeedbackEntry,
  type SupportMessage,
  type SupportTicket,
  type SupportTicketStatus,
} from "./support";
import "./dashboard-support.css";

type AdminTab = "tickets" | "feedback";
type TicketFilter = "all" | "open" | "replied" | "closed";
type RoleFilter = "all" | "candidate" | "employer";

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function statusBadge(status: SupportTicketStatus) {
  if (status === "replied") return { label: "Replied", className: "is-replied" };
  if (status === "closed") return { label: "Resolved", className: "is-closed" };
  return { label: "Needs Reply", className: "is-open" };
}

export default function SupportAdminPage() {
  const [authState, setAuthState] = useState<"checking" | "signed-out" | "denied" | "admin">(
    "checking",
  );
  const [adminEmail, setAdminEmail] = useState("");
  const [loginEmail, setLoginEmail] = useState("hello@hrwala.net");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaAttempt, setCaptchaAttempt] = useState(0);

  const [tab, setTab] = useState<AdminTab>("tickets");
  const [ticketFilter, setTicketFilter] = useState<TicketFilter>("all");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [search, setSearch] = useState("");

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackEntry[]>([]);
  const [selectedId, setSelectedId] = useState(
    () => new URLSearchParams(window.location.search).get("ticket") || "",
  );
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);
  const [banner, setBanner] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null,
  );

  const verifyAdmin = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setAuthState("signed-out");
        setAdminEmail("");
        setTickets([]);
        setFeedbackList([]);
        setMessages([]);
        return;
      }
      setAdminEmail(user.email || "");
      const allowed = await checkIsSupportAdmin();
      setAuthState(allowed ? "admin" : "denied");
      if (!allowed) {
        setTickets([]);
        setFeedbackList([]);
        setMessages([]);
      }
    } catch {
      setAuthState("denied");
      setTickets([]);
      setFeedbackList([]);
      setMessages([]);
      setLoginError("Unable to verify support access. Please try again.");
    }
  }, []);

  useEffect(() => {
    void verifyAdmin();
    const { data } = supabase.auth.onAuthStateChange(() => {
      // Supabase auth callbacks hold a lock: defer further auth requests.
      window.setTimeout(() => void verifyAdmin(), 0);
    });
    return () => data.subscription.unsubscribe();
  }, [verifyAdmin]);

  const loadDeskData = useCallback(async () => {
    if (authState !== "admin") return;
    try {
      const [allTickets, allFeedback] = await Promise.all([
        loadAllSupportTickets(),
        loadAllFeedback(),
      ]);
      setTickets(allTickets);
      setFeedbackList(allFeedback);
      setSelectedId((current) => {
        const fromUrl = new URLSearchParams(window.location.search).get("ticket") || "";
        if (fromUrl && allTickets.some((t) => t.id === fromUrl)) return fromUrl;
        if (current && allTickets.some((t) => t.id === current)) return current;
        return allTickets[0]?.id || "";
      });
    } catch (error) {
      setBanner({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to load support desk data.",
      });
    }
  }, [authState]);

  useEffect(() => {
    if (authState !== "admin") return;
    void loadDeskData();
    return subscribeSupportUpdates(() => {
      void loadDeskData();
    });
  }, [authState, loadDeskData]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) || null,
    [tickets, selectedId],
  );

  useEffect(() => {
    if (!selectedTicket || authState !== "admin") {
      setMessages([]);
      return;
    }
    let cancelled = false;
    void loadSupportMessages(selectedTicket.id)
      .then((rows) => {
        if (!cancelled) setMessages(rows);
      })
      .catch(() => {
        if (!cancelled) setMessages([]);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedTicket?.id, selectedTicket?.lastMessageAt, authState]);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (ticketFilter !== "all" && t.status !== ticketFilter) return false;
      if (roleFilter !== "all" && t.portalRole !== roleFilter) return false;
      if (!q) return true;
      return (
        t.subject.toLowerCase().includes(q) ||
        t.userName.toLowerCase().includes(q) ||
        t.userEmail.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [tickets, ticketFilter, roleFilter, search]);

  const filteredFeedback = useMemo(() => {
    const q = search.trim().toLowerCase();
    return feedbackList.filter((f) => {
      if (roleFilter !== "all" && f.portalRole !== roleFilter) return false;
      if (!q) return true;
      return (
        f.serviceTopic.toLowerCase().includes(q) ||
        f.userName.toLowerCase().includes(q) ||
        f.userEmail.toLowerCase().includes(q) ||
        f.message.toLowerCase().includes(q)
      );
    });
  }, [feedbackList, roleFilter, search]);

  async function handleAdminSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loginBusy || (captchaEnabled && !captchaToken)) return;
    setLoginError("");
    setLoginBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
        options: { captchaToken },
      });
      if (error) {
        setLoginError(error.message);
      } else {
        setLoginPassword("");
        await verifyAdmin();
      }
    } catch {
      setLoginError("Unable to sign in. Check your connection and try again.");
    } finally {
      setCaptchaToken("");
      setCaptchaAttempt((n) => n + 1);
      setLoginBusy(false);
    }
  }

  async function handleAdminReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTicket || sendingReply || !replyBody.trim()) return;
    setBanner(null);
    setSendingReply(true);
    try {
      const { message, emailResult } = await sendSupportReply({
        ticketId: selectedTicket.id,
        senderType: "admin",
        senderName: "HRwala Support",
        body: replyBody,
      });
      setReplyBody("");
      setMessages((prev) => [...prev, message]);
      await loadDeskData();
      setBanner(
        emailResult.sent
          ? {
              type: "success",
              text: `Reply saved and email notification sent to ${selectedTicket.userEmail} with a direct conversation button.`,
            }
          : {
              type: "info",
              text: `Reply saved in the user's Help tab. Email delivery note: ${emailResult.reason || emailResult.error || "configure SMTP/Resend secrets on support-notify to also deliver emails."}`,
            },
      );
    } catch (error) {
      setBanner({
        type: "error",
        text: error instanceof Error ? error.message : "Could not send reply.",
      });
    } finally {
      setSendingReply(false);
    }
  }

  async function toggleStatus(nextStatus: SupportTicketStatus) {
    if (!selectedTicket || statusBusy) return;
    setStatusBusy(true);
    try {
      await updateSupportTicketStatus(selectedTicket.id, nextStatus);
      await loadDeskData();
    } catch (error) {
      setBanner({
        type: "error",
        text: error instanceof Error ? error.message : "Could not update ticket status.",
      });
    } finally {
      setStatusBusy(false);
    }
  }

  return (
    <div className="support-admin-shell">
      <div className="design-page portal-shared-header">
        <SiteHeader logoSrc="/assets/portal-account/dashboard-logo.png" />
      </div>

      <main className="support-admin-container">
        {authState === "checking" && (
          <div className="support-card">
            <p className="support-contact-sub">Checking HRwala Support Desk access...</p>
          </div>
        )}

        {authState === "signed-out" && (
          <section className="support-admin-login-card" aria-label="Support Desk Sign In">
            <h1>HRwala Support Desk</h1>
            <p>
              Sign in with your authorized HRwala support email to view and reply to Employee &amp;
              Employer Help queries.
            </p>
            {loginError && <div className="support-banner is-error">{loginError}</div>}
            <form className="support-new-form" onSubmit={handleAdminSignIn}>
              <label className="support-field">
                <span>Support Admin Email</span>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </label>
              <label className="support-field">
                <span>Password</span>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </label>
              <AuthCaptcha key={captchaAttempt} onToken={setCaptchaToken} />
              <button
                type="submit"
                className="support-primary-btn"
                disabled={loginBusy || (captchaEnabled && !captchaToken)}
              >
                {loginBusy ? "Signing In..." : "Sign In to Support Desk"}
              </button>
            </form>
          </section>
        )}

        {authState === "denied" && (
          <section className="support-admin-login-card" aria-label="Support Desk Access Denied">
            <h1>Support Admin Access Required</h1>
            <p>
              You are currently signed in as <strong>{adminEmail || "a non-admin account"}</strong>.
              Only accounts listed in <code>hrwala_support_admins</code> (such as{" "}
              <strong>hello@hrwala.net</strong>) can access Support Desk.
            </p>
            <button
              type="button"
              className="support-outline-btn"
              onClick={() => void supabase.auth.signOut()}
            >
              Sign Out &amp; Switch Account
            </button>
          </section>
        )}

        {authState === "admin" && (
          <>
            <header className="support-admin-topbar">
              <div>
                <h1>HRwala Support Desk</h1>
                <p>
                  Signed in as {adminEmail} · Reply anytime to notify users in-app and via email.
                </p>
              </div>

              <div className="support-admin-tabs">
                <button
                  type="button"
                  className={tab === "tickets" ? "support-primary-btn" : "support-outline-btn"}
                  onClick={() => setTab("tickets")}
                >
                  Help Queries ({tickets.length})
                </button>
                <button
                  type="button"
                  className={tab === "feedback" ? "support-primary-btn" : "support-outline-btn"}
                  onClick={() => setTab("feedback")}
                >
                  Feedback &amp; Suggestions ({feedbackList.length})
                </button>
                <button
                  type="button"
                  className="support-outline-btn"
                  onClick={() => void supabase.auth.signOut()}
                >
                  Sign Out
                </button>
              </div>
            </header>

            {banner && (
              <div className={`support-banner is-${banner.type}`} role="status">
                {banner.text}
              </div>
            )}

            <section className="support-card">
              <div className="support-admin-filter-row">
                <div className="support-chip-group">
                  {tab === "tickets" && (
                    <>
                      {(["all", "open", "replied", "closed"] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          className={`support-chip${ticketFilter === status ? " is-active" : ""}`}
                          onClick={() => setTicketFilter(status)}
                        >
                          {status === "all"
                            ? "All Statuses"
                            : status === "open"
                              ? "Needs Reply"
                              : status === "replied"
                                ? "Replied"
                                : "Resolved"}
                        </button>
                      ))}
                    </>
                  )}
                  {(["all", "candidate", "employer"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={`support-chip${roleFilter === r ? " is-active" : ""}`}
                      onClick={() => setRoleFilter(r)}
                    >
                      {r === "all" ? "Both Portals" : r === "candidate" ? "Employees" : "Employers"}
                    </button>
                  ))}
                </div>

                <input
                  type="search"
                  className="support-search-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, email, subject, topic..."
                />
              </div>

              {tab === "tickets" ? (
                filteredTickets.length === 0 ? (
                  <div className="support-empty">
                    <h3>No Help queries match your filter</h3>
                    <p>
                      New questions sent from Employee or Employer Help tabs will appear here
                      immediately.
                    </p>
                  </div>
                ) : (
                  <div className="support-inbox">
                    <div className="support-list-pane">
                      {filteredTickets.map((ticket) => {
                        const badge = statusBadge(ticket.status);
                        const isSelected = ticket.id === selectedTicket?.id;
                        return (
                          <button
                            key={ticket.id}
                            type="button"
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
                              <span
                                className={`support-role-pill${
                                  ticket.portalRole === "employer" ? " is-employer" : ""
                                }`}
                              >
                                {ticket.portalRole === "employer" ? "Employer" : "Employee"}
                              </span>
                            </div>
                            <div className="support-ticket-subject">{ticket.subject}</div>
                            <div className="support-ticket-meta">
                              <span>{ticket.userName || ticket.userEmail}</span>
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
                                  className={`support-role-pill${
                                    selectedTicket.portalRole === "employer" ? " is-employer" : ""
                                  }`}
                                >
                                  {selectedTicket.portalRole === "employer"
                                    ? "Employer"
                                    : "Employee"}
                                </span>
                                <span>
                                  {selectedTicket.userName} ({selectedTicket.userEmail})
                                </span>
                                <span>· {selectedTicket.category}</span>
                              </div>
                            </div>

                            {selectedTicket.status === "closed" ? (
                              <button
                                type="button"
                                className="support-outline-btn"
                                disabled={statusBusy}
                                onClick={() => void toggleStatus("open")}
                              >
                                Reopen
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="support-outline-btn"
                                disabled={statusBusy}
                                onClick={() => void toggleStatus("closed")}
                              >
                                Mark Resolved
                              </button>
                            )}
                          </div>

                          <div className="support-thread-messages">
                            {messages.map((msg) => (
                              <div
                                key={msg.id}
                                className={`support-bubble ${
                                  msg.senderType === "admin" ? "is-admin" : "is-user"
                                }`}
                              >
                                <div className="support-bubble-meta">
                                  <span className="support-bubble-author">
                                    {msg.senderType === "admin"
                                      ? "HRwala Support"
                                      : selectedTicket.userName || selectedTicket.userEmail}
                                  </span>
                                  <span className="support-bubble-time">
                                    {formatDateTime(msg.createdAt)}
                                  </span>
                                </div>
                                <div>{msg.body}</div>
                              </div>
                            ))}
                          </div>

                          <form className="support-composer" onSubmit={handleAdminReply}>
                            <textarea
                              value={replyBody}
                              onChange={(e) => setReplyBody(e.target.value)}
                              placeholder={`Write HRwala's reply to ${selectedTicket.userName || selectedTicket.userEmail}...`}
                              maxLength={5000}
                              rows={3}
                            />
                            <button
                              type="submit"
                              className="support-primary-btn"
                              disabled={sendingReply || !replyBody.trim()}
                            >
                              {sendingReply ? "Sending..." : "Send Reply & Email"}
                            </button>
                          </form>
                        </>
                      ) : (
                        <div className="support-empty">
                          <h3>Select a query</h3>
                          <p>Choose a Help query from the list to view history and reply.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )
              ) : filteredFeedback.length === 0 ? (
                <div className="support-empty">
                  <h3>No feedback submissions yet</h3>
                  <p>One-way feedback sent by Employees and Employers will appear here.</p>
                </div>
              ) : (
                <div className="feedback-history">
                  {filteredFeedback.map((entry) => (
                    <article key={entry.id} className="feedback-entry">
                      <div className="feedback-entry-top">
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            flexWrap: "wrap",
                          }}
                        >
                          <span className="feedback-topic-pill">{entry.serviceTopic}</span>
                          <span
                            className={`support-role-pill${
                              entry.portalRole === "employer" ? " is-employer" : ""
                            }`}
                          >
                            {entry.portalRole === "employer" ? "Employer" : "Employee"}
                          </span>
                          <strong style={{ fontSize: 13, color: "#0f172a" }}>
                            {entry.userName} ({entry.userEmail})
                          </strong>
                        </div>
                        <span className="feedback-entry-date">
                          {formatDateTime(entry.createdAt)}
                        </span>
                      </div>
                      <p>{entry.message}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
