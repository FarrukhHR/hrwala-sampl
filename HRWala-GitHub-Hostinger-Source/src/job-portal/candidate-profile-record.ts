import type { CandidateDirectoryRecord } from "./live-candidates";
import type { CandidateProfileProps } from "./CandidateProfile";

/** Adapt only information already returned for this viewer; never use another account's cache. */
export function candidateProfileFromRecord(
  candidate: CandidateDirectoryRecord,
): CandidateProfileProps {
  return {
    draft: {
      fullName: candidate.fullName || "",
      email: candidate.email || "",
      contact: candidate.contact || "",
      city: candidate.city || "",
      country: candidate.country || "",
      address2: candidate.address2 || "",
      country2: candidate.country2 || "",
      contactCountry: candidate.contactCountry || "",
      whatsapp: candidate.whatsapp || "",
      whatsappCountry: candidate.whatsappCountry || "",
      cvSections: candidate.cvSections || "",
      license: candidate.license || "",
      gender: candidate.gender || "",
      dob: candidate.dob || "",
      age: candidate.age || "",
      cnic: candidate.cnic || "",
      maritalStatus: candidate.maritalStatus || "",
      dependents: candidate.dependents || "",
      headline: candidate.headline === "Candidate" ? "" : candidate.headline || "",
      sector: candidate.sector || "",
      experienceYears: candidate.experienceYears || "",
    },
    photoUrl: candidate.photoUrl || "",
    videoUrl: candidate.videoUrl,
    academics: candidate.academics.length
      ? candidate.academics
      : candidate.educationLevel?.trim()
        ? [[candidate.educationLevel, "", "", ""]]
        : [],
    certifications: candidate.certifications,
    professions: candidate.professions,
    experiences: candidate.experiences,
    expertise: candidate.expertise,
    skills: candidate.skills,
    readOnly: true,
    hideActions: true,
  };
}
