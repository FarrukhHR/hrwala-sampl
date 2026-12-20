const previousRouteKey = "hrwala-last-working-route";
export function safeRouteTarget(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\"))
    return "/";
  const url = new URL(value, "https://www.hrwala.net");
  for (const key of ["code", "token_hash", "access_token", "refresh_token"])
    url.searchParams.delete(key);
  return url.pathname + url.search;
}
export function rememberWorkingRoute() {
  try {
    sessionStorage.setItem(previousRouteKey, safeRouteTarget(location.pathname + location.search));
  } catch {}
}
export function previousWorkingRoute(failed: string) {
  let previous = "/";
  try {
    previous = safeRouteTarget(sessionStorage.getItem(previousRouteKey));
  } catch {}
  return previous === safeRouteTarget(failed) ||
    /^\/(?:login|signup|reset-password|forgot-password|admin-session)(?:[/?]|$)/.test(previous)
    ? "/"
    : previous;
}
export function isRouteChunkError(error: unknown) {
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk|Unable to preload CSS/i.test(
    error instanceof Error ? error.message : String(error),
  );
}
export function claimRouteReload(path: string) {
  try {
    const key = "hrwala-route-reload:" + safeRouteTarget(path);
    const last = Number(sessionStorage.getItem(key) || 0);
    if (Date.now() - last < 300000) return false;
    sessionStorage.setItem(key, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}
export async function loadRouteModule<T>(loader: () => Promise<T>): Promise<T> {
  let failure: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await loader();
    } catch (error) {
      failure = error;
      if (
        !isRouteChunkError(error) ||
        attempt === 2 ||
        (typeof navigator !== "undefined" && navigator.onLine === false)
      )
        break;
      await new Promise((resolve) => setTimeout(resolve, attempt === 0 ? 350 : 800));
    }
  }
  if (
    isRouteChunkError(failure) &&
    typeof window !== "undefined" &&
    navigator.onLine !== false &&
    claimRouteReload(location.pathname)
  ) {
    location.reload();
    return new Promise<T>(() => {}); // The fresh document loads the current deployment's asset names.
  }
  throw failure;
}
