const databaseName = 'hrwala-candidate-cvs';

async function openCvDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('cvs');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function readCandidateCv(owner: string): Promise<File | undefined> {
  const db = await openCvDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('cvs', 'readonly');
    const request = transaction.objectStore('cvs').get(owner.trim().toLowerCase());
    request.onsuccess = () => resolve(request.result instanceof File ? request.result : undefined);
    request.onerror = () => reject(request.error);
    transaction.oncomplete = () => db.close();
    transaction.onabort = () => { db.close(); reject(transaction.error); };
  });
}

export async function saveCandidateCv(owner: string, file?: File): Promise<void> {
  const db = await openCvDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('cvs', 'readwrite');
    const store = transaction.objectStore('cvs');
    const key = owner.trim().toLowerCase();
    if (file) store.put(file, key);
    else store.delete(key);
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onabort = transaction.onerror = () => { db.close(); reject(transaction.error); };
  });
}
