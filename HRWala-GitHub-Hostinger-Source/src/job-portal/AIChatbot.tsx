import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { supabase } from "../supabase";
import "./ai-chatbot.css";
type Message = { role: "user" | "assistant"; content: string };
const GUEST_USAGE_KEY = "hrwala-ai-guest-messages-used";
function readGuestUsage() {
  try {
    return Math.max(0, Math.min(4, Number(localStorage.getItem(GUEST_USAGE_KEY)) || 0));
  } catch {
    return 0;
  }
}
type RelatedJob = { id: string; title: string; company: string };
export default function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [bannerHost, setBannerHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const findHost = () => setBannerHost(document.getElementById("roomi-banner-chat"));
    findHost();
    const observer = new MutationObserver(findHost);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  const [closing, setClosing] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) {
      setClosing(false);
      return;
    }
    if (!closing) return;
    const timer = window.setTimeout(() => {
      setClosing(false);
      if (bannerHost)
        document.querySelector<HTMLButtonElement>(".jp-roomi-talk")?.focus({ preventScroll: true });
      else launcher.current?.focus({ preventScroll: true });
    }, 240);
    return () => window.clearTimeout(timer);
  }, [open, closing, bannerHost]);
  function closeChat() {
    setClosing(true);
    setOpen(false);
  }
  const [userId, setUserId] = useState("");
  const [authReady, setAuthReady] = useState(false);
  const [historyFor, setHistoryFor] = useState<string | null>(null);
  const historyPending = !authReady || (!!userId && historyFor !== userId);
  const [guestUsed, setGuestUsed] = useState(readGuestUsage);
  const maxLength = userId ? 2000 : 50;
  const guestExhausted = !userId && guestUsed >= 4;
  const limitRef = useRef(maxLength);
  limitRef.current = maxLength;
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [related, setRelated] = useState<RelatedJob[]>([]);
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onOpen = (event: Event) => {
      setOpen(true);
      if (typeof (event as CustomEvent).detail === "string")
        setDraft((event as CustomEvent).detail.slice(0, limitRef.current));
    };
    window.addEventListener("hrwala-open-ai", onOpen);
    void supabase.auth
      .getSession()
      .then(({ data }) => {
        setUserId(data.session?.user.id || "");
        setAuthReady(true);
      })
      .catch(() => setAuthReady(true));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      request.current?.abort();
      setBusy(false);
      setUserId(session?.user.id || "");
      setAuthReady(true);
      setHistoryFor(null);
      setMessages([]);
      setRelated([]);
      setError("");
    });
    return () => {
      request.current?.abort();
      data.subscription.unsubscribe();
      window.removeEventListener("hrwala-open-ai", onOpen);
    };
  }, []);
  useEffect(() => {
    if (!open || !userId || historyFor === userId) return;
    let active = true;
    void supabase
      .from("chat_messages")
      .select("role,content,created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20)
      .then(
        ({ data, error }) => {
          if (!active) return;
          if (!error && data) setMessages(data.reverse() as Message[]);
          setHistoryFor(userId);
        },
        () => {
          if (active) setHistoryFor(userId);
        },
      );
    return () => {
      active = false;
    };
  }, [open, userId, historyFor]);
  useEffect(() => {
    setDraft((current) => current.slice(0, maxLength));
  }, [maxLength]);
  useEffect(() => {
    if (open && !historyPending) input.current?.focus();
  }, [open, userId, historyPending]);
  useEffect(() => {
    if (open) bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages, busy, open]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeChat();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  async function send(event: FormEvent) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || busy || historyPending || guestExhausted || message.length > maxLength) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError("");
    setDraft("");
    setRelated([]);
    setMessages((current) => [...current, { role: "user", content: message }]);
    try {
      const { data, error } = await supabase.functions.invoke("ai-chat", {
        body: { message, ...(!userId ? { history: messages.slice(-6) } : {}) },
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      const applyQuota = (payload: { quota?: { used?: unknown } } | null) => {
        if (userId || typeof payload?.quota?.used !== "number") return;
        const used = Math.max(0, Math.min(4, payload.quota.used));
        setGuestUsed(used);
        try {
          localStorage.setItem(GUEST_USAGE_KEY, String(used));
        } catch {
          /* Server still enforces the allowance. */
        }
      };
      applyQuota(data);
      if (error || data?.error || !data?.reply) {
        let detail = data?.error;
        if (!detail && error && "context" in error && error.context instanceof Response) {
          const payload = await error.context.json().catch(() => ({}));
          applyQuota(payload);
          detail = payload.error;
        }
        throw new Error(detail || "Roomi could not reply. Please try again.");
      }
      setMessages((current) => [...current, { role: "assistant", content: data.reply }]);
      setRelated(Array.isArray(data.related_jobs) ? data.related_jobs : []);
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error instanceof Error ? error.message : "Unable to send message.");
        setDraft(message);
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }
  if (import.meta.env.VITE_AI_CHAT_ENABLED === "false") return null;
  return createPortal(
    <div
      className={
        "hrwala-ai-widget" +
        (bannerHost ? " roomi-embedded" : "") +
        (open ? " is-open" : closing ? " is-closing" : "")
      }
    >
      {(open || closing) && (
        <section
          id="roomi-chat"
          className="hrwala-ai-chat"
          role="dialog"
          aria-label="Talk to Roomi"
          aria-hidden={!open}
          inert={!open}
        >
          <header>
            <div>
              <span className="roomi-header-mark" aria-hidden="true">
                <img src="/images/roomi-profile.png" alt="" />
              </span>
              <div className="roomi-header-identity">
                <strong>Roomi</strong>
                <small>
                  <span className="roomi-online-dot" aria-hidden="true" />
                  Online
                </small>
              </div>
            </div>
            <button type="button" aria-label="Close Roomi" onClick={closeChat}>
              &times;
            </button>
          </header>
          <div className="hrwala-ai-messages" aria-live="polite" aria-busy={busy || historyPending}>
            {historyPending ? (
              <div className="roomi-history-loading" role="status">
                Loading your conversation...
              </div>
            ) : (
              <>
                {guestExhausted && (
                  <p className="roomi-signin-note">
                    <a href="/login">Sign in to continue chatting</a>
                  </p>
                )}
                {messages.length === 0 && (
                  <div className="roomi-welcome">
                    <h3>
                      Hi, I&#39;m <span>Roomi</span>.
                    </h3>
                    <p>Your next opportunity starts with a conversation.</p>
                    <div className="roomi-prompts">
                      {[
                        "Find jobs in Lahore",
                        "Help me improve my CV",
                        "Prepare for an interview",
                        "Write a cover letter",
                      ].map((prompt, index) => (
                        <button
                          type="button"
                          key={prompt}
                          disabled={guestExhausted || historyPending}
                          onClick={() => {
                            setDraft(prompt.slice(0, maxLength));
                            input.current?.focus();
                          }}
                        >
                          <span className="roomi-prompt-icon" aria-hidden="true">
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              {index === 0 ? (
                                <>
                                  <rect x="3" y="7" width="18" height="14" rx="3" />
                                  <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12a23 23 0 0 0 18 0M12 12v3" />
                                </>
                              ) : index === 1 ? (
                                <>
                                  <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5" />
                                </>
                              ) : index === 2 ? (
                                <>
                                  <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H5l-3 2v-9.5A8.5 8.5 0 0 1 10.5 4h2a8.5 8.5 0 0 1 8.5 7.5Z" />
                                  <path d="M8 11h8M8 15h5" />
                                </>
                              ) : (
                                <>
                                  <rect x="3" y="5" width="18" height="14" rx="3" />
                                  <path d="m3 7 9 6 9-6" />
                                </>
                              )}
                            </svg>
                          </span>
                          <span className="roomi-prompt-label">
                            {
                              ["Find a job", "Improve my CV", "Interview prep", "Cover letter"][
                                index
                              ]
                            }
                          </span>
                          <span className="roomi-prompt-description">
                            {
                              [
                                "Explore opportunities",
                                "Polish your profile",
                                "Practise with Roomi",
                                "Make an impression",
                              ][index]
                            }
                          </span>
                          <svg
                            className="roomi-prompt-chevron"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="m9 18 6-6-6-6" />
                          </svg>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {messages.map((message, index) => (
                  <div key={index} className={"hrwala-ai-message " + message.role}>
                    <small>{message.role === "user" ? "You" : "Roomi"}</small>
                    <p>{message.content}</p>
                  </div>
                ))}
                {related.length > 0 && (
                  <div className="hrwala-ai-related">
                    <strong>Related jobs</strong>
                    {related.map((job) => (
                      <a key={job.id} href={"/jobs?job=" + encodeURIComponent(job.id)}>
                        {job.title}
                        <small>{job.company}</small>
                      </a>
                    ))}
                  </div>
                )}
                {busy && (
                  <p className="roomi-typing" role="status">
                    <span aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>{" "}
                    Roomi is replying...
                  </p>
                )}
                {error && (
                  <p className="hrwala-ai-error" role="alert">
                    {error}
                  </p>
                )}
              </>
            )}
            <div ref={bottom} />
          </div>
          <form onSubmit={send}>
            <textarea
              ref={input}
              value={draft}
              maxLength={maxLength}
              disabled={guestExhausted || historyPending}
              aria-label="Message Roomi"
              placeholder="Ask Roomi..."
              rows={1}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void send(event);
                }
              }}
            />
            <button
              type="submit"
              aria-label="Send message"
              title="Send message"
              disabled={
                guestExhausted ||
                historyPending ||
                busy ||
                !draft.trim() ||
                draft.length > maxLength
              }
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m5 12 7-7 7 7M12 5v14" />
              </svg>
            </button>
          </form>
        </section>
      )}
      {!bannerHost && (
        <button
          ref={launcher}
          className="hrwala-ai-launch"
          type="button"
          aria-controls="roomi-chat"
          aria-expanded={open}
          aria-label={open ? "Close Roomi" : "Open Roomi"}
          onClick={() => (open ? closeChat() : setOpen(true))}
        >
          <span className="roomi-invitation">Talk to Roomi</span>
          <span className="roomi-close-icon" aria-hidden="true">
            &times;
          </span>
          <img
            src="/images/hrwala-ai-assistant.png"
            alt=""
            width="144"
            height="180"
            draggable={false}
          />
        </button>
      )}
    </div>,
    bannerHost || document.body,
  );
}
