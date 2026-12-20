import { useEffect, useRef, useState } from "react";
import { readCandidateCvs, saveCandidateCvs } from "./candidate-cv-storage";
import "./candidate-cv.css";

export default function CandidateCv({ owner }: { owner: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(true);
  const [notice, setNotice] = useState("");
  const [urls, setUrls] = useState<Record<string, string>>({});
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    setBusy(true);
    readCandidateCvs(owner)
      .then((saved) => {
        if (active) setFiles(saved);
      })
      .catch((error) => {
        if (active)
          setNotice(
            error instanceof Error
              ? error.message
              : "Your saved CVs could not be loaded. Please try again.",
          );
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [owner]);

  useEffect(() => {
    const next = Object.fromEntries(
      files.map((file) => [`${file.name}-${file.lastModified}`, URL.createObjectURL(file)]),
    );
    setUrls(next);
    return () => Object.values(next).forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  async function upload(next?: File) {
    if (!next || busy) return;
    setNotice("");
    if (!/\.(pdf|doc|docx)$/i.test(next.name)) {
      setNotice("Choose a PDF or Word file (.pdf, .doc or .docx).");
      return;
    }
    if (!next.size || next.size > 6 * 1024 * 1024) {
      setNotice("Choose a non-empty file no larger than 6 MB.");
      return;
    }
    if (!owner) {
      setNotice("Add your email address to your profile before uploading a CV.");
      return;
    }
    setBusy(true);
    try {
      const updated = [...files, next];
      await saveCandidateCvs(owner, updated);
      setFiles(updated);
      setNotice("");
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Your CV could not be saved. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove(index: number) {
    setBusy(true);
    try {
      const updated = files.filter((_, row) => row !== index);
      await saveCandidateCvs(owner, updated);
      setFiles(updated);
      setNotice("");
    } catch {
      setNotice("Your CV could not be removed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="candidate-cv" aria-labelledby="candidate-cv-title" data-node-id="745:1880">
      <h2 id="candidate-cv-title">My CV</h2>
      <div className="candidate-cv-options">
        <section
          className="candidate-cv-option candidate-cv-upload-option"
          aria-labelledby="candidate-cv-upload-title"
        >
          <h3 id="candidate-cv-upload-title">
            {files.length ? "Add another CV" : "Upload your CV"}
          </h3>
          <p>Choose a PDF or Word file from your device.</p>
          <label className={`candidate-cv-upload${busy ? " is-busy" : ""}`}>
            <input
              ref={fileInput}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              disabled={busy}
              aria-label="Upload CV"
              onChange={(event) => {
                const selected = event.target.files?.[0];
                event.target.value = "";
                void upload(selected);
              }}
            />
            <img src="/assets/portal-account/cv-upload.svg" alt="" />
            <strong>{busy ? "Please wait…" : files.length ? "Upload Another" : "Upload CV"}</strong>
            <small>Max upload size: 6 MB</small>
          </label>
        </section>
        <section
          className="candidate-cv-option candidate-cv-builder-option candidate-cv-ai-profile-option"
          aria-labelledby="candidate-ai-profile-title"
        >
          <h3 id="candidate-ai-profile-title">HRwala AI Profile</h3>
          <p>Build or refine your HRwala profile using AI.</p>
          <button
            type="button"
            onClick={() => setNotice("HRwala AI Profile builder is coming soon.")}
          >
            Create Your Profile with HRwala AI
          </button>
        </section>
        <section
          className="candidate-cv-option candidate-cv-builder-option"
          aria-labelledby="candidate-cv-builder-title"
        >
          <h3 id="candidate-cv-builder-title">HRwala AI CV</h3>
          <p>Start with your profile and edit the details.</p>
          <button
            type="button"
            onClick={() =>
              setNotice("HRwala AI CV builder is coming soon. You can upload your CV now.")
            }
          >
            Create your CV with HRwala AI
          </button>
        </section>
      </div>
      <section className="candidate-cv-state" aria-label="Saved CVs" aria-busy={busy}>
        {files.length ? (
          <>
            <h3>Your CVs</h3>
            <div className="candidate-cv-files">
              {files.map((file, index) => {
                const url = urls[`${file.name}-${file.lastModified}`] || "";
                return (
                  <div
                    className="candidate-cv-file-row"
                    key={`${file.name}-${file.lastModified}-${index}`}
                  >
                    <div>
                      <p className="candidate-cv-filename">{file.name}</p>
                      <p>{(file.size / 1024 / 1024).toFixed(2)} MB · Saved to your account</p>
                    </div>
                    <div className="candidate-cv-file-actions">
                      <button
                        type="button"
                        className="is-delete"
                        disabled={busy}
                        onClick={() => void remove(index)}
                      >
                        Delete
                      </button>
                      <a href={url} target="_blank" rel="noreferrer">
                        View
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <h3>No CV added yet</h3>
            <p>Add a CV so it’s ready when you apply for a job.</p>
          </>
        )}
      </section>
      {notice && (
        <p className="candidate-cv-notice" role="status">
          {notice}
        </p>
      )}
    </section>
  );
}
