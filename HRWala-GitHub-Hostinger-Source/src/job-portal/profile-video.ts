import { loadProfilePhoto, removeProfilePhotos } from "./profile-photo";
import {
  mediaAccount,
  listMedia,
  uploadMedia,
  deleteMedia,
  signedVideoUrl,
  MEDIA_BUCKET,
} from "./account-media";
import { supabase } from "../supabase";
const videoCache = new Map<
  string,
  { value: { url: string; name: string } | undefined; expires: number }
>();
const key = (email: string) => `profile-video:${email.trim().toLowerCase()}`;
const videoReads = new Map<string, Promise<{ url: string; name: string } | undefined>>();
export function loadProfileVideo(
  email: string,
): Promise<{ url: string; name: string } | undefined> {
  const owner = email.trim().toLowerCase();
  const cached = videoCache.get(owner);
  if (cached && cached.expires > Date.now()) return Promise.resolve(cached.value);
  const pending = videoReads.get(owner);
  if (pending) return pending;
  const request = loadCloudVideo(email)
    .then((value) => {
      if (videoReads.get(owner) === request)
        videoCache.set(owner, { value, expires: Date.now() + 60_000 });
      return value;
    })
    .finally(() => {
      if (videoReads.get(owner) === request) videoReads.delete(owner);
    });
  videoReads.set(owner, request);
  return request;
}
async function loadCloudVideo(email: string): Promise<{ url: string; name: string } | undefined> {
  const user = await mediaAccount(email);
  if (!user) return;
  const rows = await listMedia(user.id, "video");
  let row = rows[0];
  if (!row) {
    const legacy = await loadProfilePhoto(key(email)).catch(() => undefined);
    if (!legacy) return;
    const file =
      legacy instanceof File
        ? legacy
        : new File([legacy], "profile-video.mp4", { type: legacy.type || "video/mp4" });
    row = await uploadMedia(user.id, "video", "profile", file);
    await removeProfilePhotos([key(email)]).catch(() => {});
  }
  if (row.deleted || !row.path) return;
  return { url: await signedVideoUrl(row.path), name: row.file_name };
}
export async function storeProfileVideo(email: string, file: File) {
  if (!file.type.startsWith("video/")) throw new Error("Please choose a video file.");
  if (file.size > 40 * 1024 * 1024) throw new Error("Your video must be 40 MB or smaller.");
  if (!file.size) throw new Error("This video is empty. Please choose another file.");
  const user = await mediaAccount(email);
  if (!user) throw new Error("Please sign in first.");
  videoCache.delete(email.trim().toLowerCase());
  videoReads.delete(email.trim().toLowerCase());
  const old = (await listMedia(user.id, "video"))[0];
  const row = await uploadMedia(user.id, "video", "profile", file);
  if (old?.path && old.path !== row.path)
    await supabase.storage.from(MEDIA_BUCKET).remove([old.path]);
  await removeProfilePhotos([key(email)]).catch(() => {});
}
export async function removeProfileVideo(email: string) {
  const user = await mediaAccount(email);
  if (!user) throw new Error("Please sign in first.");
  videoCache.delete(email.trim().toLowerCase());
  videoReads.delete(email.trim().toLowerCase());
  const row = (await listMedia(user.id, "video"))[0];
  if (row) await deleteMedia(row);
  else {
    const { saveMedia } = await import("./account-media");
    await saveMedia({
      user_id: user.id,
      kind: "video",
      object_key: "profile",
      path: null,
      file_name: "",
      mime_type: "",
      byte_size: 0,
      last_modified: 0,
      deleted: true,
    });
  }
  await removeProfilePhotos([key(email)]).catch(() => {});
}
