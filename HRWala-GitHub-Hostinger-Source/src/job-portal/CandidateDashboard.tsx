import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import SiteHeader from "../SiteHeader";
import { supabase } from "../supabase";
import "./candidate-dashboard.css";
import CandidateProfile from "./CandidateProfile";
import CandidateCv from "./CandidateCv";
import CandidateJobs from "./CandidateJobs";
import CandidateMessages from "./CandidateMessages";
import CandidateSettings from "./CandidateSettings";
import MessageToast, { type IncomingMessageToast } from "./MessageToast";
import { playNotificationSound } from "./notifications";
import { readCandidatePrefs } from "./dashboard-prefs";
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
import { profileCities, formatPhone, formatCNIC, localToday, ageFromBirthDate, normalizePersonalDetails } from "./personal-details";
import { loadProfilePhoto, storeProfilePhoto, profilePhotoUrl } from "./profile-photo";

import { loadProfileVideo, storeProfileVideo } from "./profile-video";

const assets = "/assets/portal-account/";
const steps = [
  "Personal Details",
  "Academics",
  "Certification",
  "Professional Experience",
  "Expertise",
  "Skill Set",
  "Profession",
] as const;
const sidebarItems = ["My Profile", "CV", "Jobs", "Messages", "Settings", "Account & Privacy"];

type Draft = Record<string, string>;
type Academic = { degree: string; fieldOfStudy: string; institution: string; completionYear: string };
const degreeOptions = [
  "ADA", "ADC", "ADS", "A Levels", "Associate Degree, USA", "BA", "BA Hons",
  "BArch", "BBA Hons", "BCom", "BDS", "BE", "BEd", "BS", "BSc",
  "BSc Engineering", "BSc Hons, UK", "DAE, Diploma", "DBA", "Diploma in IT",
  "DLitt", "DPT", "DSc", "DVM", "EdD", "EMBA", "EngD", "FA", "FSc",
  "High School Diploma, USA", "HND, UK", "IB Diploma", "ICom", "ICS",
  "IGCSE", "Junior School", "LLB", "LLM", "M Phil", "MA", "Matric / SSC",
  "MBA", "MBBS", "MD, USA", "ME", "MEd", "Middle School", "MPA", "MPH",
  "MS", "MSc", "MSc Hons", "O Levels", "PharmD", "PHD", "Polytechnic Diploma",
  "Post-Doctorate",
];
const fieldOfStudyOptions = [
  "Accounting", "Aerospace", "Agriculture", "Anthropology", "Arabic",
  "Architecture", "Artificial Intelligence", "Arts", "Banking", "Biochemistry",
  "Biology", "Biomedical", "Biotechnology", "Botany", "Business Administration",
  "Chemical", "Chemistry", "Civil", "Commerce", "Computer Engineering",
  "Computer Science", "Cyber Security", "Data Science", "Dentistry", "Design",
  "Economics", "Education", "Electrical", "Electronics", "English",
  "Environmental Engineering", "Environmental Science", "Finance", "Fine Arts", "Food Science",
  "Forestry", "Geography", "Geology", "History", "Home Economics",
  "Hospitality and Tourism", "Human Resources", "Industrial", "Information Technology", "International Relations",
  "Islamic Studies", "Journalism", "Law", "Library and Information Science", "Linguistics",
  "Literature", "Management Sciences", "Marketing", "Mass Communication", "Mathematics",
  "Mechanical", "Mechatronics", "Media Studies", "Medical Laboratory Technology", "Medicine",
  "Metallurgy", "Microbiology", "Mining", "Nursing", "Nutrition",
  "Pakistan Studies", "Persian", "Petroleum", "Pharmacy", "Philosophy",
  "Physical Education", "Physics", "Physiotherapy", "Political Science", "Project Management",
  "Psychology", "Public Administration", "Public Health", "Science", "Social Work",
  "Sociology", "Software Engineering", "Statistics", "Supply Chain Management", "Telecommunication",
  "Textile", "Urdu", "Veterinary Science", "Zoology"
];
const institutionOptions = [
  "Aga Khan University", "Air University", "Allama Iqbal Open University", "Bahauddin Zakariya University",
  "Bahria University", "Beaconhouse National University", "Capital University of Science & Technology",
  "COMSATS University Islamabad", "DHA Suffa University", "Dow University of Health Sciences",
  "Fatima Jinnah Women University", "Federal Urdu University", "Forman Christian College",
  "GIFT University", "Ghulam Ishaq Khan Institute", "Government College University Faisalabad",
  "Government College University Lahore", "Habib University", "Hamdard University", "Hazara University",
  "IBA Karachi", "IBA Sukkur", "Information Technology University", "International Islamic University",
  "Iqra University", "Islamia University Bahawalpur", "Karachi Institute of Economics and Technology",
  "Kinnaird College for Women", "Lahore College for Women University", "Lahore Garrison University",
  "Lahore School of Economics", "Lahore University of Management Sciences", "Liaquat University of Medical & Health Sciences",
  "Mehran University of Engineering and Technology", "National Defence University", "National Textile University",
  "National University of Computer and Emerging Sciences", "National University of Medical Sciences",
  "National University of Modern Languages", "National University of Sciences and Technology",
  "NED University of Engineering and Technology", "NFC Institute of Engineering and Technology",
  "Pakistan Institute of Engineering and Applied Sciences", "Quaid-i-Azam University", "Rawalpindi Medical University",
  "Riphah International University", "Shaheed Zulfikar Ali Bhutto Institute of Science and Technology",
  "Sir Syed University of Engineering and Technology", "University of Agriculture Faisalabad",
  "University of Azad Jammu and Kashmir", "University of Balochistan", "University of Central Punjab",
  "University of Engineering and Technology Lahore", "University of Engineering and Technology Peshawar",
  "University of Engineering and Technology Taxila", "University of Gujrat", "University of Haripur",
  "University of Karachi", "University of Lahore", "University of Malakand", "University of Management and Technology",
  "University of Peshawar", "University of Sargodha", "University of Sindh", "University of Swat",
  "University of the Punjab", "Virtual University of Pakistan", "Ziauddin University",
  "Adamjee Government Science College", "Aitchison College", "Bahria College Karachi",
  "Cadet College Hassan Abdal", "Cadet College Petaro", "Concordia Colleges", "DJ Science College",
  "Fazaia Degree College", "Forman Christian College (Intermediate)", "Government College of Commerce",
  "Government College for Women", "Government Islamia College Civil Lines", "Government Islamia College Lahore",
  "Khyber Government College", "Kinnaird College (Intermediate)", "Liaquat College of Medicine & Dentistry",
  "Punjab College", "Punjab Group of Colleges", "Riphah International College",
  "Sindh Muslim Government Science College", "Superior College", "The Educators College",
  "University College Peshawar"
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

function SearchableSelect({
  value,
  onChange,
  options,
  name,
  label,
  placeholder,
  grouped = false,
  customLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  name: string;
  label: string;
  placeholder: string;
  grouped?: boolean;
  customLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [searching, setSearching] = useState(false);
  const [group, setGroup] = useState<"Universities" | "Colleges" | null>(null);
  const [customMode, setCustomMode] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setQuery(value), [value]);
  useEffect(() => {
    function close(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false);
        setGroup(null);
        setSearching(false);
      }
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const source = grouped
    ? group === "Universities"
      ? universityOptions
      : group === "Colleges"
        ? collegeOptions
        : options
    : options;
  const trimmedQuery = query.trim();
  const filtered =
    searching && trimmedQuery
      ? source.filter(option => option.toLowerCase().includes(trimmedQuery.toLowerCase()))
      : source;
  const canUseCustom =
    !!trimmedQuery && !source.some(option => option.toLowerCase() === trimmedQuery.toLowerCase());
  const fallbackCustomKind = customLabel || label.toLowerCase();
  const activeCustomKind = grouped
    ? group === "Universities"
      ? "university"
      : group === "Colleges"
        ? "college"
        : "university / college"
    : fallbackCustomKind;
  const effectivePlaceholder = customMode ? `Type your ${customMode}` : placeholder;

  function choose(option: string) {
    onChange(option);
    setQuery(option);
    setOpen(false);
    setGroup(null);
    setCustomMode(null);
    setSearching(false);
  }

  function startCustomEntry(kind: string) {
    setCustomMode(kind);
    setOpen(false);
    setGroup(null);
    setSearching(false);
    if (query.trim().toLowerCase() === "other college / university") {
      setQuery("");
      onChange("");
    }
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  }

  return (
    <div className="dashboard-searchable-select" ref={root}>
      <input
        ref={inputRef}
        type="text"
        name={name}
        aria-label={label}
        aria-expanded={open}
        aria-controls={`${name}-options`}
        value={query}
        placeholder={effectivePlaceholder}
        required
        onFocus={() => {
          if (!customMode) {
            setOpen(true);
            setSearching(false);
          }
        }}
        onChange={event => {
          const next = event.target.value;
          setQuery(next);
          setSearching(true);
          if (!customMode) setOpen(true);
          onChange(next);
        }}
        onKeyDown={event => {
          if (event.key === "Escape") {
            setOpen(false);
            setGroup(null);
            setCustomMode(null);
            setSearching(false);
          }
          if (event.key === "Enter" && (customMode || canUseCustom)) {
            event.preventDefault();
            choose(query.trim());
          }
        }}
      />
      <button
        type="button"
        className="dashboard-searchable-toggle"
        aria-label={`Open ${label}`}
        onClick={() => {
          setCustomMode(null);
          setSearching(false);
          setOpen(current => !current);
          setGroup(null);
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 12 8"><path d="m2 2 4 4 4-4" /></svg>
      </button>
      {open && (
        <div className="dashboard-searchable-menu" id={`${name}-options`}>
          {grouped && !group && (!searching || !trimmedQuery) ? (
            <div className="dashboard-institution-groups">
              <button type="button" onClick={() => setGroup("Universities")}>Universities <svg viewBox="0 0 8 12" aria-hidden="true"><path d="m2 2 4 4-4 4" /></svg></button>
              <button type="button" onClick={() => setGroup("Colleges")}>Colleges <svg viewBox="0 0 8 12" aria-hidden="true"><path d="m2 2 4 4-4 4" /></svg></button>
              <button type="button" className="dashboard-searchable-custom-entry" onClick={() => startCustomEntry("university / college")}>
                + Type custom university / college
              </button>
            </div>
          ) : (
            <>
              {grouped && group && (
                <button type="button" className="dashboard-searchable-back" onClick={() => setGroup(null)}>
                  ‹ {group}
                </button>
              )}
              <div className="dashboard-searchable-list">
                {filtered.map(option => (
                  <button type="button" key={option} className={value === option ? "is-selected" : ""} onClick={() => choose(option)}>
                    {option}
                  </button>
                ))}
                {!filtered.length && !canUseCustom && (
                  <p>{`No matching ${grouped ? (group ? group.toLowerCase() : "institutions") : fallbackCustomKind} found`}</p>
                )}
              </div>
              {canUseCustom ? (
                <button type="button" className="dashboard-searchable-custom-footer" onClick={() => choose(trimmedQuery)}>
                  Use “{trimmedQuery}”
                </button>
              ) : (
                <button
                  type="button"
                  className="dashboard-searchable-custom-footer"
                  onClick={() => startCustomEntry(activeCustomKind)}
                >
                  {`+ Type custom ${activeCustomKind}`}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
function ToolsInput({
  value,
  onChange,
  name,
}: {
  value: string;
  onChange: (value: string) => void;
  name: string;
}) {
  const tools = value ? value.split(",").map(tool => tool.trim()).filter(Boolean) : [];
  const [current, setCurrent] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (document.activeElement === input.current) {
      input.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [value]);

  function commit(text = current) {
    const additions = text.split(/[,\n]+/).map(tool => tool.trim()).filter(Boolean);
    if (!additions.length) {
      setCurrent("");
      return;
    }
    const next = [...tools];
    additions.forEach(tool => {
      if (!next.some(existing => existing.toLowerCase() === tool.toLowerCase())) next.push(tool);
    });
    onChange(next.join(", "));
    setCurrent("");
  }

  return (
    <span className="dashboard-tools-input" onClick={() => input.current?.focus()}
      onFocus={event => event.target.scrollIntoView({ block: "nearest", inline: "nearest" })}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(".dashboard-tool-chip button"));
        const target = event.target;
        if (target === input.current) {
          if (event.key !== "ArrowLeft" || input.current.selectionStart !== 0 || input.current.selectionEnd !== 0 || !buttons.length) return;
          event.preventDefault();
          buttons[buttons.length - 1].focus();
        } else {
          const index = buttons.indexOf(target as HTMLButtonElement);
          if (index < 0) return;
          event.preventDefault();
          const next = event.key === "ArrowLeft" ? index - 1 : index + 1;
          if (next >= buttons.length) input.current?.focus();
          else buttons[Math.max(0, next)].focus();
        }
      }}>
      {tools.map(tool => (
        <span className="dashboard-tool-chip" key={tool}>
          <span title={tool}>{tool}</span>
          <button type="button" aria-label={`Remove ${tool}`} onClick={event => {
            event.stopPropagation();
            onChange(tools.filter(item => item !== tool).join(", "));
          }}>×</button>
        </span>
      ))}
      <input
        ref={input}
        name={`${name}.entry`}
        aria-label="Tools"
        value={current}
        placeholder={tools.length ? "Add another..." : "Type a tool and press comma (,)"}
        onChange={event => {
          const next = event.target.value;
          if (!(event.nativeEvent as InputEvent).isComposing && /,$/.test(next)) {
            commit(next);
          } else if (!(event.nativeEvent as InputEvent).isComposing && next.includes(",")) {
            const parts = next.split(",");
            const tail = parts.pop() ?? "";
            commit(parts.join(","));
            setCurrent(tail.trimStart());
          } else {
            setCurrent(next);
          }
        }}
        onBlur={() => commit()}
        onKeyDown={event => {
          if (!event.nativeEvent.isComposing && (event.key === "," || event.key === "Enter")) {
            event.preventDefault();
            commit();
          }
          if (event.key === "Backspace" && !current && tools.length) {
            onChange(tools.slice(0, -1).join(", "));
          }
        }}
      />
      <input type="hidden" name={name} value={value} required />
    </span>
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
      value={value}
      placeholder="Enter years and months"
      required
      onChange={event => onChange(event.target.value)}
      onKeyDown={event => {
        if (event.key !== " ") return;
        const yearMatch = value.trim().match(/^(\d+)$/);
        if (yearMatch) {
          event.preventDefault();
          onChange(`${yearMatch[1]} ${Number(yearMatch[1]) === 1 ? "Year" : "Years"} `);
          return;
        }
        const monthMatch = value.match(/^(\d+)\s+Years?\s+(\d+)$/i);
        if (monthMatch) {
          event.preventDefault();
          const months = Number(monthMatch[2]);
          onChange(`${monthMatch[1]} ${Number(monthMatch[1]) === 1 ? "Year" : "Years"} ${Math.min(months, 11)} ${months === 1 ? "Month" : "Months"}`);
        }
      }}
    />
  );
}
type ProfessionEntry = { profession: string; sector: string; experience: string };
const professionOptions = ["Finance", "Accounting", "Human Resources", "Administration", "Information Technology", "Engineering", "Sales", "Marketing", "Business Development", "Customer Service", "Operations", "Hospitality", "Healthcare", "Education", "Legal", "Design", "Supply Chain", "Project Management", "Consulting", "Other"];
const sectorOptions = ["Business Development", "Information Technology", "Manufacturing", "Recruitment", "Services", "Education", "Banking", "Real Estate", "Healthcare", "Insurance", "N.G.O.", "Retail", "Accounting", "Travel", "Call Center", "Construction", "BPO", "Consultants", "Electronics", "Hospitality", "Other"];
const emptyProfession = (): ProfessionEntry => ({ profession: "", sector: "", experience: "" });
function readProfessions(draft: Draft): ProfessionEntry[] {
  try {
    const saved: unknown = JSON.parse(draft.professionEntries || "null");
    if (Array.isArray(saved) && saved.length && saved.every(entry => entry && ["profession", "sector", "experience"].every(key => typeof entry[key] === "string"))) {
      return trimTrailingEmpty(saved as ProfessionEntry[]);
    }
  } catch { /* Keep the earlier profession draft below. */ }
  return [{ ...emptyProfession(), profession: draft.profession || "" }];
}
type SkillEntry = { skill: string; tools: string; practiced: string; level: string };
const skillLevels = ["Beginner", "Intermediate", "Advanced", "Expert"] as const;
const emptySkill = (): SkillEntry => ({ skill: "", tools: "", practiced: "", level: "" });
function readSkills(draft: Draft): SkillEntry[] {
  try {
    const saved: unknown = JSON.parse(draft.skillEntries || "null");
    if (Array.isArray(saved) && saved.length && saved.every(entry => entry &&
      ["skill", "tools", "practiced", "level"].every(key => typeof entry[key] === "string"))) {
      return trimTrailingEmpty(saved as SkillEntry[]);
    }
  } catch { /* Keep the earlier free-text skills draft below. */ }
  return [{ ...emptySkill(), skill: draft.skills || "" }];
}
type Expertise = { responsibility: string; details: string };
const emptyExpertise = (): Expertise => ({ responsibility: "", details: "" });
function readExpertise(draft: Draft): Expertise[] {
  try {
    const saved: unknown = JSON.parse(draft.expertiseEntries || "null");
    if (Array.isArray(saved) && saved.length && saved.every(entry => entry && typeof entry.responsibility === "string" && typeof entry.details === "string")) {
      return trimTrailingEmpty(saved as Expertise[]);
    }
  } catch { /* Retain the earlier expertise draft if present. */ }
  return [{ responsibility: draft.expertise || "", details: "" }];
}
type Experience = { designation: string; organization: string; city: string; from: string; to: string };
const emptyExperience = (): Experience => ({ designation: "", organization: "", city: "", from: "", to: "" });
function readExperiences(draft: Draft): Experience[] {
  try {
    const saved: unknown = JSON.parse(draft.experiences || "null");
    if (Array.isArray(saved) && saved.length && saved.every(entry => entry &&
      ["designation", "organization", "city", "from", "to"].every(key => typeof entry[key] === "string"))) return trimTrailingEmpty(saved as Experience[]);
  } catch { /* Retain values from the earlier experience draft below. */ }
  return [{ ...emptyExperience(), designation: draft.role || "", organization: draft.company || "" }];
}
function experiencePeriod(from: string, to: string) {
  if (!/^\d{4}-\d{2}$/.test(from) || !/^\d{4}-\d{2}$/.test(to) || to < from) return "";
  const [startYear, startMonth] = from.split("-").map(Number);
  const [endYear, endMonth] = to.split("-").map(Number);
  const months = (endYear - startYear) * 12 + endMonth - startMonth;
  const years = Math.floor(months / 12), remainder = months % 12;
  return [years ? years + (years === 1 ? " year" : " years") : "", remainder || !years ? remainder + (remainder === 1 ? " month" : " months") : ""].filter(Boolean).join(", ");
}
const emptyAcademic = (): Academic => ({ degree: "", fieldOfStudy: "", institution: "", completionYear: "" });
function trimTrailingEmpty<T extends Record<string, string>>(rows: T[]): T[] {
  const trimmed = [...rows];
  while (trimmed.length > 1 && Object.values(trimmed[trimmed.length - 1]).every(value => !value.trim())) {
    trimmed.pop();
  }
  return trimmed.length ? trimmed : rows.slice(0, 1);
}
function readAcademics(draft: Draft): Academic[] {
  try {
    const saved: unknown = JSON.parse(draft.academics || "null");
    if (Array.isArray(saved) && saved.length && saved.every(entry => entry &&
      ["degree", "fieldOfStudy", "institution"].every(key => typeof entry[key] === "string"))) {
      return trimTrailingEmpty((saved as Array<Record<string, string>>).map(entry => ({
        degree: entry.degree || "",
        fieldOfStudy: entry.fieldOfStudy || "",
        institution: entry.institution || "",
        completionYear: entry.completionYear || entry.completionTo || entry.completionFrom || "",
      })));
    }
  } catch { /* Fall back to the earlier single-qualification draft. */ }
  return [{ degree: draft.degree || "", fieldOfStudy: draft.fieldOfStudy || "", institution: draft.institution || "", completionYear: draft.graduationYear || "" }];
}

function readDraft(): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem("hrwala-candidate-draft") || "{}");
    return normalizePersonalDetails(saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {});
  } catch {
    return {};
  }
}


function hasCurrentProfileCache(draft: Draft): boolean {
  if (draft.profileComplete !== "true" || !draft.email) return false;
  try {
    const project = new URL(import.meta.env.VITE_SUPABASE_URL || "https://tuoefnaaroqhguyuwson.supabase.co").hostname.split(".")[0];
    const session = JSON.parse(localStorage.getItem(`sb-${project}-auth-token`) || "null");
    return !!session?.user?.email && session.user.email.toLowerCase() === draft.email.toLowerCase();
  } catch { return false; }
}


function formatProfileMonth(value: string) {
  if (!/^\d{4}-\d{2}$/.test(value)) return "";
  const [year, month] = value.split("-").map(Number);
  if (month < 1 || month > 12) return "";
  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, 1)));
}
const experienceMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function ExperienceDate({ label, name, value, minimum, onChange }: {
  label: string; name: string; value: string; minimum?: string; onChange: (value: string) => void;
}) {
  const [year = "", month = ""] = value.split("-");
  const yearSelect = useRef<HTMLSelectElement>(null);
  const complete = /^\d{4}-\d{2}$/.test(value);
  const invalid = complete && minimum && /^\d{4}-\d{2}$/.test(minimum) && value < minimum;
  useEffect(() => {
    yearSelect.current?.setCustomValidity(invalid ? "End date must be on or after the start date." : "");
  }, [invalid]);
  const lastYear = Math.max(new Date().getFullYear() + 1, Number(year) || 0);
  return <fieldset className="dashboard-field dashboard-month-field">
    <legend>{label}</legend>
    <div className="dashboard-month-selects">
      <select name={name + ".month"} aria-label={label + " month"} value={month} required
        onChange={event => onChange(year + "-" + event.target.value)}>
        <option value="" disabled>Month</option>
        {experienceMonths.map((monthName, index) => <option key={monthName} value={String(index + 1).padStart(2, "0")}>{monthName}</option>)}
      </select>
      <select name={name + ".year"} aria-label={label + " year"} value={year} required ref={yearSelect}
        aria-invalid={invalid ? true : undefined}
        onChange={event => onChange(event.target.value + "-" + month)}>
        <option value="" disabled>Year</option>
        {Array.from({ length: lastYear - 1899 }, (_, index) => lastYear - index).map(option => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
    {invalid && <span className="dashboard-date-error" role="alert">End date must be after or equal to start date.</span>}
  </fieldset>;
}

export default function CandidateDashboard() {
  const stored = readDraft();
  const [savedProfile, setSavedProfile] = useState<Draft>(stored);
  const isProfileComplete = savedProfile.profileComplete === "true";
  const [activeSection, setActiveSection] = useState(() => {
    if (stored.profileComplete !== "true") return 0;
    const tab = new URLSearchParams(window.location.search).get('tab');
    return tab === 'privacy' ? 5 : tab === 'settings' ? 4 : tab === 'messages' ? 3 : tab === 'jobs' ? 2 : tab === 'cv' ? 1 : 0;
  });
  useEffect(() => {
    const updateSection = () => {
      if (readDraft().profileComplete !== "true") {
        setActiveSection(0);
        if (new URLSearchParams(window.location.search).has("tab")) {
          const url = new URL(window.location.href);
          url.searchParams.delete("tab");
          history.replaceState({}, "", url.pathname + url.search + url.hash);
        }
        return;
      }
      const tab = new URLSearchParams(window.location.search).get('tab');
      setActiveSection(tab === 'privacy' ? 5 : tab === 'settings' ? 4 : tab === 'messages' ? 3 : tab === 'jobs' ? 2 : tab === 'cv' ? 1 : 0);
    };
    if (!isProfileComplete && new URLSearchParams(window.location.search).has("tab")) {
      const url = new URL(window.location.href);
      url.searchParams.delete("tab");
      history.replaceState({}, "", url.pathname + url.search + url.hash);
    }
    window.addEventListener('popstate', updateSection);
    return () => window.removeEventListener('popstate', updateSection);
  }, [isProfileComplete]);
  function selectSection(index: number) {
    if (index > 5 || (!isProfileComplete && index > 0) || index === activeSection) return;
    const url = new URL(window.location.href);
    if (index === 5) url.searchParams.set('tab', 'privacy');
    else if (index === 4) url.searchParams.set('tab', 'settings');
    else if (index === 3) url.searchParams.set('tab', 'messages');
    else if (index === 2) url.searchParams.set('tab', 'jobs');
    else if (index === 1) url.searchParams.set('tab', 'cv');
    else url.searchParams.delete('tab');
    history.pushState({}, '', url.pathname + url.search + url.hash);
    setActiveSection(index);
    if (index === 0) viewProfile();
    if (mobileMenu.current) mobileMenu.current.open = false;
  }
  const [showProfile, setShowProfile] = useState(() => stored.profileComplete === "true" && sessionStorage.getItem("hrwala-profile-mode") !== "edit");
  const [profileReady, setProfileReady] = useState(() => hasCurrentProfileCache(stored));
  const [profileLoadError, setProfileLoadError] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoName, setVideoName] = useState("");
  const [videoBusy, setVideoBusy] = useState(false);
  const [videoNotice, setVideoNotice] = useState("");
  const videoObjectUrl = useRef("");
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [photoNotice, setPhotoNotice] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [jobsUnread, setJobsUnread] = useState(false);
  const [messagesUnread, setMessagesUnread] = useState(false);
  const [messageToast, setMessageToast] = useState<IncomingMessageToast | null>(null);
  const knownMessageIds = useRef<Set<string> | null>(null);
  const activeSectionRef = useRef(activeSection);
  activeSectionRef.current = activeSection;
  const checkActivityRef = useRef<() => void>(() => {});
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const sidebarNavRef = useRef<HTMLElement>(null);
  const sidebarIndicatorRef = useRef<HTMLSpanElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const stepIndicatorRef = useRef<HTMLSpanElement>(null);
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
        const { data: { user } } = await supabase.auth.getUser();
        const userId = user?.id || "";
        if (!active || !userId) return;

        const [apps, openJobs] = await Promise.all([
          loadRemoteApplications(),
          listPublicJobs().catch(() => []),
        ]);
        const msgs = await loadMessages(apps.map(a => a.id));
        if (!active) return;

        // 1) Jobs tab activity dot (status change or new job alert)
        const seenKey = "hrwala-candidate-jobs-seen";
        const latestJobId = openJobs[0]?.id || "";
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
              app => prev!.statuses && prev!.statuses[app.id] !== undefined && prev!.statuses[app.id] !== app.status,
            );
            const newAlert = Boolean(latestJobId && prev.latestJobId && latestJobId !== prev.latestJobId);
            setJobsUnread(statusChanged || newAlert);
          }
        }

        // 2) Messages tab dot & toast
        let readMap: Record<string, string> = {};
        try {
          readMap = JSON.parse(localStorage.getItem("hrwala-read-messages") || "{}") as Record<string, string>;
        } catch {}

        const latestByApp = new Map<string, typeof msgs[number]>();
        for (const m of msgs) latestByApp.set(m.applicationId, m);

        let hasUnread = false;
        for (const [appId, latest] of latestByApp) {
          if (latest.senderId !== userId && latest.createdAt > (readMap[appId] || "")) {
            hasUnread = true;
            break;
          }
        }
        setMessagesUnread(hasUnread);

        const currentIds = new Set(msgs.map(m => m.id));
        if (!knownMessageIds.current) {
          knownMessageIds.current = currentIds;
        } else {
          const previousIds = new Set(knownMessageIds.current);
          for (const id of currentIds) knownMessageIds.current.add(id);
          const notifiedIds = readNotifiedMessageIds(userId);
          const incoming = msgs.filter(
            m =>
              !previousIds.has(m.id) &&
              m.senderId !== userId &&
              !notifiedIds.has(m.id) &&
              m.createdAt > (readMap[m.applicationId] || "") &&
              isRecentMessage(m.createdAt),
          );
          const newest = incoming[incoming.length - 1];
          const prefs = readCandidatePrefs();
          if (newest && activeSectionRef.current !== 3 && prefs.messages && prefs.conversationNotifications) {
            markMessageNotified(userId, newest.id);
            const app = apps.find(a => a.id === newest.applicationId);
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
    window.addEventListener("hrwala-messages-read", onRefresh);
    window.addEventListener("focus", onRefresh);
    return () => {
      active = false;
      clearInterval(timer);
      unsubMsgs();
      window.removeEventListener(JOBS_EVENT, onRefresh);
      window.removeEventListener("hrwala-messages-read", onRefresh);
      window.removeEventListener("focus", onRefresh);
    };
  }, []);

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !mobileMenu.current?.contains(event.target) && mobileMenu.current) {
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
    void supabase.auth.getUser().then(async ({ data, error }) => {
      if (!active) return;
      const user = !error ? data.user : null;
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
          const source = remote?.payload?.profileComplete === "true" ? remote.payload : ownCache;
          const restored = normalizePersonalDetails({ ...source,
            fullName: source.fullName || String(user.user_metadata?.full_name || user.user_metadata?.name || ""), email });
          if (remote?.photo_data?.startsWith("data:image/")) {
            const blob = await (await fetch(remote.photo_data)).blob();
            await storeProfilePhoto(email, new File([blob], "profile-photo", { type: blob.type }));
          }
          if (!active) return;
          localStorage.setItem("hrwala-candidate-draft", JSON.stringify(restored));
          setDraft(restored);
          setSavedProfile(restored);
          setAcademics(readAcademics(restored));
          setCertifications(readAcademics({ academics: restored.certifications || "" }));
          setProfessionEntries(readProfessions(restored));
          setExperiences(readExperiences(restored));
          setExpertiseEntries(readExpertise(restored));
          setSkillEntries(readSkills(restored));
          if (remote?.photo_data) setPhotoUrl(remote.photo_data);
          const complete = restored.profileComplete === "true";
          setShowProfile(complete);
          sessionStorage.removeItem("hrwala-profile-mode");
          if (complete && !remote?.payload?.profileComplete) {
            const photo = await loadProfilePhoto(email);
            await syncCandidateProfileToDirectory(restored, photo ? await profilePhotoUrl(photo) : "");
          }
          if (!active) return;
          setProfileReady(true);
          window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
        } catch (error) {
          if (active) setProfileLoadError(error instanceof Error ? error.message : "Unable to load your profile. Please try again.");
        }
        return;
      }
      setProfileReady(true);
      if (!stored.fullName || !stored.email) {
        history.replaceState({}, "", "/signup?intent=find");
        window.setTimeout(() => window.dispatchEvent(new PopStateEvent("popstate")), 0);
      }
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
    if (draft.email) void loadProfileVideo(draft.email).then(video => {
      if (!active || !video) return;
      if (videoObjectUrl.current) URL.revokeObjectURL(videoObjectUrl.current);
      videoObjectUrl.current = URL.createObjectURL(video);
      setVideoUrl(videoObjectUrl.current);
      setVideoName(video instanceof File ? video.name : "Profile video");
    }).catch(() => { if (active) setVideoNotice("Your saved video could not be loaded. Please try again."); });
    return () => {
      active = false;
      if (videoObjectUrl.current) URL.revokeObjectURL(videoObjectUrl.current);
      videoObjectUrl.current = "";
    };
  }, [draft.email]);
  const [academics, setAcademics] = useState<Academic[]>(() => readAcademics(stored));
  const [certifications, setCertifications] = useState<Academic[]>(() => readAcademics({
    academics: stored.certifications || "",
    degree: stored.certification || "",
    fieldOfStudy: stored.certificationField || "",
    institution: stored.certificationProvider || "",
    graduationYear: stored.certificationYear || "",
  }));
  const [professionEntries, setProfessionEntries] = useState<ProfessionEntry[]>(() => readProfessions(stored));
  const [saveNotice, setSaveNotice] = useState("");
  const [skillEntries, setSkillEntries] = useState<SkillEntry[]>(() => readSkills(stored));
  const [expertiseEntries, setExpertiseEntries] = useState<Expertise[]>(() => readExpertise(stored));
  const [experiences, setExperiences] = useState<Experience[]>(() => readExperiences(stored));
  const [expandedEntries, setExpandedEntries] = useState<Record<number, number>>({});
  const [step, setStep] = useState(() => {
    const saved = Number(sessionStorage.getItem("hrwala-onboarding-step"));
    return Number.isInteger(saved) && saved >= 0 && saved < steps.length ? saved : 0;
  });
  const isCompactEntry = (index: number, length: number) =>
    index !== (expandedEntries[step] ?? length - 1);
  const finishEditingEntry = () =>
    setExpandedEntries(current => ({ ...current, [step]: -1 }));
  useEffect(() => {
    const lengths: Record<number, number> = {
      1: academics.length,
      2: certifications.length,
      3: experiences.length,
      4: expertiseEntries.length,
      5: skillEntries.length,
      6: professionEntries.length,
    };
    const length = lengths[step];
    const active = expandedEntries[step];
    if (length && active !== undefined && active >= length) {
      setExpandedEntries(current => ({ ...current, [step]: length - 1 }));
    }
  }, [step, academics.length, certifications.length, experiences.length, expertiseEntries.length, skillEntries.length, professionEntries.length, expandedEntries]);

  useEffect(() => {
    let active = true;
    setPhotoUrl("");
    if (draft.email) void loadProfilePhoto(draft.email).then(photo => photo ? profilePhotoUrl(photo) : "").then(url => {
      if (active) setPhotoUrl(url);
    }).catch(() => { /* Profile text remains available if local photo storage is unavailable. */ });
    return () => { active = false; };
  }, [draft.email]);

  useLayoutEffect(() => {
    const tabs = stepsRef.current;
    const indicator = stepIndicatorRef.current;
    if (!tabs || !indicator || window.innerWidth <= 800) return;
    const selected = tabs.querySelector<HTMLButtonElement>('button[aria-selected="true"]');
    if (!selected) return;
    const updateIndicator = () => {
      indicator.style.width = `${selected.offsetWidth}px`;
      indicator.style.height = `${selected.offsetHeight}px`;
      indicator.style.transform = `translate(${selected.offsetLeft}px, ${selected.offsetTop}px)`;
      indicator.style.visibility = "visible";
    };
    updateIndicator();
    const observer = new ResizeObserver(updateIndicator);
    observer.observe(tabs);
    window.addEventListener("resize", updateIndicator);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateIndicator);
    };
  }, [step, showProfile, activeSection]);

  useLayoutEffect(() => {
    const nav = sidebarNavRef.current;
    const indicator = sidebarIndicatorRef.current;
    if (!nav || !indicator || window.innerWidth <= 800) return;
    const active = nav.querySelector<HTMLButtonElement>('button[aria-current="page"]');
    if (!active) return;
    const update = () => {
      const firstPosition = indicator.dataset.positioned !== 'true';
      if (firstPosition) indicator.style.transition = 'none';
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.height = `${active.offsetHeight}px`;
      indicator.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
      indicator.style.visibility = "visible";
      if (firstPosition) {
        indicator.getBoundingClientRect();
        indicator.dataset.positioned = 'true';
        indicator.style.transition = '';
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

  function validateStepData(stepIndex: number): string | null {
    if (stepIndex === 0) {
      if (!draft.fullName?.trim()) return "Please enter your full name.";
      if (!/^\d{4} \d{7}$/.test(formatPhone(draft.contact || ""))) {
        return "Please enter a valid 11-digit contact number.";
      }
      const emailCheck = validateRoleEmailSync(draft.email || "", "candidate");
      if (!emailCheck.ok) return emailCheck.message;
      if (!draft.city?.trim()) return "Please select your city.";
      if (!/^\d{5}-\d{7}-\d$/.test(formatCNIC(draft.cnic || ""))) {
        return "Please enter a valid 13-digit CNIC.";
      }
      if (!draft.gender?.trim()) return "Please select your gender.";
      if (!draft.dob?.trim() || !ageFromBirthDate(draft.dob || "")) {
        return "Please enter a valid date of birth.";
      }
      if (!photoUrl) return "Please upload your profile picture before continuing.";
      return null;
    }
    if (stepIndex === 1) {
      const valid =
        academics.length > 0 &&
        academics.every(
          entry =>
            entry.degree.trim() &&
            entry.fieldOfStudy.trim() &&
            entry.institution.trim() &&
            /^[0-9]{4}$/.test(entry.completionYear) && Number(entry.completionYear) > 0,
        );
      return valid ? null : "Please complete all qualification fields before continuing.";
    }
    if (stepIndex === 2) {
      const valid =
        certifications.length > 0 &&
        certifications.every(
          entry =>
            entry.degree.trim() &&
            entry.fieldOfStudy.trim() &&
            entry.institution.trim() &&
            /^[0-9]{4}$/.test(entry.completionYear) && Number(entry.completionYear) > 0,
        );
      return valid ? null : "Please complete all certification fields before continuing.";
    }
    if (stepIndex === 3) {
      const valid =
        experiences.length > 0 &&
        experiences.every(
          entry =>
            entry.designation.trim() &&
            entry.organization.trim() &&
            entry.city.trim() &&
            /^\d{4}-\d{2}$/.test(entry.from) &&
            /^\d{4}-\d{2}$/.test(entry.to) &&
            entry.to >= entry.from,
        );
      return valid ? null : "Please complete all experience fields with valid dates before continuing.";
    }
    if (stepIndex === 4) {
      const valid =
        expertiseEntries.length > 0 &&
        expertiseEntries.every(entry => entry.responsibility.trim() && entry.details.trim());
      return valid ? null : "Please complete all expertise fields before continuing.";
    }
    if (stepIndex === 5) {
      const valid =
        skillEntries.length > 0 &&
        skillEntries.every(
          entry => entry.skill.trim() && entry.tools.trim() && entry.practiced.trim() && entry.level.trim(),
        );
      return valid ? null : "Please complete all skill set fields (including tools) before continuing.";
    }
    const valid =
      professionEntries.length > 0 &&
      professionEntries.every(entry => entry.profession.trim() && entry.sector.trim() && entry.experience.trim());
    return valid ? null : "Please complete all profession fields before creating your profile.";
  }

  let firstIncompleteStep = 0;
  while (firstIncompleteStep < steps.length && validateStepData(firstIncompleteStep) === null) {
    firstIncompleteStep++;
  }

  async function updateStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const stepError = validateStepData(step);
    if (stepError) {
      if (step === 0 && !photoUrl) setPhotoNotice(stepError);
      else setSaveNotice(stepError);
      return;
    }

    if (step === steps.length - 1) {
      for (let i = 0; i < steps.length; i++) {
        const missing = validateStepData(i);
        if (missing) {
          setStep(i);
          sessionStorage.setItem("hrwala-onboarding-step", String(i));
          if (i === 0 && !photoUrl) setPhotoNotice(missing);
          else setSaveNotice(missing);
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
      }
    }

    const snapshot = normalizePersonalDetails({ ...draft, profileComplete: step === steps.length - 1 ? "true" : draft.profileComplete || "",
      academics: JSON.stringify(academics), certifications: JSON.stringify(certifications), experiences: JSON.stringify(experiences),
      expertiseEntries: JSON.stringify(expertiseEntries), skillEntries: JSON.stringify(skillEntries), professionEntries: JSON.stringify(professionEntries) });
    let resolvedPhotoUrl = photoUrl;
    try {
      if (step === steps.length - 1 && pendingPhotoFile && snapshot.email) {
        setPhotoBusy(true);
        await storeProfilePhoto(snapshot.email, pendingPhotoFile);
        resolvedPhotoUrl = await profilePhotoUrl(pendingPhotoFile);
        setPhotoUrl(resolvedPhotoUrl);
        setPendingPhotoFile(null);
      }
      localStorage.setItem("hrwala-candidate-draft", JSON.stringify(snapshot));
    } catch {
      setSaveNotice("Your changes could not be saved. Please free up browser storage and try again.");
      return;
    } finally {
      setPhotoBusy(false);
    }
    setSavedProfile(snapshot);
    setDraft(snapshot);
    if (snapshot.profileComplete === "true") {
      try { await syncCandidateProfileToDirectory(snapshot, resolvedPhotoUrl); }
      catch (error) { setSaveNotice(error instanceof Error ? error.message : "Unable to save your profile online. Please try again."); return; }
    }
    if (step < steps.length - 1) {
      const nextStep = step + 1;
      setSaveNotice("");
      setStep(nextStep);
      sessionStorage.setItem("hrwala-onboarding-step", String(nextStep));
    } else {
      window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
      sessionStorage.removeItem("hrwala-profile-mode");
      setShowProfile(true);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function viewProfile() {
    if (savedProfile.profileComplete !== "true") return;
    sessionStorage.removeItem("hrwala-profile-mode");
    setShowProfile(true);
    if (mobileMenu.current) mobileMenu.current.open = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editProfile() {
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
    if (!draft.email) { setPhotoNotice("Enter your email address before uploading a picture."); return; }
    setPhotoBusy(true);
    try {
      const nextUrl = await profilePhotoUrl(file);
      setPhotoUrl(nextUrl);
      setPendingPhotoFile(file);
      if (draft.profileComplete === "true") {
        void syncCandidateProfileToDirectory(draft, nextUrl).catch(() => setPhotoNotice("Your picture could not be synced online. Please try again."));
      }
    } catch { setPhotoNotice("Your picture could not be loaded. Please try again."); }
    finally { setPhotoBusy(false); }
  }

  async function uploadProfileVideo(file?: File) {
    if (!file) return;
    setVideoNotice("");
    if (!draft.email) { setVideoNotice("Enter your email address before uploading a video."); return; }
    setVideoBusy(true);
    try {
      await storeProfileVideo(draft.email, file);
      if (videoObjectUrl.current) URL.revokeObjectURL(videoObjectUrl.current);
      videoObjectUrl.current = URL.createObjectURL(file);
      setVideoUrl(videoObjectUrl.current);
      setVideoName(file.name);
    } catch (error) {
      setVideoNotice(error instanceof Error ? error.message : "Your video could not be saved. Please try again.");
    } finally { setVideoBusy(false); }
  }

  function selectStep(index: number) {
    if (index < 0 || index >= steps.length) return;
    if (!isProfileComplete && index > firstIncompleteStep) {
      setSaveNotice("Please complete all required fields in the current step before continuing.");
      return;
    }
    setSaveNotice("");
    setStep(index);
    sessionStorage.setItem("hrwala-onboarding-step", String(index));
  }

  function input(name: string, label: string, type = "text", placeholder = "") {
    if (name === "city") return <label className="dashboard-field"><span>{label}</span>
      <select name="city" aria-label="City" value={draft.city || ""} required onChange={event => setDraft(current => ({ ...current, city: event.target.value }))}>
        <option value="" disabled>Select your city</option>
        {draft.city && !profileCities.includes(draft.city) && <option value={draft.city}>{draft.city}</option>}
        {profileCities.map(city => <option key={city} value={city}>{city}</option>)}
      </select>
    </label>;
    if (name === "gender") return <label className="dashboard-field"><span>{label}</span>
      <select name="gender" aria-label="Gender" value={draft.gender || ""} required onChange={event => setDraft(current => ({ ...current, gender: event.target.value }))}>
        <option value="" disabled>Select your gender</option>
        <option value="Male">Male</option>
        <option value="Female">Female</option>
        <option value="Prefer not to say">Prefer not to say</option>
      </select>
    </label>;
    const phone = name === "contact", cnic = name === "cnic", dob = name === "dob", age = name === "age";
    return <label className="dashboard-field"><span>{label}</span>
      <input name={name} type={dob ? "date" : type}
        value={age ? ageFromBirthDate(draft.dob || "") : draft[name] || ""}
        placeholder={age ? "Calculated from date of birth" : placeholder}
        inputMode={phone || cnic ? "numeric" : undefined}
        maxLength={phone ? 16 : cnic ? 15 : undefined}
        pattern={phone ? "[0-9]{4} [0-9]{7}" : cnic ? "[0-9]{5}-[0-9]{7}-[0-9]" : undefined}
        title={phone ? "Enter an 11-digit phone number." : cnic ? "Enter your 13-digit CNIC." : undefined}
        min={dob ? "1900-01-01" : undefined} max={dob ? localToday() : undefined}
        readOnly={age} required={!age}
        onKeyDown={event => {
          if (!phone && !cnic) return;
          const field = event.currentTarget, start = field.selectionStart;
          if (event.key === "Backspace" && start && start === field.selectionEnd && /[ -]/.test(field.value[start - 1])) {
            field.setSelectionRange(Math.max(0, start - 2), start);
          }
        }}
        onChange={event => {
          const field = event.currentTarget, raw = field.value;
          const caret = field.selectionStart;
          const digitsBefore = caret === null ? 0 : raw.slice(0, caret).replace(/\D/g, "").length;
          const value = phone ? formatPhone(raw) : cnic ? formatCNIC(raw) : raw;
          setDraft(current => ({ ...current, [name]: value, ...(dob ? { age: ageFromBirthDate(value) } : {}) }));
          if ((phone || cnic) && caret !== null) requestAnimationFrame(() => {
            let position = 0, digits = 0;
            while (position < value.length && digits < digitsBefore) { if (/\d/.test(value[position])) digits++; position++; }
            if (document.activeElement === field) field.setSelectionRange(position, position);
          });
        }} />
    </label>;
  }

  return (
    <div className={`candidate-dashboard${activeSection === 1 ? " is-cv" : activeSection === 2 ? " is-jobs" : activeSection === 3 ? " is-messages" : ""}${showProfile ? " is-profile-summary" : ""}`} data-dashboard-section={activeSection === 1 ? 'cv' : activeSection === 2 ? 'jobs' : activeSection === 3 ? 'messages' : activeSection === 4 ? 'settings' : activeSection === 5 ? 'privacy' : 'profile'}>
      <div className="design-page dashboard-shared-header">
        <SiteHeader logoSrc={`${assets}dashboard-logo.png`} />
      </div>

      <main className="dashboard-shell">
        <aside className="dashboard-sidebar">
          <h1>Dashboard</h1>
          <details className="dashboard-mobile-navigation" ref={mobileMenu}>
            <summary>
              <span className="dashboard-menu-current"><strong>{sidebarItems[activeSection]}</strong></span>
              <svg className="dashboard-menu-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>
            </summary>
            <div className="dashboard-menu-panel">
              {sidebarItems.map((item, index) => {
                const isLocked = index > 5 || (!isProfileComplete && index > 0);
                const hasDot = (index === 2 && jobsUnread) || (index === 3 && messagesUnread);
                return (
                <button key={item} type="button" disabled={isLocked}
                  title={isLocked ? "Complete Create Profile to unlock" : undefined}
                  className={index === activeSection ? "is-active" : ""}
                  aria-current={index === activeSection ? "page" : undefined}
                  onClick={() => selectSection(index)}>
                  <span className="dashboard-nav-label">
                    <span>{item}</span>
                    {hasDot && <span className="dashboard-nav-dot" aria-label="New activity" />}
                  </span>
                  {index === activeSection ? <span className="dashboard-menu-check" aria-hidden="true">&#10003;</span> :
                    isLocked ? <svg className="dashboard-lock-icon" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3.5" y="7" width="9" height="7" rx="1.5" /><path d="M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7" /></svg> : null}
                </button>
                );
              })}
            </div>
          </details>
          <nav aria-label="Dashboard navigation" ref={sidebarNavRef}>
            <span className="dashboard-sidebar-indicator" ref={sidebarIndicatorRef} aria-hidden="true" />
            {sidebarItems.map((item, index) => {
              const isLocked = index > 5 || (!isProfileComplete && index > 0);
              const hasDot = (index === 2 && jobsUnread) || (index === 3 && messagesUnread);
              return (
                <button
                  key={item}
                  type="button"
                  className={index === activeSection ? "is-active" : ""}
                  aria-current={index === activeSection ? 'page' : undefined}
                  disabled={isLocked}
                  title={isLocked ? "Complete Create Profile to unlock" : undefined}
                  onClick={!isLocked ? () => selectSection(index) : undefined}
                >
                  <span className="dashboard-nav-label">
                    <span>{item}</span>
                    {hasDot && <span className="dashboard-nav-dot" aria-label="New activity" />}
                  </span>
                  {isLocked ? (
                    <svg className="dashboard-lock-icon" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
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
        <div className={`dashboard-content-panel${activeSection === 0 ? ' is-active' : ''}`} aria-hidden={activeSection !== 0} inert={activeSection !== 0}>
        {!profileReady ? <section className="dashboard-profile" aria-busy={!profileLoadError}>{profileLoadError ? <p role="alert">{profileLoadError}</p> : <div className="profile-loading-placeholder" aria-label="Profile" />}{profileLoadError && <button type="button" onClick={() => window.location.reload()}>Try again</button>}</section> : showProfile ? <CandidateProfile draft={savedProfile} photoUrl={photoUrl} videoUrl={videoUrl} onEdit={editProfile}
          academics={readAcademics(savedProfile).map(row => [row.degree, row.fieldOfStudy, row.institution, row.completionYear])}
          certifications={readAcademics({ academics: savedProfile.certifications || "" }).map(row => [row.degree, row.fieldOfStudy, row.institution, row.completionYear])}
          professions={readProfessions(savedProfile).filter(row => Object.values(row).some(value => value.trim())).map(row => [row.profession, row.sector, row.experience])}
          experiences={readExperiences(savedProfile).filter(row => Object.values(row).some(value => value.trim())).map(row => [row.designation, row.organization, row.city,
            formatProfileMonth(row.from), formatProfileMonth(row.to), experiencePeriod(row.from, row.to)])}
          expertise={readExpertise(savedProfile).map(row => [row.responsibility, row.details])}
          skills={readSkills(savedProfile).map(row => [row.skill, row.tools, row.level, row.practiced])}
        /> : <section className="dashboard-profile">
          <h2>{sessionStorage.getItem("hrwala-profile-mode") === "edit" ? "Edit Profile" : "Create Profile"}</h2>
          <h3 className="dashboard-mobile-step-heading">{steps[step]}</h3>
          <form className={`dashboard-step-form${(step >= 1 && step <= 6) ? " is-academics" : ""}`} onSubmit={updateStep}>
          <div className="dashboard-steps" role="tablist" aria-label="Profile setup steps" ref={stepsRef}>
            <span className="dashboard-steps-indicator" ref={stepIndicatorRef} aria-hidden="true" />
            {steps.map((name, index) => {
              const stepLocked = !isProfileComplete && index > firstIncompleteStep;
              const stepCompleted = index < firstIncompleteStep && index !== step;
              return (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={index === step}
                  className={`${index === step ? "is-active" : ""}${stepCompleted ? " is-complete" : ""}`}
                  disabled={stepLocked}
                  title={stepLocked ? "Complete the current step first" : undefined}
                  onClick={() => selectStep(index)}
                >
                  {name}
                </button>
              );
            })}
          </div>

            <div className="dashboard-step-content" key={step}>
            {step === 0 ? (
              <div className="dashboard-personal-layout">
                <div className="dashboard-fields">
                  {input("fullName", "Full name", "text", "Enter your full name")}
                  {input("contact", "Contact #", "tel", "Enter your phone number")}
                  {input("email", "Email address", "email", "Enter your email address")}
                  {input("city", "City", "text", "Enter city")}
                  {input("cnic", "CNIC", "text", "Enter CNIC (XXXXX-XXXXXXX-X)")}
                  {input("gender", "Gender", "text", "Enter your gender")}
                  {input("dob", "Date of Birth", "text", "DD/MM/YYYY")}
                  {input("age", "Age", "number", "Enter your age")}
                </div>

                <div className="dashboard-uploads">
                  <label className={`dashboard-upload${photoUrl ? " has-photo" : ""}`}>
                    <input type="file" name="profilePicture" accept="image/*" disabled={photoBusy} onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; void uploadProfilePhoto(file); }} />
                    {photoUrl ? <>
                      <img className="dashboard-upload-preview" src={photoUrl} alt="Your profile picture" />
                      <span className="dashboard-photo-status"><span aria-hidden="true">✓</span> Uploaded</span>
                      <strong className="dashboard-photo-change">Change</strong>
                    </> : <>
                      <span className="dashboard-upload-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4.5" /></svg>
                      </span>
                      <strong>{photoBusy ? "Saving picture..." : "Upload Picture"}</strong>
                      <span>Required · Max upload size: 4 MB</span>
                    </>}
                  </label>
                  <label className="dashboard-upload">
                    <input type="file" name="profileVideo" accept="video/*" disabled={videoBusy} onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; void uploadProfileVideo(file); }} />
                    <img src={`${assets}dashboard-video-upload.svg`} alt="" width="22" height="22" />
                    <strong>{videoBusy ? "Saving video..." : videoUrl ? "Video uploaded" : "Upload Video"}</strong>
                    <span className="dashboard-video-filename">{videoUrl ? videoName : "Max upload size: 4 MB"}</span>
                    <small>{videoUrl ? "Change video" : ""}</small>
                  </label>
                </div>
              </div>
            ) : step === 1 ? (
              <div className="dashboard-academics" data-node-id="694:848">
                <div className="dashboard-academic-entries">
                  {academics.map((academic, index) => (
                    <div className={`dashboard-academic-entry${isCompactEntry(index, academics.length) ? " is-compact" : ""}`} key={index}>
                      {(index > 0 || index < academics.length - 1) && <div className="dashboard-academic-entry-title">
                        <h4>Qualification {index + 1}</h4>
                        <span className="dashboard-entry-actions">
                          <button type="button" onClick={() => isCompactEntry(index, academics.length)
                            ? setExpandedEntries(current => ({ ...current, [step]: index }))
                            : finishEditingEntry()}>
                            {isCompactEntry(index, academics.length) ? "Edit" : "Done"}
                          </button>
                          <button type="button" onClick={() => setAcademics(current => current.filter((_, row) => row !== index))}
                            aria-label={`Remove qualification ${index + 1}`}>Remove</button>
                        </span>
                      </div>}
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
                            onChange={value => setAcademics(current => current.map((entry, row) => row === index ? { ...entry, degree: value } : entry))}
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
                            onChange={value => setAcademics(current => current.map((entry, row) => row === index ? { ...entry, fieldOfStudy: value } : entry))}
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
                            grouped
                            onChange={value => setAcademics(current => current.map((entry, row) => row === index ? { ...entry, institution: value } : entry))}
                          />
                        </label>
                        <label className="dashboard-field">
                          <span>Completion Year</span>
                          <input type="text" inputMode="numeric" pattern="[0-9]{4}" maxLength={4}
                            name={`academics[${index}].completionYear`} aria-label="Completion year"
                            placeholder="e.g. 2024" value={academic.completionYear} required
                            title="Enter a four-digit completion year."
                            onChange={event => setAcademics(current => current.map((entry, row) =>
                              row === index ? { ...entry, completionYear: event.target.value.replace(/[^0-9]/g, '').slice(0, 4) } : entry))} />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="dashboard-academic-add">
                  <button type="button" onClick={event => {
                    if (!event.currentTarget.form?.reportValidity()) return;
                    const form = event.currentTarget.form;
                    setAcademics(current => {
                      const next = [...current, emptyAcademic()];
                      setExpandedEntries(entries => ({ ...entries, [step]: next.length - 1 }));
                      return next;
                    });
                    requestAnimationFrame(() => {
                      const fields = form?.querySelectorAll<HTMLInputElement>(".dashboard-academic-entry:last-child input");
                      fields?.[0]?.focus();
                    });
                  }}>Add Another</button>
                </div>
              </div>
            ) : step === 2 ? (
              <div className="dashboard-academics" data-node-id="695:358">
                <div className="dashboard-academic-entries">
                  {certifications.map((certificate, index) => (
                    <div className={`dashboard-academic-entry${isCompactEntry(index, certifications.length) ? " is-compact" : ""}`} key={index}>
                      {(index > 0 || index < certifications.length - 1) && <div className="dashboard-academic-entry-title">
                        <h4>Qualification {index + 1}</h4>
                        <span className="dashboard-entry-actions">
                          <button type="button" onClick={() => isCompactEntry(index, certifications.length)
                            ? setExpandedEntries(current => ({ ...current, [step]: index }))
                            : finishEditingEntry()}>
                            {isCompactEntry(index, certifications.length) ? "Edit" : "Done"}
                          </button>
                          <button type="button" onClick={() => setCertifications(current => current.filter((_, row) => row !== index))}
                            aria-label={`Remove certification ${index + 1}`}>Remove</button>
                        </span>
                      </div>}
                      <div className="dashboard-academic-fields">
                        <label className="dashboard-field">
                          <span>Certification</span>
                          <SearchableSelect name={`certifications[${index}].degree`} label="Certification"
                            value={certificate.degree} options={certificateOptions} placeholder="Select or type certification" customLabel="certification"
                            onChange={value => setCertifications(current => current.map((entry, row) =>
                              row === index ? { ...entry, degree: value } : entry))} />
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
                            onChange={value => setCertifications(current => current.map((entry, row) =>
                              row === index ? { ...entry, fieldOfStudy: value } : entry))}
                          />
                        </label>
                        <label className="dashboard-field">
                          <span>Institution</span>
                          <SearchableSelect name={`certifications[${index}].institution`} label="Certification institution"
                            value={certificate.institution} options={institutionOptions} placeholder="Select or type institution" grouped
                            onChange={value => setCertifications(current => current.map((entry, row) =>
                              row === index ? { ...entry, institution: value } : entry))} />
                        </label>
                        <label className="dashboard-field">
                          <span>Completion Year</span>
                          <input type="text" inputMode="numeric" pattern="[0-9]{4}" maxLength={4}
                            name={`certifications[${index}].completionYear`} aria-label="Certification completion year"
                            placeholder="e.g. 2024" value={certificate.completionYear} required
                            title="Enter a four-digit completion year."
                            onChange={event => setCertifications(current => current.map((entry, row) =>
                              row === index ? { ...entry, completionYear: event.target.value.replace(/[^0-9]/g, '').slice(0, 4) } : entry))} />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="dashboard-academic-add">
                  <button type="button" onClick={event => {
                    if (!event.currentTarget.form?.reportValidity()) return;
                    const form = event.currentTarget.form;
                    setCertifications(current => {
                      const next = [...current, emptyAcademic()];
                      setExpandedEntries(entries => ({ ...entries, [step]: next.length - 1 }));
                      return next;
                    });
                    requestAnimationFrame(() => {
                      const fields = form?.querySelectorAll<HTMLInputElement>(".dashboard-academic-entry:last-child input");
                      fields?.[0]?.focus();
                    });
                  }}>Add Another</button>
                </div>
              </div>
            ) : step === 3 ? (
              <div className="dashboard-academics dashboard-experience" data-node-id="695:90">
                <div className="dashboard-academic-entries">
                  {experiences.map((experience, index) => {
                    const update = (name: keyof Experience, value: string) => setExperiences(current => current.map((entry, row) => row === index ? { ...entry, [name]: value } : entry));
                    return <div className={`dashboard-academic-entry${isCompactEntry(index, experiences.length) ? " is-compact" : ""}`} key={index}>
                      {(index > 0 || index < experiences.length - 1) && <div className="dashboard-academic-entry-title">
                        <h4>Experience {index + 1}</h4>
                        <span className="dashboard-entry-actions">
                          <button type="button" onClick={() => isCompactEntry(index, experiences.length)
                            ? setExpandedEntries(current => ({ ...current, [step]: index }))
                            : finishEditingEntry()}>
                            {isCompactEntry(index, experiences.length) ? "Edit" : "Done"}
                          </button>
                          <button type="button" onClick={() => setExperiences(current => current.filter((_, row) => row !== index))}
                            aria-label={`Remove experience ${index + 1}`}>Remove</button>
                        </span>
                      </div>}
                      <div className="dashboard-academic-fields">
                        {([
                          ["designation", "Designation", "Enter your job title"],
                          ["organization", "Organization", "Enter organization name"],
                          ["city", "City", "Enter city"],
                        ] as const).map(([name, label, placeholder]) => (
                          <label className="dashboard-field" key={name}>
                            <span>{label}</span>
                            {name === "city" ? (
                              <SearchableSelect
                                name={`experiences[${index}].city`}
                                label="City"
                                value={experience.city}
                                options={profileCities}
                                placeholder="Select or type city"
                                onChange={value => update("city", value)}
                              />
                            ) : (
                              <input name={`experiences[${index}].${name}`} value={experience[name]} placeholder={placeholder}
                                required onChange={event => update(name, event.target.value)} />
                            )}
                          </label>
                        ))}
                        <div className="dashboard-experience-dates">
                          <ExperienceDate label="From" name={`experiences[${index}].from`} value={experience.from} onChange={value => update("from", value)} />
                          <ExperienceDate label="To" name={`experiences[${index}].to`} value={experience.to} minimum={experience.from} onChange={value => update("to", value)} />
                          <label className="dashboard-field dashboard-experience-period"><span>Period</span>
                            <input name={`experiences[${index}].period`} value={experiencePeriod(experience.from, experience.to)}
                              placeholder="Auto-calculated" readOnly />
                          </label>
                        </div>
                      </div>
                    </div>;
                  })}
                </div>
                <div className="dashboard-academic-add">
                  <button type="button" onClick={event => {
                    const form = event.currentTarget.form;
                    if (!form?.reportValidity()) return;
                    setExperiences(current => {
                      const next = [...current, emptyExperience()];
                      setExpandedEntries(entries => ({ ...entries, [step]: next.length - 1 }));
                      return next;
                    });
                    requestAnimationFrame(() => form.querySelector<HTMLInputElement>(".dashboard-academic-entry:last-child input")?.focus());
                  }}>Add Another</button>
                </div>
              </div>
            ) : step === 4 ? (
              <div className="dashboard-academics dashboard-expertise" data-node-id="695:178">
                <div className="dashboard-academic-entries">
                  {expertiseEntries.map((entry, index) => {
                    const required = true;
                    const update = (name: keyof Expertise, value: string) => setExpertiseEntries(current => current.map((item, row) => row === index ? { ...item, [name]: value } : item));
                    return <div className={`dashboard-academic-entry${isCompactEntry(index, expertiseEntries.length) ? " is-compact" : ""}`} key={index}>
                      {(index > 0 || index < expertiseEntries.length - 1) && <div className="dashboard-academic-entry-title">
                        <h4>Responsibility {index + 1}</h4>
                        <span className="dashboard-entry-actions">
                          <button type="button" onClick={() => isCompactEntry(index, expertiseEntries.length)
                            ? setExpandedEntries(current => ({ ...current, [step]: index }))
                            : finishEditingEntry()}>
                            {isCompactEntry(index, expertiseEntries.length) ? "Edit" : "Done"}
                          </button>
                          <button type="button" aria-label={`Remove responsibility ${index + 1}`}
                            onClick={() => setExpertiseEntries(current => current.filter((_, row) => row !== index))}>Remove</button>
                        </span>
                      </div>}
                      <div className="dashboard-expertise-fields">
                        <label className="dashboard-field"><span>Responsibilities</span>
                          <input name={`expertise[${index}].responsibility`} value={entry.responsibility} required={required}
                            placeholder="Enter your responsibility" onChange={event => update("responsibility", event.target.value)} />
                        </label>
                        <label className="dashboard-field"><span>Details</span>
                          <span className="dashboard-expertise-textarea">
                            <textarea name={`expertise[${index}].details`} value={entry.details} required={required} maxLength={150}
                              aria-describedby={`expertise-count-${index}`} placeholder="Describe your responsibilities (up to 150 characters)"
                              onChange={event => update("details", event.target.value)} />
                            <span id={`expertise-count-${index}`} className="dashboard-character-count">{entry.details.length}/150</span>
                          </span>
                        </label>
                      </div>
                    </div>;
                  })}
                </div>
                <div className="dashboard-academic-add">
                  <button type="button" onClick={event => {
                    const form = event.currentTarget.form;
                    if (!form?.reportValidity()) return;
                    setExpertiseEntries(current => {
                      const next = [...current, emptyExpertise()];
                      setExpandedEntries(entries => ({ ...entries, [step]: next.length - 1 }));
                      return next;
                    });
                    requestAnimationFrame(() => form.querySelector<HTMLInputElement>(".dashboard-academic-entry:last-child input")?.focus());
                  }}>Add Another</button>
                </div>
              </div>
            ) : step === 5 ? (
              <div className="dashboard-academics dashboard-skill-set" data-node-id="695:265">
                <div className="dashboard-academic-entries">
                  {skillEntries.map((entry, index) => {
                    const required = true;
                    const update = (name: keyof SkillEntry, value: string) => setSkillEntries(current => current.map((item, row) => row === index ? { ...item, [name]: value } : item));
                    return <div className={`dashboard-academic-entry${isCompactEntry(index, skillEntries.length) ? " is-compact" : ""}`} key={index}>
                      {(index > 0 || index < skillEntries.length - 1) && <div className="dashboard-academic-entry-title">
                        <h4>Skill {index + 1}</h4>
                        <span className="dashboard-entry-actions">
                          <button type="button" onClick={() => isCompactEntry(index, skillEntries.length)
                            ? setExpandedEntries(current => ({ ...current, [step]: index }))
                            : finishEditingEntry()}>
                            {isCompactEntry(index, skillEntries.length) ? "Edit" : "Done"}
                          </button>
                          <button type="button" aria-label={`Remove skill ${index + 1}`}
                            onClick={() => setSkillEntries(current => current.filter((_, row) => row !== index))}>Remove</button>
                        </span>
                      </div>}
                      <div className="dashboard-skill-fields">
                        <label className="dashboard-field"><span>Skill</span>
                          <input name={`skills[${index}].skill`} value={entry.skill} placeholder="Enter your skill" required={required}
                            onChange={event => update("skill", event.target.value)} />
                        </label>
                        <label className="dashboard-field"><span>Tools</span>
                          <ToolsInput name={`skills[${index}].tools`} value={entry.tools} onChange={value => update("tools", value)} />
                        </label>
                        <label className="dashboard-field"><span>Years Practiced</span>
                          <DurationInput
                            name={`skills[${index}].practiced`}
                            label="Years practiced"
                            value={entry.practiced}
                            onChange={value => update("practiced", value)}
                          />
                        </label>
                        <label className="dashboard-field"><span>Skills Level</span>
                          <select name={`skills[${index}].level`} value={entry.level} required={required} onChange={event => update("level", event.target.value)}>
                            <option value="" disabled>Select skill level</option>
                            {skillLevels.map(level => <option key={level} value={level}>{level}</option>)}
                          </select>
                        </label>
                      </div>
                    </div>;
                  })}
                </div>
                <div className="dashboard-academic-add">
                  <button type="button" onClick={event => {
                    const form = event.currentTarget.form;
                    if (!form?.reportValidity()) return;
                    setSkillEntries(current => {
                      const next = [...current, emptySkill()];
                      setExpandedEntries(entries => ({ ...entries, [step]: next.length - 1 }));
                      return next;
                    });
                    requestAnimationFrame(() => form.querySelector<HTMLInputElement>(".dashboard-academic-entry:last-child input")?.focus());
                  }}>Add Another</button>
                </div>
              </div>
            ) : (
              <div className="dashboard-academics dashboard-profession" data-node-id="695:13">
                <div className="dashboard-academic-entries">
                  {professionEntries.map((entry, index) => {
                    const required = true;
                    const update = (name: keyof ProfessionEntry, value: string) => {
                      setSaveNotice("");
                      setProfessionEntries(current => current.map((item, row) => row === index ? { ...item, [name]: value } : item));
                    };
                    return <div className={`dashboard-academic-entry${isCompactEntry(index, professionEntries.length) ? " is-compact" : ""}`} key={index}>
                      {(index > 0 || index < professionEntries.length - 1) && <div className="dashboard-academic-entry-title">
                        <h4>Profession {index + 1}</h4>
                        <span className="dashboard-entry-actions">
                          <button type="button" onClick={() => isCompactEntry(index, professionEntries.length)
                            ? setExpandedEntries(current => ({ ...current, [step]: index }))
                            : finishEditingEntry()}>
                            {isCompactEntry(index, professionEntries.length) ? "Edit" : "Done"}
                          </button>
                          <button type="button" aria-label={`Remove profession ${index + 1}`}
                            onClick={() => { setSaveNotice(""); setProfessionEntries(current => current.filter((_, row) => row !== index)); }}>Remove</button>
                        </span>
                      </div>}
                      <div className="dashboard-profession-fields">
                        {([
                          ["profession", "Profession", "Select profession", professionOptions],
                          ["sector", "Sector", "Select sector", sectorOptions],
                        ] as const).map(([name, label, placeholder, options]) => (
                          <label className="dashboard-field" key={name}><span>{label}</span>
                            <select name={`professions[${index}].${name}`} value={entry[name]} required={required} onChange={event => update(name, event.target.value)}>
                              <option value="" disabled>{placeholder}</option>
                              {entry[name] && !options.includes(entry[name]) && <option value={entry[name]}>{entry[name]}</option>}
                              {options.map(option => <option key={option} value={option}>{option}</option>)}
                            </select>
                          </label>
                        ))}
                        <label className="dashboard-field"><span>Experience Years</span>
                          <DurationInput
                            name={`professions[${index}].experience`}
                            label="Experience years"
                            value={entry.experience}
                            onChange={value => update("experience", value)}
                          />
                        </label>
                      </div>
                    </div>;
                  })}
                </div>
                <div className="dashboard-academic-add">
                  <button type="button" onClick={event => {
                    const form = event.currentTarget.form;
                    if (!form?.reportValidity()) return;
                    setSaveNotice("");
                    setProfessionEntries(current => {
                      const next = [...current, emptyProfession()];
                      setExpandedEntries(entries => ({ ...entries, [step]: next.length - 1 }));
                      return next;
                    });
                    requestAnimationFrame(() => form.querySelector<HTMLSelectElement>(".dashboard-academic-entry:last-child select")?.focus());
                  }}>Add Another</button>
                </div>
              </div>
            )}
            </div>

            {videoNotice && step === 0 && <p className="dashboard-media-notice" role="alert">{videoNotice}</p>}
            {photoNotice && step === 0 && <p className="dashboard-media-notice" role="alert">{photoNotice}</p>}
            <div className={`dashboard-form-actions${(step >= 1 && step <= 6) ? " has-back" : ""}`}>
              {(step >= 1 && step <= 6) && <button className="dashboard-back" type="button" onClick={() => selectStep(step - 1)}>Back</button>}
              {saveNotice && <p className="dashboard-save-notice" role="status">{saveNotice}</p>}
              <button type="submit" disabled={photoBusy || videoBusy}>
                {step === steps.length - 1 ? "Create" : "Save & Next"}
              </button>
            </div>
          </form>
        </section>}
        </div>
        <div className={`dashboard-content-panel${activeSection === 1 ? ' is-active' : ''}`} aria-hidden={activeSection !== 1} inert={activeSection !== 1}>
          <CandidateCv owner={draft.email || ''} />
        </div>
        <div className={`dashboard-content-panel${activeSection === 2 ? ' is-active' : ''}`} aria-hidden={activeSection !== 2} inert={activeSection !== 2}>
          <CandidateJobs />
        </div>
        <div className={`dashboard-content-panel${activeSection === 3 ? ' is-active' : ''}`} aria-hidden={activeSection !== 3} inert={activeSection !== 3}>
          <CandidateMessages active={activeSection === 3} />
        </div>
        <div className={`dashboard-content-panel${activeSection === 4 ? ' is-active' : ''}`} aria-hidden={activeSection !== 4} inert={activeSection !== 4}>
          <CandidateSettings mode="settings" />
        </div>
        <div className={`dashboard-content-panel${activeSection === 5 ? ' is-active' : ''}`} aria-hidden={activeSection !== 5} inert={activeSection !== 5}>
          <CandidateSettings mode="privacy" />
        </div>
        </div>
      </main>

      <MessageToast
        toast={messageToast}
        onOpen={() => {
          setMessageToast(null);
          selectSection(3);
        }}
        onDismiss={() => setMessageToast(null)}
      />
    </div>
  );
}
