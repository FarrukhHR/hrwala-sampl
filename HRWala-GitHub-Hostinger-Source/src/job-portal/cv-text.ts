/** Read documents locally. CV contents are not sent to a third-party service. */
export async function readCvText(file: File, onProgress?: (message:string)=>void): Promise<string> {
  if (/\.docx$/i.test(file.name)) {
    onProgress?.("Preparing Word reader...");
    const { unzip, strFromU8 } = await import("fflate");
    onProgress?.("Reading your Word document...");
    let totalSize = 0;
    const documentBytes = new Uint8Array(await file.arrayBuffer());
    const files = await new Promise<Record<string,Uint8Array>>((resolve,reject)=>unzip(documentBytes, {
      filter: entry => {
        if (!/^word\/(?:document|header\d*|footer\d*)\.xml$/.test(entry.name)) return false;
        totalSize += entry.originalSize;
        if (entry.originalSize > 8 * 1024 * 1024 || totalSize > 16 * 1024 * 1024) throw new Error("This Word document is too large to scan. Please upload a smaller PDF or DOCX CV.");
        return true;
      },
    }, (error,files)=>error?reject(error):resolve(files)));
    if (!files["word/document.xml"]) throw new Error("This Word file could not be read. Please upload a readable PDF or DOCX CV.");
    return Object.entries(files).sort(([a], [b]) => a === "word/document.xml" ? -1 : b === "word/document.xml" ? 1 : a.localeCompare(b)).map(([, data]) => {
      const xml = new DOMParser().parseFromString(strFromU8(data), "application/xml");
      if (xml.getElementsByTagName("parsererror").length) throw new Error("This Word file could not be read.");
      function textOf(node: Element): string {
        if (node.localName === "t") return node.textContent || "";
        if (["tab", "br", "cr"].includes(node.localName)) return "\n";
        const content = Array.from(node.children).map(textOf).join("");
        return content + (["p", "tc", "tr"].includes(node.localName) ? "\n" : "");
      }
      return textOf(xml.documentElement);
    }).join("\n");
  }
  if (/\.pdf$/i.test(file.name)) {
    onProgress?.("Preparing PDF reader...");
    const [pdfjs, {default:workerUrl}] = await Promise.all([import("pdfjs-dist"),import("pdfjs-dist/build/pdf.worker.min.mjs?url")]);
    onProgress?.("Opening your PDF...");
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
    const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()),useSystemFonts:true });
    try {
      const doc = await task.promise;
      if (doc.numPages > 30) throw new Error("Scanning supports CVs up to 30 pages. Please upload a shorter CV.");
      const pages: string[] = [];
      for (let n = 1; n <= doc.numPages; n++) {
        onProgress?.(`Reading PDF page ${n} of ${doc.numPages}...`);
        const page = await doc.getPage(n);
        const content = await page.getTextContent();
        let text = "", y: number | undefined, right: number | undefined;
        for (const item of content.items) {
          if (!("str" in item)) continue;
          if (!item.str.trim() && !item.hasEOL) continue;
          const nextY = item.transform[5];
          const sameLine = y !== undefined && Math.abs(nextY - y) <= 3 && !text.endsWith("\n");
          if (y !== undefined && !sameLine && !text.endsWith("\n")) text += "\n";
          // Preserve table columns instead of joining degree, institution and year.
          if (sameLine && right !== undefined && item.str.trim() && item.transform[4] - right > Math.max(18, Math.abs(item.transform[0]) * 1.8)) text += " | ";
          text += item.str + (item.hasEOL ? "\n" : " ");
          y = nextY;
          right = item.transform[4] + item.width;
        }
        pages.push(text);
        page.cleanup();
      }
      const text = pages.join("\n");
      if (text.trim().length < 20) throw new Error("This CV has no readable text. Please upload a text-based PDF or DOCX CV.");
      return text;
    } finally { await task.destroy(); }
  }
  throw new Error("Please upload a text-based PDF or DOCX CV; convert older DOC files to DOCX or PDF first.");
}
