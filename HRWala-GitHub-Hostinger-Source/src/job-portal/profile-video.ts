import { loadProfilePhoto, storeProfilePhoto, removeProfilePhotos } from './profile-photo';

// Keep large media blobs out of the profile's localStorage JSON.
const key = (email: string) => `profile-video:${email.trim().toLowerCase()}`;
export const loadProfileVideo = (email: string) => loadProfilePhoto(key(email));
export async function storeProfileVideo(email: string, file: File) {
  if (!file.type.startsWith('video/')) throw new Error('Please choose a video file.');
  if (file.size > 40 * 1024 * 1024) throw new Error('Your video must be 40 MB or smaller.');
  if (!file.size) throw new Error('This video is empty. Please choose another file.');
  await storeProfilePhoto(key(email), file);
}

export const removeProfileVideo = (email: string) => removeProfilePhotos([key(email)]);
