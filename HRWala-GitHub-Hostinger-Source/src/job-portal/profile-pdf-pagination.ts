export type PdfRegion = { top: number; bottom: number };
export type PdfSlice = { start: number; end: number };

/** Plan contiguous, content-aware image slices without dropping or repeating rows. */
export function paginateProfile(
  height: number,
  capacity: number,
  regions: PdfRegion[],
): PdfSlice[] {
  if (!(height > 0) || !(capacity >= 1)) return [];
  const limit = Math.floor(capacity);
  const protectedRegions = regions
    .map((region) => ({
      top: Math.max(0, Math.floor(region.top)),
      bottom: Math.min(height, Math.ceil(region.bottom)),
    }))
    .filter((region) => region.bottom > region.top && region.bottom - region.top <= limit);
  const pages: PdfSlice[] = [];
  let start = 0;
  while (start < height) {
    let end = Math.min(height, start + limit);
    // Moving a break for an entry can expose an earlier heading. Re-evaluate
    // until the break is safe for all overlapping heading/line/entry regions.
    while (end < height) {
      const crossing = protectedRegions.filter(
        (region) => region.top > start && region.top < end && region.bottom > end,
      );
      if (!crossing.length) break;
      end = Math.min(...crossing.map((region) => region.top));
    }
    end = Math.max(start + 1, end);
    pages.push({ start, end });
    start = end;
  }
  return pages;
}

/** Use real text line rectangles, not paragraph heights, for oversized sections. */
export function profilePdfRegions(root: HTMLElement): PdfRegion[] {
  const doc = root.ownerDocument;
  const origin = root.getBoundingClientRect().top;
  const lines: PdfRegion[] = [];
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    if (!node.textContent?.trim()) continue;
    const range = doc.createRange();
    range.selectNodeContents(node);
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.width && rect.height)
        lines.push({ top: rect.top - origin, bottom: rect.bottom - origin });
    }
  }
  lines.sort((a, b) => a.top - b.top);
  const regions = lines.map((line) => ({ top: line.top - 1, bottom: line.bottom + 1 }));
  const entries = root.querySelectorAll(
    "p,li,tr,.candidate-resume-job,.candidate-academic-entry,.candidate-cv-career,.candidate-skillset-item,.candidate-profile-personal dl>div,.candidate-profile-identity,.employee-profile-entry",
  );
  entries.forEach((entry) => {
    const rect = entry.getBoundingClientRect();
    if (rect.height) regions.push({ top: rect.top - origin - 1, bottom: rect.bottom - origin + 1 });
  });
  root
    .querySelectorAll("h2,h3,h4,.candidate-exec-subheading,.candidate-cv-field-heading")
    .forEach((heading) => {
      const rect = heading.getBoundingClientRect();
      if (!rect.height) return;
      // Keep the heading with at least the first content line (including nested
      // subsection headings). paginateProfile resolves overlapping chains.
      const following = lines.find((line) => line.top >= rect.bottom - origin - 0.5);
      regions.push({
        top: rect.top - origin - 1,
        bottom: Math.max(rect.bottom - origin, following?.bottom || 0) + 1,
      });
    });
  return regions;
}
