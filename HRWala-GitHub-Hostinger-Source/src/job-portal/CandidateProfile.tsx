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
  const name = shown(draft.fullName);
  const initials = draft.fullName?.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase() || 'HR';
  const headline = [experiences[0]?.[0] || professions[0]?.[0], draft.city].filter(Boolean).join(' - ');
  return <section className="candidate-profile-card" aria-label="My Profile" data-node-id="709:1119">
    <header className="candidate-profile-identity">
      <div className="candidate-profile-person">
      {photoUrl ? <img className="candidate-profile-photo" src={photoUrl} alt={`${name} profile`} /> :
        <div className="candidate-profile-initials" aria-label="Profile photo not provided">{initials}</div>}
      <div className="candidate-profile-name">
        <h1>{name}</h1>
        {headline && <p>{headline}</p>}
        <p className="candidate-profile-email">{shown(draft.email)}</p>
      </div>
      </div>
      {!exportMode && <div className="candidate-profile-actions">
        <button className="candidate-profile-edit" type="button" disabled={downloading} onClick={() => void download()}>
          {downloading ? "Preparing..." : "Download"}
        </button>
      {!readOnly && onEdit ? (
        <button className="candidate-profile-edit" type="button" onClick={onEdit}>
          <img src={`${assets}profile-edit.svg`} width="18" height="18" alt="" />Edit Profile
        </button>
      ) : null}
      </div>}
    </header>
    {downloadError && <p role="alert">{downloadError}</p>}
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
    <ProfileTable title="Academics" columns={['Degree', 'Field of study', 'Institution', 'Completion year']} rows={academics} />
    <ProfileTable title="Certification" columns={['Certification', 'Field of study', 'Institution', 'Completion year']} rows={certifications} />
    <ProfileTable title="Experience" columns={['Designation', 'Organization', 'City', 'From', 'To', 'Period']} rows={experiences} className="candidate-profile-experience" />
    <ProfileTable title="Responsibilities" columns={expertise.some(row => row[1]?.trim()) ? ['Responsibilities', 'Details'] : ['Responsibilities']} rows={expertise} className="candidate-profile-expertise" richFirstColumn />
    <ProfileTable title="Skill Set" columns={['Skill', 'Skill level', 'Years practiced', 'Company']} rows={skills.map(row => [row[0], row[2], row[3], row[4] || ''])} />
    {videoUrl && !exportMode && <section className="candidate-profile-section candidate-profile-video" aria-label="Profile video">
      <h2>Profile Video</h2>
      <ProfileVideoPlayer src={videoUrl} label={`${name} profile video`} className="candidate-profile-video-preview" />
    </section>}
  </section>;
}
