import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { supabase } from "../supabase";
import "./ai-chatbot.css";
import RoomiMessage from "./RoomiMessage";
import { roomiShortName } from "./roomi-name";
import RoomiJobCards, { type RoomiJob } from "./RoomiJobCards";
type Message = { role: "user" | "assistant"; content: string; related_jobs?: RoomiJob[] };
const GUEST_USAGE_KEY = "hrwala-ai-guest-messages-used";
function readGuestUsage() {
  try {
    return Math.max(0, Math.min(4, Number(localStorage.getItem(GUEST_USAGE_KEY)) || 0));
  } catch {
    return 0;
  }
}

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
  const [preferredName, setPreferredName] = useState("");
  const accountName = useRef("");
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
        accountName.current =
          data.session?.user.user_metadata?.full_name ||
          data.session?.user.user_metadata?.name ||
          "";
        setAuthReady(true);
      })
      .catch(() => setAuthReady(true));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      request.current?.abort();
      setBusy(false);
      setUserId(session?.user.id || "");
      accountName.current =
        session?.user.user_metadata?.full_name || session?.user.user_metadata?.name || "";
      setAuthReady(true);
      setHistoryFor(null);
      setPreferredName("");
      setMessages([]);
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
    void Promise.all([
      supabase
        .from("chat_messages")
        .select("role,content,created_at,related_jobs")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(20),
      supabase.from("hrwala_candidate_profiles").select("payload").eq("id", userId).maybeSingle(),
    ]).then(
      ([historyResult, profileResult]) => {
        if (!active) return;
        if (!historyResult.error && historyResult.data)
          setMessages(historyResult.data.reverse() as Message[]);
        setPreferredName(
          roomiShortName(profileResult.data?.payload?.fullName || accountName.current),
        );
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
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.reply,
          related_jobs: Array.isArray(data.related_jobs) ? data.related_jobs.slice(0, 3) : [],
        },
      ]);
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
                <img src="/images/roomi-profile-blue-blazer.png" alt="" />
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
                      {preferredName ? (
                        <>
                          Hi, <span>{preferredName}</span>.
                        </>
                      ) : (
                        <>
                          Hi, I&#39;m <span>Roomi</span>.
                        </>
                      )}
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
                          {["Find a job", "Improve my CV", "Interview prep", "Cover letter"][index]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {messages.map((message, index) => (
                  <div key={index} className={"hrwala-ai-message " + message.role}>
                    <small>{message.role === "user" ? "You" : "Roomi"}</small>
                    {message.role === "assistant" ? (
                      <RoomiMessage content={message.content} />
                    ) : (
                      <p>{message.content}</p>
                    )}
                    {message.role === "assistant" && Array.isArray(message.related_jobs) && (
                      <RoomiJobCards jobs={message.related_jobs} />
                    )}
                  </div>
                ))}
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
          <span className="roomi-launch-greeting" aria-hidden="true">
            Hello!
          </span>
          <span className="roomi-close-icon" aria-hidden="true">
            &times;
          </span>
          <img src="/images/roomi-greeting.png" alt="" width="72" height="72" draggable={false} />
        </button>
      )}
    </div>,
    bannerHost || document.body,
  );
}
