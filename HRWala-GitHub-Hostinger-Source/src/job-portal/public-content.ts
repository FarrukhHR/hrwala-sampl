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
    description: "How HRwala uses account, profile, CV and application information.",
    sections: [
      {
        heading: "Information you provide",
        text: "HRwala processes the email address and account details you enter, profile information, photos, uploaded CVs, employer profiles, job posts, applications and messages. Provide only information needed for your job search or hiring activity.",
      },
      {
        heading: "How information is used and shared",
        text: "Information supports account access, email verification, profiles, job publishing, applications and conversations. When you send your profile or CV to an employer, that employer receives the submitted information. Your selected profile visibility and contact settings control the options available in your account. Hosting, authentication and storage providers process data to operate these features.",
      },
      {
        heading: "Your choices",
        text: "You can edit profile information and privacy preferences in your dashboard. Use Account & Privacy to manage your account, or email hello@hrwala.net about access, correction or deletion. Records may need to be retained to resolve disputes or meet applicable obligations. Do not share your password or email verification code.",
      },
      {
        heading: "Messaging Safety & Restricted Contact Sharing",
        text: "To protect candidates and employers from off-platform spam, harassment, identity theft, and fake recruitment fees, HRwala automatically checks job-application messages for restricted personal details. Sharing or requesting phone numbers, WhatsApp numbers, personal email addresses, external social or chat links, CNIC numbers, OTP or verification codes, and fee or wallet transfers is automatically masked and blurred for both parties with a policy violation notice. Keep recruitment communication inside your HRwala Messages tab.",
      },
      {
        heading: "Browser storage and questions",
        text: "The site uses browser storage for login sessions, remembered preferences and drafts. Clearing browser storage can remove locally saved drafts and uploads. Contact hello@hrwala.net with privacy questions. This policy should be reviewed whenever data collection or third-party integrations change.",
      },
    ],
  },
  {
    path: "/terms",
    title: "Terms & Conditions",
    description: "Terms and policies for using HRwala job search, hiring and messaging features.",
    sections: [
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
