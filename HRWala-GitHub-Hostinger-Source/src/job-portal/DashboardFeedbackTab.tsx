import { useCallback, useEffect, useState, type FormEvent } from "react";
import SearchableSelect from "./SearchableSelect";
import {
  FEEDBACK_TOPICS,
  loadUserFeedback,
  submitFeedback,
  type FeedbackEntry,
  type SupportPortalRole,
} from "./support";
import "./dashboard-support.css";

interface DashboardFeedbackTabProps {
  role: SupportPortalRole;
  userName: string;
  userEmail: string;
  active: boolean;
}

function formatDate(value: string) {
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

export default function DashboardFeedbackTab({
  role,
  userName,
  userEmail,
  active,
}: DashboardFeedbackTabProps) {
  const [serviceTopic, setServiceTopic] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [history, setHistory] = useState<FeedbackEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadHistory = useCallback(async () => {
    try {
      const items = await loadUserFeedback();
      setHistory(items);
    } catch {
      // Keep quiet on initial load if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (active) {
      void loadHistory();
    }
  }, [active, loadHistory]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setBanner(null);
    setSubmitting(true);
    try {
      const created = await submitFeedback({
        role,
        userName,
        userEmail,
        serviceTopic,
        message,
      });
      setMessage("");
      setHistory((prev) => [created, ...prev]);
      setBanner({
        type: "success",
        text: "Thank you! Your feedback and suggestions have been sent to HRwala.",
      });
    } catch (error) {
      setBanner({
        type: "error",
        text: error instanceof Error ? error.message : "Could not send feedback right now.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="support-wrap dashboard-support dashboard-feedback">
      <section className="support-card" aria-label="Feedback and Suggestions">
        <div className="support-header">
          <div>
            <h2>Feedback</h2>
            <p>
              Share your experience or suggest improvements for HRwala.net and our services. Need a
              reply? Use the Help tab anytime.
            </p>
          </div>
        </div>

        {banner && (
          <div className={`support-banner is-${banner.type}`} role="status">
            {banner.text}
          </div>
        )}

        <form className="support-new-form" onSubmit={handleSubmit}>
          <label className="support-field">
            <span>Regarding HRwala / Service</span>
            <SearchableSelect
              name="feedbackTopic"
              label="Regarding HRwala / Service"
              value={serviceTopic}
              options={FEEDBACK_TOPICS}
              placeholder="Search HRwala service"
              allowCustom
              customLabel="service or topic"
              onChange={setServiceTopic}
            />
          </label>

          <label className="support-field">
            <span>Your Feedback or Suggestion</span>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Write your feedback or suggestion for the HRwala team..."
              maxLength={5000}
              required
            />
          </label>

          <div className="support-form-actions">
            <button
              type="submit"
              className="support-primary-btn"
              disabled={submitting || !message.trim()}
            >
              {submitting ? "Sending Feedback..." : "Send Feedback"}
            </button>
          </div>
        </form>
      </section>

      {!loading && history.length > 0 && (
        <section className="support-card" aria-label="Your Submitted Feedback">
          <div className="support-header">
            <div>
              <h2>Your Sent Feedback</h2>
              <p>Read-only archive of feedback and suggestions you have shared with HRwala.</p>
            </div>
          </div>

          <div className="feedback-history">
            {history.map((entry) => (
              <article key={entry.id} className="feedback-entry">
                <div className="feedback-entry-top">
                  <span className="feedback-topic-pill">{entry.serviceTopic}</span>
                  <span className="feedback-entry-date">{formatDate(entry.createdAt)}</span>
                </div>
                <p>{entry.message}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
