export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://www.hrwala.net/#organization",
  name: "HRwala.net",
  alternateName: "HRwala",
  url: "https://www.hrwala.net/",
  logo: "https://www.hrwala.net/hrwala-app/icon-512.png",
  email: "hello@hrwala.net",
  telephone: "+92-305-5243737",
  areaServed: "PK",
  address: {
    "@type": "PostalAddress",
    streetAddress: "9B-Commerical, Bahria Town",
    addressLocality: "Lahore",
    addressRegion: "Punjab",
    addressCountry: "PK",
  },
  sameAs: [
    "https://www.linkedin.com/company/hrwalanet/",
    "https://www.facebook.com/profile.php?id=61596751557523",
    "https://www.instagram.com/hrwala.net.official/",
    "https://www.youtube.com/@hrwaladotnet",
  ],
};
export const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": "https://www.hrwala.net/#recruitment",
  name: "Job search and recruitment",
  serviceType: "Online recruitment platform",
  description:
    "Candidates can browse jobs, build profiles and apply. Employers can post vacancies and review applications.",
  url: "https://www.hrwala.net/",
  areaServed: "PK",
  provider: { "@id": "https://www.hrwala.net/#organization" },
};
export const hrServiceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "HR consulting, software and certifications",
  url: "https://www.hrwala.net/discover",
  areaServed: "PK",
  provider: { "@id": "https://www.hrwala.net/#organization" },
};
