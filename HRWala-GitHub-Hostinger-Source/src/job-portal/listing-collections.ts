import type { Job } from "./jobs";

export type JobCollection = "females" | "internships" | "";

// Include nested custom fields and rich descriptions as well as the visible summary.
function listingText(value: unknown): string {
  if (typeof value === "string") return value.replace(/<[^>]*>/g, " ");
  if (Array.isArray(value)) return value.map(listingText).join(" ");
  if (value && typeof value === "object") return Object.values(value).map(listingText).join(" ");
  return "";
}

export function matchesJobCollection(job: Job, collection: JobCollection): boolean {
  if (!collection) return true;
  const text = listingText(job);
  return collection === "females"
    ? /\b(?:females?|women|woman)\b/i.test(text)
    : /\bintern(?:ship)?s?\b/i.test(text);
}

export function readJobCollection(params: URLSearchParams): JobCollection {
  const value = params.get("category");
  return value === "females" || value === "internships" ? value : "";
}

// Stable for a page visit, including refreshes, filtering and pagination. Never mutate records.
export function shuffleListings<T extends { id: string }>(rows: readonly T[], seed: string): T[] {
  const rank = (id: string) => {
    let value = 2166136261;
    for (const char of `${seed}:${id}`) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
    return value >>> 0;
  };
  return [...rows].sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
}

export const collectionEmptyMessage = (collection: JobCollection) =>
  collection === "females"
    ? "No opportunities for female candidates are available at the moment. Please check back soon."
    : "No internship opportunities are available at the moment. Please check back soon.";
