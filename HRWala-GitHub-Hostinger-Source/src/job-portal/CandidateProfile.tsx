import { readCvSections, type CvSection } from "./cv-extra-sections";
import { useState } from "react";
import ProfileVideoPlayer from "../ProfileVideoPlayer";
import './candidate-profile.css';
import { ageFromBirthDate, displayBirthDate, formatPhone, formatCNIC } from './personal-details';
import { RichResponsibilities, richTextToPlainText } from './ResponsibilitiesEditor';

type Row = string[];
export type CandidateProfileProps = {
  draft: Record<string, string>;
  photoUrl: string;
  videoUrl?: string;
  academics: Row[];
  certifications: Row[];
  professions: Row[];
  experiences: Row[];
  expertise: Row[];
  skills: Row[];
  onEdit?: () => void;
  readOnly?: boolean;
  exportMode?: boolean;
};
const assets = '/assets/portal-account/';
const shown = (value?: string) => value?.trim() || 'Not provided';

function ProfileTable({ title, columns, rows, className = '', richFirstColumn = false }: {
  title: string; columns: string[]; rows: Row[]; className?: string; richFirstColumn?: boolean;
}) {
  const populated = rows.filter(row => row.some(value => richTextToPlainText(value || '').trim()));
  return <section className={`candidate-profile-section ${className}`} aria-label={title}>
    <h2>{title}</h2>
    {populated.length ? <table>
      <caption className="profile-sr-only">{title}</caption>
      <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
      <tbody>{populated.map((row, index) => <tr key={index}>
        {columns.map((column, cell) => <td key={column} data-label={column}>{richFirstColumn && cell === 0 ? <RichResponsibilities html={row[cell]} /> : shown(row[cell])}</td>)}
      </tr>)}</tbody>
    </table> : <p className="candidate-profile-empty">Not provided</p>}
  </section>;
}

export default function CandidateProfile(props: CandidateProfileProps) {
  const { draft, photoUrl, videoUrl, academics, certifications, professions, experiences, expertise, skills, onEdit, readOnly = false, exportMode = false } = props;
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  async function download() {
    setDownloading(true);
    setDownloadError("");
    try {
      const { downloadProfile } = await import("./profile-downloads");
      await downloadProfile(props);
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : "Profile download failed. Please try again.");
    } finally { setDownloading(false); }
  }
  const cvSections = readCvSections(draft);
  const introductory = cvSections.filter(section => /summary|profile|objective|about|competenc|creation|innovation|project/i.test(section.title));
  const additional = cvSections.filter(section => !introductory.includes(section));
  const name = shown(draft.fullName);
  const initials = draft.fullName?.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase() || 'HR';
  const headline = [experiences[0]?.[0] || professions[0]?.[0], draft.city].filter(Boolean).join(' - ');
  return <section className="candidate-profile-card candidate-profile-resume" aria-label="My Profile" data-node-id="709:1119">
    <header className="candidate-profile-identity">
      <div className="candidate-profile-person">
      {photoUrl ? <img className="candidate-profile-photo" src={photoUrl} alt={`${name} profile`} /> :
        <div className="candidate-profile-initials" aria-label="Profile photo not provided">{initials}</div>}
      <div className="candidate-profile-name">
        <h1>{name}</h1>
        {headline && <p>{headline}</p>}
        <p className="candidate-profile-contact"><strong>Contact:</strong> {shown(formatPhone(draft.contact || ''))} <span aria-hidden="true"> | </span> <a href={`mailto:${draft.email || ''}`}>{shown(draft.email)}</a></p>
        <p className="candidate-profile-contact"><strong>Address 1:</strong> {shown(draft.city)}</p>
        {draft.address2?.trim() && <p className="candidate-profile-contact"><strong>Address 2:</strong> {draft.address2}</p>}
      </div>
      </div>
      {videoUrl && !exportMode && <div className="candidate-profile-header-video">
        <ProfileVideoPlayer src={videoUrl} label={`${name} profile video`} className="candidate-profile-video-preview" />
      </div>}
    </header>
    {downloadError && <p role="alert">{downloadError}</p>}
    {introductory.map(section => <CvProfileSection key={section.id} section={section} />)}
    <section className="candidate-profile-section candidate-resume-experience" aria-label="Professional Experience">
      <h2>Professional Experience</h2>
      {experiences.filter(row => row.some(value => value?.trim())).map((row, index) => <article className="candidate-resume-job" key={index}>
        <div className="candidate-resume-job-heading"><h3>{[row[0], row[1]].filter(Boolean).join(' | ') || 'Experience'}</h3><span>{[row[3], row[4]].filter(Boolean).join(' - ')}</span></div>
        {(row[2] || row[5]) && <p className="candidate-resume-job-meta">{[row[2], row[5]].filter(Boolean).join(' | ')}</p>}
        {row[6] && <p className="candidate-resume-keywords"><strong>Expertise:</strong> {row[6]}</p>}
        {expertise[index]?.[0] && <RichResponsibilities html={expertise[index][0]} />}
        {expertise[index]?.[1] && <p className="candidate-resume-description">{expertise[index][1]}</p>}
      </article>)}
      {!experiences.some(row => row.some(value => value?.trim())) && <p className="candidate-profile-empty">Not provided</p>}
    </section>
    {expertise.slice(experiences.length).some(row => row.some(value => value?.trim())) && <ProfileTable title="Additional Responsibilities" columns={['Responsibilities', 'Details']} rows={expertise.slice(experiences.length)} richFirstColumn />}
    {additional.map(section => <CvProfileSection key={section.id} section={section} />)}
    <ProfileTable title="Academics" columns={['Degree', 'Field of study', 'Institution', 'Completion year']} rows={academics} />
    <ProfileTable title="Certification" columns={['Certification', 'Field of study', 'Institution', 'Completion year']} rows={certifications} />
    <ProfileTable title="Skill Set" columns={['Skill', 'Skill level', 'Years practiced', 'Company']} rows={skills.map(row => [row[0], row[2], row[3], row[4] || ''])} />
    <section className="candidate-profile-section candidate-profile-personal" aria-label="Personal Details">
      <h2>Personal Details</h2>
      <dl>
        <div><dt>Contact number:</dt><dd>{shown(formatPhone(draft.contact || ''))}</dd></div>
        <div><dt>Address 1:</dt><dd>{shown(draft.city)}</dd></div>
        {draft.address2?.trim() ? <div><dt>Address 2:</dt><dd>{shown(draft.address2)}</dd></div> : null}
        <div><dt>Gender:</dt><dd>{shown(draft.gender)}</dd></div>
        <div><dt>CNIC:</dt><dd>{shown(formatCNIC(draft.cnic || ''))}</dd></div>
        <div><dt>Date of birth:</dt><dd>{shown(displayBirthDate(draft.dob || ''))}</dd></div>
        <div><dt>Age:</dt><dd>{shown(ageFromBirthDate(draft.dob || ''))}</dd></div>
      </dl>
    </section>
    <div className="candidate-profile-actionbar">
      {!exportMode && <div className="candidate-profile-actions">
        <button className="candidate-profile-edit" type="button" disabled={downloading} onClick={() => void download()}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" /></svg>
          {downloading ? "Preparing..." : "Download Profile"}
        </button>
      {!readOnly && onEdit ? (
        <button className="candidate-profile-edit" type="button" onClick={onEdit}>
          <img src={`${assets}profile-edit.svg`} width="18" height="18" alt="" />Edit Profile
        </button>
      ) : null}
      </div>}
    </div>
  </section>;
}

function CvProfileSection({ section }: { section: CvSection }) {
  const populated = section.fields.filter(field => field.value.trim());
  if (!populated.length) return null;
  return <section className="candidate-profile-section candidate-resume-extra" aria-label={section.title}>
    <h2>{section.title}</h2>
    {populated.map(field => <div className="candidate-resume-extra-field" key={field.id}>
      {field.label !== "Details" && <h3>{field.label}</h3>}
      {/competenc|skills|expertise/i.test(section.title) && field.value.includes("\n") ? <ul className="candidate-resume-competencies">{field.value.split("\n").filter(Boolean).map((line,index) => <li key={index}>{line.replace(/^[\u2022*\-]\s*/, "")}</li>)}</ul> : <div className="candidate-resume-description">{field.value}</div>}
    </div>)}
  </section>;
}
