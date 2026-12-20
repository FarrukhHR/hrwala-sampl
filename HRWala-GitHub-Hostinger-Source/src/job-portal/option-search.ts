const alphabet = new Intl.Collator("en", { sensitivity: "base", numeric: true });
export const compareOptionLabels = (a: string, b: string) => alphabet.compare(a.trim(), b.trim());
export const normalizeSearch = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
/** A single letter matches the start, never arbitrary letters in the middle. */
export function matchesOption(label: string, query: string): boolean {
  const text = normalizeSearch(label),
    search = normalizeSearch(query);
  if (!search) return true;
  if (search.length === 1) return text.startsWith(search);
  if (text.startsWith(search)) return true;
  const words = text.split(/[\s,|/()\-]+/).filter(Boolean);
  return search.split(" ").every((token) => words.some((word) => word.startsWith(token)));
}
export function alphabeticalOptions<T>(options: readonly T[], label: (option: T) => string): T[] {
  return [...options].sort((a, b) => compareOptionLabels(label(a), label(b)));
}
