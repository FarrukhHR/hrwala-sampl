import React from "react";
import { createRoot } from "react-dom/client";
import Candidates from "./Candidates";
import "../../src/job-portal/candidate-dashboard.css";
const apps = ["Hammad", "Sara"].map((name, i) => ({
  id: "app" + i,
  jobId: "job",
  jobTitle: "Designer",
  jobCategory: "Design",
  candidateName: name,
  candidateCity: "Lahore",
  candidateHeadline: "Designer",
  candidateEmail: name + "@example.com",
  candidateSource: "self",
  remote: true,
  status: "Viewed",
  profile: {
    draft: { fullName: name },
    photoUrl: "",
    academics: [],
    certifications: [],
    professions: [],
    experiences: [],
    expertise: [],
    skills: [],
    sector: "Design",
    experienceYears: 2,
    educationLevel: "Bachelor",
    license: "",
  },
}));
function Fixture() {
  const [data, setData] = React.useState(apps);
  return (
    <Candidates
      applications={data}
      onClearJobFilter={() => {}}
      onSelectJobFilter={() => (window.filtered = true)}
      onChangeStatus={(id, status) =>
        setData((current) => current.map((app) => (app.id === id ? { ...app, status } : app)))
      }
    />
  );
}
document.head.insertAdjacentHTML(
  "beforeend",
  "<style>*{box-sizing:border-box}body{margin:0;padding:24px}#root{max-width:1400px;margin:auto}</style>",
);
createRoot(document.getElementById("root")).render(<Fixture />);
