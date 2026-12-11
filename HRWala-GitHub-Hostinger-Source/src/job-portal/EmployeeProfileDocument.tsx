import type { CandidateDirectoryRecord } from "./live-candidates";
import { employeeSkills, highestQualification, qualificationRank } from "./employee-presentation";
import { RichResponsibilities, richTextToPlainText } from "./ResponsibilitiesEditor";
import "./employee-directory.css";

const show = (value?: string) => value?.trim() || "Not provided";
const date = (value?: string) => /^\d{4}-\d{2}$/.test(value || "")
  ? new Date(`${value}-01T00:00:00Z`).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" }) : value || "";

export default function EmployeeProfileDocument({ candidate }: { candidate: CandidateDirectoryRecord }) {
  const qualification = highestQualification(candidate);
  const skills = employeeSkills(candidate);
  const initials = candidate.fullName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  return <article className="employee-profile-document">
    <header className="employee-profile-identity">
      {candidate.photoUrl ? <img src={candidate.photoUrl} alt={`${candidate.fullName} profile`} /> : <span className="employee-avatar-placeholder">{initials}</span>}
      <div><span className="employee-profile-eyebrow">Employee profile</span><h1>{candidate.fullName}</h1><p>{[candidate.country, candidate.city, candidate.age ? `${candidate.age} years old` : ""].filter(Boolean).join(" · ") || "Location not provided"}</p>
        {candidate.headline && candidate.headline !== "Candidate" && <p className="employee-profile-headline">{candidate.headline}</p>}
      </div>
    </header>
    <dl className="employee-profile-overview">
      <div><dt>Highest qualification</dt><dd>{show(qualification[0])}</dd></div>
      <div><dt>Experience</dt><dd>{show(candidate.experienceYears)}</dd></div>
      <div><dt>Sector</dt><dd>{show(candidate.sector)}</dd></div>
    </dl>
    {(candidate.email || candidate.contact || candidate.maritalStatus || candidate.dependents) && <section className="employee-profile-section"><h2>Personal &amp; Contact</h2><dl className="employee-profile-contact">
      {candidate.email && <div><dt>Email</dt><dd>{candidate.email}</dd></div>}
      {candidate.contact && <div><dt>Phone</dt><dd>{candidate.contact}</dd></div>}
      {candidate.maritalStatus && <div><dt>Marital Status</dt><dd>{candidate.maritalStatus}</dd></div>}
      {candidate.dependents && <div><dt>Number of Dependents</dt><dd>{candidate.dependents}</dd></div>}
    </dl></section>}
    <section className="employee-profile-section"><h2>Skills</h2><div className="employee-profile-tags">{skills.length ? skills.map(skill => <span key={skill}>{skill}</span>) : <p className="employee-profile-empty">Not provided</p>}</div>
      {candidate.skills.some(row => row[2] || row[3] || row[4]) && <div className="employee-profile-skill-details">{candidate.skills.map((row, index) => <div className="employee-profile-entry" key={index}><strong>{show(row[0])}</strong><span>{[row[2], row[3], row[4]].filter(Boolean).join(" · ")}</span></div>)}</div>}
    </section>
    <section className="employee-profile-section"><h2>Experience</h2>{candidate.experiences.length ? candidate.experiences.map((row, index) => <div className="employee-profile-entry employee-profile-experience" key={index}>
      <div><h3>{show(row[0])}</h3><p>{[row[1], row[7], row[2]].filter(Boolean).join(" · ")}</p></div>
      <p className="employee-profile-period">{[date(row[3]), date(row[4])].filter(Boolean).join(" – ")}{row[5] ? ` · ${row[5]}` : ""}</p>
    </div>) : <p className="employee-profile-empty">Not provided</p>}</section>
    <section className="employee-profile-section"><h2>Education</h2>{candidate.academics.length ? [...candidate.academics].sort((a, b) => qualificationRank(b[0]) - qualificationRank(a[0])).map((row, index) => <div className="employee-profile-entry" key={index}>
      <div><h3>{show(row[0])}</h3><p>{[row[1], row[2]].filter(Boolean).join(" · ")}</p></div><span>{row[3]}</span>
    </div>) : <p className="employee-profile-empty">Not provided</p>}</section>
    {candidate.certifications.length > 0 && <section className="employee-profile-section"><h2>Certifications</h2>{candidate.certifications.map((row, index) => <div className="employee-profile-entry" key={index}><div><h3>{show(row[0])}</h3><p>{[row[1], row[2]].filter(Boolean).join(" · ")}</p></div><span>{row[3]}</span></div>)}</section>}
    {candidate.professions.length > 0 && <section className="employee-profile-section"><h2>Professional background</h2>{candidate.professions.map((row, index) => <div className="employee-profile-entry" key={index}><div><h3>{show(row[0])}</h3><p>{row[1]}</p></div><span>{row[2]}</span></div>)}</section>}
    {candidate.expertise.some(row => richTextToPlainText(row[0] || "").trim() || (row[1] || "").trim()) && <section className="employee-profile-section"><h2>Responsibilities</h2>{candidate.expertise.filter(row => richTextToPlainText(row[0] || "").trim() || (row[1] || "").trim()).map((row, index) => <div className="employee-profile-entry employee-profile-expertise" key={index}>{richTextToPlainText(row[0] || "").trim() && <RichResponsibilities html={row[0]} />}{row[1]?.trim() && <p>{row[1].trim()}</p>}</div>)}</section>}
  </article>;
}
