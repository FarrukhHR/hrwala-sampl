function aborted() {
  return new DOMException("CV scanning cancelled.", "AbortError");
}

export function isCvNetworkError(error: unknown) {
  if (!(error instanceof Error) || error.name === "CvReaderUpdateError") return false;
  return /failed to fetch|fetch failed|network|load failed|loading chunk|dynamically imported module|importing a module|module script|PDF reader could not (?:connect|load)|reader connection was interrupted/i.test(
    error.message,
  );
}

function waitBeforeRetry(delay: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(aborted());
      return;
    }
    const offline = typeof navigator !== "undefined" && navigator.onLine === false;
    const onAbort = () => finish(aborted());
    const onOnline = () => finish();
    const finish = (error?: Error) => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      if (typeof window !== "undefined") window.removeEventListener("online", onOnline);
      if (error) reject(error);
      else resolve();
    };
    const timer = setTimeout(() => finish(), offline ? 60000 : delay);
    signal?.addEventListener("abort", onAbort, { once: true });
    if (offline && typeof window !== "undefined")
      window.addEventListener("online", onOnline, { once: true });
  });
}

/** Retry interrupted reader downloads, never unreadable or password-protected documents. */
export async function retryCvNetwork<T>(
  read: () => Promise<T>,
  onProgress?: (message: string) => void,
  signal?: AbortSignal,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    if (signal?.aborted) throw aborted();
    try {
      const result = await read();
      if (signal?.aborted) throw aborted();
      return result;
    } catch (error) {
      if (signal?.aborted) throw aborted();
      if (!isCvNetworkError(error) || attempt >= 2) throw error;
      onProgress?.(
        typeof navigator !== "undefined" && navigator.onLine === false
          ? "Connection interrupted. Waiting to reconnect..."
          : `Connection interrupted. Retrying CV scan (${attempt + 2}/3)...`,
      );
      await waitBeforeRetry(1500 * (attempt + 1), signal);
    }
  }
}
