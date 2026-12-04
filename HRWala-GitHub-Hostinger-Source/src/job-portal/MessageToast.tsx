import { useEffect } from "react";

export type IncomingMessageToast = {
  id: string;
  senderName: string;
  photoUrl?: string;
  action?: string;
  targetSection?: number;
};

export default function MessageToast({
  toast,
  onOpen,
  onDismiss,
}: {
  toast: IncomingMessageToast | null;
  onOpen: () => void;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 6000);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const initials =
    toast.senderName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "HR";

  return (
    <div className="portal-message-toast" role="status" aria-live="polite">
      <button type="button" className="portal-message-toast-body" onClick={onOpen}>
        {toast.photoUrl ? (
          <img
            className="portal-message-toast-avatar"
            src={toast.photoUrl}
            alt={`${toast.senderName} profile`}
          />
        ) : (
          <span className="portal-message-toast-initials" aria-hidden="true">
            {initials}
          </span>
        )}
        <span className="portal-message-toast-text">
          <strong>{toast.senderName}</strong> {toast.action || "messaged you"}
        </span>
      </button>
      <button
        type="button"
        className="portal-message-toast-close"
        aria-label="Dismiss notification"
        onClick={onDismiss}
      >
        ×
      </button>
    </div>
  );
}
