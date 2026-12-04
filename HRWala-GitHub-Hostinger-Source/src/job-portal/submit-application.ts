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

export async function submitJobApplication(
  job: PostedJobRecord,
  kind: "profile" | "cv",
  cv?: File,
): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Please log in to your candidate account before applying.");
  if (resolveUserRole(user) === "employer")
    throw new Error("Please use a candidate account to apply for jobs.");
  const self = buildSelfCandidateSnapshot();
  if (self.email.toLowerCase() !== user.email?.toLowerCase())
    throw new Error("Please complete your candidate profile using your signed-in email.");
  if (kind === "profile" && self.snapshot.draft.profileComplete !== "true")
    throw new Error("Please complete your profile in My Portal before sending it.");
  if (kind === "cv") {
    if (!cv) throw new Error("Choose a PDF CV to send.");
    if (cv.size > 4 * 1024 * 1024) throw new Error("Your CV must be 4 MB or smaller.");
    if (
      !cv.name.toLowerCase().endsWith(".pdf") ||
      new TextDecoder().decode(await cv.slice(0, 5).arrayBuffer()) !== "%PDF-"
    )
      throw new Error("Please choose a valid PDF CV.");
  }
  const { data: existing, error: lookupError } = await supabase
    .from("hrwala_job_applications")
    .select("id")
    .eq("job_id", job.id)
    .eq("candidate_id", user.id)
    .maybeSingle();
  if (lookupError) throw new Error("Unable to check your application. Please try again.");
  if (existing) throw new Error("You have already applied for this job.");
  const id = crypto.randomUUID();
  const photoUrl = await loadSelfCandidatePhoto();
  const snapshot =
    kind === "profile"
      ? { ...self.snapshot, photoUrl }
      : {
          ...self.snapshot,
          draft: { fullName: self.name, email: self.email, city: self.city },
          photoUrl,
          academics: [],
          certifications: [],
          professions: [],
          experiences: [],
          expertise: [],
          skills: [],
          sector: "",
          experienceYears: 0,
          educationLevel: "",
          license: "",
        };
  const application: JobApplication = {
    id,
    jobId: job.id,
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
  if (kind === "cv" && cv) {
    cvPath = `${user.id}/${id}/cv.pdf`;
    const { error } = await supabase.storage
      .from("hrwala-application-cvs")
      .upload(cvPath, cv, { contentType: "application/pdf", upsert: false });
    if (error) throw new Error("Your CV could not be uploaded. Please try again.");
  }
  const { error } = await supabase
    .from("hrwala_job_applications")
    .insert({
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
