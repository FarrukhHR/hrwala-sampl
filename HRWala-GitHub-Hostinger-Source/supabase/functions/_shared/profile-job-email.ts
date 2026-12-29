import { emailBrandHeader } from "./email-brand.ts";
export type ProfileAlertJob = {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  matchedSkills: string[];
  experienceMonths: number;
  requiredMonths: number;
};
const esc = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
export function profileJobEmail(context: Record<string, string>) {
  let jobs: ProfileAlertJob[] = [];
  try {
    const data = JSON.parse(context.jobs || "[]");
    if (Array.isArray(data))
      jobs = data
        .slice(0, 3)
        .filter((j) => typeof j?.id === "string" && typeof j.title === "string")
        .map((j) => ({
          id: j.id,
          title: j.title,
          company: typeof j.company === "string" ? j.company : "",
          location: typeof j.location === "string" ? j.location : "",
          salary: typeof j.salary === "string" ? j.salary : "",
          matchedSkills: Array.isArray(j.matchedSkills)
            ? j.matchedSkills.filter((v: unknown) => typeof v === "string").slice(0, 6)
            : [],
          experienceMonths: Number(j.experienceMonths) || 0,
          requiredMonths: Number(j.requiredMonths) || 0,
        }));
  } catch {
    /* Empty invalid context is never delivered by the worker. */
  }
  const url = "https://www.hrwala.net/jobs";
  const subject =
    jobs.length === 1
      ? `Job matching your profile: ${jobs[0].title} | HRwala`
      : `${jobs.length} jobs matching your ${context.profileBased === "false" ? "saved alert" : "skills and experience"} | HRwala`;
  const heading =
    context.profileBased === "false"
      ? "Jobs matching your saved alert"
      : "Jobs matching your profile";
  const cards = jobs.map((j) => {
    const link = `${url}?job=${encodeURIComponent(j.id)}`;
    const why =
      context.profileBased === "false"
        ? ["Matches your saved job-alert filters"]
        : [
            j.matchedSkills.length
              ? `Matching skills: ${j.matchedSkills.join(", ")}`
              : "Relevant professional role",
            j.requiredMonths > 0
              ? `Minimum relevant experience: ${j.requiredMonths >= 12 ? `${Math.floor(j.requiredMonths / 12)} years ` : ""}${j.requiredMonths % 12 ? `${j.requiredMonths % 12} months` : ""}`
              : "No minimum experience specified",
          ];
    return { ...j, link, why };
  });
  const basis =
    context.profileBased === "false"
      ? "Based on your saved job-alert filters."
      : "Based on your saved skills and professional experience. Education is not used for these matches.";
  const text = [
    heading,
    basis,
    ...cards.map(
      (j) =>
        `${j.title}\n${[j.company, j.location, j.salary].filter(Boolean).join(" | ")}\n${j.why.join("\n")}\nView job: ${j.link}`,
    ),
    "View all jobs: " + url,
    "Manage or pause alerts: https://www.hrwala.net/dashboard?tab=jobs&view=alerts",
  ].join("\n\n");
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#edf4ff;color:#203450;font-family:Arial,sans-serif"><table role="presentation" width="100%"><tr><td align="center" style="padding:26px 12px"><table role="presentation" width="100%" style="max-width:600px;background:#fff;border-radius:18px;border:1px solid #d6e4fa"><tr><td style="padding:28px">${emailBrandHeader(jobs.length === 1 ? jobs[0].title : "")}<h1 style="font-size:23px;color:#0144ab">${heading}</h1><p style="font-size:14px;line-height:1.6">${esc(basis)}</p>${cards.map((j) => `<div style="margin:16px 0;padding:18px;background:#f5f9ff;border:1px solid #d6e4fa;border-bottom:3px solid #f6ac04;border-radius:12px"><h2 style="font-size:18px;color:#0144ab;margin:0 0 8px">${esc(j.title)}</h2><p style="font-size:14px">${esc([j.company, j.location, j.salary].filter(Boolean).join(" | "))}</p><p style="font-size:13px;line-height:1.6;color:#506177">${j.why.map(esc).join("<br>")}</p><a href="${esc(j.link)}" style="display:inline-block;background:#0144ab;color:#fff;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:bold">View job</a></div>`).join("")}<p><a href="${url}" style="color:#0144ab;font-weight:bold">View all jobs</a></p><p style="font-size:12px;line-height:1.6;color:#64748b">These are profile matches, not a guarantee of selection. <a href="https://www.hrwala.net/dashboard?tab=jobs&amp;view=alerts" style="color:#0144ab">Manage or pause job alerts</a> in your dashboard.</p></td></tr></table></td></tr></table></body></html>`;
  return { subject: subject.replace(/[\r\n]/g, " ").slice(0, 240), text, html, url };
}
