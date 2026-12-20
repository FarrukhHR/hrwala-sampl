/** Preserve the CV's end date when temporarily marking an entry current. */
export function setExperienceCurrent<T extends { from: string; to: string; previousTo?: string }>(
  entry: T,
  current: boolean,
): T {
  if (current)
    return {
      ...entry,
      previousTo: entry.to === "Present" ? entry.previousTo : entry.to,
      to: "Present",
    };
  return { ...entry, to: entry.previousTo || "" };
}
