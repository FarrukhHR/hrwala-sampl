import type { CandidateDirectoryRecord } from "./live-candidates";
import CandidateProfile from "./CandidateProfile";
import { candidateProfileFromRecord } from "./candidate-profile-record";
import "./employee-directory.css";

export default function EmployeeProfileDocument({
  candidate,
  exportMode = false,
}: {
  candidate: CandidateDirectoryRecord;
  exportMode?: boolean;
}) {
  return (
    <article className="employee-profile-document approved-profile-layout">
      <CandidateProfile {...candidateProfileFromRecord(candidate)} exportMode={exportMode} />
    </article>
  );
}
