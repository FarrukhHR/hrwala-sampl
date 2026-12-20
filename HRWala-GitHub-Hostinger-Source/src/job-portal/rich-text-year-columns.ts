/** Align space-separated title/year rows without changing saved editor content. */
export function alignRichTextYearColumns(html: string): string {
  if (typeof document === "undefined") return html;
  const root = document.createElement("div");
  root.innerHTML = html;
  for (const block of Array.from(root.querySelectorAll<HTMLElement>("li,p,div"))) {
    if (block.querySelector("li,p,div")) continue;
    const text = block.textContent || "";
    const separator = /[ \u00a0\t]{2,}(?=(?:19|20)\d{2}\s*[:|])/.exec(text);
    if (!separator || !text.slice(0, separator.index).trim()) continue;
    const nodes: Text[] = [];
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) nodes.push(node as Text);
    const point = (offset: number): [Node, number] => {
      for (const node of nodes) {
        const length = node.textContent?.length || 0;
        if (offset <= length) return [node, offset];
        offset -= length;
      }
      return [block, block.childNodes.length];
    };
    const left = document.createRange(),
      right = document.createRange();
    left.selectNodeContents(block);
    left.setEnd(...point(separator.index));
    right.selectNodeContents(block);
    right.setStart(...point(separator.index + separator[0].length));
    const row = document.createElement("span");
    row.className = "profile-year-columns";
    for (const range of [left, right]) {
      const cell = document.createElement("span");
      cell.append(range.cloneContents());
      row.append(cell);
    }
    block.replaceChildren(row);
    block.removeAttribute("data-tab-indent");
    block.style.removeProperty("padding-left");
    block.style.removeProperty("text-indent");
  }
  return root.innerHTML;
}
