import { Resvg } from "@resvg/resvg-js";
import { fileURLToPath } from "node:url";

const escape = (value) =>
  String(value || "").replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char],
  );
function wrap(value, limit, maxLines) {
  const words = String(value || "")
      .replace(/\s+/g, " ")
      .trim()
      .split(" "),
    lines = [];
  let line = "";
  for (const word of words) {
    if (line && line.length + word.length + 1 > limit) {
      lines.push(line);
      line = word;
    } else line += (line ? " " : "") + word;
  }
  if (line) lines.push(line);
  const output = lines.slice(0, maxLines);
  if (lines.length > maxLines)
    output[maxLines - 1] = output[maxLines - 1].slice(0, limit - 1) + "…";
  return output;
}
export function renderJobShareSvg(job) {
  const title = wrap(job.jobTitle, 43, 3),
    company = wrap(job.companyName, 65, 2);
  const country = job.country || "Pakistan",
    mode =
      job.workMode ||
      (/remote/i.test(job.jobType || "") || job.location === "Remote"
        ? "Remote"
        : /hybrid/i.test(job.jobType || "")
          ? "Hybrid"
          : "On-site");
  const location = [country, job.location, mode].filter(Boolean).join(" · ");
  const type =
    (job.jobType || "").replace(/\s*[,\-/·]\s*(?:on[- ]site|hybrid|remote)\s*$/i, "") || "View job";
  const companyY = 110 + title.length * 57;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
 <defs><linearGradient id="border" x1="0" y1="0" x2="0" y2="1"><stop offset="49%" stop-color="#0144ab"/><stop offset="50%" stop-color="#f6ac04"/></linearGradient></defs>
 <rect width="1200" height="630" fill="white"/>
 <rect x="12" y="12" width="1176" height="606" rx="32" fill="white" stroke="url(#border)" stroke-width="4"/>
 <g font-family="Poppins" fill="#111">
 ${title.map((line, index) => `<text x="64" y="${94 + index * 57}" font-size="46" font-weight="700">${escape(line)}</text>`).join("")}
 ${company.map((line, index) => `<text x="64" y="${companyY + index * 42}" font-size="30" fill="#687b98" font-weight="600">${escape(line)}</text>`).join("")}
 <text x="64" y="385" font-size="33" font-weight="700">${escape(job.salaryRange || "Salary not disclosed")}</text>
 <path d="M64 438H1136" stroke="#e1eaf6" stroke-width="2"/>
 <rect x="64" y="468" width="800" height="58" rx="13" fill="#eaf2ff"/>
 <text x="84" y="507" font-size="27" fill="#0144ab" font-weight="600">${escape(wrap(location, 56, 1)[0])}</text>
 <rect x="884" y="468" width="252" height="58" rx="13" fill="#fff7e4"/>
 <text x="904" y="507" font-size="27" fill="#986700" font-weight="600">${escape(wrap(type, 16, 1)[0])}</text>
 <text x="64" y="579" font-size="23" fill="#0144ab" font-weight="700">HRwala.net</text>
 <text x="1136" y="579" text-anchor="end" font-size="22" fill="#687b98">View job and apply</text>
 </g></svg>`;
}
export function renderJobShareCard(job) {
  return new Resvg(renderJobShareSvg(job), {
    font: {
      loadSystemFonts: false,
      fontFiles: [
        fileURLToPath(
          new URL("../public/assets/portal-account/poppins-regular.ttf", import.meta.url),
        ),
        fileURLToPath(
          new URL("../public/assets/portal-account/poppins-semibold.ttf", import.meta.url),
        ),
        fileURLToPath(new URL("../public/assets/portal-account/poppins-bold.ttf", import.meta.url)),
      ],
      defaultFontFamily: "Poppins",
    },
  })
    .render()
    .asPng();
}
