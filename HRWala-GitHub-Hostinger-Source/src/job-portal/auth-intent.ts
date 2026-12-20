export type OAuthIntent = { role: "candidate" | "employer"; createdAt: number };
const key = "hrwala-oauth-intent";
export function saveOAuthIntent(role: OAuthIntent["role"]) {
  sessionStorage.setItem(key, JSON.stringify({ role, createdAt: Date.now() }));
}
export function readOAuthIntent(): OAuthIntent | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(key) || "null");
    return value &&
      ["candidate", "employer"].includes(value.role) &&
      Number.isFinite(value.createdAt) &&
      Date.now() - value.createdAt >= 0 &&
      Date.now() - value.createdAt < 15 * 60 * 1000
      ? value
      : null;
  } catch {
    return null;
  }
}
export function clearOAuthIntent() {
  sessionStorage.removeItem(key);
}
export function isAuthReturn(href: string) {
  const url = new URL(href);
  const hash = new URLSearchParams(url.hash.slice(1));
  if (hash.get("type") === "recovery" || url.searchParams.get("type") === "recovery") return false;
  return (
    ["access_token", "refresh_token", "error", "error_code"].some((key) => hash.has(key)) ||
    url.searchParams.has("code") ||
    url.searchParams.has("error")
  );
}
