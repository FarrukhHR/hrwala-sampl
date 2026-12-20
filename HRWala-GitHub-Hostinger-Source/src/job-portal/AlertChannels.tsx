import { useEffect, useState } from "react";
import {
  defaultAlertRule,
  loadAlertRule,
  saveAlertRule,
  type AlertRule,
} from "./alert-preferences";
export default function AlertChannels() {
  const [rule, setRule] = useState<AlertRule>(defaultAlertRule);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    void loadAlertRule()
      .then((value) => {
        if (active) {
          setRule(value);
          setReady(true);
          setNotice("");
        }
      })
      .catch((error) => {
        if (active) setNotice(error.message);
      });
    const refresh = () => setAttempt((value) => value + 1);
    window.addEventListener("hrwala-alert-preferences-updated", refresh);
    return () => {
      active = false;
      window.removeEventListener("hrwala-alert-preferences-updated", refresh);
    };
  }, [attempt]);
  return (
    <section className="candidate-settings-section alert-channels">
      <h3>Alerts</h3>
      <p>Delivery preferences for your selected job alerts.</p>
      {[
        ["email", "Email alerts"],
        ["whatsapp", "WhatsApp alerts"],
      ].map(([key, label]) => (
        <label key={key}>
          <input
            type="checkbox"
            disabled={!ready || busy}
            checked={Boolean(rule[key as keyof AlertRule])}
            onChange={(e) => setRule((current) => ({ ...current, [key]: e.target.checked }))}
          />
          <span>{label}</span>
        </label>
      ))}
      {rule.whatsapp && (
        <label>
          WhatsApp number
          <input
            type="tel"
            placeholder="+923001234567"
            value={rule.phone}
            onChange={(e) => setRule((current) => ({ ...current, phone: e.target.value }))}
          />
        </label>
      )}
      <small>
        {import.meta.env.VITE_ALERT_DELIVERY_ENABLED === "true"
          ? "Notifications follow your saved alert criteria."
          : "Email and WhatsApp delivery is not available yet. Your preferences will be saved."}
      </small>
      <button
        type="button"
        disabled={!ready || busy}
        onClick={async () => {
          setBusy(true);
          try {
            await saveAlertRule(rule);
            setNotice("Alert delivery preferences saved.");
          } catch (error) {
            setNotice(error instanceof Error ? error.message : "Could not save.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Saving..." : "Save alert preferences"}
      </button>
      {!ready && notice && (
        <button type="button" onClick={() => setAttempt((value) => value + 1)}>
          Retry loading preferences
        </button>
      )}
      {notice && <p role="status">{notice}</p>}
    </section>
  );
}
