import { supabase } from "../supabase";
export const MEDIA_BUCKET = "hrwala-account-media";
export type MediaRow = {
  user_id: string;
  kind: "video" | "cv" | "cv-index";
  object_key: string;
  path: string | null;
  file_name: string;
  mime_type: string;
  byte_size: number;
  last_modified: number;
  deleted: boolean;
};
export function mediaError(action: string, error?: { message?: string } | null): Error {
  const missing = /not found|does not exist|schema cache|bucket|relation/i.test(
    error?.message || "",
  );
  return new Error(
    missing
      ? "Cloud media storage is not configured. Please run the 20261210_account_media.sql migration in Supabase."
      : `${action} Please check your connection and try again.`,
  );
}
export async function mediaAccount(owner: string, allowUnverified = false) {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();
  if (error) throw mediaError("Your account could not be verified.", error);
  const user = session?.user;
  if (
    !user ||
    user.email?.toLowerCase() !== owner.trim().toLowerCase() ||
    !user.email_confirmed_at
  ) {
    if (allowUnverified && (!user || user.email?.toLowerCase() === owner.trim().toLowerCase()))
      return null;
    throw new Error("Please sign in to your verified account to save or load your files.");
  }
  return user;
}
export async function listMedia(userId: string, kind: MediaRow["kind"]): Promise<MediaRow[]> {
  const { data, error } = await supabase
    .from("hrwala_account_media")
    .select("*")
    .eq("user_id", userId)
    .eq("kind", kind)
    .order("updated_at");
  if (error) throw mediaError("Your saved files could not be loaded.", error);
  return (data || []) as MediaRow[];
}
export async function saveMedia(row: MediaRow) {
  const { error } = await supabase
    .from("hrwala_account_media")
    .upsert(
      { ...row, updated_at: new Date().toISOString() },
      { onConflict: "user_id,kind,object_key" },
    );
  if (error) throw mediaError("Your file information could not be saved.", error);
}
export async function uploadMedia(
  userId: string,
  kind: "video" | "cv",
  key: string,
  file: File,
): Promise<MediaRow> {
  const path = `${userId}/${kind}/${crypto.randomUUID()}`;
  const mime =
    file.type ||
    (/\.pdf$/i.test(file.name)
      ? "application/pdf"
      : /\.docx$/i.test(file.name)
        ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        : "application/msword");
  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, { contentType: mime, upsert: false });
  if (error) throw mediaError("Your file could not be uploaded.", error);
  const row: MediaRow = {
    user_id: userId,
    kind,
    object_key: key,
    path,
    file_name: file.name,
    mime_type: mime,
    byte_size: file.size,
    last_modified: file.lastModified,
    deleted: false,
  };
  try {
    await saveMedia(row);
  } catch (error) {
    await supabase.storage.from(MEDIA_BUCKET).remove([path]);
    throw error;
  }
  return row;
}
export async function signedVideoUrl(path: string) {
  const { data, error } = await supabase.storage.from(MEDIA_BUCKET).createSignedUrl(path, 3600);
  if (error || !data) throw mediaError("Your profile video could not be loaded.", error);
  return data.signedUrl;
}
export async function downloadMedia(row: MediaRow): Promise<File> {
  if (!row.path) throw new Error("The saved file has no cloud path.");
  const { data, error } = await supabase.storage.from(MEDIA_BUCKET).download(row.path);
  if (error || !data) throw mediaError("Your saved file could not be downloaded.", error);
  return new File([data], row.file_name, { type: row.mime_type, lastModified: row.last_modified });
}
export async function deleteMedia(row: MediaRow) {
  // Tombstones prevent another device from re-importing an old local copy.
  await saveMedia({ ...row, deleted: true });
  if (row.path) {
    const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([row.path]);
    if (error) throw mediaError("The cloud file could not be removed.", error);
  }
}
