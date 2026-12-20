import { supabase } from "../supabase";
import type { JobApplication } from "./applications";
import { sendMessage } from "./messages";

export async function startEmployeeConversation(employeeId: string, body: string) {
  const { data, error } = await supabase.rpc("hrwala_start_employee_conversation", {
    employee_id: employeeId,
  });
  if (error || !data)
    throw new Error(
      error?.code === "42501"
        ? "Please sign in to a verified employer account to message employees."
        : "Messaging is unavailable. Please try again.",
    );
  const id = `direct:${data}`;
  await sendMessage(id, body);
  return id;
}

export async function loadDirectConversations(): Promise<JobApplication[]> {
  const { data, error } = await supabase.rpc("hrwala_list_direct_conversations");
  // Existing application conversations still work while the new migration is deploying.
  if (error?.code === "PGRST202" || error?.code === "42883") return [];
  if (error) throw new Error("Direct conversations could not be loaded. Please try again.");
  return (data || []).map((row: Record<string, string>) => ({
    id: `direct:${row.id}`,
    jobId: "",
    jobTitle: "Direct conversation",
    jobCategory: "",
    companyName: row.company_name,
    jobLocation: "",
    appliedDate: "",
    appliedAt: row.created_at,
    status: "Viewed",
    candidateSource: "self",
    candidateName: row.candidate_name,
    candidateEmail: "",
    candidateCity: "",
    candidateHeadline: "",
    avatarUrl: row.photo_url,
    candidateId: row.candidate_id,
    employerId: row.employer_id,
    profile: {
      draft: { fullName: row.candidate_name },
      photoUrl: row.photo_url,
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
    },
  }));
}
