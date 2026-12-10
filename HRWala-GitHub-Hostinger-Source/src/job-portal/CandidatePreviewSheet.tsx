import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CandidateDirectoryRecord } from "./live-candidates";
import CandidateProfile from "./CandidateProfile";
import ProfileVideoPlayer from "../ProfileVideoPlayer";
import { employeeSummary } from "./employee-presentation";
import "./employee-directory.css";

export default function CandidatePreviewSheet({ candidate, onClose }: { candidate: CandidateDirectoryRecord; onClose: () => void }) {
  const profile = { draft: { fullName:candidate.fullName, email:candidate.email, contact:candidate.contact, city:candidate.city, gender:candidate.gender, dob:candidate.dob, cnic:candidate.cnic, age:candidate.age }, photoUrl:candidate.photoUrl, videoUrl:candidate.videoUrl, academics:candidate.academics, certifications:candidate.certifications, professions:candidate.professions, experiences:candidate.experiences, expertise:candidate.expertise, skills:candidate.skills, readOnly:true };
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
      const items = Array.from(sheet.current?.querySelectorAll<HTMLElement>("button:not(:disabled),a[href],textarea,input") || []).filter(item => item.getClientRects().length);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === sheet.current)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = overflow; window.removeEventListener("keydown", key); previous?.focus(); };
  }, [candidate.id]);
  async function download() {
    setBusy(true); setStatus("");
    try { const { profilePdf, saveDownload, safeDownloadName } = await import("./profile-downloads");
      saveDownload(await profilePdf(profile), `${safeDownloadName(candidate.fullName)}-Profile.pdf`);
    } catch { setStatus("Download failed. Please try again."); } finally { setBusy(false); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(employeeSummary(candidate)); setStatus("Profile summary copied."); }
    catch { setStatus("Copy was blocked by your browser. You can select and copy the profile details."); }
  }
  async function send() {
    setBusy(true); setStatus("");
    try { const { startEmployeeConversation } = await import("./direct-messages");
      const id = await startEmployeeConversation(candidate.id, message); setThread(id); setMessage(""); setComposer(false); setStatus("Message sent. Continue the conversation in your portal inbox.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Message could not be sent."); } finally { setBusy(false); }
  }
  return createPortal(<div className="employee-profile-backdrop" onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="employee-profile-modal" ref={sheet} role="dialog" aria-modal="true" aria-labelledby="employee-profile-title" tabIndex={-1}>
      <div className="employee-profile-toolbar"><span id="employee-profile-title">Candidate profile</span><button type="button" onClick={onClose} aria-label="Close candidate profile">Close &times;</button></div>
      <div className="employee-profile-actions">
        <button type="button" className="is-primary" disabled={busy} onClick={() => { setComposer(value => !value); setStatus(""); }}>Message</button>
        {candidate.email ? <a href={`mailto:${candidate.email}`}>Email</a> : <button type="button" disabled title="Email is available to signed-in employers when provided">Email</button>}
        <button type="button" onClick={() => void copy()}>Copy Summary</button>
        <button type="button" disabled={busy} onClick={() => void download()}>{busy ? "Preparing..." : "Download"}</button>
      </div>
      {status && <p className="employee-profile-notice" role="status">{status}</p>}
      {thread && <a className="employee-inbox-link" href={`/employer-dashboard?tab=messages&conversation=${encodeURIComponent(thread)}`}>Open portal messages &rarr;</a>}
      {composer && <form className="employee-message-composer" onSubmit={event => { event.preventDefault(); void send(); }}><label htmlFor="employee-message">Message to {candidate.fullName}</label><textarea id="employee-message" value={message} onChange={event => setMessage(event.target.value)} maxLength={5000} required autoFocus placeholder="Introduce yourself and the opportunity..." /><button type="submit" disabled={busy || !message.trim()}>{busy ? "Sending..." : "Send Message"}</button></form>}
      <CandidateProfile {...profile} />
      {candidate.videoUrl && <section className="employee-profile-document"><h2>Profile video</h2><ProfileVideoPlayer src={candidate.videoUrl} label={`${candidate.fullName} profile video`} /></section>}
    </div>
  </div>, document.body);
}
