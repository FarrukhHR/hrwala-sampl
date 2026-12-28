import { useMemo } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import CandidateProfile, { type CandidateProfileProps } from "./CandidateProfile";
import "./obscured-candidate-profile.css";

const labels = new Set([
  "full name",
  "contact #",
  "whatsapp number",
  "email address",
  "country",
  "country (address 2)",
  "contact",
  "phone",
  "email",
  "address 1",
  "address 2",
  "gender",
  "cnic",
  "date of birth",
  "age",
  "marital status",
  "number of dependents",
  "total experience",
  "skills level",
  "level",
  "years practiced",
  "companies",
  "responsibilities",
  "details",
]);
const headings = new Set([
  "Executive Profile",
  "Creations & Innovations",
  "Skill Set",
  "Core Competencies",
  "Professional Experience",
  "Areas of Expertise",
  "Academics",
  "Certifications",
  "Personal Details",
]);
const placeholderPhoto =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><rect width="144" height="144" rx="72" fill="#e5eaf1"/><circle cx="72" cy="50" r="25" fill="#99a6b8"/><path d="M24 137v-18a48 48 0 0196 0v18" fill="#99a6b8"/></svg>',
  );
export function candidateLastName(name: string): string {
  return name.trim().split(/\s+/u).at(-1) || "Candidate";
}

/** Reuse the canonical layout; expose only the permitted name and portrait. */
export function obscureProfileMarkup(markup: string, lastName: string, photoUrl = ""): string {
  const withoutUrls = markup.replace(
    /\s(?:src|srcset|href|poster)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    "",
  );
  const doc = new DOMParser().parseFromString(withoutUrls, "text/html");
  doc
    .querySelectorAll("script,style,link,video,audio,source,iframe,object,embed,svg,canvas")
    .forEach((node) => node.remove());
  doc.querySelectorAll("a,button").forEach((node) => {
    const passive = doc.createElement("span");
    passive.className = node.className;
    passive.append(...Array.from(node.childNodes));
    node.replaceWith(passive);
  });
  doc.body.querySelectorAll("*").forEach((node) => {
    for (const attribute of Array.from(node.attributes)) {
      if (attribute.name !== "class" && attribute.name !== "data-profile-layout")
        node.removeAttribute(attribute.name);
    }
  });
  let portrait = placeholderPhoto;
  if (photoUrl.trim()) {
    try {
      const url = new URL(photoUrl, window.location.href);
      if (
        ["https:", "http:", "blob:"].includes(url.protocol) ||
        (url.protocol === "data:" && /^data:image\//i.test(photoUrl))
      )
        portrait = photoUrl;
    } catch {
      /* Invalid image URLs use the neutral avatar. */
    }
  }
  doc.querySelectorAll("img").forEach((node, index) => {
    node.setAttribute("src", index === 0 ? portrait : placeholderPhoto);
    node.setAttribute("alt", index === 0 ? "Profile photo" : "Hidden image");
    node.classList.add(index === 0 ? "candidate-visible-profile-photo" : "candidate-private-photo");
  });
  const name = doc.querySelector("h1");
  if (name) {
    name.textContent = lastName;
    name.classList.add("candidate-private-last-name");
  }
  // Contact labels remain visible even when the server already withheld their values.
  const contact = doc.querySelector(".candidate-profile-contact");
  if (contact) {
    contact.replaceChildren();
    for (const label of ["Contact", "Email", "Address 1", "Address 2"]) {
      const line = doc.createElement("p");
      line.className = "candidate-profile-contact-line";
      const heading = doc.createElement("strong");
      heading.textContent = `${label}:`;
      line.append(heading, doc.createTextNode(" Hidden information"));
      contact.append(line);
    }
  }
  const texts: Text[] = [];
  const walker = doc.createTreeWalker(doc.body, 4);
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  for (const text of texts) {
    if (!text.textContent?.trim() || /^[\s:\u2022\u00b7|,;\u2013\u2014-]+$/u.test(text.textContent))
      continue;
    const parent = text.parentElement;
    if (parent?.closest(".candidate-private-last-name")) continue;
    if (parent?.closest("h2") && headings.has(text.textContent.trim())) continue;
    const isLabel =
      (parent?.tagName === "DT" && parent.closest(".candidate-profile-personal")) ||
      (parent?.tagName === "STRONG" && text.textContent.trim().endsWith(":"));
    if (isLabel && labels.has(text.textContent.trim().replace(/:$/, "").toLowerCase())) continue;
    const masked = doc.createElement("span");
    masked.className = "candidate-private-value";
    masked.setAttribute("aria-label", "Hidden information");
    masked.textContent = "Hidden information";
    text.replaceWith(masked);
  }
  return doc.body.innerHTML;
}

export default function ObscuredCandidateProfile(props: CandidateProfileProps) {
  const html = useMemo(() => {
    const markup = renderToStaticMarkup(
      <CandidateProfile
        {...props}
        hideActions
        readOnly
        onEdit={undefined}
        headerActions={undefined}
        videoUrl={undefined}
      />,
    );
    return obscureProfileMarkup(
      markup,
      candidateLastName(props.draft.fullName || ""),
      props.photoUrl,
    );
  }, [props]);
  return <div className="candidate-profile-private" dangerouslySetInnerHTML={{ __html: html }} />;
}
