import { organizationSchema, serviceSchema, hrServiceSchema } from "./business-schema";
import { publicPages, cityPages, sectorPages } from "./public-content";
export const SITE_ORIGIN = "https://www.hrwala.net";
export const OG_IMAGE_URL = `${SITE_ORIGIN}/og-image.png`;

const FAQ_ITEMS = [
  {
    question: "How can HRWala.net help me find a job?",
    answer:
      "Explore current opportunities through our job portal, build your profile and connect with employers looking for your skills.",
  },
  {
    question: "Can employers use HRWala.net for recruitment?",
    answer:
      "Yes. Employers can share vacancies and connect with candidates through the HRWala job portal.",
  },
  {
    question: "What HR services does HRWala.net offer?",
    answer:
      "We provide HR consulting, practical workplace guidance, HR systems support and services tailored to your organization.",
  },
  {
    question: "How can I get information about professional certifications?",
    answer:
      "Contact our team using the form and select Certifications. We can share current program and enrollment information.",
  },
] as const;

type RouteSeoConfig = {
  title: string;
  description: string;
  robots: string;
  canonical: string;
  ogTitle?: string;
  schema?: object[];
};

const ORGANIZATION_SCHEMA = organizationSchema;

const WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "HRwala.net",
  url: `${SITE_ORIGIN}/`,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_ORIGIN}/jobs?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export function resolveRouteSeo(pathname: string): RouteSeoConfig {
  const clean = pathname.replace(/\/+$/, "") || "/";

  if (clean === "/candidates")
    return {
      title: "Candidate Portal | HRwala.net",
      description: "Explore candidate profiles, qualifications and skills on HRwala.net.",
      robots: "index, follow",
      canonical: `${SITE_ORIGIN}/candidates`,
    };
  const publicPage = publicPages.find((p) => p.path === clean);
  if (publicPage)
    return {
      title: `${publicPage.title} | HRwala.net`,
      description: publicPage.description,
      robots: "index, follow",
      canonical: `${SITE_ORIGIN}${clean}`,
      schema: publicPage.path.startsWith("/blog/")
        ? [
            {
              "@context": "https://schema.org",
              "@type": "Article",
              headline: publicPage.title,
              description: publicPage.description,
              mainEntityOfPage: `${SITE_ORIGIN}${clean}`,
              publisher: { "@id": "https://www.hrwala.net/#organization" },
            },
            ORGANIZATION_SCHEMA,
          ]
        : [ORGANIZATION_SCHEMA],
    };
  const city = cityPages.find((p) => p.path === clean);
  if (city)
    return {
      title: `${city.title} | HRwala.net`,
      description: `Explore current ${city.title.toLowerCase()} and apply on HRwala.net.`,
      robots: "index, follow",
      canonical: `${SITE_ORIGIN}${clean}`,
    };
  const sector = sectorPages.find((p) => p.path === clean);
  if (sector)
    return {
      title: `${sector.title} | HRwala.net`,
      description: `Explore current ${sector.title.toLowerCase()} and apply on HRwala.net.`,
      robots: "index, follow",
      canonical: `${SITE_ORIGIN}${clean}`,
    };
  if (/^\/jobs\/[^/]+$/.test(clean))
    return {
      title: "Job Details | HRwala.net",
      description: "View this job and its application requirements on HRwala.net.",
      robots: "noindex, follow",
      canonical: `${SITE_ORIGIN}${clean}`,
    };
  if (clean === "/" || clean === "/job-portal") {
    return {
      title: "HRwala: Jobs in Pakistan — Find Jobs in Lahore, Karachi & Islamabad",
      ogTitle: "HRwala.net — Jobs in Pakistan",
      description:
        "Find verified jobs in Pakistan across Lahore, Karachi, Islamabad, Faisalabad and Remote. Browse roles, top employers and HR solutions on HRwala.net.",
      robots: "index, follow",
      canonical: `${SITE_ORIGIN}/`,
      schema: [ORGANIZATION_SCHEMA, WEBSITE_SCHEMA, serviceSchema],
    };
  }

  if (clean === "/discover") {
    return {
      title: "About HRwala — HR Software, Recruitment & Certifications in Pakistan",
      ogTitle: "About HRwala — HR Software, Recruitment & Certifications in Pakistan",
      description:
        "Learn about HRwala.net, our A' La Carte HR services, HRwala HR software, HR certifications, leadership team and partner network across Pakistan.",
      robots: "index, follow",
      canonical: `${SITE_ORIGIN}/discover`,
      schema: [ORGANIZATION_SCHEMA, FAQ_SCHEMA, hrServiceSchema],
    };
  }

  if (clean === "/jobs") {
    return {
      title: "Browse Jobs in Pakistan — Search Open Vacancies | HRwala.net",
      ogTitle: "Browse Jobs in Pakistan | HRwala.net",
      description:
        "Search open positions in Pakistan by role, city, sector, experience and skills on HRwala.net.",
      robots: "index, follow",
      canonical: `${SITE_ORIGIN}/jobs`,
      schema: [ORGANIZATION_SCHEMA],
    };
  }

  if (clean === "/forgot-password" || clean === "/reset-password")
    return {
      title: "Reset Password | HRwala.net",
      description: "Securely reset your HRwala account password.",
      robots: "noindex, nofollow",
      canonical: `${SITE_ORIGIN}${clean}`,
    };
  if (clean === "/login" || clean === "/job-portal/login") {
    return {
      title: "Log In | HRwala.net",
      description: "Log in to your HRwala.net account.",
      robots: "noindex, nofollow",
      canonical: `${SITE_ORIGIN}/login`,
    };
  }

  if (clean === "/signup") {
    return {
      title: "Create Your Account | HRwala.net",
      description: "Create your candidate or employer account on HRwala.net.",
      robots: "noindex, nofollow",
      canonical: `${SITE_ORIGIN}/signup`,
    };
  }

  if (clean === "/select-profile") {
    return {
      title: "Select Your Profile | HRwala.net",
      description: "Choose how you want to use HRwala.net.",
      robots: "noindex, nofollow",
      canonical: `${SITE_ORIGIN}/select-profile`,
    };
  }

  if (clean === "/dashboard") {
    return {
      title: "Candidate Dashboard | HRwala.net",
      description: "Private candidate dashboard on HRwala.net.",
      robots: "noindex, nofollow",
      canonical: `${SITE_ORIGIN}/dashboard`,
    };
  }

  if (clean === "/employer-dashboard") {
    return {
      title: "Employer Dashboard | HRwala.net",
      description: "Private employer dashboard on HRwala.net.",
      robots: "noindex, nofollow",
      canonical: `${SITE_ORIGIN}/employer-dashboard`,
    };
  }

  if (clean === "/management-dashboard") {
    return {
      title: "Management Dashboard | HRwala.net",
      description: "Private management dashboard on HRwala.net.",
      robots: "noindex, nofollow",
      canonical: `${SITE_ORIGIN}/management-dashboard`,
    };
  }

  if (clean === "/admin-dashboard" || clean === "/admin-session")
    return {
      title: "Admin Dashboard | HRwala.net",
      description: "HRWala administrator workspace.",
      robots: "noindex, nofollow",
      canonical: `${SITE_ORIGIN}${clean}`,
    };
  if (clean === "/support-admin") {
    return {
      title: "Support Desk | HRwala.net",
      description: "HRwala support queries and feedback desk.",
      robots: "noindex, nofollow",
      canonical: `${SITE_ORIGIN}/support-admin`,
    };
  }

  return {
    title: "Page Not Found | HRwala.net",
    description: "The requested page could not be found on HRwala.net.",
    robots: "noindex, nofollow",
    canonical: `${SITE_ORIGIN}${clean}`,
  };
}

function upsertMeta(attrName: "name" | "property", attrValue: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function applyRouteSeo(pathname: string) {
  const seo = resolveRouteSeo(pathname);
  const ogTitle = seo.ogTitle || seo.title;

  document.title = seo.title;
  upsertMeta("name", "description", seo.description);
  upsertMeta("name", "robots", seo.robots);
  upsertCanonical(seo.canonical);

  upsertMeta("property", "og:type", "website");
  upsertMeta("property", "og:site_name", "HRwala.net");
  upsertMeta("property", "og:title", ogTitle);
  upsertMeta("property", "og:description", seo.description);
  upsertMeta("property", "og:url", seo.canonical);
  upsertMeta("property", "og:image", OG_IMAGE_URL);

  upsertMeta("name", "twitter:card", "summary_large_image");
  upsertMeta("name", "twitter:title", ogTitle);
  upsertMeta("name", "twitter:description", seo.description);
  upsertMeta("name", "twitter:image", OG_IMAGE_URL);

  document.head
    .querySelectorAll('script[type="application/ld+json"][data-hrwala-seo="true"]')
    .forEach((node) => node.remove());

  if (seo.schema?.length) {
    for (const entry of seo.schema) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-hrwala-seo", "true");
      script.textContent = JSON.stringify(entry);
      document.head.appendChild(script);
    }
  }
}
