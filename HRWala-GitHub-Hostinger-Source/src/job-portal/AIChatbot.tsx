import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { supabase } from "../supabase";
import "./ai-chatbot.css";
type Message = { role: "user" | "assistant"; content: string };
type RelatedJob = { id: string; title: string; company: string };
export default function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState("");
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
        setDraft((event as CustomEvent).detail.slice(0, 2000));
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
    if (open) input.current?.focus();
  }, [open, userId]);
  useEffect(() => {
    if (open) bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages, busy, open]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  async function send(event: FormEvent) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || busy || !userId) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError("");
    setDraft("");
    setRelated([]);
    setMessages((current) => [...current, { role: "user", content: message }]);
    try {
      const { data, error } = await supabase.functions.invoke("ai-chat", {
        body: { message },
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      if (error || data?.error || !data?.reply) {
        let detail = data?.error;
        if (!detail && error && "context" in error && error.context instanceof Response) {
          detail = (await error.context.json().catch(() => ({}))).error;
        }
        throw new Error(detail || "HRwala AI could not reply. Please try again.");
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
    <div className="hrwala-ai-widget">
      {open && (
        <section className="hrwala-ai-chat" role="dialog" aria-label="HRwala AI Assistant">
          <header>
            <div>
              <strong>
                HRwala <span>AI</span>
              </strong>
              <small>Your jobs &amp; career assistant</small>
            </div>
            <button type="button" aria-label="Close AI assistant" onClick={() => setOpen(false)}>
              ?
            </button>
          </header>
          <div className="hrwala-ai-messages" aria-live="polite" aria-busy={busy}>
            <p className="hrwala-ai-intro">
              Ask about jobs, improve your CV, prepare for interviews or get help with HRwala. Check
              important details before acting.
            </p>
            {!userId ? (
              <p>
                <a href="/login">Sign in</a> to chat with HRwala AI.
              </p>
            ) : (
              messages.map((message, index) => (
                <div key={index} className={"hrwala-ai-message " + message.role}>
                  <small>{message.role === "user" ? "You" : "HRwala AI"}</small>
                  <p>{message.content}</p>
                </div>
              ))
            )}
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
            {busy && <p role="status">HRwala AI is replying...</p>}
            {error && (
              <p className="hrwala-ai-error" role="alert">
                {error}
              </p>
            )}
            <div ref={bottom} />
          </div>
          <form onSubmit={send}>
            <textarea
              ref={input}
              value={draft}
              maxLength={2000}
              disabled={!userId}
              aria-label="Message HRwala AI"
              placeholder="Ask HRwala AI..."
              rows={2}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void send(event);
                }
              }}
            />
            <button type="submit" disabled={!userId || busy || !draft.trim()}>
              Send
            </button>
          </form>
        </section>
      )}
      <button
        className="hrwala-ai-launch"
        type="button"
        aria-expanded={open}
        aria-label={open ? "Close HRwala AI" : "Open HRwala AI"}
        onClick={() => setOpen((value) => !value)}
      >
        HRwala <span>AI</span>
      </button>
    </div>,
    document.body,
  );
}
