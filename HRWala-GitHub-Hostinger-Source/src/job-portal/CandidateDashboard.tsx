import { candidatePersonalErrors } from "./candidate-personal-validation";
import { getVerifiedAuthUser, hasStoredAuthSession } from "./auth-session";
import { syncProfileWhatsAppToAlerts } from "./alert-preferences";
import { loadAlertRule } from "./alert-preferences";
import { matchesAlert } from "../../supabase/functions/_shared/job-matching";
import CvSectionEditor from "./CvSectionEditor";
import { readCvSections, type CvSection } from "./cv-extra-sections";
import { repairCvAcademicRow } from "./cv-profile-parser";
import { setExperienceCurrent } from "./experience-current-job";
import CountrySelect from "./CountrySelect";
import { cloneElement, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import SiteHeader from "../SiteHeader";
import { isUnreadMessage } from "./message-read-state";
import ThemeDatePicker from "./ThemeDatePicker";
import ResponsibilitiesEditor, {
  richTextToPlainText,
  RESPONSIBILITIES_MAX_CHARS,
} from "./ResponsibilitiesEditor";
import { supabase } from "../supabase";
import SearchableSelect, { type SearchableGroupConfig } from "./SearchableSelect";
import "./candidate-dashboard.css";
import CandidateProfile from "./CandidateProfile";
import CandidateCv from "./CandidateCv";
import CandidateJobs from "./CandidateJobs";
import CandidateMessages from "./CandidateMessages";
import TeamNotifications, { useTeamNotifications } from "./TeamNotifications";
import CandidateSettings from "./CandidateSettings";
import DashboardHelpTab from "./DashboardHelpTab";
import DashboardFeedbackTab from "./DashboardFeedbackTab";
import DashboardNavIcon from "./DashboardNavIcon";
import MessageToast, { type IncomingMessageToast } from "./MessageToast";
import { playNotificationSound } from "./notifications";
import { readCandidatePrefs } from "./dashboard-prefs";
import {
  hasUnreadSupportReply,
  isSupportTicketUnread,
  loadUserSupportTickets,
  subscribeSupportUpdates,
} from "./support";
import { JOBS_EVENT, listPublicJobs, loadRemoteApplications } from "./live-jobs";
import {
  isRecentMessage,
  loadMessages,
  markMessageNotified,
  readNotifiedMessageIds,
  subscribeMessages,
} from "./messages";
import { verifyDashboardSessionRole } from "./auth-role";
import { syncCandidateProfileToDirectory, loadOwnCandidateProfile } from "./live-candidates";
import { resolveEmployerLogo } from "./live-employers";
import { validateRoleEmailSync } from "./email-validation";
import { cityError } from "./city-validation";
import CandidateLocationNotice from "./CandidateLocationNotice";
import {
  profileCities,
  maritalStatusOptions,
  formatCNIC,
  localToday,
  ageFromBirthDate,
  normalizePersonalDetails,
} from "./personal-details";
import InternationalPhoneInput, { isValidInternationalPhone } from "./InternationalPhoneInput";
import { countryCodeForPhone } from "./personal-details";
import {
  loadProfilePhoto,
  storeProfilePhoto,
  profilePhotoUrl,
  dataUrlToFile,
  normalizeSquareImage,
} from "./profile-photo";
import SquareImageEditor from "./SquareImageEditor";

import { loadProfileVideo, storeProfileVideo, removeProfileVideo } from "./profile-video";

const assets = "/assets/portal-account/";
const baseSteps = [
  "Personal Info",
  "Experience",
  "Academics",
  "Certification",
  "Skill Set",
] as const;
const sidebarItems = [
  "Profile",
  "CV",
  "Jobs",
  "Messages",
  "Settings",
  "Account",
  "Feedback",
  "Help",
  "My Communities",
  "My Connections",
  "Notifications",
];
const sidebarOrder = [0, 1, 2, 3, 8, 9, 4, 5, 10, 6, 7];

function candidateTabFromSearch(search: string): number {
  const tab = new URLSearchParams(search).get("tab");
  if (!tab || tab === "dashboard") return 0;
  if (tab === "help") return 7;
  if (tab === "communities") return 8;
  if (tab === "connections") return 9;
  if (tab === "notifications") return 10;
  if (tab === "feedback") return 6;
  if (tab === "privacy") return 5;
  if (tab === "settings") return 4;
  if (tab === "messages") return 3;
  if (tab === "jobs") return 2;
  if (tab === "cv") return 1;
  return 0;
}

type Draft = Record<string, string>;
type Academic = {
  degree: string;
  fieldOfStudy: string;
  institution: string;
  completionYear: string;
};
const degreeOptions = [
  "ADA",
  "ADC",
  "ADS",
  "A Levels",
  "Associate Degree, USA",
  "BA",
  "BA Hons",
  "BArch",
  "BBA Hons",
  "BCom",
  "BDS",
  "BE",
  "BEd",
  "BS",
  "BSc",
  "BSc Engineering",
  "BSc Hons, UK",
  "DAE, Diploma",
  "DBA",
  "Diploma in IT",
  "DLitt",
  "DPT",
  "DSc",
  "DVM",
  "EdD",
  "EMBA",
  "EngD",
  "FA",
  "FSc",
  "High School Diploma, USA",
  "HND, UK",
  "IB Diploma",
  "ICom",
  "ICS",
  "IGCSE",
  "Junior School",
  "LLB",
  "LLM",
  "M Phil",
  "MA",
  "Matric / SSC",
  "MBA",
  "MBBS",
  "MD, USA",
  "ME",
  "MEd",
  "Middle School",
  "MPA",
  "MPH",
  "MS",
  "MSc",
  "MSc Hons",
  "O Levels",
  "PharmD",
  "PHD",
  "Polytechnic Diploma",
  "Post-Doctorate",
];
const fieldOfStudyOptions = [
  "Accounting",
  "Aerospace",
  "Agriculture",
  "Anthropology",
  "Arabic",
  "Architecture",
  "Artificial Intelligence",
  "Arts",
  "Banking",
  "Biochemistry",
  "Biology",
  "Biomedical",
  "Biotechnology",
  "Botany",
  "Business Administration",
  "Chemical",
  "Chemistry",
  "Civil",
  "Commerce",
  "Computer Engineering",
  "Computer Science",
  "Cyber Security",
  "Data Science",
  "Dentistry",
  "Design",
  "Economics",
  "Education",
  "Electrical",
  "Electronics",
  "English",
  "Environmental Engineering",
  "Environmental Science",
  "Finance",
  "Fine Arts",
  "Food Science",
  "Forestry",
  "Geography",
  "Geology",
  "History",
  "Home Economics",
  "Hospitality and Tourism",
  "Human Resources",
  "Industrial",
  "Information Technology",
  "International Relations",
  "Islamic Studies",
  "Journalism",
  "Law",
  "Library and Information Science",
  "Linguistics",
  "Literature",
  "Management Sciences",
  "Marketing",
  "Mass Communication",
  "Mathematics",
  "Mechanical",
  "Mechatronics",
  "Media Studies",
  "Medical Laboratory Technology",
  "Medicine",
  "Metallurgy",
  "Microbiology",
  "Mining",
  "Nursing",
  "Nutrition",
  "Pakistan Studies",
  "Persian",
  "Petroleum",
  "Pharmacy",
  "Philosophy",
  "Physical Education",
  "Physics",
  "Physiotherapy",
  "Political Science",
  "Project Management",
  "Psychology",
  "Public Administration",
  "Public Health",
  "Science",
  "Social Work",
  "Sociology",
  "Software Engineering",
  "Statistics",
  "Supply Chain Management",
  "Telecommunication",
  "Textile",
  "Urdu",
  "Veterinary Science",
  "Zoology",
];
const institutionOptions = [
  "Aga Khan University",
  "Air University",
  "Allama Iqbal Open University",
  "Bahauddin Zakariya University",
  "Bahria University",
  "Beaconhouse National University",
  "Capital University of Science & Technology",
  "COMSATS University Islamabad",
  "DHA Suffa University",
  "Dow University of Health Sciences",
  "Fatima Jinnah Women University",
  "Federal Urdu University",
  "Forman Christian College",
  "GIFT University",
  "Ghulam Ishaq Khan Institute",
  "Government College University Faisalabad",
  "Government College University Lahore",
  "Habib University",
  "Hamdard University",
  "Hazara University",
  "IBA Karachi",
  "IBA Sukkur",
  "Information Technology University",
  "International Islamic University",
  "Iqra University",
  "Islamia University Bahawalpur",
  "Karachi Institute of Economics and Technology",
  "Kinnaird College for Women",
  "Lahore College for Women University",
  "Lahore Garrison University",
  "Lahore School of Economics",
  "Lahore University of Management Sciences",
  "Liaquat University of Medical & Health Sciences",
  "Mehran University of Engineering and Technology",
  "National Defence University",
  "National Textile University",
  "National University of Computer and Emerging Sciences",
  "National University of Medical Sciences",
  "National University of Modern Languages",
  "National University of Sciences and Technology",
  "NED University of Engineering and Technology",
  "NFC Institute of Engineering and Technology",
  "Pakistan Institute of Engineering and Applied Sciences",
  "Quaid-i-Azam University",
  "Rawalpindi Medical University",
  "Riphah International University",
  "Shaheed Zulfikar Ali Bhutto Institute of Science and Technology",
  "Sir Syed University of Engineering and Technology",
  "University of Agriculture Faisalabad",
  "University of Azad Jammu and Kashmir",
  "University of Balochistan",
  "University of Central Punjab",
  "University of Engineering and Technology Lahore",
  "University of Engineering and Technology Peshawar",
  "University of Engineering and Technology Taxila",
  "University of Gujrat",
  "University of Haripur",
  "University of Karachi",
  "University of Lahore",
  "University of Malakand",
  "University of Management and Technology",
  "University of Peshawar",
  "University of Sargodha",
  "University of Sindh",
  "University of Swat",
  "University of the Punjab",
  "Virtual University of Pakistan",
  "Ziauddin University",
  "Adamjee Government Science College",
  "Aitchison College",
  "Bahria College Karachi",
  "Cadet College Hassan Abdal",
  "Cadet College Petaro",
  "Concordia Colleges",
  "DJ Science College",
  "Fazaia Degree College",
  "Forman Christian College (Intermediate)",
  "Government College of Commerce",
  "Government College for Women",
  "Government Islamia College Civil Lines",
  "Government Islamia College Lahore",
  "Khyber Government College",
  "Kinnaird College (Intermediate)",
  "Liaquat College of Medicine & Dentistry",
  "Punjab College",
  "Punjab Group of Colleges",
  "Riphah International College",
  "Sindh Muslim Government Science College",
  "Superior College",
  "The Educators College",
  "University College Peshawar",
];
const certificateOptions = [
  "AAT – Accounting Technician",
  "ACA – Chartered Accountant (ICAEW)",
  "ACCA – Chartered Certified Accountant",
  "ACLS – Advanced Cardiac Life Support",
  "ACP – Agile Certified Practitioner",
  "ARM – Associate in Risk Management",
  "ASE – Automotive Service Excellence",
  "ATP – Airline Transport Pilot",
  "AWS – Certified Solutions Architect",
  "AWS CWI – Certified Welding Inspector",
  "AZ-104 – Azure Administrator",
  "BCBA – Board Certified Behavior Analyst",
  "BCC – Board Certified Coach",
  "BLS – Basic Life Support",
  "BREEAM – Sustainability Assessor",
  "BPI – Building Analyst Professional",
  "CA – Chartered Accountant",
  "CAIA – Chartered Alternative Investment Analyst",
  "CAMS – Anti-Money Laundering Specialist",
  "CAPM – Certified Associate Project Management",
  "CBAP – Business Analysis Professional",
  "CCNA – Cisco Certified Network Associate",
  "CCNP – Cisco Certified Network Professional",
  "CCP – Certified Compensation Professional",
  "CCSP – Cloud Security Professional",
  "CEBS – Certified Employee Benefit Specialist",
  "CEH – Certified Ethical Hacker",
  "CFA – Chartered Financial Analyst",
  "CFE – Certified Fraud Examiner",
  "CFP – Certified Financial Planner",
  "ChFC – Chartered Financial Consultant",
  "CHRL – Chartered HR Leader",
  "CHRP – Chartered HR Professional",
  "CIA – Certified Internal Auditor",
  "CIMA – Chartered Institute Management Accountants",
  "CIPD – Chartered Institute Personnel Development",
  "CIPP – Certified Information Privacy Professional",
  "CISA – Certified Information Systems Auditor",
  "CISM – Certified Information Security Manager",
  "CISSP – Information Systems Security Professional",
  "CKA – Certified Kubernetes Administrator",
  "CLU – Chartered Life Underwriter",
  "CMA – Certified Management Accountant",
  "CMP – Certified Meeting Professional",
  "CMRP – Maintenance Reliability Professional",
  "CNA – Certified Nursing Assistant",
  "CompTIA A+ – IT Technician",
  "CompTIA Security+ – Security Fundamentals",
  "CPA – Certified Public Accountant",
  "CPC – Certified Professional Coder",
  "CPCU – Chartered Property Casualty Underwriter",
  "CPHR – Certified Professional Human Resources",
  "CPIM – Production and Inventory Management",
  "CPP – Certified Protection Professional",
  "CPSM – Certified Professional Supply Management",
  "CPT – Certified Personal Trainer",
  "CQA – Certified Quality Auditor",
  "CQE – Certified Quality Engineer",
  "CRISC – Risk and Information Controls",
  "CRNA – Certified Registered Nurse Anesthetist",
  "CSCP – Certified Supply Chain Professional",
  "CSM – Certified Scrum Master",
  "CSP – Certified Safety Professional",
  "CSSBB – Six Sigma Black Belt",
  "CTP – Certified Treasury Professional",
  "CVS – Certified Value Specialist",
  "DANB – Dental Assistant",
  "DBIA – Design-Build Professional",
  "DAMA CDMP – Data Management",
  "DevOps Foundation – DevOps Institute",
  "DipIFR – International Financial Reporting",
  "DP-203 – Azure Data Engineer",
  "DOT – Medical Examiner Certificate",
  "EA – Enrolled Agent",
  "ECSA – EC-Council Security Analyst",
  "EIT – Engineer in Training",
  "EMT – Emergency Medical Technician",
  "EPA 608 – HVAC Refrigerant Certification",
  "ESL – Teaching Certificate",
  "FCCA – Fellow Chartered Certified Accountant",
  "FE – Fundamentals of Engineering",
  "FLMI – Life Management Institute",
  "FRM – Financial Risk Manager",
  "FSA – Fellow Society of Actuaries",
  "FAC-P/PM – Federal Acquisition Certification",
  "GCIH – GIAC Incident Handler",
  "GISP – GIS Professional",
  "GPHR – Global Professional HR",
  "GSEC – GIAC Security Essentials",
  "Google Cloud – Professional Cloud Architect",
  "Green Belt – Lean Six Sigma",
  "HACCP – Food Safety Certification",
  "HAZWOPER – Hazardous Waste Operations",
  "HCISPP – Healthcare Information Security Practitioner",
  "HRCI – PHR (Professional HR)",
  "HRCI – SPHR (Senior Professional)",
  "IAPP – Privacy Certification",
  "IFMA CFM – Certified Facility Manager",
  "IMA – Management Accounting Certification",
  "ISO 27001 – Lead Auditor",
  "ISO 9001 – Lead Auditor",
  "ITIL 4 – Foundation",
  "IOSH – Managing Safely",
  "JNCIA – Juniper Networks Associate",
  "JNCIE – Juniper Networks Expert",
  "Jira – Atlassian Administrator",
  "Journeyman – Electrician License",
  "JLPT – Japanese Language Proficiency",
  "KCNA – Kubernetes Cloud Native Associate",
  "CKAD – Kubernetes Application Developer",
  "Kanban – Management Professional",
  "KM – Knowledge Management Certification",
  "KPI – Performance Management Certification",
  "LCSW – Licensed Clinical Social Worker",
  "LEED AP – Green Building Professional",
  "LFCS – Linux Foundation Sysadmin",
  "LMT – Licensed Massage Therapist",
  "LPIC-1 – Linux Administrator",
  "LPN – Licensed Practical Nurse",
  "Lean Six Sigma – Green Belt",
  "MCIPD – Chartered Personnel Development Member",
  "MOS – Microsoft Office Specialist",
  "MRICS – Chartered Surveyor",
  "MS-900 – Microsoft 365 Fundamentals",
  "MLO – Mortgage Loan Originator",
  "MBCI – Business Continuity Institute",
  "NASM-CPT – Personal Training",
  "NATE – HVAC Technician Certification",
  "NBCOT – Occupational Therapy",
  "NCARB – Architect Registration",
  "NCLEX-RN – Registered Nurse Exam",
  "NEBOSH – Occupational Health Safety",
  "NMLS – Mortgage Licensing",
  "NPTE – Physical Therapist Exam",
  "NREMT – National Emergency Medical Technician",
  "OCP – Oracle Certified Professional",
  "OSCP – Offensive Security Professional",
  "OSHA 30 – Safety Certification",
  "OTR – Registered Occupational Therapist",
  "OPM3 – Organizational Project Management",
  "PA-C – Physician Assistant Certified",
  "PCC – ICF Professional Certified Coach",
  "PE – Professional Engineer",
  "PgMP – Program Management Professional",
  "PHR – Professional in Human Resources",
  "PL-300 – Power BI Analyst",
  "PMI-ACP – Agile Certified Practitioner",
  "PMI-PBA – Professional Business Analysis",
  "PMI-RMP – Risk Management Professional",
  "PMP – Project Management Professional",
  "PRINCE2 – Project Management Methodology",
  "PSM – Professional Scrum Master",
  "PSPO – Professional Scrum Product Owner",
  "PTA – Physical Therapist Assistant",
  "QMS – Lead Auditor",
  "QPA – Qualified Plan Administrator",
  "QSA – Qualified Security Assessor",
  "QSD – Stormwater Developer",
  "QuickBooks – ProAdvisor Certification",
  "RA – Registered Architect",
  "RCDD – Registered Communications Distribution Designer",
  "RD – Registered Dietitian",
  "RHCE – Red Hat Certified Engineer",
  "RHIA – Registered Health Information Administrator",
  "RHIT – Registered Health Information Technician",
  "RN – Registered Nurse",
  "RRT – Registered Respiratory Therapist",
  "RSP – Registered Safety Professional",
  "RYT – Registered Yoga Teacher",
  "SAFe – Agilist",
  "SAP – Certified Consultant",
  "SCP – SHRM Senior Certified Professional",
  "SHRM-CP – Certified Professional",
  "SHRM-SCP – Senior Certified Professional",
  "SIE – Securities Industry Essentials",
  "SPHR – Senior Professional in HR",
  "SSCP – Systems Security Practitioner",
  "Series 7 – General Securities Representative",
  "Series 66 – Uniform Combined State Law",
  "Tableau – Desktop Specialist",
  "TEFL – Teaching English Foreign Language",
  "TESOL – Teaching English Other Languages",
  "TIPS – Alcohol Server Certification",
  "TOGAF – Enterprise Architecture",
  "Teacher Certification – State License",
  "UiPath – RPA Associate",
  "Unity – Certified Programmer",
  "USPAP – Real Estate Appraiser",
  "USCG – Captain's License",
  "UEFA – Coaching License",
  "UX – NN/g Certification",
  "VCP – VMware Certified Professional",
  "VMCE – Veeam Certified Engineer",
  "CVT – Certified Veterinary Technician",
  "CRC – Certified Rehabilitation Counselor",
  "Vendor Management – Professional Certification",
  "WELL AP – Accredited Professional",
  "WFR – Wilderness First Responder",
  "WHMIS – Workplace Hazardous Materials Certification",
  "WSET – Wine and Spirits",
  "WCNA – Wireshark Certified Network Analyst",
  "WEMT – Wilderness Emergency Medical Technician",
  "X-Ray Tech – ARRT",
  "XBRL – Certified Reporting Professional",
  "Xactimate – Certified Estimator",
  "Xero – Advisor Certification",
  "XM – Experience Management Certification",
  "Yellow Belt – Six Sigma",
  "Yachtmaster – Offshore Certificate",
  "YMCA – Personal Trainer Certification",
  "Youth Mental Health First Aid",
  "Yoga Alliance – RYT-200",
  "Zabbix – Certified Specialist",
  "Zachman – Certified Enterprise Architect",
  "Zendesk – Certified Administrator",
  "Zend – PHP Certification",
  "Zscaler – Cloud Administrator",
];
const collegeStart = institutionOptions.indexOf("Adamjee Government Science College");
const universityOptions = institutionOptions.slice(0, collegeStart);
const collegeOptions = institutionOptions.slice(collegeStart);
const institutionGroups: SearchableGroupConfig = {
  groups: [
    { label: "Universities", customKind: "university", options: universityOptions },
    { label: "Colleges", customKind: "college", options: collegeOptions },
  ],
  rootCustomKind: "university / college",
};

function CommaInput({
  value,
  onChange,
  name,
  label,
  placeholder,
  required = false,
  readOnly = false,
  maxLength,
}: {
  readOnly?: boolean;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  name: string;
  label: string;
  placeholder: string;
  maxLength?: number;
}) {
  const tools = value
    ? value
        .split(",")
        .map((tool) => tool.trim())
        .filter(Boolean)
    : [];
  const [current, setCurrent] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const committedText = tools.join(", ");
  const remainingForCurrent =
    maxLength !== undefined
      ? Math.max(0, maxLength - (committedText ? committedText.length + 2 : 0))
      : undefined;
  const totalLength = committedText.length + (committedText && current ? 2 : 0) + current.length;

  useEffect(() => {
    if (document.activeElement === input.current) {
      input.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [value]);

  function commit(text = current): string {
    if (readOnly) return committedText;
    const additions = text
      .split(/[,\n]+/)
      .map((tool) => tool.trim())
      .filter(Boolean);
    if (!additions.length) {
      setCurrent("");
      return committedText;
    }
    const next = [...tools];
    additions.forEach((tool) => {
      if (maxLength !== undefined) {
        const baseLength = next.length ? next.join(", ").length + 2 : 0;
        const budget = maxLength - baseLength;
        if (budget <= 0) return;
        const clipped = tool.slice(0, budget).trim();
        if (!clipped || next.some((existing) => existing.toLowerCase() === clipped.toLowerCase()))
          return;
        next.push(clipped);
        return;
      }
      if (!next.some((existing) => existing.toLowerCase() === tool.toLowerCase())) next.push(tool);
    });
    const nextValue = next.join(", ");
    onChange(nextValue);
    setCurrent("");
    return nextValue;
  }

  return (
    <>
      <span
        className="dashboard-tools-input"
        onClick={() => input.current?.focus()}
        onFocus={(event) => event.target.scrollIntoView({ block: "nearest", inline: "nearest" })}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || !["ArrowLeft", "ArrowRight"].includes(event.key))
            return;
          const buttons = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(".dashboard-tool-chip-remove"),
          );
          const target = event.target;
          if (target === input.current) {
            if (
              event.key !== "ArrowLeft" ||
              input.current.selectionStart !== 0 ||
              input.current.selectionEnd !== 0 ||
              !buttons.length
            )
              return;
            event.preventDefault();
            buttons[buttons.length - 1].focus();
          } else {
            const index = buttons.indexOf(target as HTMLElement);
            if (index < 0) return;
            event.preventDefault();
            const next = event.key === "ArrowLeft" ? index - 1 : index + 1;
            if (next >= buttons.length) input.current?.focus();
            else buttons[Math.max(0, next)].focus();
          }
        }}
      >
        {tools.map((tool) => (
          <span className="dashboard-tool-chip" key={tool}>
            <span title={tool}>{tool}</span>
            <span
              role="button"
              className="dashboard-tool-chip-remove"
              aria-label={`Remove ${tool}`}
              aria-disabled={readOnly || undefined}
              tabIndex={readOnly ? -1 : 0}
              onMouseDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                if (readOnly) return;
                onChange(tools.filter((item) => item !== tool).join(", "));
                input.current?.focus();
              }}
              onKeyDown={(event) => {
                if (readOnly) return;
                if (
                  event.key === "Enter" ||
                  event.key === " " ||
                  event.key === "Backspace" ||
                  event.key === "Delete"
                ) {
                  event.preventDefault();
                  event.stopPropagation();
                  onChange(tools.filter((item) => item !== tool).join(", "));
                  input.current?.focus();
                }
              }}
            >
              ×
            </span>
          </span>
        ))}
        <input
          ref={input}
          name={`${name}.entry`}
          aria-label={label}
          readOnly={readOnly}
          tabIndex={readOnly ? -1 : undefined}
          required={required && !value.trim()}
          value={current}
          placeholder={
            remainingForCurrent === 0 ? "" : tools.length ? "Add another..." : placeholder
          }
          onChange={(event) => {
            const next = event.target.value;
            if (!(event.nativeEvent as InputEvent).isComposing && /,$/.test(next)) {
              commit(next);
            } else if (!(event.nativeEvent as InputEvent).isComposing && next.includes(",")) {
              const parts = next.split(",");
              const tail = (parts.pop() ?? "").trimStart();
              const committedAfter = commit(parts.join(","));
              if (maxLength !== undefined) {
                const tailLimit = Math.max(
                  0,
                  maxLength - (committedAfter ? committedAfter.length + 2 : 0),
                );
                setCurrent(tail.slice(0, tailLimit));
              } else {
                setCurrent(tail);
              }
            } else {
              setCurrent(
                remainingForCurrent !== undefined ? next.slice(0, remainingForCurrent) : next,
              );
            }
          }}
          onBlur={() => commit()}
          onKeyDown={(event) => {
            if (!event.nativeEvent.isComposing && (event.key === "," || event.key === "Enter")) {
              event.preventDefault();
              commit();
              return;
            }
            if (
              !readOnly &&
              event.key === "Backspace" &&
              tools.length > 0 &&
              (!current ||
                (event.currentTarget.selectionStart === 0 &&
                  event.currentTarget.selectionEnd === 0))
            ) {
              event.preventDefault();
              onChange(tools.slice(0, -1).join(", "));
            }
          }}
        />
        <input type="hidden" name={name} value={value} required={required} />
      </span>
      {maxLength !== undefined && !readOnly && (
        <small className="dashboard-comma-count">
          {totalLength}/{maxLength}
        </small>
      )}
    </>
  );
}
function DurationInput({
  value,
  onChange,
  name,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  name: string;
  label: string;
}) {
  return (
    <input
      name={name}
      aria-label={label}
      value={value
        .replace(/\s+/g, "")
        .replace(/(\d)([A-Za-z])/g, "$1 $2")
        .replace(/([A-Za-z])(\d)/g, "$1 $2")}
      placeholder="e.g. 1 Year 2 Months"
      onChange={(event) => {
        const input = event.currentTarget;
        const raw = input.value.replace(/\s+/g, "");
        const match = /^(\d*)(?:Years?(\d*)(?:Months?)?)?$/i.exec(raw);
        if (!match) return;
        const year = match[1],
          months = match[2] || "";
        if (months && Number(months) > 11) return;
        const before = input.value.slice(0, input.selectionStart || 0).replace(/\s+/g, "");
        const inMonths = /years?/i.test(before);
        const next = `${year ? year + (Number(year) === 1 ? " Year" : " Years") : ""}${months ? " " + months + (Number(months) === 1 ? " Month" : " Months") : ""}`;
        const caret = inMonths
          ? year.length + (Number(year) === 1 ? 4 : 5) + (months ? 2 + months.length : 1)
          : before.replace(/\D/g, "").length;
        onChange(next);
        requestAnimationFrame(() => {
          if (document.activeElement === input) input.setSelectionRange(caret, caret);
        });
      }}
      onKeyDown={(event) => {
        const input = event.currentTarget;
        if (event.key === "Backspace" && input.selectionStart === input.selectionEnd) {
          const cursor = input.selectionStart || 0;
          for (const unit of input.value.matchAll(/(\d+)\s*(Years?|Months?)/gi)) {
            const digitsEnd = unit.index! + unit[1].length;
            if (cursor > digitsEnd && cursor <= unit.index! + unit[0].length)
              input.setSelectionRange(digitsEnd, digitsEnd);
          }
        }
        const yearEnd = /^\d+\s*Years?/i.exec(input.value)?.[0].length;
        if (
          yearEnd &&
          (event.key === " " ||
            (event.key === "ArrowRight" &&
              input.selectionStart === value.match(/^\d+/)?.[0].length))
        ) {
          event.preventDefault();
          input.setSelectionRange(yearEnd, yearEnd);
        }
      }}
    />
  );
}

type ProfessionEntry = { profession: string; sector: string; experience: string };
const professionOptions = [
  "Finance",
  "Accounting",
  "Human Resources",
  "Administration",
  "Information Technology",
  "Engineering",
  "Sales",
  "Marketing",
  "Business Development",
  "Customer Service",
  "Operations",
  "Hospitality",
  "Healthcare",
  "Education",
  "Legal",
  "Design",
  "Supply Chain",
  "Project Management",
  "Consulting",
  "Other",
];
const sectorOptions = [
  "Business Development",
  "Information Technology",
  "Manufacturing",
  "Recruitment",
  "Services",
  "Education",
  "Banking",
  "Real Estate",
  "Healthcare",
  "Insurance",
  "N.G.O.",
  "Retail",
  "Accounting",
  "Travel",
  "Call Center",
  "Construction",
  "BPO",
  "Consultants",
  "Electronics",
  "Hospitality",
  "Other",
];
const emptyProfession = (): ProfessionEntry => ({ profession: "", sector: "", experience: "" });
function readProfessions(draft: Draft): ProfessionEntry[] {
  try {
    const saved: unknown = JSON.parse(draft.professionEntries || "null");
    if (
      Array.isArray(saved) &&
      saved.length &&
      saved.every(
        (entry) =>
          entry &&
          ["profession", "sector", "experience"].every((key) => typeof entry[key] === "string"),
      )
    ) {
      return trimTrailingEmpty(saved as ProfessionEntry[]);
    }
  } catch {
    /* Keep the earlier profession draft below. */
  }
  return [{ ...emptyProfession(), profession: draft.profession || "" }];
}
type SkillEntry = {
  skill: string;
  tools: string;
  practiced: string;
  level: string;
  company: string;
};
const skillLevels = ["Beginner", "Intermediate", "Advanced", "Expert"] as const;
const emptySkill = (): SkillEntry => ({
  skill: "",
  tools: "",
  practiced: "",
  level: "",
  company: "",
});
function readSkills(draft: Draft): SkillEntry[] {
  try {
    const saved: unknown = JSON.parse(draft.skillEntries || "null");
    if (
      Array.isArray(saved) &&
      saved.length &&
      saved.every(
        (entry) =>
          entry &&
          ["skill", "tools", "practiced", "level"].every((key) => typeof entry[key] === "string"),
      )
    ) {
      return trimTrailingEmpty(
        (saved as SkillEntry[]).map((entry) => ({
          ...entry,
          company: typeof entry.company === "string" ? entry.company : "",
        })),
      );
    }
  } catch {
    /* Keep the earlier free-text skills draft below. */
  }
  return [{ ...emptySkill(), skill: draft.skills || "" }];
}
type Expertise = { responsibility: string; details: string };
const emptyExpertise = (): Expertise => ({ responsibility: "", details: "" });
function readExpertise(draft: Draft): Expertise[] {
  try {
    const saved: unknown = JSON.parse(draft.expertiseEntries || "null");
    if (
      Array.isArray(saved) &&
      saved.length &&
      saved.every(
        (entry) =>
          entry && typeof entry.responsibility === "string" && typeof entry.details === "string",
      )
    ) {
      return trimTrailingEmpty(saved as Expertise[]);
    }
  } catch {
    /* Retain the earlier expertise draft if present. */
  }
  return [{ responsibility: draft.expertise || "", details: "" }];
}
function readEditableExpertise(draft: Draft): Expertise[] {
  return readExpertise(draft);
}

type Experience = {
  designation: string;
  organization: string;
  city: string;
  country?: string;
  from: string;
  to: string;
  expertise: string;
  previousTo?: string;
};
const emptyExperience = (): Experience => ({
  designation: "",
  organization: "",
  city: "",
  from: "",
  to: "",
  expertise: "",
});
function readExperiences(draft: Draft): Experience[] {
  try {
    const saved: unknown = JSON.parse(draft.experiences || "null");
    if (
      Array.isArray(saved) &&
      saved.length &&
      saved.every(
        (entry) =>
          entry &&
          ["designation", "organization", "city", "from", "to"].every(
            (key) => typeof entry[key] === "string",
          ),
      )
    )
      return trimTrailingEmpty(
        (saved as Experience[]).map((entry) => ({
          ...entry,
          expertise: typeof entry.expertise === "string" ? entry.expertise : "",
        })),
      );
  } catch {
    /* Retain values from the earlier experience draft below. */
  }
  return [
    { ...emptyExperience(), designation: draft.role || "", organization: draft.company || "" },
  ];
}
function experiencePeriod(from: string, to: string) {
  const now = new Date();
  const resolvedTo =
    to === "Present" ? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}` : to;
  if (!/^\d{4}-\d{2}$/.test(from) || !/^\d{4}-\d{2}$/.test(resolvedTo) || resolvedTo < from)
    return "";
  const [startYear, startMonth] = from.split("-").map(Number);
  const [endYear, endMonth] = resolvedTo.split("-").map(Number);
  const months = (endYear - startYear) * 12 + endMonth - startMonth;
  const years = Math.floor(months / 12),
    remainder = months % 12;
  return [
    years ? years + (years === 1 ? " year" : " years") : "",
    remainder || !years ? remainder + (remainder === 1 ? " month" : " months") : "",
  ]
    .filter(Boolean)
    .join(", ");
}
const emptyAcademic = (): Academic => ({
  degree: "",
  fieldOfStudy: "",
  institution: "",
  completionYear: "",
});
function trimTrailingEmpty<T extends Record<string, string>>(rows: T[]): T[] {
  const trimmed = [...rows];
  while (
    trimmed.length > 1 &&
    Object.values(trimmed[trimmed.length - 1]).every((value) => !richTextToPlainText(value).trim())
  ) {
    trimmed.pop();
  }
  return trimmed.length ? trimmed : rows.slice(0, 1);
}
function readAcademics(draft: Draft): Academic[] {
  try {
    const saved: unknown = JSON.parse(draft.academics || "null");
    if (
      Array.isArray(saved) &&
      saved.length &&
      saved.every(
        (entry) =>
          entry &&
          ["degree", "fieldOfStudy", "institution"].every((key) => typeof entry[key] === "string"),
      )
    ) {
      return trimTrailingEmpty(
        (saved as Array<Record<string, string>>).map((entry) => {
          const academic = {
            degree: entry.degree || "",
            fieldOfStudy: entry.fieldOfStudy || "",
            institution: entry.institution || "",
            completionYear:
              entry.completionYear || entry.completionTo || entry.completionFrom || "",
          };
          return draft.cvFetched === "true" ? repairCvAcademicRow(academic) : academic;
        }),
      );
    }
  } catch {
    /* Fall back to the earlier single-qualification draft. */
  }
  return [
    {
      degree: draft.degree || "",
      fieldOfStudy: draft.fieldOfStudy || "",
      institution: draft.institution || "",
      completionYear: draft.graduationYear || "",
    },
  ];
}

function readDraft(): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem("hrwala-candidate-draft") || "{}");
    return normalizePersonalDetails(
      saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {},
    );
  } catch {
    return {};
  }
}

function hasCurrentProfileCache(draft: Draft): boolean {
  if (draft.profileComplete !== "true" || !draft.email) return false;
  try {
    const project = new URL(
      import.meta.env.VITE_SUPABASE_URL || "https://tuoefnaaroqhguyuwson.supabase.co",
    ).hostname.split(".")[0];
    const session = JSON.parse(localStorage.getItem(`sb-${project}-auth-token`) || "null");
    return !!session?.user?.email && session.user.email.toLowerCase() === draft.email.toLowerCase();
  } catch {
    return false;
  }
}

function formatProfileMonth(value: string) {
  if (value === "Present") return "Present";
  if (!/^\d{4}-\d{2}$/.test(value)) return "";
  const [year, month] = value.split("-").map(Number);
  if (month < 1 || month > 12) return "";
  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  );
}
function ExperienceDate({
  label,
  name,
  value,
  minimum,
  readOnly = false,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  minimum?: string;
  readOnly?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="dashboard-field dashboard-month-field">
      <span>{label}</span>
      <ThemeDatePicker
        monthOnly
        name={name}
        label={label}
        value={value}
        min={minimum || "1900-01"}
        max={`${new Date().getFullYear() + 1}-12`}
        readOnly={readOnly}
        onChange={onChange}
      />
    </label>
  );
}

export default function CandidateDashboard() {
  const teamNotifications = useTeamNotifications("candidate");
  const stored = readDraft();
  const [savedProfile, setSavedProfile] = useState<Draft>(stored);
  const isProfileComplete = savedProfile.profileComplete === "true";
  const [helpTicketId, setHelpTicketId] = useState(
    () => new URLSearchParams(window.location.search).get("ticket") || "",
  );
  const [activeSection, setActiveSection] = useState(() => {
    const target = candidateTabFromSearch(window.location.search);
    if (target >= 4) return target;
    return stored.profileComplete === "true" ? target : 0;
  });
  useEffect(() => {
    const updateSection = () => {
      const params = new URLSearchParams(window.location.search);
      setHelpTicketId(params.get("ticket") || "");
      const target = candidateTabFromSearch(window.location.search);
      if (readDraft().profileComplete !== "true" && target > 0 && target < 4) {
        setActiveSection(0);
        return;
      }
      setActiveSection(target);
      if (readDraft().profileComplete === "true") {
        const editing = target === 0 && history.state?.hrwalaProfileEdit === true;
        if (editing) sessionStorage.setItem("hrwala-profile-mode", "edit");
        else sessionStorage.removeItem("hrwala-profile-mode");
        setShowProfile(!editing);
        setSaveNotice("");
      }
    };
    if (isProfileComplete) updateSection();
    window.addEventListener("popstate", updateSection);
    return () => window.removeEventListener("popstate", updateSection);
  }, [isProfileComplete]);
  function selectSection(index: number) {
    if (
      index >= sidebarItems.length ||
      (!isProfileComplete && index > 0 && index < 4) ||
      index === activeSection
    )
      return;
    const url = new URL(window.location.href);
    if (index !== 7) url.searchParams.delete("ticket");
    if (index === 10) url.searchParams.set("tab", "notifications");
    else if (index === 9) url.searchParams.set("tab", "connections");
    else if (index === 8) url.searchParams.set("tab", "communities");
    else if (index === 7) url.searchParams.set("tab", "help");
    else if (index === 6) url.searchParams.set("tab", "feedback");
    else if (index === 5) url.searchParams.set("tab", "privacy");
    else if (index === 4) url.searchParams.set("tab", "settings");
    else if (index === 3) url.searchParams.set("tab", "messages");
    else if (index === 2) url.searchParams.set("tab", "jobs");
    else if (index === 1) url.searchParams.set("tab", "cv");
    else if (index === -1) url.searchParams.set("tab", "dashboard");
    else url.searchParams.set("tab", "profile");
    history.pushState({}, "", url.pathname + url.search + url.hash);
    setActiveSection(index);
    if (index === 0) viewProfile();
    if (mobileMenu.current) mobileMenu.current.open = false;
  }
  const [showProfile, setShowProfile] = useState(
    () =>
      stored.profileComplete === "true" && sessionStorage.getItem("hrwala-profile-mode") !== "edit",
  );
  const isEditingProfile = !showProfile && sessionStorage.getItem("hrwala-profile-mode") === "edit";
  const [profileReady, setProfileReady] = useState(() => hasCurrentProfileCache(stored));
  const [profileLoadError, setProfileLoadError] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoName, setVideoName] = useState("");
  const [videoOperation, setVideoOperation] = useState<"uploading" | "deleting" | null>(null);
  const videoBusy = videoOperation !== null;
  const [videoNotice, setVideoNotice] = useState("");
  const videoObjectUrl = useRef("");
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [photoNotice, setPhotoNotice] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoEditorOpen, setPhotoEditorOpen] = useState(false);
  const [photoSourceFile, setPhotoSourceFile] = useState<File | null>(null);
  const [photoSourceUrl, setPhotoSourceUrl] = useState("");
  const [jobsUnread, setJobsUnread] = useState(false);
  const [messagesUnread, setMessagesUnread] = useState(false);
  const [helpUnread, setHelpUnread] = useState(false);
  const [messageToast, setMessageToast] = useState<IncomingMessageToast | null>(null);
  const knownMessageIds = useRef<Set<string> | null>(null);
  const knownSupportTimestamps = useRef<Record<string, string> | null>(null);
  const activeSectionRef = useRef(activeSection);
  activeSectionRef.current = activeSection;
  const checkActivityRef = useRef<() => void>(() => {});
  useEffect(() => {
    document.querySelector(".dashboard-content-transition")?.scrollTo({ top: 0, behavior: "auto" });
  }, [activeSection]);
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const sidebarNavRef = useRef<HTMLElement>(null);
  const sidebarIndicatorRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    checkActivityRef.current();
  }, [activeSection]);
  useEffect(() => {
    let active = true;
    let busy = false;
    let rerun = false;
    async function checkCandidateActivity() {
      if (busy) {
        rerun = true;
        return;
      }
      busy = true;
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        const userId = user?.id || "";
        if (!active || !userId) return;

        const [apps, openJobs] = await Promise.all([
          loadRemoteApplications(),
          listPublicJobs().catch(() => []),
        ]);
        const msgs = await loadMessages(apps.map((a) => a.id));
        if (!active) return;

        // 1) Jobs tab activity dot (status change or new job alert)
        const seenKey = `hrwala-candidate-jobs-seen:${userId}`;
        const alertRule = await loadAlertRule().catch(() => null);
        if (!active) return;
        const latestJobId = alertRule
          ? openJobs.find(
              (job) =>
                job.record &&
                matchesAlert(job.record as unknown as Record<string, unknown>, alertRule),
            )?.id || ""
          : "";
        const statusMap: Record<string, string> = {};
        for (const app of apps) statusMap[app.id] = app.status;

        if (activeSectionRef.current === 2) {
          localStorage.setItem(seenKey, JSON.stringify({ statuses: statusMap, latestJobId }));
          setJobsUnread(false);
        } else {
          let prev: { statuses?: Record<string, string>; latestJobId?: string } | null = null;
          try {
            const raw = localStorage.getItem(seenKey);
            if (raw) prev = JSON.parse(raw);
          } catch {}
          if (!prev) {
            localStorage.setItem(seenKey, JSON.stringify({ statuses: statusMap, latestJobId }));
            setJobsUnread(false);
          } else {
            const statusChanged = apps.some(
              (app) =>
                prev!.statuses &&
                prev!.statuses[app.id] !== undefined &&
                prev!.statuses[app.id] !== app.status,
            );
            const newAlert = Boolean(
              latestJobId && prev.latestJobId && latestJobId !== prev.latestJobId,
            );
            setJobsUnread(statusChanged || newAlert);
          }
        }

        // 2) Messages tab dot & toast
        let readMap: Record<string, string> = {};
        try {
          readMap = JSON.parse(localStorage.getItem("hrwala-read-messages") || "{}") as Record<
            string,
            string
          >;
        } catch {}

        const latestByApp = new Map<string, (typeof msgs)[number]>();
        for (const m of msgs) latestByApp.set(m.applicationId, m);

        let hasUnread = false;
        for (const [appId, latest] of latestByApp) {
          if (isUnreadMessage(latest, userId, readMap)) {
            hasUnread = true;
            break;
          }
        }
        setMessagesUnread(hasUnread);

        const currentIds = new Set(msgs.map((m) => m.id));
        if (!knownMessageIds.current) {
          knownMessageIds.current = currentIds;
        } else {
          const previousIds = new Set(knownMessageIds.current);
          for (const id of currentIds) knownMessageIds.current.add(id);
          const notifiedIds = readNotifiedMessageIds(userId);
          const incoming = msgs.filter(
            (m) =>
              !previousIds.has(m.id) &&
              m.senderId !== userId &&
              !notifiedIds.has(m.id) &&
              m.createdAt > (readMap[m.applicationId] || "") &&
              isRecentMessage(m.createdAt),
          );
          const newest = incoming[incoming.length - 1];
          const prefs = readCandidatePrefs();
          if (
            newest &&
            activeSectionRef.current !== 3 &&
            prefs.messages &&
            prefs.conversationNotifications
          ) {
            markMessageNotified(userId, newest.id);
            const app = apps.find((a) => a.id === newest.applicationId);
            const employerPhoto = await resolveEmployerLogo(
              userId,
              newest.applicationId,
              newest.senderId,
              app?.companyName || "",
            );
            if (!active) return;
            setMessageToast({
              id: newest.id,
              senderName: app?.companyName || "Employer",
              photoUrl: employerPhoto || undefined,
            });
            void playNotificationSound("candidate", "messages");
          }
        }
      } catch {
        // Keep the existing baseline intact when a transient fetch fails.
      } finally {
        busy = false;
        if (rerun && active) {
          rerun = false;
          void checkCandidateActivity();
        }
      }
    }

    checkActivityRef.current = () => {
      void checkCandidateActivity();
    };
    void checkCandidateActivity();
    const unsubMsgs = subscribeMessages(() => void checkCandidateActivity());
    const onRefresh = () => void checkCandidateActivity();
    const timer = window.setInterval(() => {
      if (!document.hidden) void checkCandidateActivity();
    }, 30000);
    window.addEventListener(JOBS_EVENT, onRefresh);
    const onMessagesRead = (event: Event) => {
      const detail = (event as CustomEvent<{ mode?: string; unread?: boolean }>).detail;
      if (detail?.mode === "candidate" && typeof detail.unread === "boolean")
        setMessagesUnread(detail.unread);
      onRefresh();
    };
    window.addEventListener("hrwala-messages-read", onMessagesRead);
    window.addEventListener("focus", onRefresh);
    return () => {
      active = false;
      clearInterval(timer);
      unsubMsgs();
      window.removeEventListener(JOBS_EVENT, onRefresh);
      window.removeEventListener("hrwala-messages-read", onMessagesRead);
      window.removeEventListener("focus", onRefresh);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function checkSupportActivity() {
      try {
        const tickets = await loadUserSupportTickets();
        if (!active) return;
        setHelpUnread(hasUnreadSupportReply(tickets));
        const nextTimestamps: Record<string, string> = {};
        for (const ticket of tickets) {
          if (ticket.lastSender === "admin") nextTimestamps[ticket.id] = ticket.lastMessageAt;
        }
        if (!knownSupportTimestamps.current) {
          knownSupportTimestamps.current = nextTimestamps;
        } else {
          const prev = knownSupportTimestamps.current;
          knownSupportTimestamps.current = nextTimestamps;
          const freshReply = tickets.find(
            (t) =>
              t.lastSender === "admin" &&
              isSupportTicketUnread(t) &&
              prev[t.id] !== t.lastMessageAt,
          );
          if (freshReply && activeSectionRef.current !== 7) {
            setMessageToast({
              id: `support-${freshReply.id}-${freshReply.lastMessageAt}`,
              senderName: "HRwala Support",
              action: "replied to your query",
              targetSection: 7,
            });
            void playNotificationSound("candidate", "messages");
          }
        }
      } catch {
        // Ignore transient support polling errors
      }
    }
    void checkSupportActivity();
    const unsubSupport = subscribeSupportUpdates(() => void checkSupportActivity());
    return () => {
      active = false;
      unsubSupport();
    };
  }, []);

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !mobileMenu.current?.contains(event.target) &&
        mobileMenu.current
      ) {
        mobileMenu.current.open = false;
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && mobileMenu.current?.open) {
        mobileMenu.current.open = false;
        mobileMenu.current.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);
  useEffect(() => {
    let active = true;
    void getVerifiedAuthUser().then(async (user) => {
      if (!active) return;
      if (user) {
        const verification = await verifyDashboardSessionRole(user, "candidate");
        if (!active) return;
        if (!verification.ok) {
          history.replaceState({}, "", verification.redirectTo);
          window.setTimeout(() => window.dispatchEvent(new PopStateEvent("popstate")), 0);
          return;
        }
        try {
          const email = user.email || "";
          const cached = readDraft();
          const ownCache = cached.email?.toLowerCase() === email.toLowerCase() ? cached : {};
          const remote = await loadOwnCandidateProfile(user.id);
          if (!active) return;
          const source = remote?.payload || ownCache;
          const restored = normalizePersonalDetails({
            ...source,
            fullName:
              source.fullName ||
              String(user.user_metadata?.full_name || user.user_metadata?.name || ""),
            email,
          });
          if (remote?.photo_data?.startsWith("data:image/")) {
            try {
              const photoFile = dataUrlToFile(remote.photo_data, "profile-photo");
              if (photoFile) {
                await storeProfilePhoto(email, photoFile);
              }
            } catch {
              // Photo still renders from remote.photo_data even if local IndexedDB caching fails.
            }
          }
          if (!active) return;
          localStorage.setItem("hrwala-candidate-draft", JSON.stringify(restored));
          setDraft(restored);
          setSavedProfile(restored);
          setAcademics(readAcademics(restored));
          setCertifications(readAcademics({ academics: restored.certifications || "" }));
          setProfessionEntries(readProfessions(restored));
          setExperiences(readExperiences(restored));
          setExpertiseEntries(readEditableExpertise(restored));
          setSkillEntries(readSkills(restored));
          if (remote?.photo_data) setPhotoUrl(remote.photo_data);
          const complete = restored.profileComplete === "true";
          setShowProfile(complete);
          sessionStorage.removeItem("hrwala-profile-mode");
          if (!ownCache.email && !complete) {
            sessionStorage.removeItem("hrwala-onboarding-step");
            setStep(0);
          }
          if (complete && !remote?.payload?.profileComplete) {
            const photo = await loadProfilePhoto(email);
            await syncCandidateProfileToDirectory(
              restored,
              photo ? await profilePhotoUrl(photo) : "",
            );
          }
          if (!active) return;
          setProfileReady(true);
          window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
        } catch (error) {
          if (active) {
            const msg =
              error instanceof Error && !/failed to fetch/i.test(error.message)
                ? error.message
                : "Unable to load your profile right now. Please check your connection and try again.";
            setProfileLoadError(msg);
          }
        }
        return;
      }
      if (hasStoredAuthSession()) return;
      history.replaceState({}, "", "/login?intent=find");
      window.setTimeout(() => window.dispatchEvent(new PopStateEvent("popstate")), 0);
    });
    return () => {
      active = false;
    };
  }, []);
  const [draft, setDraft] = useState<Draft>(stored);
  useEffect(() => {
    let active = true;
    setVideoUrl("");
    setVideoName("");
    void supabase.auth
      .getSession()
      .then(({ data: { session } }) =>
        session?.user.email ? loadProfileVideo(session.user.email) : undefined,
      )
      .then((video) => {
        if (!active || !video) return;
        if (videoObjectUrl.current) URL.revokeObjectURL(videoObjectUrl.current);
        videoObjectUrl.current = "";
        setVideoUrl(video.url);
        setVideoName(video.name);
        setVideoNotice("");
      })
      .catch((error) => {
        if (active)
          setVideoNotice(
            error instanceof Error
              ? error.message
              : "Your saved video could not be loaded. Please try again.",
          );
      });
    const refresh = window.setInterval(
      () => {
        if (draft.email)
          void loadProfileVideo(draft.email)
            .then((video) => {
              if (active) {
                setVideoUrl(video?.url || "");
                setVideoName(video?.name || "");
              }
            })
            .catch(() => {});
      },
      45 * 60 * 1000,
    );
    return () => {
      active = false;
      window.clearInterval(refresh);
      if (videoObjectUrl.current) URL.revokeObjectURL(videoObjectUrl.current);
      videoObjectUrl.current = "";
    };
  }, [draft.email]);
  const [academics, setAcademics] = useState<Academic[]>(() => readAcademics(stored));
  const [certifications, setCertifications] = useState<Academic[]>(() =>
    readAcademics({
      academics: stored.certifications || "",
      degree: stored.certification || "",
      fieldOfStudy: stored.certificationField || "",
      institution: stored.certificationProvider || "",
      graduationYear: stored.certificationYear || "",
    }),
  );
  const [professionEntries, setProfessionEntries] = useState<ProfessionEntry[]>(() =>
    readProfessions(stored),
  );
  const [saveNotice, setSaveNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [personalValidationAttempted, setPersonalValidationAttempted] = useState(false);
  const profileSaveInFlight = useRef(false);
  const [skillEntries, setSkillEntries] = useState<SkillEntry[]>(() => readSkills(stored));
  const [expertiseEntries, setExpertiseEntries] = useState<Expertise[]>(() =>
    readEditableExpertise(stored),
  );
  const [experiences, setExperiences] = useState<Experience[]>(() => readExperiences(stored));
  const cvSections = readCvSections(draft);
  const hasCvDetails = cvSections.length > 0 || Boolean(draft.cvSections);
  const steps: readonly string[] = [...baseSteps, ...(hasCvDetails ? ["From Your CV"] : [])];
  function updateCvSections(sections: CvSection[]) {
    setDraft((current) => ({ ...current, cvSections: JSON.stringify(sections) }));
  }
  const [expandedEntries, setExpandedEntries] = useState<Record<number, number>>({});
  const [step, setStep] = useState(() => {
    const saved = Number(sessionStorage.getItem("hrwala-onboarding-step"));
    if (!Number.isInteger(saved) || saved < 0) return 0;
    return Math.min(saved, steps.length - 1);
  });
  const isCompactEntry = (index: number, length: number) =>
    index !== (expandedEntries[step] ?? length - 1);
  const finishEditingEntry = () => {
    const error = validateStepData(step);
    if (error) {
      setSaveNotice(error);
      return;
    }
    setSaveNotice("");
    setExpandedEntries((current) => ({ ...current, [step]: -1 }));
  };
  const editEntry = (index: number) => {
    setExpandedEntries((current) => ({ ...current, [step]: index }));
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const entry = document.querySelector(".dashboard-step-content .dashboard-academic-entries")
          ?.children[index] as HTMLElement | undefined;
        if (!entry) return;
        entry.scrollIntoView({ block: "start", behavior: "smooth" });
        entry
          .querySelector<HTMLElement>("input:not([type=hidden]):not([readonly])")
          ?.focus({ preventScroll: true });
      }),
    );
  };
  useEffect(() => {
    const lengths: Record<number, number> = {
      1: experiences.length,
      2: academics.length,
      3: certifications.length,
      4: skillEntries.length,
      5: expertiseEntries.length,
    };
    const sections = step === 1 ? [1, 5] : [step];
    setExpandedEntries((current) => {
      let next = current;
      for (const section of sections) {
        const length = lengths[section];
        const active = current[section];
        if (length && active !== undefined && active >= length) {
          next = { ...next, [section]: length - 1 };
        }
      }
      return next;
    });
  }, [
    step,
    academics.length,
    certifications.length,
    experiences.length,
    expertiseEntries.length,
    skillEntries.length,
    professionEntries.length,
    expandedEntries,
  ]);

  useEffect(() => {
    let active = true;
    setPhotoUrl("");
    setPhotoSourceUrl("");
    setPhotoSourceFile(null);
    if (draft.email)
      void loadProfilePhoto(`profile-original:${draft.email}`)
        .then((blob) => (blob ? profilePhotoUrl(blob) : ""))
        .then((url) => {
          if (active) setPhotoSourceUrl(url);
        })
        .catch(() => {});
    if (draft.email)
      void loadProfilePhoto(draft.email)
        .then((photo) => (photo ? profilePhotoUrl(photo) : ""))
        .then((url) => {
          if (active) setPhotoUrl(url);
        })
        .catch(() => {
          /* Profile text remains available if local photo storage is unavailable. */
        });
    return () => {
      active = false;
    };
  }, [draft.email]);

  useLayoutEffect(() => {
    const nav = sidebarNavRef.current;
    const indicator = sidebarIndicatorRef.current;
    if (!nav || !indicator || window.innerWidth <= 800) return;
    const active = nav.querySelector<HTMLButtonElement>('button[aria-current="page"]');
    if (!active) return;
    const update = () => {
      const firstPosition = indicator.dataset.positioned !== "true";
      if (firstPosition) indicator.style.transition = "none";
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.height = `${active.offsetHeight}px`;
      indicator.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
      indicator.style.visibility = "visible";
      if (firstPosition) {
        indicator.getBoundingClientRect();
        indicator.dataset.positioned = "true";
        indicator.style.transition = "";
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [activeSection]);

  const personalErrors = candidatePersonalErrors(draft, photoUrl);
  const fieldErrors = personalValidationAttempted ? personalErrors : {};
  useLayoutEffect(() => {
    document
      .querySelectorAll<HTMLElement>(".dashboard-profile [data-profile-field]")
      .forEach((field) => {
        const name = field.dataset.profileField || "";
        const error = fieldErrors[name];
        field
          .querySelectorAll<HTMLElement>("input:not([type=hidden]), select, textarea, button")
          .forEach((control) => {
            if (error) {
              control.setAttribute("aria-invalid", "true");
              control.setAttribute("aria-describedby", `candidate-error-${name}`);
            } else {
              control.removeAttribute("aria-invalid");
              if (control.getAttribute("aria-describedby") === `candidate-error-${name}`)
                control.removeAttribute("aria-describedby");
            }
          });
      });
  }, [personalValidationAttempted, draft, photoUrl, step]);

  function indicateStepError(stepIndex: number, error: string) {
    if (stepIndex !== 0) {
      setSaveNotice(error);
      return;
    }
    setPersonalValidationAttempted(true);
    setSaveNotice("");
    setPhotoNotice("");
    const first = Object.keys(personalErrors)[0];
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const field = document.querySelector<HTMLElement>(`[data-profile-field="${first}"]`);
        field?.scrollIntoView({ block: "center", behavior: "smooth" });
        field
          ?.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea, button")
          ?.focus({ preventScroll: true });
      }),
    );
  }

  function validateStepData(stepIndex: number): string | null {
    if (stepIndex === 0) return Object.values(personalErrors)[0] || null;
    if (stepIndex === 1) {
      if (
        experiences.some(
          (entry) => entry.from && entry.to && entry.to !== "Present" && entry.to < entry.from,
        )
      ) {
        return "Experience end date must be on or after the start date.";
      }
      for (let idx = 0; idx < experiences.length; idx++) {
        const entry = expertiseEntries[idx];
        const rawResp = entry
          ? [entry.responsibility, entry.details].filter(Boolean).join("\n")
          : "";
        const respLen = richTextToPlainText(rawResp).length;
        if (respLen > RESPONSIBILITIES_MAX_CHARS) {
          const excess = respLen - RESPONSIBILITIES_MAX_CHARS;
          return `Responsibilities exceed ${RESPONSIBILITIES_MAX_CHARS} characters. Please remove ${excess} ${excess === 1 ? "character" : "characters"}.`;
        }
      }
    }
    return null;
  }

  let firstIncompleteStep = 0;
  while (firstIncompleteStep < steps.length && validateStepData(firstIncompleteStep) === null) {
    firstIncompleteStep++;
  }

  async function updateStep(
    event?: FormEvent<HTMLFormElement>,
    options: { allowIncomplete?: boolean; navigateTo?: number } = {},
  ) {
    event?.preventDefault();
    if (profileSaveInFlight.current || photoBusy || videoBusy) return;
    const locationError = cityError(draft.city || "") || cityError(draft.address2 || "");
    if (locationError && !options.allowIncomplete) {
      setStep(0);
      indicateStepError(0, locationError);
      return;
    }
    const stepError = options.allowIncomplete ? null : validateStepData(step);
    if (stepError) {
      indicateStepError(step, stepError);
      return;
    }

    if (!options.allowIncomplete && (isEditingProfile || step === steps.length - 1)) {
      for (let i = 0; i < steps.length; i++) {
        const missing = validateStepData(i);
        if (missing) {
          setStep(i);
          sessionStorage.setItem("hrwala-onboarding-step", String(i));
          indicateStepError(i, missing);
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
      }
    }

    const snapshot = normalizePersonalDetails({
      ...draft,
      profileComplete:
        !options.allowIncomplete && (isEditingProfile || step === steps.length - 1)
          ? "true"
          : draft.profileComplete || "",
      academics: JSON.stringify(academics),
      certifications: JSON.stringify(certifications),
      experiences: JSON.stringify(experiences),
      expertiseEntries: JSON.stringify(expertiseEntries),
      skillEntries: JSON.stringify(skillEntries),
      professionEntries: JSON.stringify(professionEntries),
    });
    let resolvedPhotoUrl = photoUrl;
    profileSaveInFlight.current = true;
    setSaving(true);
    try {
      if (pendingPhotoFile && snapshot.email) {
        setPhotoBusy(true);
        await storeProfilePhoto(snapshot.email, pendingPhotoFile).catch(() => {});
        if (photoSourceFile)
          await storeProfilePhoto(`profile-original:${snapshot.email}`, photoSourceFile).catch(
            () => {},
          );
        resolvedPhotoUrl = await profilePhotoUrl(pendingPhotoFile);
        setPhotoUrl(resolvedPhotoUrl);
        setPendingPhotoFile(null);
      }
      try {
        localStorage.setItem("hrwala-candidate-draft", JSON.stringify(snapshot));
      } catch {
        /* The cloud save below is authoritative; caching is optional. */
      }
    } catch {
      setSaveNotice(
        "Your changes could not be saved. Please free up browser storage and try again.",
      );
      profileSaveInFlight.current = false;
      setSaving(false);
      return;
    } finally {
      setPhotoBusy(false);
    }
    setSavedProfile(snapshot);
    setDraft(snapshot);
    try {
      await syncCandidateProfileToDirectory(snapshot, resolvedPhotoUrl);
      if (step === 0 && snapshot.whatsapp !== savedProfile.whatsapp)
        await syncProfileWhatsAppToAlerts(snapshot.whatsapp || "");
    } catch (error) {
      setSaveNotice(
        error instanceof Error
          ? error.message
          : "Unable to save your profile online. Please try again.",
      );
      profileSaveInFlight.current = false;
      setSaving(false);
      return;
    }
    profileSaveInFlight.current = false;
    setSaving(false);
    if (options.navigateTo !== undefined || (!isEditingProfile && step < steps.length - 1)) {
      const nextStep = options.navigateTo ?? step + 1;
      setSaveNotice("");
      setStep(nextStep);
      sessionStorage.setItem("hrwala-onboarding-step", String(nextStep));
    } else {
      window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
      sessionStorage.removeItem("hrwala-profile-mode");
      history.replaceState(
        { ...history.state, hrwalaProfileEdit: false },
        "",
        window.location.href,
      );
      setShowProfile(true);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function viewProfile() {
    if (savedProfile.profileComplete !== "true") return;
    sessionStorage.removeItem("hrwala-profile-mode");
    history.replaceState({ ...history.state, hrwalaProfileEdit: false }, "", window.location.href);
    setShowProfile(true);
    if (mobileMenu.current) mobileMenu.current.open = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editProfile() {
    history.replaceState({ ...history.state, hrwalaProfileEdit: false }, "", window.location.href);
    history.pushState({ ...history.state, hrwalaProfileEdit: true }, "", window.location.href);
    sessionStorage.setItem("hrwala-profile-mode", "edit");
    setShowProfile(false);
    selectStep(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadProfilePhoto(file: File | undefined) {
    if (!file) return;
    setPhotoNotice("");
    if (!file.type.startsWith("image/") || file.size > 4 * 1024 * 1024) {
      setPhotoNotice("Choose an image no larger than 4 MB.");
      return;
    }
    if (!draft.email) {
      setPhotoNotice("Enter your email address before uploading a picture.");
      return;
    }
    setPhotoBusy(true);
    try {
      const squareFile = await normalizeSquareImage(file);
      setPhotoSourceFile(file);
      setPhotoSourceUrl(await profilePhotoUrl(file));
      const nextUrl = await profilePhotoUrl(squareFile);
      setPhotoUrl(nextUrl);
      setPendingPhotoFile(squareFile);
      if (draft.profileComplete === "true") {
        void syncCandidateProfileToDirectory(draft, nextUrl).catch(() =>
          setPhotoNotice("Your picture could not be synced online. Please try again."),
        );
      }
    } catch {
      setPhotoNotice("Your picture could not be loaded. Please try again.");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function deleteProfileVideo() {
    if (videoBusy) return;
    setVideoNotice("");
    setVideoOperation("deleting");
    try {
      await removeProfileVideo(draft.email);
      if (videoObjectUrl.current) URL.revokeObjectURL(videoObjectUrl.current);
      videoObjectUrl.current = "";
      setVideoUrl("");
      setVideoName("");
    } catch (error) {
      setVideoNotice(
        error instanceof Error
          ? error.message
          : "Your video could not be removed. Please try again.",
      );
    } finally {
      setVideoOperation(null);
    }
  }

  async function uploadProfileVideo(file?: File) {
    if (!file || videoBusy) return;
    setVideoNotice("");
    if (!draft.email) {
      setVideoNotice("Enter your email address before uploading a video.");
      return;
    }
    setVideoOperation("uploading");
    try {
      await storeProfileVideo(draft.email, file);
      if (videoObjectUrl.current) URL.revokeObjectURL(videoObjectUrl.current);
      videoObjectUrl.current = URL.createObjectURL(file);
      setVideoUrl(videoObjectUrl.current);
      setVideoName(file.name);
    } catch (error) {
      setVideoNotice(
        error instanceof Error ? error.message : "Your video could not be saved. Please try again.",
      );
    } finally {
      setVideoOperation(null);
    }
  }

  async function selectStep(index: number) {
    if (index < 0 || index >= steps.length || index === step) return;
    const error = validateStepData(step);
    if (error) {
      indicateStepError(step, error);
      return;
    }
    await updateStep(undefined, { allowIncomplete: true, navigateTo: index });
  }

  function input(name: string, label: string, type = "text", placeholder = "") {
    const field = renderProfileInput(name, label, type, placeholder);
    const error = fieldErrors[name];
    return cloneElement(
      field,
      {
        className: `dashboard-field${error ? " has-field-error" : ""}`,
        "data-profile-field": name,
      },
      field.props.children,
      error ? (
        <small id={`candidate-error-${name}`} className="dashboard-field-error" role="alert">
          {error}
        </small>
      ) : null,
    );
  }

  function renderProfileInput(name: string, label: string, type = "text", placeholder = "") {
    if (name === "city")
      return (
        <label className="dashboard-field">
          <span>{label}</span>
          <SearchableSelect
            name="city"
            label={label}
            value={draft.city || ""}
            options={profileCities}
            placeholder="Select or type city"
            required
            customLabel="city"
            onChange={(value) => setDraft((current) => ({ ...current, city: value }))}
          />
          {!fieldErrors.city && cityError(draft.city || "") && (
            <small role="alert" style={{ color: "#c62828" }}>
              {cityError(draft.city || "")}
            </small>
          )}
        </label>
      );
    if (name === "address2")
      return (
        <label className="dashboard-field">
          <span>{label}</span>
          <SearchableSelect
            name="address2"
            label={label}
            value={draft.address2 || ""}
            options={profileCities}
            placeholder="Select or type city 2"
            customLabel="city 2"
            onChange={(value) => setDraft((current) => ({ ...current, address2: value }))}
          />
          {!fieldErrors.address2 && cityError(draft.address2 || "") && (
            <small role="alert" style={{ color: "#c62828" }}>
              {cityError(draft.address2 || "")}
            </small>
          )}
        </label>
      );
    if (name === "gender")
      return (
        <label className="dashboard-field">
          <span>{label}</span>
          <SearchableSelect
            name="gender"
            label="Gender"
            value={draft.gender || ""}
            options={["Male", "Female", "Prefer not to say"]}
            placeholder="Select or type gender"
            required
            customLabel="gender"
            onChange={(value) => setDraft((current) => ({ ...current, gender: value }))}
          />
        </label>
      );
    if (name === "maritalStatus")
      return (
        <label className="dashboard-field">
          <span>{label}</span>
          <SearchableSelect
            name="maritalStatus"
            label="Marital Status"
            value={draft.maritalStatus || ""}
            options={maritalStatusOptions}
            placeholder="Select or type marital status"
            customLabel="marital status"
            onChange={(value) => setDraft((current) => ({ ...current, maritalStatus: value }))}
          />
        </label>
      );
    if (name === "dependents")
      return (
        <label className="dashboard-field">
          <span>{label}</span>
          <input
            name="dependents"
            type="text"
            inputMode="numeric"
            maxLength={2}
            value={draft.dependents || ""}
            placeholder={placeholder || "Enter number of dependents"}
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, "").slice(0, 2);
              setDraft((current) => ({ ...current, dependents: digits }));
            }}
          />
        </label>
      );
    if (name === "whatsapp")
      return (
        <label className="dashboard-field">
          <span>{label}</span>
          <InternationalPhoneInput
            name="whatsapp"
            value={draft.whatsapp || ""}
            country={countryCodeForPhone(
              draft.whatsapp || "",
              draft.whatsappCountry || draft.country || "PK",
            )}
            required
            placeholder="+92 300 1234567"
            onChange={(value, country) =>
              setDraft((current) => ({ ...current, whatsapp: value, whatsappCountry: country }))
            }
          />
        </label>
      );
    if (name === "contact")
      return (
        <label className="dashboard-field">
          <span>{label}</span>
          <InternationalPhoneInput
            name="contact"
            value={draft.contact || ""}
            country={countryCodeForPhone(
              draft.contact || "",
              draft.contactCountry || draft.country || "PK",
            )}
            required
            placeholder="+92 300 1234567"
            onChange={(value, country) =>
              setDraft((current) => ({ ...current, contact: value, contactCountry: country }))
            }
          />
        </label>
      );
    const phone = name === "contact",
      cnic = name === "cnic",
      dob = name === "dob",
      age = name === "age";
    if (dob)
      return (
        <label className="dashboard-field">
          <span>{label}</span>
          <ThemeDatePicker
            name={name}
            label={label}
            value={draft.dob || ""}
            min="1900-01-01"
            max={localToday()}
            required
            onChange={(value) => setDraft((current) => ({ ...current, dob: value }))}
          />
        </label>
      );
    return (
      <label className="dashboard-field">
        <span>{label}</span>
        <input
          name={name}
          type={dob ? "date" : type}
          value={age ? ageFromBirthDate(draft.dob || "") : draft[name] || ""}
          placeholder={age ? "Calculated from date of birth" : placeholder}
          inputMode={phone || cnic ? "numeric" : undefined}
          maxLength={phone ? 16 : cnic ? 15 : undefined}
          pattern={phone ? "[0-9]{4} [0-9]{7}" : cnic ? "[0-9]{5}-[0-9]{7}-[0-9]" : undefined}
          title={
            phone
              ? "Enter an 11-digit phone number."
              : cnic
                ? "Enter your 13-digit CNIC."
                : undefined
          }
          min={dob ? "1900-01-01" : undefined}
          max={dob ? localToday() : undefined}
          readOnly={age}
          required={!age && !cnic}
          onKeyDown={(event) => {
            if (!phone && !cnic) return;
            const field = event.currentTarget,
              start = field.selectionStart;
            if (
              event.key === "Backspace" &&
              start &&
              start === field.selectionEnd &&
              /[ -]/.test(field.value[start - 1])
            ) {
              field.setSelectionRange(Math.max(0, start - 2), start);
            }
          }}
          onChange={(event) => {
            const field = event.currentTarget,
              raw = field.value;
            const caret = field.selectionStart;
            const digitsBefore = caret === null ? 0 : raw.slice(0, caret).replace(/\D/g, "").length;
            const value = cnic ? formatCNIC(raw) : raw;
            setDraft((current) => ({
              ...current,
              [name]: value,
              ...(dob ? { age: ageFromBirthDate(value) } : {}),
            }));
            if ((phone || cnic) && caret !== null)
              requestAnimationFrame(() => {
                let position = 0,
                  digits = 0;
                while (position < value.length && digits < digitsBefore) {
                  if (/\d/.test(value[position])) digits++;
                  position++;
                }
                if (document.activeElement === field) field.setSelectionRange(position, position);
              });
          }}
        />
      </label>
    );
  }

  return (
    <div
      className={`candidate-dashboard${activeSection === 1 ? " is-cv" : activeSection === 2 ? " is-jobs" : activeSection === 3 ? " is-messages" : ""}${showProfile ? " is-profile-summary" : ""}`}
      data-dashboard-section={
        activeSection === 10
          ? "notifications"
          : activeSection === 1
            ? "cv"
            : activeSection === 2
              ? "jobs"
              : activeSection === 3
                ? "messages"
                : activeSection === 4
                  ? "settings"
                  : activeSection === 5
                    ? "privacy"
                    : activeSection === 6
                      ? "feedback"
                      : activeSection === 7
                        ? "help"
                        : activeSection === 8
                          ? "communities"
                          : activeSection === 9
                            ? "connections"
                            : "profile"
      }
    >
      <div className="design-page dashboard-shared-header">
        <SiteHeader logoSrc={`${assets}dashboard-logo.png`} />
      </div>

      <main className="dashboard-shell">
        <aside className="dashboard-sidebar">
          <div className="dashboard-sidebar-heading">
            <h1>My Dashboard</h1>
          </div>
          <details className="dashboard-mobile-navigation" ref={mobileMenu}>
            <summary>
              <span className="dashboard-menu-current">
                <strong>{activeSection === -1 ? "Dashboard" : sidebarItems[activeSection]}</strong>
              </span>
              <svg
                className="dashboard-menu-chevron"
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <div className="dashboard-menu-panel">
              {sidebarOrder.map((index) => {
                const item = sidebarItems[index];
                const isLocked = !isProfileComplete && index > 0 && index < 4;
                const hasDot =
                  (index === 10 && teamNotifications.unread) ||
                  (index === 2 && jobsUnread) ||
                  (index === 3 && messagesUnread) ||
                  (index === 7 && helpUnread);
                return (
                  <button
                    key={item}
                    type="button"
                    disabled={isLocked}
                    title={isLocked ? "Complete Create Profile to unlock" : item}
                    aria-label={item}
                    className={index === activeSection ? "is-active" : ""}
                    aria-current={index === activeSection ? "page" : undefined}
                    onClick={() => selectSection(index)}
                  >
                    <span className="dashboard-nav-label">
                      <DashboardNavIcon item={item} />
                      <span>{item}</span>
                      {hasDot && <span className="dashboard-nav-dot" aria-label="New activity" />}
                    </span>
                    {index === activeSection ? (
                      <span className="dashboard-menu-check" aria-hidden="true">
                        &#10003;
                      </span>
                    ) : isLocked ? (
                      <svg
                        className="dashboard-lock-icon"
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      >
                        <rect x="3.5" y="7" width="9" height="7" rx="1.5" />
                        <path d="M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7" />
                      </svg>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </details>
          <nav id="candidate-sidebar-nav" aria-label="Dashboard navigation" ref={sidebarNavRef}>
            <span
              className="dashboard-sidebar-indicator"
              ref={sidebarIndicatorRef}
              aria-hidden="true"
            />
            {sidebarOrder.map((index) => {
              const item = sidebarItems[index];
              const isLocked = !isProfileComplete && index > 0 && index < 4;
              const hasDot =
                (index === 10 && teamNotifications.unread) ||
                (index === 2 && jobsUnread) ||
                (index === 3 && messagesUnread) ||
                (index === 7 && helpUnread);
              return (
                <button
                  key={item}
                  type="button"
                  className={index === activeSection ? "is-active" : ""}
                  aria-current={index === activeSection ? "page" : undefined}
                  disabled={isLocked}
                  title={isLocked ? "Complete Create Profile to unlock" : item}
                  aria-label={item}
                  onClick={!isLocked ? () => selectSection(index) : undefined}
                >
                  <span className="dashboard-nav-label">
                    <DashboardNavIcon item={item} />
                    <span>{item}</span>
                    {hasDot && <span className="dashboard-nav-dot" aria-label="New activity" />}
                  </span>
                  {isLocked ? (
                    <svg
                      className="dashboard-lock-icon"
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    >
                      <rect x="3.5" y="7" width="9" height="7" rx="1.5" />
                      <path d="M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7" />
                    </svg>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="dashboard-content-transition" data-section={activeSection}>
          <CandidateLocationNotice />
          <div
            className={`dashboard-content-panel${activeSection === 0 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 0}
            inert={activeSection !== 0}
          >
            {!profileReady ? (
              <section className="dashboard-profile" aria-busy={!profileLoadError}>
                {profileLoadError ? (
                  <p role="alert">{profileLoadError}</p>
                ) : (
                  <div className="profile-loading-placeholder" aria-label="Profile" />
                )}
                {profileLoadError && (
                  <button type="button" onClick={() => window.location.reload()}>
                    Try again
                  </button>
                )}
              </section>
            ) : showProfile ? (
              <CandidateProfile
                draft={savedProfile}
                photoUrl={photoUrl}
                videoUrl={videoUrl}
                onEdit={editProfile}
                academics={readAcademics(savedProfile).map((row) => [
                  row.degree,
                  row.fieldOfStudy,
                  row.institution,
                  row.completionYear,
                ])}
                certifications={readAcademics({ academics: savedProfile.certifications || "" }).map(
                  (row) => [row.degree, row.fieldOfStudy, row.institution, row.completionYear],
                )}
                professions={readProfessions(savedProfile)
                  .filter((row) => Object.values(row).some((value) => value.trim()))
                  .map((row) => [row.profession, row.sector, row.experience])}
                experiences={readExperiences(savedProfile)
                  .filter((row) => Object.values(row).some((value) => value.trim()))
                  .map((row) => [
                    row.designation,
                    row.organization,
                    row.city,
                    formatProfileMonth(row.from),
                    formatProfileMonth(row.to),
                    experiencePeriod(row.from, row.to),
                    row.expertise,
                    row.country || "",
                  ])}
                expertise={readExpertise(savedProfile).map((row) => [
                  row.responsibility,
                  row.details,
                ])}
                skills={readSkills(savedProfile).map((row) => [
                  row.skill,
                  row.tools,
                  row.level,
                  row.practiced,
                  row.company,
                ])}
              />
            ) : (
              <section className="dashboard-profile">
                <h2>
                  {sessionStorage.getItem("hrwala-profile-mode") === "edit"
                    ? "Edit Profile"
                    : "Create Profile"}
                </h2>
                <form
                  className={`dashboard-step-form${step >= 1 && step < steps.length ? " is-academics" : ""}`}
                  onSubmit={updateStep}
                  noValidate
                >
                  <div
                    className={`dashboard-steps${hasCvDetails ? " has-cv-details" : ""}`}
                    role="tablist"
                    aria-label="Profile setup steps"
                  >
                    {steps.map((name, index) => {
                      const stepCompleted = index < firstIncompleteStep && index !== step;
                      return (
                        <button
                          key={name}
                          type="button"
                          role="tab"
                          aria-selected={index === step}
                          className={`${index === step ? "is-active" : ""}${stepCompleted ? " is-complete" : ""}`}
                          disabled={saving || photoBusy || videoBusy}
                          onClick={() => selectStep(index)}
                        >
                          {name}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    className="dashboard-step-content"
                    key={step}
                    inert={saving}
                    aria-busy={saving}
                  >
                    {step === 0 ? (
                      <div className="dashboard-personal-layout">
                        <div className="dashboard-fields">
                          {input("fullName", "Full name", "text", "Enter your full name")}
                          {input("contact", "Contact #", "tel", "Enter your phone number")}
                          {input("whatsapp", "WhatsApp number", "tel", "+923001234567")}
                          {input("email", "Email address", "email", "Enter your email address")}
                          <label className="dashboard-field">
                            <span>Country</span>
                            <CountrySelect
                              name="country"
                              value={draft.country || ""}
                              onChange={(country) =>
                                setDraft((current) => ({ ...current, country }))
                              }
                            />
                          </label>
                          {input("city", "City", "text", "Select or type city")}
                          <label className="dashboard-field">
                            <span>Country 2</span>
                            <CountrySelect
                              name="country2"
                              value={draft.country2 || ""}
                              onChange={(country2) =>
                                setDraft((current) => ({ ...current, country2 }))
                              }
                            />
                          </label>
                          {input("address2", "City 2", "text", "Select or type city 2")}
                          {input("cnic", "CNIC", "text", "Enter CNIC (XXXXX-XXXXXXX-X)")}
                          {input("gender", "Gender", "text", "Enter your gender")}
                          {input("dob", "Date of Birth", "text", "DD/MM/YYYY")}
                          {input("age", "Age", "number", "Enter your age")}
                          {input(
                            "maritalStatus",
                            "Marital Status",
                            "text",
                            "Select or type marital status",
                          )}
                          {input("dependents", "Number of Dependents", "text", "e.g. 0, 1, 2")}
                        </div>

                        <div className="dashboard-uploads">
                          <div className="dashboard-photo-control">
                            <label
                              data-profile-field="profilePicture"
                              className={`dashboard-upload${photoUrl ? " has-photo" : ""}${fieldErrors.profilePicture ? " has-field-error" : ""}`}
                            >
                              <input
                                type="file"
                                name="profilePicture"
                                accept="image/*"
                                disabled={photoBusy}
                                onChange={(event) => {
                                  const file = event.target.files?.[0];
                                  event.target.value = "";
                                  void uploadProfilePhoto(file);
                                }}
                              />
                              {photoUrl ? (
                                <>
                                  <img
                                    className="dashboard-upload-preview"
                                    src={photoUrl}
                                    alt="Your profile picture"
                                  />
                                  <span className="dashboard-photo-status">
                                    <span aria-hidden="true">✓</span> Uploaded
                                  </span>
                                  <strong className="dashboard-photo-change">Change</strong>
                                </>
                              ) : (
                                <>
                                  <span className="dashboard-upload-icon" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" fill="none">
                                      <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4.5" />
                                    </svg>
                                  </span>
                                  <strong>
                                    {photoBusy ? "Saving picture..." : "Upload Picture"}
                                  </strong>
                                  <span>Required · Max upload size: 4 MB</span>
                                </>
                              )}
                            </label>
                            {fieldErrors.profilePicture && (
                              <small
                                id="candidate-error-profilePicture"
                                className="dashboard-field-error"
                                role="alert"
                              >
                                {fieldErrors.profilePicture}
                              </small>
                            )}
                            {photoUrl && (
                              <button
                                type="button"
                                className="dashboard-photo-edit"
                                onClick={() => setPhotoEditorOpen(true)}
                              >
                                Edit crop
                              </button>
                            )}
                            {photoEditorOpen && photoUrl && (
                              <SquareImageEditor
                                src={photoSourceUrl || photoUrl}
                                name="profile-picture"
                                onClose={() => setPhotoEditorOpen(false)}
                                onSave={async (file) => {
                                  const nextUrl = await profilePhotoUrl(file);
                                  setPhotoUrl(nextUrl);
                                  setPendingPhotoFile(file);
                                  if (draft.profileComplete === "true")
                                    await syncCandidateProfileToDirectory(draft, nextUrl);
                                  setPhotoNotice("");
                                }}
                              />
                            )}
                          </div>
                          <label className={`dashboard-upload${videoUrl ? " is-uploaded" : ""}`}>
                            {videoUrl && (
                              <button
                                type="button"
                                className="dashboard-video-remove"
                                aria-label="Remove uploaded video"
                                title="Remove video"
                                disabled={videoBusy}
                                onClick={(event) => {
                                  event.preventDefault();
                                  event.stopPropagation();
                                  void deleteProfileVideo();
                                }}
                              >
                                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                                  <path
                                    d="m4 4 8 8M12 4l-8 8"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              </button>
                            )}
                            <input
                              type="file"
                              name="profileVideo"
                              accept="video/*"
                              disabled={videoBusy}
                              onChange={(event) => {
                                const file = event.target.files?.[0];
                                event.target.value = "";
                                void uploadProfileVideo(file);
                              }}
                            />
                            <span className="dashboard-video-success" hidden={!videoUrl}>
                              <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                              >
                                <path
                                  d="m5 12 4 4L19 6"
                                  stroke="white"
                                  strokeWidth="3"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </span>
                            {!videoUrl && (
                              <img
                                src={`${assets}dashboard-video-upload.svg`}
                                alt=""
                                width="22"
                                height="22"
                              />
                            )}
                            <strong role="status">
                              {videoOperation === "uploading"
                                ? "Uploading video..."
                                : videoOperation === "deleting"
                                  ? "Deleting video..."
                                  : videoUrl
                                    ? "Video uploaded"
                                    : "Upload Video"}
                            </strong>
                            <span className="dashboard-video-filename">
                              {videoUrl ? videoName : "Max upload size: 40 MB"}
                            </span>
                            <small>{videoUrl ? "Click to change" : ""}</small>
                          </label>
                        </div>
                      </div>
                    ) : step === 2 ? (
                      <div
                        className="dashboard-academics dashboard-qualifications"
                        data-node-id="694:848"
                      >
                        <div className="dashboard-academic-entries">
                          {academics.map((academic, index) => (
                            <div
                              className={`dashboard-academic-entry${isCompactEntry(index, academics.length) ? " is-compact" : ""}`}
                              key={index}
                            >
                              {(index > 0 || index < academics.length - 1) && (
                                <div className="dashboard-academic-entry-title">
                                  <h4>Qualification {index + 1}</h4>
                                  <span className="dashboard-entry-actions">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        isCompactEntry(index, academics.length)
                                          ? editEntry(index)
                                          : finishEditingEntry()
                                      }
                                    >
                                      {isCompactEntry(index, academics.length) ? "Edit" : "Save"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setAcademics((current) =>
                                          current.filter((_, row) => row !== index),
                                        )
                                      }
                                      aria-label={`Remove qualification ${index + 1}`}
                                    >
                                      Remove
                                    </button>
                                  </span>
                                </div>
                              )}
                              <div className="dashboard-academic-fields">
                                <label className="dashboard-field">
                                  <span>Degree</span>
                                  <SearchableSelect
                                    name={`academics[${index}].degree`}
                                    label="Degree"
                                    value={academic.degree}
                                    options={degreeOptions}
                                    placeholder="Select or type degree"
                                    customLabel="degree"
                                    onChange={(value) =>
                                      setAcademics((current) =>
                                        current.map((entry, row) =>
                                          row === index ? { ...entry, degree: value } : entry,
                                        ),
                                      )
                                    }
                                  />
                                </label>
                                <label className="dashboard-field">
                                  <span>Field of Study</span>
                                  <SearchableSelect
                                    name={`academics[${index}].fieldOfStudy`}
                                    label="Field of Study"
                                    value={academic.fieldOfStudy}
                                    options={fieldOfStudyOptions}
                                    placeholder="Select or type field of study"
                                    customLabel="field of study"
                                    onChange={(value) =>
                                      setAcademics((current) =>
                                        current.map((entry, row) =>
                                          row === index ? { ...entry, fieldOfStudy: value } : entry,
                                        ),
                                      )
                                    }
                                  />
                                </label>
                                <label className="dashboard-field">
                                  <span>Institution</span>
                                  <SearchableSelect
                                    name={`academics[${index}].institution`}
                                    label="Institution"
                                    value={academic.institution}
                                    options={institutionOptions}
                                    placeholder="Select or type institution"
                                    grouped={institutionGroups}
                                    onChange={(value) =>
                                      setAcademics((current) =>
                                        current.map((entry, row) =>
                                          row === index ? { ...entry, institution: value } : entry,
                                        ),
                                      )
                                    }
                                  />
                                </label>
                                <label className="dashboard-field">
                                  <span>Completion Year</span>
                                  <ThemeDatePicker
                                    yearOnly
                                    name={`academics[${index}].completionYear`}
                                    label="Completion year"
                                    value={academic.completionYear}
                                    min="1950"
                                    max={String(new Date().getFullYear() + 10)}
                                    onChange={(value) =>
                                      setAcademics((current) =>
                                        current.map((entry, row) =>
                                          row === index
                                            ? { ...entry, completionYear: value }
                                            : entry,
                                        ),
                                      )
                                    }
                                  />
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="dashboard-academic-add">
                          <button
                            type="button"
                            onClick={(event) => {
                              if (!event.currentTarget.form?.reportValidity()) return;
                              const form = event.currentTarget.form;
                              setAcademics((current) => {
                                const next = [...current, emptyAcademic()];
                                setExpandedEntries((entries) => ({
                                  ...entries,
                                  [step]: next.length - 1,
                                }));
                                return next;
                              });
                              requestAnimationFrame(() => {
                                const fields = form?.querySelectorAll<HTMLInputElement>(
                                  ".dashboard-academic-entry:last-child input",
                                );
                                fields?.[0]?.focus();
                              });
                            }}
                          >
                            Add Degree
                          </button>
                        </div>
                      </div>
                    ) : step === 3 ? (
                      <div
                        className="dashboard-academics dashboard-certifications"
                        data-node-id="695:358"
                      >
                        <div className="dashboard-academic-entries">
                          {certifications.map((certificate, index) => (
                            <div
                              className={`dashboard-academic-entry${isCompactEntry(index, certifications.length) ? " is-compact" : ""}`}
                              key={index}
                            >
                              {(index > 0 || index < certifications.length - 1) && (
                                <div className="dashboard-academic-entry-title">
                                  <h4>Qualification {index + 1}</h4>
                                  <span className="dashboard-entry-actions">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        isCompactEntry(index, certifications.length)
                                          ? editEntry(index)
                                          : finishEditingEntry()
                                      }
                                    >
                                      {isCompactEntry(index, certifications.length)
                                        ? "Edit"
                                        : "Save"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setCertifications((current) =>
                                          current.filter((_, row) => row !== index),
                                        )
                                      }
                                      aria-label={`Remove certification ${index + 1}`}
                                    >
                                      Remove
                                    </button>
                                  </span>
                                </div>
                              )}
                              <div className="dashboard-academic-fields">
                                <label className="dashboard-field">
                                  <span>Certification</span>
                                  <SearchableSelect
                                    name={`certifications[${index}].degree`}
                                    label="Certification"
                                    value={certificate.degree}
                                    options={certificateOptions}
                                    placeholder="Select or type certification"
                                    customLabel="certification"
                                    onChange={(value) =>
                                      setCertifications((current) =>
                                        current.map((entry, row) =>
                                          row === index ? { ...entry, degree: value } : entry,
                                        ),
                                      )
                                    }
                                  />
                                </label>
                                <label className="dashboard-field">
                                  <span>Field</span>
                                  <SearchableSelect
                                    name={`certifications[${index}].fieldOfStudy`}
                                    label="Certification field"
                                    value={certificate.fieldOfStudy}
                                    options={fieldOfStudyOptions}
                                    placeholder="Select or type field of study"
                                    customLabel="field of study"
                                    onChange={(value) =>
                                      setCertifications((current) =>
                                        current.map((entry, row) =>
                                          row === index ? { ...entry, fieldOfStudy: value } : entry,
                                        ),
                                      )
                                    }
                                  />
                                </label>
                                <label className="dashboard-field">
                                  <span>Institution</span>
                                  <SearchableSelect
                                    name={`certifications[${index}].institution`}
                                    label="Certification institution"
                                    value={certificate.institution}
                                    options={institutionOptions}
                                    placeholder="Select or type institution"
                                    grouped={institutionGroups}
                                    onChange={(value) =>
                                      setCertifications((current) =>
                                        current.map((entry, row) =>
                                          row === index ? { ...entry, institution: value } : entry,
                                        ),
                                      )
                                    }
                                  />
                                </label>
                                <label className="dashboard-field">
                                  <span>Completion Year</span>
                                  <ThemeDatePicker
                                    yearOnly
                                    name={`certifications[${index}].completionYear`}
                                    label="Certification completion year"
                                    value={certificate.completionYear}
                                    min="1950"
                                    max={String(new Date().getFullYear() + 10)}
                                    onChange={(value) =>
                                      setCertifications((current) =>
                                        current.map((entry, row) =>
                                          row === index
                                            ? { ...entry, completionYear: value }
                                            : entry,
                                        ),
                                      )
                                    }
                                  />
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="dashboard-academic-add">
                          <button
                            type="button"
                            onClick={(event) => {
                              if (!event.currentTarget.form?.reportValidity()) return;
                              const form = event.currentTarget.form;
                              setCertifications((current) => {
                                const next = [...current, emptyAcademic()];
                                setExpandedEntries((entries) => ({
                                  ...entries,
                                  [step]: next.length - 1,
                                }));
                                return next;
                              });
                              requestAnimationFrame(() => {
                                const fields = form?.querySelectorAll<HTMLInputElement>(
                                  ".dashboard-academic-entry:last-child input",
                                );
                                fields?.[0]?.focus();
                              });
                            }}
                          >
                            Add Certification
                          </button>
                        </div>
                      </div>
                    ) : step === 1 ? (
                      <div className="dashboard-experience-section">
                        <div
                          className="dashboard-academics dashboard-experience"
                          data-node-id="695:90"
                        >
                          <div className="dashboard-academic-entries">
                            {experiences.map((experience, index) => {
                              const update = (name: keyof Experience, value: string) =>
                                setExperiences((current) =>
                                  current.map((entry, row) =>
                                    row === index ? { ...entry, [name]: value } : entry,
                                  ),
                                );
                              const isCurrentJob = index === 0 && experience.to === "Present";
                              return (
                                <div
                                  className={`dashboard-academic-entry${isCompactEntry(index, experiences.length) ? " is-compact" : ""}`}
                                  key={index}
                                >
                                  {(index > 0 || index < experiences.length - 1) && (
                                    <div className="dashboard-academic-entry-title">
                                      <h4>Experience {index + 1}</h4>
                                      <span className="dashboard-entry-actions">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            isCompactEntry(index, experiences.length)
                                              ? editEntry(index)
                                              : finishEditingEntry()
                                          }
                                        >
                                          {isCompactEntry(index, experiences.length)
                                            ? "Edit"
                                            : "Save"}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setExperiences((current) =>
                                              current.filter((_, row) => row !== index),
                                            );
                                            setExpertiseEntries((current) =>
                                              current.filter((_, row) => row !== index),
                                            );
                                          }}
                                          aria-label={`Remove experience ${index + 1}`}
                                        >
                                          Remove
                                        </button>
                                      </span>
                                    </div>
                                  )}
                                  <div className="dashboard-academic-fields">
                                    {(
                                      [
                                        ["designation", "Designation", "Enter your job title"],
                                        ["organization", "Organization", "Enter organization name"],
                                        ["country", "Country", "Search country"],
                                        ["city", "City", "Enter city"],
                                      ] as const
                                    ).map(([name, label, placeholder]) => (
                                      <label className="dashboard-field" key={name}>
                                        <span>{label}</span>
                                        {name === "country" ? (
                                          <CountrySelect
                                            name={`experiences[${index}].country`}
                                            value={experience.country || ""}
                                            onChange={(value) => update("country", value)}
                                          />
                                        ) : name === "city" ? (
                                          <SearchableSelect
                                            name={`experiences[${index}].city`}
                                            label="City"
                                            value={experience.city}
                                            options={profileCities}
                                            placeholder="Select or type city"
                                            onChange={(value) => update("city", value)}
                                          />
                                        ) : (
                                          <input
                                            name={`experiences[${index}].${name}`}
                                            value={experience[name]}
                                            placeholder={placeholder}
                                            onChange={(event) => update(name, event.target.value)}
                                          />
                                        )}
                                      </label>
                                    ))}
                                    <div className="dashboard-experience-dates">
                                      <ExperienceDate
                                        key="from"
                                        label="From"
                                        name={`experiences[${index}].from`}
                                        value={experience.from}
                                        readOnly={isCompactEntry(index, experiences.length)}
                                        onChange={(value) => update("from", value)}
                                      />
                                      {isCurrentJob ? (
                                        <label className="dashboard-field dashboard-month-field">
                                          <span>To</span>
                                          <input
                                            name={`experiences[${index}].to`}
                                            value="Present"
                                            readOnly
                                          />
                                        </label>
                                      ) : (
                                        <ExperienceDate
                                          label="To"
                                          name={`experiences[${index}].to`}
                                          value={experience.to}
                                          minimum={experience.from}
                                          readOnly={isCompactEntry(index, experiences.length)}
                                          onChange={(value) => update("to", value)}
                                        />
                                      )}
                                      <div className="dashboard-experience-period-wrap">
                                        <label className="dashboard-field dashboard-experience-period">
                                          <span>Period</span>
                                          <input
                                            name={`experiences[${index}].period`}
                                            value={experiencePeriod(experience.from, experience.to)}
                                            placeholder="Auto-calculated"
                                            readOnly
                                          />
                                        </label>
                                        {index === 0 && (
                                          <label className="dashboard-current-job">
                                            <input
                                              type="checkbox"
                                              name="experiences[0].currentJob"
                                              checked={isCurrentJob}
                                              disabled={isCompactEntry(index, experiences.length)}
                                              onChange={(event) => {
                                                const checked = event.target.checked;
                                                setExperiences((current) =>
                                                  current.map((entry, row) =>
                                                    row === index
                                                      ? setExperienceCurrent(entry, checked)
                                                      : entry,
                                                  ),
                                                );
                                              }}
                                            />
                                            <span>Current job</span>
                                          </label>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <label className="dashboard-field dashboard-experience-expertise">
                                    <span>
                                      Expertise{" "}
                                      <span className="dashboard-responsibilities-guidance">
                                        (Keywords - separated by commas) &mdash; Add keywords to
                                        help companies find you
                                      </span>
                                    </span>
                                    <CommaInput
                                      name={`experiences[${index}].expertise`}
                                      label="Expertise keywords"
                                      value={experience.expertise}
                                      placeholder="e.g. Administration, Training"
                                      maxLength={400}
                                      readOnly={isCompactEntry(index, experiences.length)}
                                      onChange={(value) => update("expertise", value)}
                                    />
                                  </label>
                                  <ResponsibilitiesEditor
                                    name={`experiences[${index}].responsibilities`}
                                    readOnly={isCompactEntry(index, experiences.length)}
                                    value={
                                      expertiseEntries[index]
                                        ? [
                                            expertiseEntries[index].responsibility,
                                            expertiseEntries[index].details,
                                          ]
                                            .filter(Boolean)
                                            .join("\n")
                                        : ""
                                    }
                                    onChange={(value) =>
                                      setExpertiseEntries((current) => {
                                        const next = [...current];
                                        while (next.length <= index) next.push(emptyExpertise());
                                        next[index] = { responsibility: value, details: "" };
                                        return next;
                                      })
                                    }
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="dashboard-academic-add">
                          <button
                            type="button"
                            onClick={(event) => {
                              const form = event.currentTarget.form;
                              if (!form?.reportValidity()) return;
                              const stepErr = validateStepData(1);
                              if (stepErr) {
                                setSaveNotice(stepErr);
                                return;
                              }
                              setExperiences((current) => {
                                const next = [...current, emptyExperience()];
                                setExpandedEntries((entries) => ({
                                  ...entries,
                                  [step]: next.length - 1,
                                }));
                                return next;
                              });
                              requestAnimationFrame(() =>
                                form
                                  .querySelector<HTMLInputElement>(
                                    ".dashboard-experience .dashboard-academic-entry:last-child input",
                                  )
                                  ?.focus(),
                              );
                            }}
                          >
                            Add Experience
                          </button>
                        </div>
                      </div>
                    ) : step === 4 ? (
                      <div
                        className="dashboard-academics dashboard-skill-set"
                        data-node-id="695:265"
                      >
                        <div className="dashboard-academic-entries">
                          {skillEntries.map((entry, index) => {
                            const required = false;
                            const update = (name: keyof SkillEntry, value: string) =>
                              setSkillEntries((current) =>
                                current.map((item, row) =>
                                  row === index ? { ...item, [name]: value } : item,
                                ),
                              );
                            return (
                              <div
                                className={`dashboard-academic-entry${isCompactEntry(index, skillEntries.length) ? " is-compact" : ""}`}
                                key={index}
                              >
                                {(index > 0 || index < skillEntries.length - 1) && (
                                  <div className="dashboard-academic-entry-title">
                                    <h4>Skill {index + 1}</h4>
                                    <span className="dashboard-entry-actions">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          isCompactEntry(index, skillEntries.length)
                                            ? editEntry(index)
                                            : finishEditingEntry()
                                        }
                                      >
                                        {isCompactEntry(index, skillEntries.length)
                                          ? "Edit"
                                          : "Save"}
                                      </button>
                                      <button
                                        type="button"
                                        aria-label={`Remove skill ${index + 1}`}
                                        onClick={() =>
                                          setSkillEntries((current) =>
                                            current.filter((_, row) => row !== index),
                                          )
                                        }
                                      >
                                        Remove
                                      </button>
                                    </span>
                                  </div>
                                )}
                                <div className="dashboard-skill-fields">
                                  <label className="dashboard-field">
                                    <span>Skill</span>
                                    <CommaInput
                                      name={`skills[${index}].skill`}
                                      label="Skills"
                                      value={entry.skill}
                                      placeholder="Separate skills with commas (,)"
                                      onChange={(value) => update("skill", value)}
                                    />
                                  </label>
                                  <label className="dashboard-field">
                                    <span>Years Practiced</span>
                                    <DurationInput
                                      name={`skills[${index}].practiced`}
                                      label="Years practiced"
                                      value={entry.practiced}
                                      onChange={(value) => update("practiced", value)}
                                    />
                                  </label>
                                  <label className="dashboard-field">
                                    <span>Skills Level</span>
                                    <SearchableSelect
                                      name={`skills[${index}].level`}
                                      label="Skills Level"
                                      value={entry.level}
                                      options={skillLevels}
                                      placeholder="Select or type skill level"
                                      required={required}
                                      customLabel="skill level"
                                      onChange={(value) => update("level", value)}
                                    />
                                  </label>
                                  <label className="dashboard-field">
                                    <span>Company</span>
                                    <CommaInput
                                      name={`skills[${index}].company`}
                                      label="Companies"
                                      value={entry.company}
                                      placeholder="Separate companies with commas (,)"
                                      onChange={(value) => update("company", value)}
                                    />
                                  </label>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="dashboard-academic-add">
                          <button
                            type="button"
                            onClick={(event) => {
                              const form = event.currentTarget.form;
                              if (!form?.reportValidity()) return;
                              setSkillEntries((current) => {
                                const next = [...current, emptySkill()];
                                setExpandedEntries((entries) => ({
                                  ...entries,
                                  [step]: next.length - 1,
                                }));
                                return next;
                              });
                              requestAnimationFrame(() =>
                                form
                                  .querySelector<HTMLInputElement>(
                                    ".dashboard-academic-entry:last-child input",
                                  )
                                  ?.focus(),
                              );
                            }}
                          >
                            Add Skill
                          </button>
                        </div>
                      </div>
                    ) : step === baseSteps.length && hasCvDetails ? (
                      <div className="dashboard-cv-details">
                        {cvSections.length ? (
                          cvSections.map((section, index) => (
                            <CvSectionEditor
                              key={section.id}
                              section={section}
                              first={index === 0}
                              onChange={(updated) =>
                                updateCvSections(
                                  updated.fields.length
                                    ? cvSections.map((item) =>
                                        item.id === updated.id ? updated : item,
                                      )
                                    : cvSections.filter((item) => item.id !== updated.id),
                                )
                              }
                              onRemove={() =>
                                updateCvSections(
                                  cvSections.filter((item) => item.id !== section.id),
                                )
                              }
                            />
                          ))
                        ) : (
                          <p className="dashboard-details-hint">
                            No additional CV information to include.
                          </p>
                        )}
                      </div>
                    ) : null}
                  </div>

                  {videoNotice && step === 0 && (
                    <p className="dashboard-media-notice" role="alert">
                      {videoNotice}
                    </p>
                  )}
                  {photoNotice && step === 0 && (
                    <p className="dashboard-media-notice" role="alert">
                      {photoNotice}
                    </p>
                  )}
                  <div
                    className={`dashboard-form-actions${step >= 1 && step < steps.length ? " has-back" : ""}`}
                  >
                    {step >= 1 && step < steps.length && (
                      <button
                        className="dashboard-back"
                        type="button"
                        onClick={() => selectStep(step - 1)}
                      >
                        Back
                      </button>
                    )}
                    {saveNotice && (
                      <p className="dashboard-save-notice" role="status">
                        {saveNotice}
                      </p>
                    )}
                    <button
                      type="submit"
                      className={saving ? "is-saving" : undefined}
                      disabled={photoBusy || videoBusy || saving}
                      aria-busy={saving}
                    >
                      {saving ? (
                        <>
                          <span className="dashboard-btn-spinner" aria-hidden="true" />
                          Saving...
                        </>
                      ) : isEditingProfile ? (
                        "Save"
                      ) : step === steps.length - 1 ? (
                        "Create"
                      ) : (
                        "Save & Next"
                      )}
                    </button>
                  </div>
                </form>
              </section>
            )}
          </div>
          <div
            className={`dashboard-content-panel${activeSection === 1 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 1}
            inert={activeSection !== 1}
          >
            <CandidateCv owner={draft.email || ""} />
          </div>
          <div
            className={`dashboard-content-panel${activeSection === 2 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 2}
            inert={activeSection !== 2}
          >
            <CandidateJobs />
          </div>
          <div
            className={`dashboard-content-panel${activeSection === 3 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 3}
            inert={activeSection !== 3}
          >
            <CandidateMessages active={activeSection === 3} />
          </div>
          <div
            className={`dashboard-content-panel${activeSection === 4 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 4}
            inert={activeSection !== 4}
          >
            <CandidateSettings mode="settings" />
          </div>
          <div
            className={`dashboard-content-panel${activeSection === 5 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 5}
            inert={activeSection !== 5}
          >
            <CandidateSettings mode="privacy" />
          </div>
          <div
            className={`dashboard-content-panel${activeSection === 6 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 6}
            inert={activeSection !== 6}
          >
            <DashboardFeedbackTab
              role="candidate"
              userName={savedProfile.fullName || draft.fullName}
              userEmail={savedProfile.email || draft.email}
              active={activeSection === 6}
            />
          </div>
          <div
            className={`dashboard-content-panel${activeSection === 7 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 7}
            inert={activeSection !== 7}
          >
            <DashboardHelpTab
              role="candidate"
              userName={savedProfile.fullName || draft.fullName}
              userEmail={savedProfile.email || draft.email}
              active={activeSection === 7}
              initialTicketId={helpTicketId}
              onUnreadChange={setHelpUnread}
            />
          </div>
          <div
            className={`dashboard-content-panel${activeSection === 10 ? " is-active" : ""}`}
            aria-hidden={activeSection !== 10}
            inert={activeSection !== 10}
          >
            <TeamNotifications feed={teamNotifications} />
          </div>
          {[8, 9].map((index) => (
            <div
              key={index}
              className={`dashboard-content-panel${activeSection === index ? " is-active" : ""}`}
              aria-hidden={activeSection !== index}
              inert={activeSection !== index}
            >
              <section className="dashboard-profile dashboard-network-section">
                <h2>{sidebarItems[index]}</h2>
                <div className="dashboard-network-empty">
                  <DashboardNavIcon item={sidebarItems[index]} />
                  <p>
                    {index === 8
                      ? "Your communities will appear here."
                      : "Your connections will appear here."}
                  </p>
                </div>
              </section>
            </div>
          ))}
        </div>
      </main>

      <MessageToast
        toast={messageToast}
        onOpen={() => {
          setMessageToast(null);
          selectSection(messageToast?.targetSection ?? 3);
        }}
        onDismiss={() => setMessageToast(null)}
      />
    </div>
  );
}
