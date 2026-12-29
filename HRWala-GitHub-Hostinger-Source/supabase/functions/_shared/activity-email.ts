import { profileJobEmail } from "./profile-job-email.ts";
export type ActivityEmail = {
  id: string;
  kind:
    | "application_received"
    | "application_confirmed"
    | "application_status"
    | "message"
    | "job_match";
  context: Record<string, string>;
};
const base = "https://www.hrwala.net";
const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
export function activityEmail(event: ActivityEmail) {
  if (event.kind === "job_match") return profileJobEmail(event.context);
  const c = event.context;
  const params = new URLSearchParams();
  let path = "/dashboard",
    heading = "",
    intro = "",
    button = "Open dashboard";
  if (event.kind === "application_received") {
    path = "/employer-dashboard";
    params.set("tab", "candidates");
    params.set("job", c.jobId);
    params.set("application", c.applicationId);
    heading = "New job application";
    intro = `${c.candidateName || "A candidate"} has applied for ${c.jobTitle} at ${c.companyName}.`;
    button = "View application";
  } else if (event.kind === "application_confirmed") {
    params.set("tab", "jobs");
    params.set("view", "applied");
    heading = "Application submitted";
    intro = `You have applied for ${c.jobTitle} at ${c.companyName}. You can track this application in Applied For on your dashboard.`;
    button = "View applied jobs";
  } else if (event.kind === "application_status") {
    params.set("tab", "jobs");
    params.set("view", "applied");
    const copy: Record<string, string> = {
      Viewed: "Your application has been viewed",
      Shortlisted: "You have been shortlisted",
      Interviewed: "Your application has moved to the interview stage",
      Hired: "You have been marked as hired",
      Rejected: "The employer has not selected your application",
      Applied: "Your application is back at the applied stage",
    };
    heading =
      c.status === "Shortlisted" ? "You have been shortlisted" : `Application update: ${c.status}`;
    intro = `${copy[c.status] || "Your application status has changed"} for ${c.jobTitle} at ${c.companyName}.`;
    button = "View application updates";
  } else {
    path = c.recipientRole === "employer" ? "/employer-dashboard" : "/dashboard";
    params.set("tab", "messages");
    params.set("conversation", c.conversation);
    heading = "You have a new message";
    intro = c.jobTitle
      ? `You have received a new message about ${c.jobTitle}${c.companyName ? ` at ${c.companyName}` : ""}.`
      : "You have received a new message on HRwala. Open your conversation to read and reply.";
    button = "Read message";
  }
  const url = `${base}${path}?${params}`;
  const details =
    event.kind === "message"
      ? []
      : [
          ["Job", c.jobTitle],
          ["Company", c.companyName],
          ["Location", c.location],
          ["Job type", c.jobType],
          ["Salary", c.salary],
          ["Status", event.kind === "application_status" ? c.status : ""],
        ].filter(([, v]) => v);
  const subject = `${heading}${c.jobTitle ? ` - ${c.jobTitle}` : ""} | HRwala`
    .replace(/[\r\n]/g, " ")
    .slice(0, 240);
  const text = [
    heading,
    intro,
    ...details.map(([k, v]) => `${k}: ${v}`),
    `${button}: ${url}`,
    "Sign in to your own HRwala account to view this activity.",
  ].join("\n\n");
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0;background:#edf4ff;font-family:Arial,sans-serif;color:#203450"><table role="presentation" width="100%"><tr><td align="center" style="padding:28px 12px"><table role="presentation" width="100%" style="max-width:580px;background:white;border:1px solid #d6e4fa;border-radius:18px"><tr><td style="padding:28px 30px"><div style="font-size:25px;font-weight:bold;color:#0144ab">HR<span style="color:#f6ac04">wala</span>.net</div><h1 style="font-size:23px;color:#0144ab;margin:24px 0 12px">${escape(heading)}</h1><p style="font-size:15px;line-height:1.7">${escape(intro)}</p>${details.length ? `<div style="padding:14px 18px;border-radius:12px;background:#f2f7ff">${details.map(([k, v]) => `<p style="font-size:14px;margin:7px 0"><strong>${escape(k)}:</strong> ${escape(v)}</p>`).join("")}</div>` : ""}<p style="margin:28px 0"><a href="${escape(url)}" style="display:inline-block;background:#0144ab;color:white;padding:14px 22px;border-radius:10px;text-decoration:none;font-weight:bold">${escape(button)}</a></p><p style="font-size:12px;line-height:1.6;color:#64748b">Sign in to your own HRwala account to view this activity. This link does not grant access to another account.</p><p style="font-size:12px;word-break:break-all"><a href="${escape(url)}" style="color:#0144ab">${escape(url)}</a></p></td></tr></table></td></tr></table></body></html>`;
  return { subject, text, html, url };
}
