import { useState } from "react";
import CandidateProfile from "./CandidateProfile";
import EmployerProfile, { type EmployerProfileData } from "./EmployerProfile";
import { candidateProfileFromRecord } from "./candidate-profile-record";
import { buildCandidateRecord } from "./live-candidates";
import ResponsibilitiesEditor from "./ResponsibilitiesEditor";
import { adminRequest, type AdminDetail, type AdminUser } from "./admin-api";
const label = (key: string) =>
  key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/^./, (s) => s.toUpperCase());
function parsed(value: unknown) {
  if (typeof value === "string" && /^[\[{]/.test(value.trim())) {
    try {
      return JSON.parse(value);
    } catch {}
  }
  return value;
}
function Field({
  name,
  value,
  onChange,
  depth = 0,
  readOnly = false,
}: {
  name: string;
  value: unknown;
  onChange: (value: unknown) => void;
  depth?: number;
  readOnly?: boolean;
}) {
  const data = parsed(value);
  const set = (next: unknown) =>
    onChange(typeof value === "string" && typeof data === "object" ? JSON.stringify(next) : next);
  if (depth > 7)
    return (
      <p>
        {label(name)}: {JSON.stringify(data)}
      </p>
    );
  if (Array.isArray(data))
    return (
      <fieldset className="admin-fieldset">
        <legend>{label(name)}</legend>
        {data.map((item, index) => (
          <div className="admin-array-row" key={index}>
            <Field
              name={String(index + 1)}
              value={item}
              depth={depth + 1}
              onChange={(next) => set(data.map((old, i) => (i === index ? next : old)))}
            />
            <button
              type="button"
              className="admin-text-button"
              onClick={() => set(data.filter((_, i) => i !== index))}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="admin-secondary"
          onClick={() => {
            const sample = data[0];
            set([
              ...data,
              typeof sample === "object" && sample && !Array.isArray(sample)
                ? Object.fromEntries(Object.keys(sample).map((key) => [key, ""]))
                : "",
            ]);
          }}
        >
          Add entry
        </button>
      </fieldset>
    );
  if (data && typeof data === "object")
    return (
      <fieldset className="admin-fieldset">
        <legend>{label(name)}</legend>
        <div className="admin-fields">
          {Object.entries(data).map(([key, val]) => (
            <Field
              key={key}
              name={key}
              value={val}
              depth={depth + 1}
              onChange={(next) => set({ ...data, [key]: next })}
            />
          ))}
        </div>
      </fieldset>
    );
  if (typeof data === "boolean" || data === "true" || data === "false")
    return (
      <label className="admin-field">
        <span>{label(name)}</span>
        <select
          value={String(data)}
          onChange={(e) =>
            set(typeof data === "boolean" ? e.target.value === "true" : e.target.value)
          }
        >
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      </label>
    );
  const text = data == null ? "" : String(data);
  if (/^data:image\//i.test(text))
    return (
      <div className="admin-field">
        <span>{label(name)}</span>
        <img className="admin-stored-image" src={text} alt={label(name)} />
        <small>Change this image in the user's dashboard.</small>
      </div>
    );
  if (/<\/?(?:p|div|ul|li|strong|span)\b/i.test(text))
    return (
      <div className="admin-field is-wide">
        <ResponsibilitiesEditor
          name={name}
          label={label(name)}
          value={text}
          maxChars={100000}
          onChange={set}
        />
      </div>
    );
  return (
    <label className={`admin-field${text.length > 120 ? " is-wide" : ""}`}>
      <span>{label(name)}</span>
      {text.length > 120 ? (
        <textarea value={text} readOnly={readOnly} rows={4} onChange={(e) => set(e.target.value)} />
      ) : (
        <input value={text} readOnly={readOnly} onChange={(e) => set(e.target.value)} />
      )}
    </label>
  );
}
export default function AdminUserPanel({
  user,
  detail,
  onBack,
  onRefresh,
  onOpenDashboard,
}: {
  user: AdminUser;
  detail: AdminDetail;
  onBack: () => void;
  onRefresh: () => Promise<void>;
  onOpenDashboard: () => void;
}) {
  const role = user.role === "employer" ? "employer" : "candidate";
  const stored = detail[role];
  const [payload, setPayload] = useState<Record<string, unknown>>(stored?.payload || {});
  const [tab, setTab] = useState<"profile" | "edit" | "files" | "account">("profile");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState(false);
  const [newField, setNewField] = useState("");
  async function save() {
    setBusy(true);
    setNotice("");
    try {
      await adminRequest("save_profile", {
        target: user.id,
        role,
        payload,
        updatedAt: stored?.updated_at || null,
      });
      await onRefresh();
      setError(false);
      setNotice("Profile saved.");
    } catch (reason) {
      setError(true);
      setNotice(reason instanceof Error ? reason.message : "Unable to save profile.");
    } finally {
      setBusy(false);
    }
  }
  const previewPayload = stored?.payload || {};
  const candidate =
    role === "candidate"
      ? buildCandidateRecord(
          user.id,
          previewPayload,
          stored?.photo_data || "",
          stored?.updated_at,
          true,
        )
      : null;
  const video = detail.files.find((file) => file.kind === "video" && file.available)?.url;
  const employer = Object.fromEntries(
    [
      "companyName",
      "contact",
      "whatsapp",
      "email",
      "city",
      "country",
      "ntn",
      "sector",
      "address",
      "website",
      "overview",
      "contactCountry",
      "whatsappCountry",
    ].map((key) => [key, String(previewPayload[key] || "")]),
  ) as EmployerProfileData;
  return (
    <section className="admin-user-panel">
      <div className="admin-panel-heading">
        <div>
          <button className="admin-text-button" onClick={onBack}>
            Back to users
          </button>
          <h2>{user.name}</h2>
          <p>
            {user.email} &middot; {user.role === "candidate" ? "Employee" : label(user.role)}
          </p>
        </div>
        <button
          className="admin-primary"
          disabled={!["candidate", "employer"].includes(user.role)}
          onClick={onOpenDashboard}
        >
          Open user dashboard
        </button>
      </div>
      <nav className="admin-tabs" aria-label="User details">
        {(["profile", "edit", "files", "account"] as const).map((item) => (
          <button
            key={item}
            className={tab === item ? "is-active" : ""}
            onClick={() => setTab(item)}
          >
            {
              {
                profile: "Profile",
                edit: "Edit details",
                files: "Photos, video & files",
                account: "Registration details",
              }[item]
            }
          </button>
        ))}
      </nav>
      {notice && (
        <p role="status" className={error ? "admin-error" : "admin-success"}>
          {notice}
        </p>
      )}
      {tab === "profile" &&
        (role === "employer" && stored ? (
          <EmployerProfile
            profile={employer}
            logoUrl={stored.logo_data || ""}
            bannerUrl={String(previewPayload.bannerUrl || "")}
          />
        ) : candidate ? (
          <CandidateProfile
            {...candidateProfileFromRecord({ ...candidate, videoUrl: video || candidate.videoUrl })}
          />
        ) : (
          <p>This user has not saved a profile yet. Open their dashboard to complete it.</p>
        ))}
      {tab === "edit" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <p className="admin-helper">
            Changes are saved to this user's profile. Use Open user dashboard for the full profile
            builder, photo/video uploads, settings, jobs and applications.
          </p>
          <div className="admin-fields">
            {Object.entries(payload).map(([key, value]) => (
              <Field
                key={key}
                name={key}
                value={value}
                readOnly={key === "email"}
                onChange={(next) => setPayload((current) => ({ ...current, [key]: next }))}
              />
            ))}
          </div>
          <div className="admin-add-field">
            <input
              aria-label="New field name"
              value={newField}
              placeholder="Add a profile field"
              onChange={(e) => setNewField(e.target.value)}
            />
            <button
              type="button"
              className="admin-secondary"
              onClick={() => {
                const key = newField.trim();
                if (
                  key &&
                  !["__proto__", "constructor", "prototype"].includes(key) &&
                  !(key in payload)
                ) {
                  setPayload((current) => ({ ...current, [key]: "" }));
                  setNewField("");
                }
              }}
            >
              Add field
            </button>
          </div>
          <div className="admin-save-row">
            <button
              className="admin-primary"
              disabled={busy || !["candidate", "employer"].includes(user.role)}
            >
              {busy ? "Saving..." : "Save profile"}
            </button>
          </div>
        </form>
      )}
      {tab === "files" && (
        <div className="admin-media-grid">
          {stored?.photo_data && (
            <figure>
              <img src={stored.photo_data} alt={`${user.name} portrait`} />
              <figcaption>Profile picture</figcaption>
            </figure>
          )}
          {stored?.logo_data && (
            <figure>
              <img src={stored.logo_data} alt={`${user.name} logo`} />
              <figcaption>Company logo</figcaption>
            </figure>
          )}
          {typeof previewPayload.bannerUrl === "string" && previewPayload.bannerUrl && (
            <figure>
              <img src={previewPayload.bannerUrl} alt="Company banner" />
              <figcaption>Company banner</figcaption>
            </figure>
          )}
          {detail.files.map((file, index) => (
            <article key={file.path + index}>
              <h3>{file.name || file.kind}</h3>
              {file.kind === "video" && file.url && (
                <video controls preload="metadata" src={file.url} />
              )}
              <p>{file.kind}</p>
              {file.available ? (
                <a
                  className="admin-secondary"
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open {file.kind === "video" ? "video" : "file"}
                </a>
              ) : (
                <p>File unavailable. Refresh to retry.</p>
              )}
            </article>
          ))}
          {!stored?.photo_data && !stored?.logo_data && !detail.files.length && (
            <p>No uploaded files found.</p>
          )}
        </div>
      )}
      {tab === "account" && (
        <>
          <dl className="admin-account-info">
            {[
              ["Email", detail.account.email],
              ["Registered", detail.account.created_at],
              ["Email confirmed", detail.account.email_confirmed_at || "Pending"],
              ["Last sign in", detail.account.last_sign_in_at || "Not signed in yet"],
              ["Account ID", detail.account.id],
            ].map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <h3>Information supplied at registration</h3>
          <dl className="admin-account-info">
            {Object.entries(detail.account.user_metadata || {}).map(([key, value]) => (
              <div key={key}>
                <dt>{label(key)}</dt>
                <dd>{typeof value === "object" ? JSON.stringify(value) : String(value)}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}
