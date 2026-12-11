import { useState, type ReactNode } from "react";
import ProfileVideoPlayer from "../ProfileVideoPlayer";
import './candidate-profile.css';
import { ageFromBirthDate, displayBirthDate, formatPhone, formatCNIC } from './personal-details';
import { RichResponsibilities, richTextToPlainText } from './ResponsibilitiesEditor';
import { readCvSections } from './cv-extra-sections';
import CvProfileContent from './CvProfileContent';
import ProfileAcademics, { formatYearLabel } from './ProfileAcademics';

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

const shown = (value?: string) => value?.trim() || '';

function ProfileTable({ title, columns, rows, className = '', extraContent }: {
  title: string; columns: string[]; rows: Row[]; className?: string; extraContent?: ReactNode;
}) {
  const populated = rows.filter(row => row.some(value => value?.trim()));
  if (!populated.length && !extraContent) return null;
  const visibleColumns = columns.map((column, cell) => ({ column, cell })).filter(({ cell }) => populated.some(row => row[cell]?.trim()));
  return <section className={`candidate-profile-section ${className}`} aria-label={title}>
    <h2>{title}</h2>
    {populated.length ? <table>
      <caption className="profile-sr-only">{title}</caption>
      <thead><tr>{visibleColumns.map(({ column }) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
      <tbody>{populated.map((row, index) => <tr key={index}>
        {visibleColumns.map(({ column, cell }) => { const val = shown(row[cell]); const isYear = /year/i.test(column); return <td key={column} className={isYear ? 'candidate-table-year' : undefined} data-label={val ? column : undefined}>{isYear && val ? formatYearLabel(val) : val}</td>; })}
      </tr>)}</tbody>
    </table> : null}
    {extraContent}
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
  const headlineParts = [
    experiences[0]?.[0] || professions[0]?.[0],
    ...professions.map(row => row[1]).filter(Boolean),
  ].filter(Boolean);
  const uniqueHeadline = Array.from(new Set(headlineParts)).join(' • ');
  const phoneText = formatPhone(draft.contact || '');
  const emailText = draft.email?.trim() || '';
  const personalDetails = [
    ['Gender', draft.gender], ['CNIC', formatCNIC(draft.cnic || '')],
    ['Date of birth', displayBirthDate(draft.dob || '')], ['Age', ageFromBirthDate(draft.dob || '') || draft.age],
  ].filter(([, value]) => value?.trim());

  const populatedExperiences = experiences.filter(row => row.some(cell => cell?.trim()));
  const populatedSkills = skills.filter(row => row.some(cell => cell?.trim()));
  const extraExpertise = expertise
    .slice(populatedExperiences.length)
    .filter(row => row.some(cell => richTextToPlainText(cell || '').trim()));
  const cvGroup = (title: string) => /^(?:executive|professional)?\s*(?:profile|summary)$|objective|about me/i.test(title) ? 'executive'
    : /^creations?\s*(?:&|and)\s*innovations?$/i.test(title) ? 'innovations'
    : /competenc|skills?|tools|proficiency/i.test(title) ? 'core'
    : /early career|work history|employment|job title|designation|employer|company/i.test(title) ? 'experience'
    : /certificat|training.*achievement|licenses?/i.test(title) ? 'certifications'
    : /academic|education|degree|institution|university|college|graduation|field of study/i.test(title) ? 'academics'
    : /address|additional (?:cv )?information|personal|contact|phone|email|linkedin|nationality|marital|passport|gender|birth|cnic|languages?|interests?|hobbies|references?/i.test(title) ? 'personal' : 'expertise';
  const cvSections = readCvSections(draft).filter(section => section.fields.some(field => field.value.trim())).flatMap(section =>
    /^additional (?:cv )?information$/i.test(section.title)
      ? section.fields.filter(field => field.value.trim()).map(field => ({ ...section, id: `${section.id}-${field.id}`, title: field.label, fields: [field], flat: true }))
      : [{ ...section, flat: false }]);
  const personalExtras = cvSections.filter(section => section.flat && cvGroup(section.title) === 'personal').flatMap(section => section.fields);
  for (const field of personalExtras) {
    if (!personalDetails.some(([label, value]) => label?.toLowerCase() === field.label.toLowerCase() && value?.trim() === field.value.trim())
      && ![draft.city, draft.address2].some(value => value?.trim() === field.value.trim())) personalDetails.push([field.label, field.value]);
  }
  function renderCvSections(group: string) {
    return cvSections.filter(section => cvGroup(section.title) === group && !(section.flat && group === 'personal')).map(section => <div className="candidate-profile-cv-section candidate-cv-subsection" key={section.id}>
      {!section.flat && !/^(?:executive profile|summary|professional summary|profile|core competencies|core technology based competencies|areas of expertise|experience & expertise|creations?\s*(?:&|and)\s*innovations?)$/i.test(section.title) && <h3 className="candidate-cv-subsection-title">{section.title}</h3>}
      {section.fields.filter(field => field.value.trim()).map(field => <div className="candidate-resume-extra-field" key={field.id}>
        {field.label !== "Details" && <div className="candidate-cv-field-heading"><h3>{field.label.replace(/\s*\|\s*(?:19|20)\d{2}\s*$/, '')}</h3>{/\|\s*((?:19|20)\d{2})\s*$/.exec(field.label)?.[1] && <span>{formatYearLabel(/\|\s*((?:19|20)\d{2})\s*$/.exec(field.label)![1])}</span>}</div>}
        <CvProfileContent text={field.value} title={section.title} paragraph={group === 'expertise'} />
      </div>)}
    </div>);
  }

  return <section className="candidate-profile-card candidate-profile-resume" aria-label="Profile" data-node-id="709:1119">
    <header className="candidate-profile-identity">
      <div className="candidate-profile-person">
        {photoUrl ? <img className="candidate-profile-photo" src={photoUrl} alt={`${name} profile`} /> :
          <div className="candidate-profile-initials" aria-label="Profile photo not provided">{initials}</div>}
        <div className="candidate-profile-name">
          <div className="candidate-profile-title-row">
            <h1>{name}</h1>
            {!exportMode && <div className="candidate-profile-quick-actions">
              <button type="button" title={downloading ? 'Preparing download...' : 'Download profile'} aria-label={downloading ? 'Preparing download' : 'Download profile'} disabled={downloading} onClick={() => void download()}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4" /></svg>
              </button>
              {!readOnly && onEdit && <button type="button" title="Edit profile" aria-label="Edit profile" onClick={onEdit}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 4 5 5M4 20l5-1L21 7a2.1 2.1 0 0 0-5-5L4 14z" /></svg>
              </button>}
            </div>}
          </div>
          {uniqueHeadline && <p className="candidate-profile-headline-tags">{uniqueHeadline}</p>}
          <div className="candidate-profile-contact">
            {(phoneText || emailText) && <p className="candidate-profile-contact-line">
              {phoneText && <span className="candidate-profile-contact-item"><strong>Contact:</strong> <a href={`tel:${phoneText.replace(/\s/g, '')}`}>{phoneText}</a></span>}
              {phoneText && emailText && <span className="candidate-profile-contact-separator" aria-hidden="true">&bull;</span>}
              {emailText && <a href={`mailto:${emailText}`} aria-label={`Email ${emailText}`}>{emailText}</a>}
            </p>}
            {(draft.city?.trim() || draft.address2?.trim()) && <p className="candidate-profile-address-line">
              {draft.city?.trim() && <span><strong>Address 1:</strong> {[draft.country?.trim(), draft.city.trim()].filter(Boolean).join(' · ')}</span>}
              {draft.address2?.trim() && <span><strong>Address 2:</strong> {[draft.country2?.trim(), draft.address2.trim()].filter(Boolean).join(' · ')}</span>}
            </p>}
          </div>
        </div>
      </div>
      {videoUrl && !exportMode && <div className="candidate-profile-header-video">
        <ProfileVideoPlayer src={videoUrl} label={`${name} profile video`} className="candidate-profile-video-preview" />
      </div>}
    </header>
    {downloadError && <p role="alert">{downloadError}</p>}

    {cvSections.some(section => cvGroup(section.title) === 'executive') && <section className="candidate-profile-section" aria-label="Executive Profile"><h2>Executive Profile</h2>{renderCvSections('executive')}</section>}
    {cvSections.some(section => cvGroup(section.title) === 'innovations') && <section className="candidate-profile-section" aria-label="Creations & Innovations"><h2>Creations &amp; Innovations</h2>{renderCvSections('innovations')}</section>}

    {populatedSkills.length > 0 && <section className="candidate-profile-section candidate-profile-skillset-sec" aria-label="Skill Set">
      <h2>Skill Set</h2>
      <div className="candidate-skillset-list">
        {populatedSkills.map((row, index) => {
          const skillItems = (row[0] || '').split(',').map(item => item.trim()).filter(Boolean);
          const tools = row[1]?.trim();
          const level = row[2]?.trim();
          const practiced = row[3]?.trim();
          const company = row[4]?.trim();
          const metaItems: Array<[string, string]> = [
            ...(level ? [['Skills Level', level] as [string, string]] : []),
            ...(practiced ? [['Years Practiced', practiced] as [string, string]] : []),
            ...(tools ? [['Tools', tools] as [string, string]] : []),
            ...(company ? [['Companies', company] as [string, string]] : []),
          ];
          return (
            <article className="candidate-skillset-item" key={index}>
              {skillItems.length > 0 && (
                <ul className={`candidate-skillset-bullets${skillItems.length === 1 ? ' is-single' : ''}`}>
                  {skillItems.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}
              {metaItems.length > 0 && (
                <p className="candidate-skillset-meta">
                  {metaItems.map(([label, val], i) => (
                    <span key={label}>
                      {i > 0 && <span className="candidate-skillset-dot" aria-hidden="true"> · </span>}
                      <strong>{label}:</strong> {val}
                    </span>
                  ))}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>}
    {cvSections.some(section => cvGroup(section.title) === 'core') && <section className="candidate-profile-section candidate-profile-competencies-sec" aria-label="Core Competencies">
      <h2>Core Competencies</h2>
      {renderCvSections('core')}
    </section>}

    {(populatedExperiences.length > 0 || cvSections.some(section => cvGroup(section.title) === 'experience')) && <section className="candidate-profile-section candidate-profile-experience" aria-label="Professional Experience">
      <h2>Professional Experience</h2>
      {populatedExperiences.length ? populatedExperiences.map((row, index) => {
        const location = [row[7]?.trim(), row[2]?.trim()].filter(Boolean).join(' · ');
        const city = location ? ` (${location})` : '';
        const dateRange = [row[3], row[4]].filter(Boolean).join(' – ');
        const period = row[5]?.trim() ? ` · ${row[5].trim()}` : '';
        const respHtml = expertise[index]?.[0] || '';
        const respDetails = expertise[index]?.[1] || '';
        const hasResp = Boolean(richTextToPlainText(respHtml).trim() || respDetails.trim());
        return (
          <article className="candidate-resume-job" key={index}>
            <div className="candidate-resume-job-heading">
              <div className="candidate-resume-job-identity">
                {row[0]?.trim() && <h3>{row[0].trim()}</h3>}
                {(row[1]?.trim() || city) && <p className="candidate-resume-job-company">{row[1]?.trim()}{city}</p>}
              </div>
              {(dateRange || period) && <div className="candidate-resume-job-dates"><span>{/^(?:19|20)\d{2}$/.test(dateRange.trim()) ? formatYearLabel(dateRange) : dateRange}</span>{row[5]?.trim() && <small>{row[5].trim()}</small>}</div>}
            </div>
            {hasResp && (
              <div className="candidate-resume-description">
                {richTextToPlainText(respHtml).trim() ? <RichResponsibilities html={respHtml} /> : null}
                {respDetails.trim() ? <p>{respDetails.trim()}</p> : null}
              </div>
            )}
          </article>
        );
      }) : null}
      {renderCvSections('experience')}
    </section>}

    {(extraExpertise.length > 0 || cvSections.some(section => cvGroup(section.title) === 'expertise')) && (
      <section className="candidate-profile-section candidate-profile-expertise" aria-label="Areas of Expertise">
        <h2>Areas of Expertise</h2>
        {extraExpertise.map((row, index) => (
          <div className="candidate-resume-extra-field" key={index}>
            {richTextToPlainText(row[0] || '').trim() ? <RichResponsibilities html={row[0]} /> : null}
            {row[1]?.trim() ? <p>{row[1].trim()}</p> : null}
          </div>
        ))}
        {renderCvSections('expertise')}
      </section>
    )}

    <ProfileAcademics rows={academics} extraContent={cvSections.some(section => cvGroup(section.title) === 'academics') ? renderCvSections('academics') : undefined} />
    <ProfileTable title="Certifications" columns={['Certification', 'Field of study', 'Institution', 'Completion year']} rows={certifications} className="candidate-profile-education" extraContent={cvSections.some(section => cvGroup(section.title) === 'certifications') ? renderCvSections('certifications') : undefined} />
    {(personalDetails.length > 0 || cvSections.some(section => !section.flat && cvGroup(section.title) === 'personal')) && <section className="candidate-profile-section candidate-profile-personal" aria-label="Personal Details">
      <h2>Personal Details</h2>
      {personalDetails.length > 0 && <dl>
        {personalDetails.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{shown(value)}</dd></div>)}
      </dl>}
      {renderCvSections('personal')}
    </section>}


  </section>;
}
