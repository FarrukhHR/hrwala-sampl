import { downloadProfile } from "./profile-downloads";
import { useState, type ReactNode } from "react";
import ProfileVideoPlayer from "../ProfileVideoPlayer";
import ProfilePhotoPreview from "./ProfilePhotoPreview";
import "./candidate-profile.css";
import {
  ageFromBirthDate,
  displayBirthDate,
  formatInternationalPhone,
  formatCNIC,
} from "./personal-details";
import { RichResponsibilities, richTextToPlainText } from "./ResponsibilitiesEditor";
import { readCvSections } from "./cv-extra-sections";
import CvProfileContent from "./CvProfileContent";
import ProfileAcademics, { ProfileCredentialEntry, formatYearLabel } from "./ProfileAcademics";

type Row = string[];
export const CANDIDATE_PROFILE_LAYOUT_VERSION = "approved-2026-12-13";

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
  headerActions?: ReactNode;
  readOnly?: boolean;
  exportMode?: boolean;
  hideActions?: boolean;
};

const shown = (value?: string) => value?.trim() || "";

function normalizePersonalLabel(label: string) {
  return label
    .trim()
    .toLowerCase()
    .replace(/^(?:no\.?|number)\s+of\s+dependents$/, "number of dependents")
    .replace(/^dependents$/, "number of dependents");
}

function ProfileCertifications({ rows, extraContent }: { rows: Row[]; extraContent?: ReactNode }) {
  const entries = rows.filter((row) => row.some((value) => value?.trim()));
  if (!entries.length && !extraContent) return null;
  return (
    <section
      className="candidate-profile-section candidate-profile-certifications"
      aria-label="Certifications"
    >
      <h2>Certifications</h2>
      {entries.map((row, index) => (
        <ProfileCredentialEntry
          key={index}
          title={row[0]}
          subtitle={row[1]}
          detail={row[2]}
          year={row[3]}
        />
      ))}
      {extraContent}
    </section>
  );
}

export default function CandidateProfile(props: CandidateProfileProps) {
  const {
    draft,
    photoUrl,
    videoUrl,
    academics,
    certifications,
    professions,
    experiences,
    expertise,
    skills,
    onEdit,
    headerActions,
    readOnly = false,
    exportMode = false,
    hideActions = false,
  } = props;
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  async function download() {
    setDownloading(true);
    setDownloadError("");
    try {
      await downloadProfile(props);
    } catch (error) {
      setDownloadError(
        error instanceof Error ? error.message : "Profile download failed. Please try again.",
      );
    } finally {
      setDownloading(false);
    }
  }
  const name = shown(draft.fullName);
  const initials =
    draft.fullName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "HR";
  const headlineParts = [
    experiences[0]?.[0] || professions[0]?.[0] || draft.headline,
    ...professions.map((row) => row[1]).filter(Boolean),
    draft.sector,
  ].filter(Boolean);
  const uniqueHeadline = Array.from(new Set(headlineParts)).join(" • ");
  const phoneText = formatInternationalPhone(
    draft.contact || "",
    draft.contactCountry || draft.country || "PK",
  );
  const emailText = draft.email?.trim() || "";
  const personalDetails = [
    ["Contact #", phoneText],
    [
      "WhatsApp number",
      draft.whatsapp?.trim()
        ? formatInternationalPhone(draft.whatsapp, draft.whatsappCountry || draft.country || "PK")
        : "",
    ],
    ["Email address", emailText],
    ["Country", draft.country],
    ["Address 1", draft.city],
    ["Country (Address 2)", draft.country2],
    ["Address 2", draft.address2],
    ["Gender", draft.gender],
    ["CNIC", formatCNIC(draft.cnic || "")],
    ["Date of birth", displayBirthDate(draft.dob || "")],
    ["Age", ageFromBirthDate(draft.dob || "") || draft.age],
    ["Marital Status", draft.maritalStatus],
    ["Number of Dependents", draft.dependents],
  ].filter(([, value]) => value?.trim());

  const populatedExperiences = experiences.filter((row) => row.some((cell) => cell?.trim()));
  const populatedSkills = skills.filter((row) => row.some((cell) => cell?.trim()));
  const extraExpertise = expertise
    .slice(populatedExperiences.length)
    .filter((row) => row.some((cell) => richTextToPlainText(cell || "").trim()));
  const cvGroup = (title: string) =>
    /^(?:executive|professional)?\s*(?:profile|summary)$|objective|about me/i.test(title)
      ? "executive"
      : /^creations?\s*(?:&|and)\s*innovations?$/i.test(title)
        ? "innovations"
        : /competenc|skills?|tools|proficiency/i.test(title)
          ? "core"
          : /early career|work history|employment|job title|designation|employer|company/i.test(
                title,
              )
            ? "experience"
            : /certificat|training.*achievement|licenses?/i.test(title)
              ? "certifications"
              : /academic|education|degree|institution|university|college|graduation|field of study/i.test(
                    title,
                  )
                ? "academics"
                : /address|additional (?:cv )?information|personal|contact|phone|email|linkedin|nationality|marital|dependents?|passport|gender|birth|cnic|languages?|interests?|hobbies|references?/i.test(
                      title,
                    )
                  ? "personal"
                  : "expertise";
  const cvSections = readCvSections(draft)
    .filter((section) => section.fields.some((field) => richTextToPlainText(field.value).trim()))
    .flatMap((section) =>
      /^additional (?:cv )?information$/i.test(section.title)
        ? section.fields
            .filter((field) => richTextToPlainText(field.value).trim())
            .map((field) => ({
              ...section,
              id: `${section.id}-${field.id}`,
              title: field.label,
              fields: [field],
              flat: true,
            }))
        : [{ ...section, flat: false }],
    );
  const personalExtras = cvSections
    .filter((section) => section.flat && cvGroup(section.title) === "personal")
    .flatMap((section) => section.fields);
  for (const field of personalExtras) {
    const normFieldLabel = normalizePersonalLabel(field.label);
    const alreadyPresent = personalDetails.some(([label, value]) => {
      const normExisting = normalizePersonalLabel(label || "");
      if (
        normExisting === normFieldLabel &&
        (normExisting === "marital status" ||
          normExisting === "number of dependents" ||
          value?.trim() === field.value.trim())
      ) {
        return true;
      }
      return false;
    });
    if (
      !alreadyPresent &&
      ![draft.city, draft.address2].some((value) => value?.trim() === field.value.trim())
    ) {
      personalDetails.push([field.label, field.value]);
    }
  }

  function renderCvSections(group: string) {
    const isCredentialGroup = group === "certifications" || group === "academics";
    return cvSections
      .filter(
        (section) => cvGroup(section.title) === group && !(section.flat && group === "personal"),
      )
      .map((section) => (
        <div
          className={`candidate-profile-cv-section candidate-cv-subsection candidate-cv-group-${group}${isCredentialGroup ? " is-credential-subsection" : ""}`}
          key={section.id}
        >
          {!isCredentialGroup &&
            !section.flat &&
            !/^(?:executive profile|summary|professional summary|profile|core competencies|core technology based competencies|areas of expertise|experience & expertise|creations?\s*(?:&|and)\s*innovations?)$/i.test(
              section.title,
            ) && <h3 className="candidate-cv-subsection-title">{section.title}</h3>}
          {section.fields
            .filter((field) => field.value.trim())
            .map((field) => {
              if (isCredentialGroup) {
                if (field.label !== "Details" && !/<(?:ul|ol|li)\b/i.test(field.value)) {
                  const labelYear = /\|\s*((?:19|20)\d{2})\s*$/.exec(field.label)?.[1] || "";
                  const cleanLabel = field.label.replace(/\s*\|\s*(?:19|20)\d{2}\s*$/, "").trim();
                  const plainVal = richTextToPlainText(field.value).trim();
                  if (!/^\s*(?:[•●▪◦*\-]\s*|\d+[.)]\s+)/m.test(plainVal)) {
                    const valYear = !labelYear
                      ? /\|\s*((?:19|20)\d{2})\s*$/.exec(plainVal)?.[1] || ""
                      : "";
                    const cleanVal = (
                      valYear ? plainVal.replace(/\s*\|\s*(?:19|20)\d{2}\s*$/, "") : plainVal
                    )
                      .replace(/\s+/g, " ")
                      .trim();
                    return (
                      <ProfileCredentialEntry
                        key={field.id}
                        title={cleanLabel}
                        detail={cleanVal}
                        year={labelYear || valYear}
                      />
                    );
                  }
                }
                if (field.label === "Details" && !/<(?:ul|ol|li)\b/i.test(field.value)) {
                  const lines = richTextToPlainText(field.value)
                    .split(/\r?\n/)
                    .map((line) => line.trim())
                    .filter(Boolean);
                  if (lines.length > 0 && lines.every((line) => line.includes("|"))) {
                    return (
                      <div className="candidate-credential-lines" key={field.id}>
                        {lines.map((line, i) => {
                          const parts = line.split(/\s*\|\s*/).filter(Boolean);
                          const last = parts.at(-1) || "";
                          const hasYear = /^(?:year\s+)?(?:19|20)\d{2}$/i.test(last);
                          const year = hasYear ? last : "";
                          const bodyParts = hasYear ? parts.slice(0, -1) : parts;
                          return (
                            <ProfileCredentialEntry
                              key={`${field.id}-${i}`}
                              title={bodyParts[0] || ""}
                              detail={bodyParts.slice(1).join(" · ")}
                              year={year}
                            />
                          );
                        })}
                      </div>
                    );
                  }
                }
              }
              return (
                <div className="candidate-resume-extra-field" key={field.id}>
                  {field.label !== "Details" && (
                    <div className="candidate-cv-field-heading">
                      <h3>{field.label.replace(/\s*\|\s*(?:19|20)\d{2}\s*$/, "")}</h3>
                      {/\|\s*((?:19|20)\d{2})\s*$/.exec(field.label)?.[1] && (
                        <span>
                          {formatYearLabel(/\|\s*((?:19|20)\d{2})\s*$/.exec(field.label)![1])}
                        </span>
                      )}
                    </div>
                  )}
                  <CvProfileContent
                    text={field.value}
                    title={section.title}
                    paragraph={group === "expertise"}
                  />
                </div>
              );
            })}
        </div>
      ));
  }

  return (
    <section
      className="candidate-profile-card candidate-profile-resume"
      aria-label="Profile"
      data-profile-layout={CANDIDATE_PROFILE_LAYOUT_VERSION}
      data-node-id="709:1119"
    >
      <header className="candidate-profile-identity">
        <div className="candidate-profile-person">
          {photoUrl ? (
            exportMode ? (
              <img className="candidate-profile-photo" src={photoUrl} alt={`${name} profile`} />
            ) : (
              <ProfilePhotoPreview src={photoUrl} name={name} />
            )
          ) : (
            <div className="candidate-profile-initials" aria-label="Profile photo not provided">
              {initials}
            </div>
          )}
          <div className="candidate-profile-name">
            <div className="candidate-profile-title-row">
              <h1>{name}</h1>
              {!exportMode && !hideActions && (
                <div className="candidate-profile-quick-actions">
                  <button
                    type="button"
                    title={downloading ? "Preparing download..." : "Download profile"}
                    aria-label={downloading ? "Preparing download" : "Download profile"}
                    disabled={downloading}
                    onClick={() => void download()}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4" />
                    </svg>
                  </button>
                  {headerActions}
                  {!readOnly && onEdit && (
                    <button
                      type="button"
                      title="Edit profile"
                      aria-label="Edit profile"
                      onClick={onEdit}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m15 4 5 5M4 20l5-1L21 7a2.1 2.1 0 0 0-5-5L4 14z" />
                      </svg>
                    </button>
                  )}
                </div>
              )}
            </div>
            {uniqueHeadline && <p className="candidate-profile-headline-tags">{uniqueHeadline}</p>}
            <div className="candidate-profile-contact">
              {(phoneText || emailText) && (
                <p className="candidate-profile-contact-line">
                  {phoneText && (
                    <span className="candidate-profile-contact-item">
                      <strong>Contact:</strong>{" "}
                      <a href={`tel:${phoneText.replace(/\s/g, "")}`}>{phoneText}</a>
                    </span>
                  )}
                  {phoneText && emailText && (
                    <span className="candidate-profile-contact-separator" aria-hidden="true">
                      &bull;
                    </span>
                  )}
                  {emailText && (
                    <a href={`mailto:${emailText}`} aria-label={`Email ${emailText}`}>
                      {emailText}
                    </a>
                  )}
                </p>
              )}
              {(draft.city?.trim() || draft.address2?.trim()) && (
                <p className="candidate-profile-address-line">
                  {draft.city?.trim() && (
                    <span>
                      <strong>Address 1:</strong>{" "}
                      {[draft.country?.trim(), draft.city.trim()].filter(Boolean).join(" · ")}
                    </span>
                  )}
                  {draft.address2?.trim() && (
                    <span>
                      <strong>Address 2:</strong>{" "}
                      {[draft.country2?.trim(), draft.address2.trim()].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>
        </div>
        {videoUrl && !exportMode && (
          <div className="candidate-profile-header-video">
            <ProfileVideoPlayer
              src={videoUrl}
              label={`${name} profile video`}
              className="candidate-profile-video-preview"
            />
          </div>
        )}
      </header>
      {downloadError && <p role="alert">{downloadError}</p>}
      {cvSections.some((section) => cvGroup(section.title) === "executive") && (
        <section className="candidate-profile-section" aria-label="Executive Profile">
          <h2>Executive Profile</h2>
          {renderCvSections("executive")}
        </section>
      )}
      {cvSections.some((section) => cvGroup(section.title) === "innovations") && (
        <section className="candidate-profile-section" aria-label="Creations & Innovations">
          <h2>Creations &amp; Innovations</h2>
          {renderCvSections("innovations")}
        </section>
      )}

      {populatedSkills.length > 0 && (
        <section
          className="candidate-profile-section candidate-profile-skillset-sec"
          aria-label="Skill Set"
        >
          <h2>Skill Set</h2>
          <div className="candidate-skillset-list">
            {populatedSkills.map((row, index) => {
              const skillItems = (row[0] || "")
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean);
              const tools = row[1]?.trim();
              const level = row[2]?.trim();
              const practiced = row[3]?.trim();
              const company = row[4]?.trim();
              const metaItems: Array<[string, string]> = [
                ...(level ? [["Skills Level", level] as [string, string]] : []),
                ...(practiced ? [["Years Practiced", practiced] as [string, string]] : []),
                ...(tools ? [["Tools", tools] as [string, string]] : []),
                ...(company ? [["Companies", company] as [string, string]] : []),
              ];
              return (
                <article className="candidate-skillset-item" key={index}>
                  {skillItems.length > 0 && (
                    <ul
                      className={`candidate-skillset-bullets${skillItems.length === 1 ? " is-single" : ""}`}
                    >
                      {skillItems.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {metaItems.length > 0 && (
                    <p className="candidate-skillset-meta">
                      {metaItems.map(([label, val], i) => (
                        <span key={label}>
                          {i > 0 && (
                            <span className="candidate-skillset-dot" aria-hidden="true">
                              {" "}
                              ·{" "}
                            </span>
                          )}
                          <strong>{label}:</strong> {val}
                        </span>
                      ))}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
      {cvSections.some((section) => cvGroup(section.title) === "core") && (
        <section
          className="candidate-profile-section candidate-profile-competencies-sec"
          aria-label="Core Competencies"
        >
          <h2>Core Competencies</h2>
          {renderCvSections("core")}
        </section>
      )}

      {(populatedExperiences.length > 0 ||
        draft.experienceYears?.trim() ||
        cvSections.some((section) => cvGroup(section.title) === "experience")) && (
        <section
          className="candidate-profile-section candidate-profile-experience"
          aria-label="Professional Experience"
        >
          <h2>Professional Experience</h2>
          {!populatedExperiences.length && draft.experienceYears?.trim() && (
            <p className="candidate-resume-description">
              <strong>Total experience:</strong> {draft.experienceYears.trim()}
            </p>
          )}
          {populatedExperiences.length
            ? populatedExperiences.map((row, index) => {
                const location = [row[7]?.trim(), row[2]?.trim()].filter(Boolean).join(" · ");
                const city = location ? ` (${location})` : "";
                const dateRange = [row[3], row[4]].filter(Boolean).join(" – ");
                const period = row[5]?.trim() ? ` · ${row[5].trim()}` : "";
                const respHtml = expertise[index]?.[0] || "";
                const respDetails = expertise[index]?.[1] || "";
                const hasResp = Boolean(richTextToPlainText(respHtml).trim() || respDetails.trim());
                return (
                  <article className="candidate-resume-job" key={index}>
                    <div className="candidate-resume-job-heading">
                      <div className="candidate-resume-job-identity">
                        {row[0]?.trim() && <h3>{row[0].trim()}</h3>}
                        {(row[1]?.trim() || city) && (
                          <p className="candidate-resume-job-company">
                            {row[1]?.trim()}
                            {city}
                          </p>
                        )}
                      </div>
                      {(dateRange || period) && (
                        <div className="candidate-resume-job-dates">
                          <span>
                            {/^(?:19|20)\d{2}$/.test(dateRange.trim())
                              ? formatYearLabel(dateRange)
                              : dateRange}
                          </span>
                          {row[5]?.trim() && <small>{row[5].trim()}</small>}
                        </div>
                      )}
                    </div>
                    {hasResp && (
                      <div className="candidate-resume-description">
                        {richTextToPlainText(respHtml).trim() ? (
                          <RichResponsibilities html={respHtml} />
                        ) : null}
                        {respDetails.trim() ? <p>{respDetails.trim()}</p> : null}
                      </div>
                    )}
                  </article>
                );
              })
            : null}
          {renderCvSections("experience")}
        </section>
      )}

      {(extraExpertise.length > 0 ||
        cvSections.some((section) => cvGroup(section.title) === "expertise")) && (
        <section
          className="candidate-profile-section candidate-profile-expertise"
          aria-label="Areas of Expertise"
        >
          <h2>Areas of Expertise</h2>
          {extraExpertise.map((row, index) => (
            <div className="candidate-resume-extra-field" key={index}>
              {richTextToPlainText(row[0] || "").trim() ? (
                <RichResponsibilities html={row[0]} />
              ) : null}
              {row[1]?.trim() ? <p>{row[1].trim()}</p> : null}
            </div>
          ))}
          {renderCvSections("expertise")}
        </section>
      )}

      <ProfileAcademics
        rows={academics}
        extraContent={
          cvSections.some((section) => cvGroup(section.title) === "academics")
            ? renderCvSections("academics")
            : undefined
        }
      />
      <ProfileCertifications
        rows={certifications}
        extraContent={
          cvSections.some((section) => cvGroup(section.title) === "certifications")
            ? renderCvSections("certifications")
            : undefined
        }
      />
      {(personalDetails.length > 0 ||
        cvSections.some((section) => !section.flat && cvGroup(section.title) === "personal")) && (
        <section
          className="candidate-profile-section candidate-profile-personal"
          aria-label="Personal Details"
        >
          <h2>Personal Details</h2>
          {personalDetails.length > 0 && (
            <dl>
              {personalDetails.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{shown(value)}</dd>
                </div>
              ))}
            </dl>
          )}
          {renderCvSections("personal")}
        </section>
      )}
    </section>
  );
}
