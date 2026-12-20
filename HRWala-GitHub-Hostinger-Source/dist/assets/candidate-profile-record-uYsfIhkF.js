function e(e) {
  return {
    draft: {
      fullName: e.fullName || ``,
      email: e.email || ``,
      contact: e.contact || ``,
      city: e.city || ``,
      country: e.country || ``,
      address2: e.address2 || ``,
      country2: e.country2 || ``,
      contactCountry: e.contactCountry || ``,
      cvSections: e.cvSections || ``,
      license: e.license || ``,
      gender: e.gender || ``,
      dob: e.dob || ``,
      age: e.age || ``,
      cnic: e.cnic || ``,
      maritalStatus: e.maritalStatus || ``,
      dependents: e.dependents || ``,
      headline: e.headline === `Candidate` ? `` : e.headline || ``,
      sector: e.sector || ``,
      experienceYears: e.experienceYears || ``,
    },
    photoUrl: e.photoUrl || ``,
    videoUrl: e.videoUrl,
    academics: e.academics.length
      ? e.academics
      : e.educationLevel?.trim()
        ? [[e.educationLevel, ``, ``, ``]]
        : [],
    certifications: e.certifications,
    professions: e.professions,
    experiences: e.experiences,
    expertise: e.expertise,
    skills: e.skills,
    readOnly: !0,
    hideActions: !0,
  };
}
export { e as t };
