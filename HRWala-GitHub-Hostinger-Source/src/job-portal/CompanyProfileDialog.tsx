import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import AppliedCompanyProfile from "./AppliedCompanyProfile";
import type { AppliedCompanyFallback } from "./live-employers";
import "./company-profile-dialog.css";

export default function CompanyProfileDialog({
  jobId,
  fallback,
  onClose,
}: {
  jobId: string;
  fallback?: AppliedCompanyFallback;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return createPortal(
    <dialog
      ref={dialog}
      className="company-profile-dialog"
      aria-label={`${fallback?.companyName || "Company"} profile`}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="company-profile-dialog-content">
        <AppliedCompanyProfile
          jobId={jobId}
          fallback={fallback}
          onClose={onClose}
          backLabel="Close company profile"
        />
      </div>
    </dialog>,
    document.body,
  );
}
