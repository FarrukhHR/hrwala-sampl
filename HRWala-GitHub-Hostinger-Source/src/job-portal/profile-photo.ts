const databaseName = 'hrwala-profile-media';

/** Crop arbitrary uploads to a consistent square; center on a detected face when supported. */
export async function normalizeSquareImage(file: File, maxSide = 1200): Promise<File> {
  const sourceUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = sourceUrl;
    await image.decode();
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    const side = Math.min(width, height);
    let sx = (width - side) / 2;
    let sy = (height - side) / 2;
    const browser = window as typeof window & {
      FaceDetector?: new (options?: { fastMode?: boolean; maxDetectedFaces?: number }) => {
        detect: (source: CanvasImageSource) => Promise<Array<{ boundingBox: DOMRectReadOnly }>>;
      };
    };
    if (browser.FaceDetector) {
      try {
        const faces = await new browser.FaceDetector({ fastMode: true, maxDetectedFaces: 1 }).detect(image);
        const face = faces[0]?.boundingBox;
        if (face) {
          sx = Math.max(0, Math.min(width - side, face.x + face.width / 2 - side / 2));
          sy = Math.max(0, Math.min(height - side, face.y + face.height * 0.38 - side / 2));
        }
      } catch { /* Use a centered square crop when face detection is unavailable. */ }
    }
    const outputSide = Math.min(side, maxSide);
    const canvas = document.createElement('canvas');
    canvas.width = outputSide;
    canvas.height = outputSide;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image processing is unavailable.');
    context.drawImage(image, sx, sy, side, side, 0, 0, outputSide, outputSide);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(result => result ? resolve(result) : reject(new Error('Image could not be processed.')), 'image/jpeg', 0.9),
    );
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'profile-image';
    return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg', lastModified: Date.now() });
  } finally {
    URL.revokeObjectURL(sourceUrl);
  }
}

function openPhotos(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('photos');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function storeProfilePhoto(owner: string, photo: File): Promise<void> {
  const db = await openPhotos();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('photos', 'readwrite');
    transaction.objectStore('photos').put(photo, owner.toLowerCase());
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onabort = transaction.onerror = () => { db.close(); reject(transaction.error); };
  });
}
export async function removeProfilePhotos(owners: string[]): Promise<void> {
  const db = await openPhotos();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('photos', 'readwrite');
    for (const owner of owners) transaction.objectStore('photos').delete(owner.toLowerCase());
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onabort = transaction.onerror = () => { db.close(); reject(transaction.error); };
  });
}
export async function loadProfilePhoto(owner: string): Promise<Blob | undefined> {
  const db = await openPhotos();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('photos', 'readonly');
    const request = transaction.objectStore('photos').get(owner.toLowerCase());
    request.onsuccess = () => resolve(request.result instanceof Blob ? request.result : undefined);
    request.onerror = () => reject(request.error);
    transaction.oncomplete = () => db.close();
    transaction.onabort = () => { db.close(); reject(transaction.error); };
  });
}
export function profilePhotoUrl(photo: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(photo);
  });
}
export function dataUrlToFile(dataUrl: string, filename: string): File | null {
  try {
    const match = /^data:([^;,]+);base64,(.+)$/i.exec(dataUrl.trim());
    if (!match) return null;
    const mime = match[1];
    const binary = atob(match[2]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new File([bytes], filename, { type: mime });
  } catch {
    return null;
  }
}
