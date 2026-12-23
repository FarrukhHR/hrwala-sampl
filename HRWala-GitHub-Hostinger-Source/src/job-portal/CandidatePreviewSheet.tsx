import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { loadCandidateDirectoryProfile, type CandidateDirectoryRecord } from "./live-candidates";
import CandidateProfile from "./CandidateProfile";
import ObscuredCandidateProfile from "./ObscuredCandidateProfile";
import { candidateProfileFromRecord } from "./candidate-profile-record";
import "./employee-directory.css";

export default function CandidatePreviewSheet({
  candidate: initialCandidate,
  onClose,
  obscureDetails = false,
}: {
  candidate: CandidateDirectoryRecord;
  onClose: () => void;
  obscureDetails?: boolean;
}) {
  const [candidate, setCandidate] = useState(initialCandidate);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [profileRetry, setProfileRetry] = useState(0);
  useEffect(() => {
    setCandidate(initialCandidate);
    setProfileLoading(true);
    setProfileError("");
    const controller = new AbortController();
    void loadCandidateDirectoryProfile(initialCandidate.id, controller.signal, obscureDetails)
      .then((fresh) => {
        if (controller.signal.aborted) return;
        if (!fresh) throw new Error("This profile is no longer available.");
        setCandidate(fresh);
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setProfileError(
            error instanceof Error ? error.message : "The complete profile could not be loaded.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setProfileLoading(false);
      });
    return () => controller.abort();
  }, [initialCandidate, profileRetry, obscureDetails]);
  const sheet = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [composer, setComposer] = useState(false);
  const [message, setMessage] = useState("");
  const [thread, setThread] = useState("");
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheet.current?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const items = Array.from(
        sheet.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled),a[href],textarea,input",
        ) || [],
      ).filter((item) => item.getClientRects().length);
      const first = items[0],
        last = items[items.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === sheet.current)
      ) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [candidate.id]);
  async function send() {
    setBusy(true);
    setStatus("");
    try {
      const { startEmployeeConversation } = await import("./direct-messages");
      const id = await startEmployeeConversation(candidate.id, message);
      setThread(id);
      setMessage("");
      setComposer(false);
      setStatus("Message sent. Continue the conversation in your portal inbox.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Message could not be sent.");
    } finally {
      setBusy(false);
    }
  }
  return createPortal(
    <div
      className="employee-profile-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="employee-profile-modal directory-profile-preview"
        ref={sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-profile-title"
        tabIndex={-1}
      >
        <div className="employee-profile-toolbar">
          <span id="employee-profile-title">Employee profile</span>
          <button type="button" onClick={onClose} aria-label="Close employee profile">
            &times;
          </button>
        </div>
        {status && (
          <p className="employee-profile-notice" role="status">
            {status}
          </p>
        )}
        {thread && (
          <a
            className="employee-inbox-link"
            href={`/employer-dashboard?tab=messages&conversation=${encodeURIComponent(thread)}`}
          >
            Open portal messages &rarr;
          </a>
        )}
        {!obscureDetails && composer && (
          <form
            className="employee-message-composer"
            onSubmit={(event) => {
              event.preventDefault();
              void send();
            }}
          >
            <label htmlFor="employee-message">Message to {candidate.fullName}</label>
            <textarea
              id="employee-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={5000}
              required
              autoFocus
              placeholder="Introduce yourself and the opportunity..."
            />
            <button type="submit" disabled={busy || !message.trim()}>
              {busy ? "Sending..." : "Send Message"}
            </button>
          </form>
        )}
        <div className="employee-profile-document approved-profile-layout">
          {profileLoading ? (
            <p role="status">Loading complete profile...</p>
          ) : profileError ? (
            <div role="alert">
              <p>{profileError}</p>
              <button type="button" onClick={() => setProfileRetry((value) => value + 1)}>
                Try again
              </button>
            </div>
          ) : obscureDetails ? (
            <ObscuredCandidateProfile {...candidateProfileFromRecord(candidate)} />
          ) : (
            <CandidateProfile
              {...candidateProfileFromRecord(candidate)}
              hideActions={false}
              headerActions={
                <button
                  type="button"
                  title="Message candidate"
                  aria-label="Message candidate"
                  aria-expanded={composer}
                  onClick={() => {
                    setComposer((value) => !value);
                    setStatus("");
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2V11.5A8.5 8.5 0 0 1 10.5 3h2a8.5 8.5 0 0 1 8.5 8.5Z" />
                  </svg>
                </button>
              }
            />
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
