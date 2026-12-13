# Approved candidate profile layout

Reconfirmed against the owner's complete screenshot reference on 13 December 2026. Layout version: `approved-2026-12-13`. Keep this as the shared presentation for all candidate accounts, while preserving each candidate's own information.

## Canonical renderer

`src/job-portal/CandidateProfile.tsx` is the shared template used by My Profile, employer applicant previews and profile PDF exports. `EmployeeProfileDocument.tsx` adapts directory records to this same template, including directory previews/downloads. Do not maintain a second candidate profile design in those views.

## Presentation

- Circular portrait, compact identity/contact/address lines, small edit/download icons and optional video beside the identity.
- Personal Details at the end of the profile. Three columns on desktop with bold labels above values; two columns and then one on narrower screens. No per-field row borders.
- Main headings are clearly larger than subheadings. Use the existing black typography, thin light-gray section dividers and spacing between main sections.
- Keep approved skill, competency, experience, expertise, academic and certification entry formatting.
- Executive Profile, Creations & Innovations, Skill Set, Core Competencies, Professional Experience, Areas of Expertise, Academics and Certifications follow when populated. Creations & Innovations is a separate section immediately after Executive Profile.

## Data rules

- Render only the supplied account's records. Never use another account's cache, sample biography or fixed person-specific sections.
- Hide empty fields and whole empty sections, including rich-text fields that contain only empty HTML. Do not display "Not provided" placeholders.
- Preserve zero values such as number of dependents. Preserve custom CV information in its relevant section and existing editor formatting.
- Do not manufacture experience, institutions, dates or achievements to fill this layout.
- Public/readonly profiles receive only data already returned for that viewer. This presentation must not bypass account permissions or fetch private profile data.
- Hide edit controls in readonly views; exclude interactive controls and video from PDF exports.

Body text uses 12px across profile views and exports; preserve the existing heading hierarchy. Certification entry titles use normal weight. Credential columns remain aligned when completion year is missing.


## Locked reference: 13 December 2026

Use the entire screenshot-approved format for every newly created and previously saved candidate profile. This is a presentation contract, not a template containing one person's biography. The shared root exposes `data-profile-layout="approved-2026-12-13"` so every viewing/export path can be identified and regression checked. Do not introduce per-account layout versions or a new-account-only opt-in.

Populated section order is fixed:
1. Header: circular portrait; bold black name with compact download/edit icons; professional identity; actionable contact/email; Address 1 and Address 2 on the same row when space permits. Optional video at the right.
2. Executive Profile: 12px justified paragraph, last line aligned to the start.
3. Creations & Innovations: separate main section; preserve aligned title/year-description columns and compact bullets.
4. Skill Set: two-column bullets on desktop, followed by supplied Skills Level, Years Practiced and Companies metadata.
5. Core Competencies.
6. Professional Experience: bold role, company/location below; dates and duration right aligned; description beneath; light entry separators. Early Career belongs within this section when supplied.
7. Areas of Expertise: one main heading; supplied bold subsection headings and their bullets/content beneath.
8. Academics: qualification/field, institution and right-aligned year; keep column alignment for missing years.
9. Certifications: regular-weight certificate names, accompanying details and right-aligned years.
10. Personal Details: last; bold labels above regular values in the existing responsive three-column grid. Preserve zero dependents.

Keep black Poppins typography, existing larger main headings, smaller bold subheadings, compact 12px body text, thin light-gray dividers and the approved section spacing. Keep mobile reflow and PDF page-break handling. No fake sections, placeholder text, repeated person-specific facts or empty headings should be added to make sparse profiles look full.

Existing records adopt this shared template when rendered after deployment; no profile payload rewrite or database migration is required. Other profiles retain their own existing information and permissions. Readonly views omit editing controls; PDFs omit video and interactive controls while retaining the approved document formatting.

Verification: `node scripts/check-common-profile-layout.mjs` checks the shared version, section order, sparse/full/legacy account data and canonical consumers. TypeScript checks cover all consumers. Visual or PDF output should be compared to this approved reference before future layout changes.
