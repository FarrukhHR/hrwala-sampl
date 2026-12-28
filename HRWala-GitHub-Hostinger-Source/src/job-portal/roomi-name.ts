export function roomiShortName(value: unknown): string {
  if (typeof value !== "string" || /[@<>\d]/.test(value)) return "";
  const words = value
    .trim()
    .split(/\s+/)
    .filter((word) => !/^(mr|mrs|ms|miss|dr|prof)\.?$/i.test(word));
  if (!words.length) return "";
  const index =
    words.length > 1 && /^(muhammad|mohammad|mohammed|muhammed|md)\.?$/i.test(words[0]) ? 1 : 0;
  const name = words[index];
  return /^[\p{L}\p{M}'?-]{1,32}$/u.test(name) ? name : "";
}
