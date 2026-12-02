const databaseName = 'hrwala-candidate-cvs';

async function openCvDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 2);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('cvs')) request.result.createObjectStore('cvs');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function readCandidateCvs(owner: string): Promise<File[]> {
  const db = await openCvDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction('cvs', 'readonly').objectStore('cvs').get(owner.trim().toLowerCase());
    request.onsuccess = () => {
      const value = request.result;
      resolve(Array.isArray(value) ? value.filter(file => file instanceof File) : value instanceof File ? [value] : []);
    };
    request.onerror = () => reject(request.error);
    if (request.transaction) request.transaction.oncomplete = () => db.close();
  });
}

export async function saveCandidateCvs(owner: string, files: File[]): Promise<void> {
  const db = await openCvDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('cvs', 'readwrite');
    transaction.objectStore('cvs').put(files, owner.trim().toLowerCase());
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onabort = transaction.onerror = () => { db.close(); reject(transaction.error); };
  });
}
