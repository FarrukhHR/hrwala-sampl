/** Runs before any auth/dashboard module. User workspace caches never touch admin storage. */
export function scopedStorage(store: Storage, prefix: string): Storage {
  const keys = () =>
    Array.from({ length: store.length }, (_, i) => store.key(i)).filter((key): key is string =>
      Boolean(key?.startsWith(prefix)),
    );
  return {
    get length() {
      return keys().length;
    },
    key(index: number) {
      return keys()[index]?.slice(prefix.length) || null;
    },
    getItem(key: string) {
      return store.getItem(prefix + key);
    },
    setItem(key: string, value: string) {
      store.setItem(prefix + key, String(value));
    },
    removeItem(key: string) {
      store.removeItem(prefix + key);
    },
    clear() {
      keys().forEach((key) => store.removeItem(key));
    },
  };
}
export function workspaceNonce() {
  if (typeof window === "undefined" || window.parent === window) return "";
  const match = /^hrwala-admin-workspace:([0-9a-f-]{36})$/.exec(window.name);
  if (!match) return "";
  try {
    if (new URL(document.referrer).origin !== window.location.origin) return "";
  } catch {
    return "";
  }
  return match[1];
}
export const adminWorkspaceNonce = workspaceNonce();
if (adminWorkspaceNonce) {
  const nativeSession = window.sessionStorage;
  const prefix = `hrwala-admin-workspace:${adminWorkspaceNonce}:`;
  Object.defineProperty(window, "localStorage", {
    value: scopedStorage(nativeSession, prefix + "local:"),
    configurable: true,
  });
  Object.defineProperty(window, "sessionStorage", {
    value: scopedStorage(nativeSession, prefix + "session:"),
    configurable: true,
  });
  const expires = Number(window.sessionStorage.getItem("expiresAt") || 0);
  if (expires) {
    const expire = () => {
      window.localStorage.clear();
      window.sessionStorage.clear();
      window.location.replace("/admin-session?ended=1");
    };
    if (expires <= Date.now()) expire();
    else window.setTimeout(expire, Math.min(expires - Date.now(), 2147483647));
  }
}
