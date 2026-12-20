import { supabase } from "../supabase";
import { listMedia, signedVideoUrl } from "./account-media";
import type { JobApplication } from "./applications";
/** Resolve this applicant's video through existing media/storage RLS. */
export async function loadApplicationVideo(app: JobApplication): Promise<string | undefined> {
  let candidateId = app.candidateId;
  if (!candidateId && app.remote) {
    const { data, error } = await supabase
      .from("hrwala_job_applications")
      .select("candidate_id")
      .eq("id", app.id)
      .maybeSingle();
    if (error) throw new Error("Profile video could not be loaded. Please retry.");
    candidateId = data?.candidate_id;
  }
  if (!candidateId) return app.profile.videoUrl || app.profile.draft.videoUrl || undefined;
  const rows = await listMedia(candidateId, "video");
  if (!rows.length) return app.profile.videoUrl || app.profile.draft.videoUrl || undefined;
  const row = rows.find((item) => item.object_key === "profile" && !item.deleted && item.path);
  return row?.path ? await signedVideoUrl(row.path) : undefined;
}
