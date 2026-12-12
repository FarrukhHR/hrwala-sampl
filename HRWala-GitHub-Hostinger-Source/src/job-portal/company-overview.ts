type CompanyFacts = {companyName?:string;sector?:string;city?:string;country?:string;overview?:string};
export function professionalCompanyOverview(profile: CompanyFacts): string {
  const original = (profile.overview || '').trim();
  const plain = original.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
  // Preserve substantial descriptions and all their original rich formatting.
  if (plain.split(/\s+/).length >= 35 || plain.endsWith('For business enquiries and further information, please use the company contact details provided on this profile.')) return original;
  const name = profile.companyName?.trim();
  if (!name) return original;
  const sector = profile.sector?.trim();
  const location = [profile.city?.trim(),profile.country?.trim()].filter(Boolean).join(', ');
  const introduction = `${name}${sector ? ` operates in the ${sector.toLowerCase()} sector` : ' is a company'}${location ? ` based in ${location}` : ''}.`;
  const redundant = plain.toLowerCase().includes(name.toLowerCase()) && /our company|is a company|is our company/i.test(plain);
  // Keep specific user-provided information; never invent services, results or scale.
  const detail = plain && !redundant ? ` ${plain.replace(/[.!?]*$/,'.')}` : '';
  return `${introduction}${detail} For business enquiries and further information, please use the company contact details provided on this profile.`;
}
