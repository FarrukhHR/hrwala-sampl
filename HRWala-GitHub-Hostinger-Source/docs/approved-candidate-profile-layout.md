# Approved candidate profile layout

Approved on 12 December 2026. Keep this as the shared presentation for all candidate accounts, while preserving each candidate's own information.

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
