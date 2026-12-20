import type { MediaRow } from "./account-media";
import {
  mediaAccount,
  listMedia,
  uploadMedia,
  downloadMedia,
  deleteMedia,
  saveMedia,
} from "./account-media";
const databaseName = "hrwala-candidate-cvs";

async function openCvDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 2);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("cvs")) request.result.createObjectStore("cvs");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readLocalCandidateCvs(owner: string): Promise<File[]> {
  const db = await openCvDatabase();
  return new Promise((resolve, reject) => {
    const request = db
      .transaction("cvs", "readonly")
      .objectStore("cvs")
      .get(owner.trim().toLowerCase());
    request.onsuccess = () => {
      const value = request.result;
      resolve(
        Array.isArray(value)
          ? value.filter((file) => file instanceof File)
          : value instanceof File
            ? [value]
            : [],
      );
    };
    request.onerror = () => reject(request.error);
    if (request.transaction) request.transaction.oncomplete = () => db.close();
  });
}

async function saveLocalCandidateCvs(owner: string, files: File[]): Promise<void> {
  const db = await openCvDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("cvs", "readwrite");
    transaction.objectStore("cvs").put(files, owner.trim().toLowerCase());
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onabort = transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

export const clearLocalCandidateCvs = (owner: string) => saveLocalCandidateCvs(owner, []);
async function fileKey(file: File) {
  const bytes = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return (
    Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("") +
    "-" +
    encodeURIComponent(file.name)
  );
}
const cvReads = new Map<string, ReturnType<typeof readCloudCvs>>();
function cloudCvs(owner: string) {
  const key = owner.trim().toLowerCase();
  const pending = cvReads.get(key);
  if (pending) return pending;
  const request = readCloudCvs(owner).finally(() => cvReads.delete(key));
  cvReads.set(key, request);
  return request;
}
async function readCloudCvs(owner: string) {
  const user = await mediaAccount(owner);
  if (!user) throw new Error("Please sign in first.");
  const marker = await listMedia(user.id, "cv-index");
  if (!marker.length) {
    const local = await readLocalCandidateCvs(owner).catch(() => []);
    const existing = await listMedia(user.id, "cv");
    for (const file of local) {
      const key = await fileKey(file);
      if (!existing.some((row) => row.object_key === key))
        existing.push(await uploadMedia(user.id, "cv", key, file));
    }
    if (local.length || existing.length) {
      await saveMedia({
        user_id: user.id,
        kind: "cv-index",
        object_key: "index",
        path: null,
        file_name: "",
        mime_type: "",
        byte_size: 0,
        last_modified: 0,
        deleted: false,
      });
      await clearLocalCandidateCvs(owner).catch(() => {});
    }
  }
  return { user, rows: await listMedia(user.id, "cv") };
}
export async function readCandidateCvs(owner: string): Promise<File[]> {
  const { rows } = await cloudCvs(owner);
  return Promise.all(rows.filter((row) => !row.deleted).map(downloadMedia));
}
export async function saveCandidateCvs(owner: string, files: File[]): Promise<void> {
  // Before email verification there is no authorized cloud session. Stage signup files and migrate at first verified login.
  const user = await mediaAccount(owner, true);
  if (!user) {
    await saveLocalCandidateCvs(owner, files);
    return;
  }
  const { rows } = await cloudCvs(owner);
  const keys = new Set<string>();
  for (const file of files) {
    if (!file.size || file.size > 6 * 1024 * 1024 || !/\.(pdf|doc|docx)$/i.test(file.name))
      throw new Error("Choose a PDF or Word CV no larger than 6 MB.");
    const key = await fileKey(file);
    keys.add(key);
    if (!rows.some((row) => row.object_key === key && !row.deleted))
      await uploadMedia(user.id, "cv", key, file);
  }
  for (const row of rows) if (!row.deleted && !keys.has(row.object_key)) await deleteMedia(row);
  await saveMedia({
    user_id: user.id,
    kind: "cv-index",
    object_key: "index",
    path: null,
    file_name: "",
    mime_type: "",
    byte_size: 0,
    last_modified: 0,
    deleted: false,
  });
  await clearLocalCandidateCvs(owner).catch(() => {});
}

export type CandidateCvChoice = { name: string; file?: File; media?: MediaRow };
/** List names without downloading every CV; resolve only the chosen attachment. */
export async function readCandidateCvChoices(owner: string): Promise<CandidateCvChoice[]> {
  const { rows } = await cloudCvs(owner);
  return rows.filter((row) => !row.deleted).map((row) => ({ name: row.file_name, media: row }));
}
export async function resolveCandidateCv(choice: CandidateCvChoice): Promise<File> {
  if (choice.file) return choice.file;
  if (choice.media) return downloadMedia(choice.media);
  throw new Error("Choose a saved CV or upload a CV.");
}
