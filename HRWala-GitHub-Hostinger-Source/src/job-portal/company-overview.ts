type CompanyFacts = {
  companyName?: string;
  sector?: string;
  city?: string;
  country?: string;
  overview?: string;
  address?: string;
  website?: string;
  email?: string;
  contact?: string;
  whatsapp?: string;
};
const closing =
  "For business enquiries and further information, please use the company contact details provided on this profile.";
export function professionalCompanyOverview(profile: CompanyFacts, targetWords = 100): string {
  const original = (profile.overview || "").trim();
  const plain = original
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const generated = plain.includes(closing);
  // Preserve detailed authored descriptions, including formatting and specific facts.
  if (generated || plain.split(/\s+/).length >= 35) return original;
  const name = profile.companyName?.trim();
  if (!name) return original;
  const location = [profile.city?.trim(), profile.country?.trim()].filter(Boolean).join(", ");
  const intro = `${name}${profile.sector?.trim() ? ` operates in the ${profile.sector.trim().toLowerCase()} sector` : " is a company"}${location ? ` based in ${location}` : ""}.`;
  const redundant =
    plain.toLowerCase().includes(name.toLowerCase()) &&
    /our company|is a company|is our company/i.test(plain);
  const sentences = [intro];
  if (plain && !generated && !redundant) sentences.push(plain.replace(/[.!?]*$/, "."));
  const facts = [
    profile.address?.trim()
      ? `The company's listed address is ${profile.address.trim()}. The location map on this page can help visitors find the address and plan their route.`
      : "",
    profile.website?.trim()
      ? `Further information is available on the company's website, ${profile.website.trim()}. Visitors can open the website directly from the business details section.`
      : "",
    profile.email?.trim()
      ? `For written enquiries, contact the company at ${profile.email.trim()}.`
      : "",
    profile.contact?.trim()
      ? `The company can also be reached by telephone on ${profile.contact.trim()}.`
      : "",
    profile.whatsapp?.trim()
      ? `WhatsApp enquiries can be directed to ${profile.whatsapp.trim()} using the contact link on this page.`
      : "",
  ].filter(Boolean);
  for (const fact of facts) {
    if ((sentences.join(" ") + " " + fact + " " + closing).split(/\s+/).length <= targetWords)
      sentences.push(fact);
  }
  sentences.push(closing);
  return sentences.join(" ");
}
