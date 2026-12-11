import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import CandidateProfile, { type CandidateProfileProps } from "./CandidateProfile";
import type { JobApplication } from "./applications";
import { supabase } from "../supabase";

export function safeDownloadName(value: string) {
  return value.replace(/[<>:"/\\|?*\x00-\x1f]/g, "-").replace(/[. ]+$/g, "").trim().slice(0, 100) || "Candidate";
}

export function saveDownload(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function profilePdf(props: CandidateProfileProps): Promise<Blob> {
  return profileDocumentPdf(<CandidateProfile {...props} onEdit={undefined} exportMode />);
}

export async function profileDocumentPdf(content: ReactNode, selector = ".candidate-profile-card"): Promise<Blob> {
  const [{ default: capture }, { jsPDF }] = await Promise.all([import("html2canvas-pro"), import("jspdf")]);
  const stage = document.createElement("div");
  stage.className = "candidate-pdf-stage";
  stage.setAttribute("aria-hidden", "true");
  const exportWidth = 960;
  stage.style.cssText = `position:fixed;left:-100000px;top:0;width:${exportWidth}px;background:white;font-family:DashboardPoppins,sans-serif;pointer-events:none;z-index:-1`;
  document.body.append(stage);
  const root = createRoot(stage);
  try {
    flushSync(() => root.render(content));
    stage.querySelectorAll<HTMLElement>("*").forEach(element => { element.style.boxSizing = "border-box"; });
    const profile = stage.querySelector<HTMLElement>(selector)!;
    // Export a document, without the on-screen card's decorative frame.
    Object.assign(profile.style, { border: "0", borderRadius: "0", boxShadow: "none", padding: "24px 28px" });
    await document.fonts.ready;
    await Promise.all(Array.from(stage.querySelectorAll("img")).map(image => typeof image.decode === "function" ? image.decode().catch(() => {}) : Promise.resolve()));
    let protectedRows: { top: number; bottom: number }[] = [];
    const canvas = await capture(stage, {
      scale: Math.min(2, 16000 / Math.max(1, stage.scrollHeight)),
      useCORS: true, backgroundColor: "#ffffff", windowWidth: 1600, windowHeight: 1000,
      logging: false,
      onclone: (_document, element) => {
        const start = element.getBoundingClientRect().top;
        protectedRows = Array.from(element.querySelectorAll("tr, .candidate-resume-job, .candidate-academic-entry, .candidate-skillset-item, .candidate-resume-extra-field, .candidate-profile-personal dl>div, .candidate-profile-identity, .employee-profile-identity, .employee-profile-overview, .employee-profile-entry, h2"))
          .map(row => {
            const rect = row.getBoundingClientRect();
            const firstRow = row.tagName === "H2" ? row.parentElement?.querySelector("tbody tr, .candidate-resume-job, .candidate-resume-extra-field, .employee-profile-entry, .employee-profile-tags")?.getBoundingClientRect() : undefined;
            return { top: rect.top - start, bottom: Math.max(rect.bottom, firstRow?.bottom || 0) - start };
          });
      },
    });
    const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
    const margin = 0, pageHeight = 297;
    const nominalPagePixels = pageHeight / 210 * canvas.width;
    // A tiny border/padding overflow should not create an otherwise empty page.
    const width = canvas.height > nominalPagePixels && canvas.height <= nominalPagePixels * 1.05
      ? pageHeight * canvas.width / canvas.height : 210;
    const ratio = canvas.width / exportWidth;
    const pagePixels = pageHeight / width * canvas.width;
    let offset = 0;
    while (offset < canvas.height) {
      let end = Math.min(canvas.height, offset + pagePixels);
      // Keep table rows and headings together unless one row exceeds a whole page.
      const crossing = protectedRows.filter(row => row.top * ratio < end && row.bottom * ratio > end && row.top * ratio > offset + 40);
      if (crossing.length) end = Math.min(...crossing.map(row => row.top * ratio));
      end = Math.max(offset + 1, Math.floor(end));
      const page = document.createElement("canvas");
      page.width = canvas.width;
      page.height = end - offset;
      page.getContext("2d")!.drawImage(canvas, 0, offset, canvas.width, page.height, 0, 0, page.width, page.height);
      if (offset) pdf.addPage();
      pdf.addImage(page.toDataURL("image/jpeg", 0.95), "JPEG", (210 - width) / 2, margin, width, page.height / page.width * width);
      offset = end;
    }
    return pdf.output("blob");
  } finally { root.unmount(); stage.remove(); }
}

export async function downloadProfile(props: CandidateProfileProps) {
  saveDownload(await profilePdf(props), `${safeDownloadName(props.draft.fullName || "Candidate")}-Profile.pdf`);
}

export async function applicationFile(app: JobApplication, photoUrl = "", kind: "profile" | "cv" = "profile"): Promise<Blob> {
  if (kind === "cv") {
    if (!app.cvPath) throw new Error("Submitted CV is unavailable.");
    const { data, error } = await supabase.storage.from("hrwala-application-cvs").download(app.cvPath);
    if (error || !data) throw new Error("Submitted CV could not be downloaded.");
    return data;
  }
  return profilePdf({ ...app.profile, photoUrl: photoUrl || app.profile.photoUrl || app.avatarUrl || "", readOnly: true });
}

export async function downloadApplications(apps: JobApplication[], photo: (app: JobApplication) => string, progress: (done: number) => void, forceZip = false) {
  if (apps.length === 1 && !forceZip) { const app=apps[0];saveDownload(await applicationFile(app,photo(app)), `${safeDownloadName(app.candidateName)}-Profile.pdf`);progress(1);return 0; }
  const { zipSync, strToU8 } = await import("fflate");
  const files: Record<string, Uint8Array> = {};
  const failures: string[] = [];
  for (const [index, app] of apps.entries()) {
    try {
      const blob = await applicationFile(app, photo(app));
      const name = `${index + 1}-${safeDownloadName(app.candidateName)}-${safeDownloadName(app.jobTitle)}-Profile.pdf`;
      files[name] = new Uint8Array(await blob.arrayBuffer());
    } catch (error) { failures.push(`${app.candidateName} (${app.jobTitle}): ${error instanceof Error ? error.message : "Download failed"}`); }
    progress(index + 1);
  }
  if (!Object.keys(files).length) throw new Error("No files could be downloaded. Please try again.");
  if (failures.length) files["DOWNLOAD_ERRORS.txt"] = strToU8(failures.join("\n"));
  const archive = zipSync(files, { level: 0 });
  saveDownload(new Blob([new Uint8Array(archive)], { type: "application/zip" }), "Selected-Candidates.zip");
  return failures.length;
}

export async function downloadApplicationCv(app:JobApplication){
 const extension = /\.(pdf|docx|doc)$/i.exec(app.cvPath || '')?.[1].toLowerCase() || 'pdf';
 saveDownload(await applicationFile(app,"","cv"),`${safeDownloadName(app.candidateName)}-CV.${extension}`);
}
