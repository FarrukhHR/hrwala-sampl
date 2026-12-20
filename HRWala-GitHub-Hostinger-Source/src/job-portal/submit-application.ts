import { supabase } from "../supabase";
import {
  buildSelfCandidateSnapshot,
  loadSelfCandidatePhoto,
  writeApplications,
  readApplications,
  type JobApplication,
} from "./applications";
import type { PostedJobRecord } from "./EmployerJobPost";
import { resolveUserRole } from "./auth-role";
import { applicationCvFormat } from "./application-cv-file";

export async function submitJobApplication(
  job: PostedJobRecord,
  kind: "profile" | "cv",
  cv?: File,
): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) throw new Error("Please log in to your candidate account before applying.");
  if (resolveUserRole(user) === "employer")
    throw new Error("Please use a candidate account to apply for jobs.");
  const self = buildSelfCandidateSnapshot();
  if (self.email.toLowerCase() !== user.email?.toLowerCase())
    throw new Error("Please complete your candidate profile using your signed-in email.");
  if (self.snapshot.draft.profileComplete !== "true")
    throw new Error("Please complete your profile in My Portal before sending it.");
  if (kind === "cv" && !cv) throw new Error("Choose a CV to send.");
  const cvFormat = kind === "cv" && cv ? await applicationCvFormat(cv) : null;
  const [{ data: existing, error: lookupError }, photoUrl] = await Promise.all([
    supabase
      .from("hrwala_job_applications")
      .select("id")
      .eq("job_id", job.id)
      .eq("candidate_id", user.id)
      .maybeSingle(),
    loadSelfCandidatePhoto(),
  ]);
  if (lookupError) throw new Error("Unable to check your application. Please try again.");
  if (existing) throw new Error("You have already applied for this job.");
  const id = crypto.randomUUID();
  const snapshot = { ...self.snapshot, photoUrl };
  const application: JobApplication = {
    id,
    jobId: job.id,
    jobSnapshot: job,
    jobTitle: job.jobTitle,
    jobCategory: job.industry,
    companyName: job.companyName,
    jobLocation: [job.country, job.location].filter(Boolean).join(" · "),
    appliedDate: new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date()),
    status: "Applied",
    candidateSource: "self",
    candidateName: self.name,
    candidateEmail: self.email,
    candidateCity: self.city,
    candidateHeadline: self.headline,
    avatarUrl: photoUrl,
    profile: snapshot,
    submissionKind: kind,
    remote: true,
  };
  let cvPath: string | undefined;
  if (kind === "cv" && cv && cvFormat) {
    cvPath = `${user.id}/${id}/cv.${cvFormat.extension}`;
    const { error } = await supabase.storage
      .from("hrwala-application-cvs")
      .upload(cvPath, cv, { contentType: cvFormat.contentType, upsert: false });
    if (error) {
      const detail = error.message?.trim();
      if (/mime|type|bucket|size|limit/i.test(detail || "")) {
        throw new Error(
          "The CV storage rejected this file. Please upload a valid PDF or Word CV up to 4 MB.",
        );
      }
      throw new Error(
        detail
          ? `Your CV could not be uploaded: ${detail}`
          : "Your CV could not be uploaded. Please try again.",
      );
    }
  }
  const { error } = await supabase.from("hrwala_job_applications").insert({
    id,
    job_id: job.id,
    candidate_id: user.id,
    kind,
    payload: application,
    cv_path: cvPath || null,
  });
  if (error) {
    if (cvPath) await supabase.storage.from("hrwala-application-cvs").remove([cvPath]);
    throw new Error(
      error.code === "23505"
        ? "You have already applied for this job."
        : "Your application could not be sent. Please check that this job is still open and try again.",
    );
  }
  // Local cache is only for the applicant's own dashboard, never the public listings.
  writeApplications([{ ...application, cvPath }, ...readApplications().filter((a) => a.id !== id)]);
  window.dispatchEvent(new CustomEvent("hrwala-jobs-updated"));
}
