export type PublicPage = {
  path: string;
  title: string;
  description: string;
  sections: { heading: string; text: string }[];
};
export const publicPages: PublicPage[] = [
  {
    path: "/about",
    title: "About HRwala",
    description:
      "HRwala connects candidates and employers in Pakistan with recruitment tools and HR services.",
    sections: [
      {
        heading: "People, careers and workplaces",
        text: "HRwala.net brings job search, employer hiring tools and HR services together. Candidates can build a profile, upload a CV and apply for opportunities. Employers can post jobs, review applications and communicate with applicants.",
      },
      {
        heading: "Explore our services",
        text: "Visit Discover for HR software, recruitment support, certifications and our team. For questions about an opportunity, contact the employer through your application conversation.",
      },
    ],
  },
  {
    path: "/contact",
    title: "Contact HRwala",
    description: "Contact the HRwala team for account help, recruitment and HR service enquiries.",
    sections: [
      {
        heading: "Talk to our team",
        text: "Visit 9B-Commerical, Bahria Town, Lahore. Email hello@hrwala.net or contact +92 305 5243737 for account support, employer enquiries and HR services. Include the job title or a description of the problem. Never send passwords or verification codes.",
      },
      {
        heading: "Job and account concerns",
        text: "If a vacancy appears misleading or a message asks for payment or sensitive information, report the job and employer name to hello@hrwala.net. Avoid sending identity documents until you have checked who is requesting them.",
      },
    ],
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy",
    description:
      "Candidate privacy notice and data protection policy explaining how HRwala.net collects, uses, protects, and retains your personal information.",
    sections: [
      {
        heading: "Data Privacy & Consent",
        text: "By creating an account, completing your profile, or submitting a job application on HRwala.net, you consent to our processing of the personal information and any non-essential or optional sensitive details you voluntarily provide. This Privacy Policy explains how HRwala.net collects, uses, shares, and protects your personal information throughout the recruitment and application process.\n\nWhere you apply for opportunities with international employers or cross-border recruitment teams, you also agree that your submitted application information may be transferred and used for cross-border recruitment activity under the safeguards described below.",
      },
      {
        heading: "Candidate Privacy Notice",
        text: "HRwala.net respects your privacy and handles personal information in accordance with applicable data protection laws in Pakistan and internationally accepted data protection standards.\n\nThis Privacy Policy applies to all candidates, job seekers, and users who create a profile or apply for roles through HRwala.net. It explains what personal information we collect, why we process it, who it may be shared with, and your rights over your data.",
      },
      {
        heading: "Why We Collect Your Personal Information",
        text: "During the recruitment and job-matching process, we collect your personal information so employers can evaluate your suitability for a role and potentially offer you a contract of employment following a competitive recruitment and interview process.\n\nWhen you create a profile or submit an application, we ask for details such as your contact information, work experience, dates of employment, educational qualifications, skills, CV, and eligibility to work in the location where a role is advertised. We process this information as necessary to take steps at your request prior to entering into an employment relationship.\n\nIf you voluntarily share information regarding a disability or request reasonable adjustments to participate fairly in an interview or assessment, we process that sensitive information strictly with your explicit consent to support a fair and accessible recruitment process.\n\nWhere optional demographic or equal-opportunity details are provided, sharing such information is entirely voluntary. Any optional equality information is kept separate from hiring evaluations, is not used to inform recruitment or selection decisions, and declining to provide it will never affect your application. Aggregated and anonymised insights may be used to monitor fairness and improve diversity.",
      },
      {
        heading: "Shortlisting, Matching & Assessment",
        text: "Employers and recruiters consider the relevant career and qualification information gathered during your application. HRwala.net may use automated matching tools to help match job roles to candidate profiles. These tools serve strictly as an aid to recruiters and hiring managers — shortlisting and hiring decisions are always made by human recruiters. Matching features are designed to prevent discrimination and do not use protected characteristics such as gender, age, or ethnicity.\n\nIf any AI-assisted interview transcription or note-taking feature is ever offered during an interview, it is enabled only with your explicit prior consent, recordings are used solely to verify accuracy and deleted securely under applicable retention schedules, and summarised notes are retained only as permitted by policy.",
      },
      {
        heading: "Pre-Employment Screening",
        text: "If an employer extends a conditional offer of employment, the hiring employer (or an authorised third-party screening provider acting on their behalf) may conduct pre-employment screening and background verification checks to confirm your eligibility for employment in line with their policies and applicable local regulations.\n\nFull details of any required screening checks and how your personal data will be processed for that purpose are provided at the stage when a conditional offer is made.",
      },
      {
        heading: "Unsuccessful Candidates & Talent Pool",
        text: "If an application for a specific vacancy is unsuccessful, your HRwala.net profile can remain active in our talent pool if you choose, allowing employers and recruiters to contact you when further suitable opportunities arise. If you do not wish to remain discoverable, you may update your profile visibility settings or request removal as explained in the Data Retention section below.",
      },
      {
        heading: "Disclosure of Your Personal Information",
        text: "HRwala.net treats your personal information as confidential and shares only what is necessary with employers you apply to (or employers permitted under your profile visibility settings) and trusted third-party service providers who support our recruitment platform — such as hosting, authentication, storage, assessment, and pre-employment verification providers acting as data processors under contractual obligations.\n\nWe may also disclose personal information to law enforcement agencies, government bodies, regulatory authorities, or courts where required by law. Where an application is successful, contractual and payroll records are handled directly by the hiring employer in the country where the role is based.\n\nCertain platform usage and matching data may be fully anonymised so it can no longer identify any individual before being used to improve HRwala's recruitment matching quality, reduce bias, and enhance platform reliability.",
      },
      {
        heading: "International Transfers of Personal Information",
        text: "Because HRwala.net connects talent with employers in Pakistan and internationally (including the UAE, Saudi Arabia, Qatar, Bahrain, Malaysia, and remote global teams), we may need to transfer your personal information to employers or infrastructure providers located outside your country of residence. We protect such transfers using appropriate contractual, technical, and organisational security measures in line with applicable law.",
      },
      {
        heading: "Messaging Safety & Restricted Contact Sharing",
        text: "To protect candidates and employers from off-platform spam, harassment, identity theft, and fraudulent recruitment fees, HRwala.net automatically screens in-platform job-application messages for restricted personal details (such as phone or WhatsApp numbers, personal email addresses, external chat/social links, CNIC numbers, OTP codes, and payment requests). Restricted messages are masked and blurred for both parties with a policy violation notice.",
      },
      {
        heading: "Your Rights",
        text: "You have the right to access and request a copy of the personal information we hold about you, the right to correct any inaccuracies through your dashboard or by contacting us, and the right to request deletion of your personal data. If you have concerns about how your personal information has been handled, you may also raise a complaint with a relevant data protection regulator.\n\nFor privacy inquiries or requests, visit www.hrwala.net/privacy-policy or contact our team at hello@hrwala.net.",
      },
      {
        heading: "Data Retention",
        text: "If you apply for a role and are unsuccessful, we retain application records only as long as needed for legitimate recruitment purposes and permanently and securely delete inactive application data two years after the recruitment decision, unless you choose to keep your profile active in HRwala's talent pool. You may request removal of your personal data at any time prior to this by contacting hello@hrwala.net or using your Account settings.\n\nIf an application is successful, information submitted to the hiring employer becomes part of that employer's HR records in line with their retention policies. The site also uses browser storage for login sessions, preferences, and drafts.",
      },
    ],
  },
  {
    path: "/terms",
    title: "Terms & Conditions",
    description:
      "Applicant declaration, data consent, and platform rules for using HRwala.net job search, hiring, and messaging features.",
    sections: [
      {
        heading: "Applicant Declaration",
        text: "By creating a profile or submitting a job application on HRwala.net, you declare that all information provided in support of your profile and application is, to the best of your knowledge and belief, true, accurate, and complete.\n\nWarning: If you include any details that you know to be false, or if you withhold relevant information, you may be disqualified from the recruitment process, have your HRwala.net account restricted, or — if appointed — be subject to dismissal by the hiring employer.",
      },
      {
        heading: "Data Privacy Consent",
        text: "By accepting these Terms & Conditions and using HRwala.net, you agree to the HRwala.net Privacy Policy and consent to the processing of your personal information (and any optional sensitive information you voluntarily provide), including cross-border recruitment transfers where you apply to international employers.",
      },
      {
        heading: "Using HRwala",
        text: "Use an email address you control and provide accurate information. Keep your account credentials private. Use the platform for lawful job search, recruitment and professional communication.",
      },
      {
        heading: "Messaging & Anti-Off-Platform Contact Policy",
        text: "Employers and employees must communicate through HRwala Messages during application screening. Sharing or requesting WhatsApp numbers, personal phone numbers, personal email addresses, external chat or social media handles, CNIC numbers, account passwords, OTP verification codes, or job/registration fees inside conversations is strictly against HRwala policies. Messages that violate this rule are automatically blurred on both sides and flagged with a policy violation warning. Repeated attempts to bypass platform policies may result in messaging restrictions or account suspension.",
      },
      {
        heading: "Jobs, applications and communication",
        text: "Employers are responsible for the accuracy of their vacancies and hiring communications. Candidates are responsible for the information they submit. Do not post misleading jobs, impersonate others, distribute harmful files, send spam or request verification codes. Review opportunities independently; a listing does not guarantee employment.",
      },
      {
        heading: "Platform access",
        text: "Features can change as the service develops. Report suspected abuse or account issues to hello@hrwala.net. HRwala may restrict misuse of the platform. These terms do not replace any employment agreement between a candidate and an employer.",
      },
    ],
  },
  {
    path: "/blog",
    title: "Career Guides",
    description: "Practical CV and interview guides for job seekers in Pakistan.",
    sections: [
      {
        heading: "Build your next opportunity",
        text: "Read our practical guides to writing a clear CV and preparing for an interview. Start with a job description, identify the employer's requirements and present relevant evidence from your own work.",
      },
    ],
  },
  {
    path: "/blog/write-a-cv-pakistan",
    title: "How to Write a Clear CV for Jobs in Pakistan",
    description:
      "A practical guide to CV structure, skills, experience and a readable job application.",
    sections: [
      {
        heading: "Start with the essentials",
        text: "Add your name, a working email, phone number and city. Include a short summary tailored to the role. Avoid unnecessary identity numbers, financial details and unrelated personal information.",
      },
      {
        heading: "Show relevant experience",
        text: "List your most recent role first. Include the employer, designation and dates, then describe what you did and the result. Use numbers only when you can support them. For an early-career application, include projects, internships or volunteering that show the required skills.",
      },
      {
        heading: "Make education and skills easy to scan",
        text: "State your qualification, institution and completion year accurately. Group relevant skills together and describe tools you have actually used. Check spelling and dates, use consistent headings and export a readable PDF.",
      },
      {
        heading: "Tailor each application",
        text: "Compare your CV with the job requirements. Put the most relevant evidence near the top, use an informative file name and check the final PDF on a phone before sending it. On HRwala, choose Send CV when you want the employer to receive your uploaded document.",
      },
    ],
  },
  {
    path: "/blog/prepare-for-job-interview",
    title: "How to Prepare for a Job Interview",
    description:
      "Prepare examples, questions and practical arrangements before your next interview.",
    sections: [
      {
        heading: "Understand the opportunity",
        text: "Read the job description and research the employer using its official channels. Write down the main responsibilities and prepare a short explanation of how your experience matches them.",
      },
      {
        heading: "Prepare specific examples",
        text: "Choose examples of a problem you solved, teamwork and a skill relevant to the role. Explain the situation, your responsibility, the action you took and what happened. Be honest about what you learned and what you would improve.",
      },
      {
        heading: "Plan the conversation",
        text: "Prepare questions about the work, team, expectations and hiring process. For an online interview, test your audio, connection and camera. For an in-person interview, confirm the location and time in advance.",
      },
      {
        heading: "Follow up professionally",
        text: "Confirm agreed next steps and respond clearly to requests. Keep a record of the role and the people you spoke with. Do not pay an unknown recruiter or share private codes in response to an interview invitation.",
      },
    ],
  },
];
export const cityPages = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Hyderabad",
  "Hunza",
  "Gilgit",
  "Skardu",
  "Muzaffarabad",
  "Sukkur",
  "Saudi Arabia",
  "Bahrain",
  "Qatar",
  "UAE",
  "Malaysia",
  "Afghanistan",
  "Remote",
].map((city) => ({
  path: `/jobs/${city.toLowerCase().replace(/\s+/g, "-")}`,
  city,
  title: city === "Remote" ? "Remote Jobs in Pakistan" : `Jobs in ${city}`,
}));

export const sectorPages = [
  { slug: "it", sector: "Information Technology", title: "IT Jobs" },
  { slug: "hospitality", sector: "Hospitality", title: "Hospitality Jobs" },
  { slug: "banking", sector: "Banking", title: "Banking Jobs" },
  { slug: "sales", sector: "Sales", title: "Sales Jobs" },
  { slug: "real-estate", sector: "Real Estate", title: "Real Estate Jobs" },
  { slug: "healthcare", sector: "Healthcare", title: "Healthcare Jobs" },
  { slug: "accounting", sector: "Accounting", title: "Accounting Jobs" },
  { slug: "retail", sector: "Retail", title: "Retail Jobs" },
  ...[
    "Business Development",
    "Manufacturing",
    "Recruitment",
    "Services",
    "Education",
    "Insurance",
    "N.G.O.",
    "Travel",
    "Call Center",
    "Construction",
    "BPO",
    "Consultants",
    "Electronics",
  ].map((sector) => ({
    slug: sector
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
    sector,
    title: `${sector} Jobs`,
  })),
].map((page) => ({ ...page, path: `/jobs/${page.slug}` }));
