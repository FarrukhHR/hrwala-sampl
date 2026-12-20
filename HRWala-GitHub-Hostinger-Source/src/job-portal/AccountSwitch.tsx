import { useState } from "react";
import { createPortal } from "react-dom";
import { switchLinkedAccount } from "./account-controls";
import "./account-switch.css";
export default function AccountSwitch({ role }: { role: "candidate" | "employer" }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <section className="account-switch" aria-busy={busy}>
      <div>
        <h3>Switch account</h3>
        <p>Link a separate email once, then switch between your accounts.</p>
      </div>
      <div className="account-role-toggle" role="group" aria-label="Account role">
        {["candidate", "employer"].map((value) => (
          <button
            type="button"
            key={value}
            disabled={busy || value === role}
            aria-pressed={value === role}
            onClick={async () => {
              setBusy(true);
              setError("");
              try {
                await switchLinkedAccount(role);
              } catch (error) {
                setError(error instanceof Error ? error.message : "Could not switch accounts.");
              } finally {
                setBusy(false);
              }
            }}
          >
            {value === "candidate" ? "Candidate" : "Employer"}
          </button>
        ))}
      </div>
      {error && (
        <p className="account-switch-error" role="alert">
          {error}
        </p>
      )}
      {busy &&
        createPortal(
          <div className="account-switch-overlay" role="status">
            <div>
              <span className="account-switch-spinner" />
              <strong>Switching account...</strong>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
