type Entry = { promise: Promise<unknown>; expires: number; pending: boolean };
const reads = new Map<string, Entry>();
/** Deduplicate concurrent reads; only public callers opt into short-lived caching. */
export function sharedRead<T>(key: string, load: () => Promise<T>, maxAge = 0): Promise<T> {
  const current = reads.get(key);
  if (current && (current.pending || current.expires > Date.now()))
    return current.promise as Promise<T>;
  const entry: Entry = { promise: Promise.resolve(), expires: 0, pending: true };
  entry.promise = Promise.resolve()
    .then(load)
    .then(
      (value) => {
        entry.pending = false;
        entry.expires = Date.now() + maxAge;
        if (!maxAge && reads.get(key) === entry) reads.delete(key);
        return value;
      },
      (error) => {
        if (reads.get(key) === entry) reads.delete(key);
        throw error;
      },
    );
  reads.set(key, entry);
  return entry.promise as Promise<T>;
}
export function invalidateSharedReads(prefix: string) {
  for (const key of reads.keys()) if (key.startsWith(prefix)) reads.delete(key);
}
