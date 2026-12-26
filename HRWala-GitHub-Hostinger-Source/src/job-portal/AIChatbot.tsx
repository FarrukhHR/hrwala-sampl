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
  const [closing, setClosing] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) { setClosing(false); return; }
    if (!closing) return;
    const timer = window.setTimeout(() => {
      setClosing(false);
      launcher.current?.focus({ preventScroll: true });
    }, 240);
    return () => window.clearTimeout(timer);
  }, [open, closing]);
  function closeChat() { setClosing(true); setOpen(false); }
  const [userId, setUserId] = useState("");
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
    void supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id || ""));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      request.current?.abort();
      setBusy(false);
      setUserId(session?.user.id || "");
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
    if (!open || !userId) return;
    let active = true;
    void supabase
      .from("chat_messages")
      .select("role,content,created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data, error }) => {
        if (active && !error && data) setMessages(data.reverse() as Message[]);
      });
    return () => {
      active = false;
    };
  }, [open, userId]);
  useEffect(() => {
    setDraft((current) => current.slice(0, maxLength));
  }, [maxLength]);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open, userId]);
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
    if (!message || busy || guestExhausted || message.length > maxLength) return;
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
    <div className={"hrwala-ai-widget" + (open ? " is-open" : closing ? " is-closing" : "")}>
      {(open || closing) && (
        <section id="roomi-chat" className="hrwala-ai-chat" role="dialog" aria-label="Talk to Roomi" aria-hidden={!open} inert={!open}>
          <header>
            <div>
              <strong>Talk to Roomi</strong>
              <small>Your jobs &amp; career companion</small>
            </div>
            <button type="button" aria-label="Close Roomi" onClick={closeChat}>
              &times;
            </button>
          </header>
          <div className="hrwala-ai-messages" aria-live="polite" aria-busy={busy}>
            <p className="hrwala-ai-intro">
              Ask about jobs, improve your CV, prepare for interviews or get help with HRwala. Check
              important details before acting.
            </p>
            {!userId && (
              <p className="hrwala-ai-guest-note">
                {guestExhausted ? (
                  <>
                    <a href="/login">Sign in</a> to continue. Your 4 free messages are used.
                  </>
                ) : (
                  <>
                    Guest chat: {4 - guestUsed} of 4 messages remaining. Maximum 50 characters per
                    message.
                  </>
                )}
              </p>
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
            {busy && <p role="status">Roomi is replying...</p>}
            {error && (
              <p className="hrwala-ai-error" role="alert">
                {error}
              </p>
            )}
            <div ref={bottom} />
          </div>
          <div className="hrwala-ai-character-count" aria-live="polite">
            {draft.length}/{maxLength} characters
          </div>
          <form onSubmit={send}>
            <textarea
              ref={input}
              value={draft}
              maxLength={maxLength}
              disabled={guestExhausted}
              aria-label="Message Roomi"
              placeholder="Ask Roomi..."
              rows={2}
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
              disabled={guestExhausted || busy || !draft.trim() || draft.length > maxLength}
            >
              Send
            </button>
          </form>
        </section>
      )}
      <button
        ref={launcher}
        className="hrwala-ai-launch"
        type="button"
        aria-controls="roomi-chat"
        aria-expanded={open}
        aria-label={open ? "Close Roomi" : "Open Roomi"}
        onClick={() => open ? closeChat() : setOpen(true)}
      >
        <span className="roomi-invitation">Talk to Roomi</span>
        <span className="roomi-close-icon" aria-hidden="true">&times;</span>
        <img
          src="/images/hrwala-ai-assistant.png"
          alt=""
          width="144"
          height="180"
          draggable={false}
        />
      </button>
    </div>,
    document.body,
  );
}
